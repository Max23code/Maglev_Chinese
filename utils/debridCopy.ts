/**
 * What a stopped debrid job says and offers, per error code.
 * Pure: no React. Rust picks the code; these are the words. A code the app doesn't know reads as `DEBRID_UNKNOWN`.
 * A direct handoff is available only before any previous files need preserving.
 */
import type { DebridCode, DebridService } from 'maglev-engine';

export type DebridErrorAction =
  | 'signInAgain'
  | 'tryAgain'
  | 'downloadWithMaglev'
  | 'remove'
  | 'disconnect'
  | 'sendAgain';

export interface DebridErrorCopy {
  title: string;
  body: string;
  /** In the order they are shown. */
  actions: DebridErrorAction[];
}

export const DEBRID_NAMES: Record<DebridService, string> = {
  torbox: 'TorBox',
  alldebrid: 'AllDebrid',
  realdebrid: 'Real-Debrid',
  offcloud: 'Offcloud',
  premiumize: 'Premiumize',
};

/**
 * Every service is marked Experimental: each needs a paid plan with that service, and none has been proven across
 * account types. TorBox's Free plan is refused every app call, which only a real account showed.
 */
export const DEBRID_EXPERIMENTAL: ReadonlySet<DebridService> = new Set<DebridService>(['torbox', 'alldebrid', 'realdebrid', 'offcloud', 'premiumize']);

export const isExperimentalService = (service: DebridService): boolean => DEBRID_EXPERIMENTAL.has(service);

const CODES: ReadonlySet<string> = new Set<DebridCode>([
  'DEBRID_SIGN_IN', 'DEBRID_CONFIRM', 'DEBRID_ACCOUNT_CLOSED', 'DEBRID_PLAN', 'DEBRID_PLAN_NO_APPS', 'DEBRID_TOO_LARGE', 'DEBRID_LIMIT', 'DEBRID_QUOTA', 'DEBRID_UNAVAILABLE',
  'DEBRID_FAILED', 'DEBRID_REFUSED', 'DEBRID_NETWORK_REFUSED', 'DEBRID_GONE', 'DEBRID_OTHER_ACCOUNT', 'DEBRID_ACCOUNT_UNKNOWN', 'DEBRID_UNKNOWN',
]);

export function isDebridCode(code: string): code is DebridCode {
  return CODES.has(code);
}

/**
 * `vpnOnly`: the user's VPN only setting is on, which changes what a refused network should try. `freePlan`: the
 * service's account is on its Free plan, which is when the size cap is worth naming.
 */
export function debridErrorCopy(code: string, service: DebridService, opts: { vpnOnly?: boolean; freePlan?: boolean; allowDirect?: boolean } = {}): DebridErrorCopy {
  const copy = serviceErrorCopy(code, service, opts);
  if (opts.allowDirect !== false) return copy;
  const actions = copy.actions.filter(action => action !== 'downloadWithMaglev');
  if (!actions.includes('remove')) actions.push('remove');
  return { ...copy, actions };
}

/**
 * What a service said about a saved key when its answer did not settle whose key it is. The screens show it with
 * "Check again" and a new sign-in. The words for a torrent don't fit here, so only the two answers the user can act on
 * keep their own. `vpnOnly`: Maglev's own setting is what keeps the phone on a VPN, so that is what to change.
 */
export function accountCheckCopy(code: string, service: DebridService, opts: { vpnOnly?: boolean } = {}): { title: string; body: string } {
  if (code === 'DEBRID_CONFIRM' || code === 'DEBRID_NETWORK_REFUSED') {
    const { title, body } = serviceErrorCopy(code, service, {});
    if (code === 'DEBRID_NETWORK_REFUSED' && opts.vpnOnly) {
      return { title, body: '请尝试另一个 VPN 服务器，或在设置中关闭“仅通过 VPN 下载”，然后断开 VPN。' };
    }
    return { title, body };
  }
  const n = DEBRID_NAMES[service];
  return { title: `无法检查你的 ${n} 账号`, body: `${n} 已应答，但 Maglev 无法使用这个应答。请再检查一次，或重新登录。` };
}

function serviceErrorCopy(code: string, service: DebridService, opts: { vpnOnly?: boolean; freePlan?: boolean; allowDirect?: boolean }): DebridErrorCopy {
  const direct = opts.allowDirect !== false;
  const keep = '你之前的下载仍在传输列表中。';
  const n = DEBRID_NAMES[service];
  const c: DebridCode = isDebridCode(code) ? code : 'DEBRID_UNKNOWN';
  switch (c) {
    case 'DEBRID_SIGN_IN':
      return { title: `${n} 已让你退出登录`, body: '请重新登录以继续。', actions: ['signInAgain', 'downloadWithMaglev'] };
    case 'DEBRID_CONFIRM':
      return {
        title: `${n} 希望确认此次登录`,
        body: `打开 ${n} 发给你的邮件，然后重试。`,
        actions: ['tryAgain', 'downloadWithMaglev'],
      };
    case 'DEBRID_ACCOUNT_CLOSED':
      return { title: `${n} 已关闭此账号`, body: direct ? '请断开连接，或改为直接下载。' : '请在设置中断开此账号。', actions: ['disconnect', 'downloadWithMaglev'] };
    case 'DEBRID_PLAN':
      return { title: `你的 ${n} 套餐不支持此操作`, body: direct ? '请改为直接下载。' : keep, actions: ['downloadWithMaglev', 'remove'] };
    case 'DEBRID_PLAN_NO_APPS':
      return {
        title: `你的 ${n} 套餐无法在应用中使用`,
        body: direct ? `请直接下载，或切换到付费的 ${n} 套餐。` : `请切换到付费的 ${n} 套餐。`,
        actions: ['downloadWithMaglev', 'remove'],
      };
    case 'DEBRID_TOO_LARGE':
      return {
        title: `超出你的 ${n} 套餐上限`,
        body: !direct ? keep : opts.freePlan
          ? `${n} 免费账号可处理的种子最大为 10 GB。请直接下载，或使用付费的 ${n} 套餐。`
          : `此种子超出了你的 ${n} 套餐的大小上限。请改为直接下载。`,
        actions: ['downloadWithMaglev', 'remove'],
      };
    case 'DEBRID_LIMIT':
      if (service === 'premiumize') {
        return {
          title: 'Premiumize 已达到上限',
          body: '请在 Premiumize 上检查你的公平使用点数和服务限制，然后重试。',
          actions: ['tryAgain', 'downloadWithMaglev'],
        };
      }
      return {
        title: `你的 ${n} 账号已满`,
        body: '它的所有活动下载都在使用中。请等其中一个完成后重试。',
        actions: ['tryAgain', 'downloadWithMaglev'],
      };
    case 'DEBRID_QUOTA':
      return { title: `今天的 ${n} 下载额度已用完`, body: direct ? '请稍后重试，或直接下载。' : '请稍后再试。', actions: ['tryAgain', 'downloadWithMaglev'] };
    case 'DEBRID_UNAVAILABLE':
      return { title: `${n} 无响应`, body: 'Maglev 会自动重试。', actions: ['downloadWithMaglev'] };
    case 'DEBRID_FAILED':
      return { title: `${n} 无法获取此种子`, body: '可能没有人在做种。', actions: ['downloadWithMaglev', 'remove'] };
    case 'DEBRID_REFUSED':
      return { title: `${n} 拒绝了这个种子`, body: direct ? '请改为直接下载。' : keep, actions: ['downloadWithMaglev', 'remove'] };
    case 'DEBRID_NETWORK_REFUSED':
      return {
        title: `${n} 不允许此网络`,
        body: !direct ? '请尝试其他网络。' : opts.vpnOnly
          ? "Maglev 的仅 VPN 设置要求你保持连接 VPN。请改为直接下载。"
          : '请关闭 VPN，或尝试其他网络。',
        actions: ['tryAgain', 'downloadWithMaglev'],
      };
    case 'DEBRID_GONE':
      return { title: `此种子已不在 ${n} 上`, body: '它已在那里被移除。', actions: ['sendAgain', 'downloadWithMaglev', 'remove'] };
    case 'DEBRID_OTHER_ACCOUNT':
      return { title: `此项是用另一个 ${n} 账号发送的`, body: '请用你现在使用的账号重新发送。', actions: ['sendAgain', 'remove'] };
    case 'DEBRID_ACCOUNT_UNKNOWN':
      return {
        title: `Maglev 无法判断此项是用哪个 ${n} 账号发送的`,
        body: `请用你现在使用的账号重新发送。${n} 上可能已有一份副本。`,
        actions: ['sendAgain', 'remove'],
      };
    case 'DEBRID_UNKNOWN':
    default:
      if (service === 'premiumize') {
        return {
          title: "无法确认 Premiumize 的响应",
          body: "请检查你的 Premiumize 账号。如果种子不在那里，请在此移除后重新添加。",
          actions: ['downloadWithMaglev', 'remove'],
        };
      }
      return { title: `${n} 出了问题`, body: direct ? '出了点问题。请重试，或直接下载。' : '请稍后再试。', actions: ['tryAgain', 'downloadWithMaglev'] };
  }
}

// ---------------------------------------------------------------------------------------------------------------------
// Transfers row and detail screen. Words only; the phase logic is in components/transfers/model.ts.
// ---------------------------------------------------------------------------------------------------------------------

/** What a debrid row or the detail screen can offer. The label is `debridActionLabel`. */
export type DebridRowActionKind =
  | 'fetch'
  | 'maglev'
  | 'remove'
  | 'retry'
  | 'chooseFiles'
  | 'downloadAll'
  | 'pause'
  | 'resume'
  | 'signIn'
  | 'resend'
  | 'disconnect'
  | 'open'
  | 'openFolder'
  | 'share';

/** The error table's action names, as row actions. */
export const ERROR_ACTION_KIND: Record<DebridErrorAction, DebridRowActionKind> = {
  signInAgain: 'signIn',
  tryAgain: 'retry',
  downloadWithMaglev: 'maglev',
  remove: 'remove',
  disconnect: 'disconnect',
  sendAgain: 'resend',
};

/** `onService`: a copy Maglev can't call its own is on the account, so there is nothing left to send. */
export function debridActionLabel(kind: DebridRowActionKind, service: DebridService, onService = false): string {
  switch (kind) {
    case 'fetch':
      return onService ? `等待 ${DEBRID_NAMES[service]}` : `在 ${DEBRID_NAMES[service]} 上获取`;
    case 'maglev':
      return '直接下载';
    case 'remove':
      return 'Remove';
    case 'retry':
      return '重试';
    case 'chooseFiles':
      return '选择文件';
    case 'downloadAll':
      return '全部下载';
    case 'pause':
      return '暂停';
    case 'resume':
      return '继续';
    case 'signIn':
      return '重新登录';
    case 'resend':
      return '重新发送';
    case 'disconnect':
      return '断开连接';
    case 'open':
      return '打开';
    case 'openFolder':
      return '打开文件夹';
    case 'share':
      return '分享';
  }
}

/** The status line of a row, one phrase per phase (the error table has the rest). */
export const debridRowCopy = {
  removeChanged: '此传输已更改。请重新选择它。',
  removePartial: "已移除任务。无法确认文件清理结果。",
  removeJobStayed: "任务仍在传输列表中。其部分下载已被移除。",
  removeJobStayedUnconfirmed: "任务仍在传输列表中。无法确认其部分下载的清理结果。",
  via: (service: DebridService) => `via ${DEBRID_NAMES[service]}`,
  checking: (service: DebridService) => `Checking ${DEBRID_NAMES[service]}`,
  adding: (service: DebridService) => `正在发送到 ${DEBRID_NAMES[service]}`,
  /** A create got no answer. Maglev looks for the torrent once the service had time to finish it. */
  addCheck: (service: DebridService, atMs: number, nowMs: number) =>
    `正在等待 ${DEBRID_NAMES[service]} 的回复。将在 ${Math.max(1, Math.ceil((atMs - nowMs) / 60_000))} 分钟后检查。`,
  /** Removed while the request was still out: its answer says what there is to remove. */
  waitingForAnswer: (service: DebridService) => `等待 ${DEBRID_NAMES[service]} 回应后再移除`,
  waitingForAnswerNotice: (service: DebridService) => `等待 ${DEBRID_NAMES[service]} 回应后再移除。`,
  ask: (service: DebridService, onService = false) =>
    onService ? `${DEBRID_NAMES[service]} 已收到此项，但尚未就绪` : `${DEBRID_NAMES[service]} 还没有此项`,
  limit: (service: DebridService) => `你的 ${DEBRID_NAMES[service]} 账号已满`,
  fetching: (service: DebridService) => `${DEBRID_NAMES[service]} 正在获取`,
  noPeers: (service: DebridService) => `${DEBRID_NAMES[service]} 暂时找不到人做种`,
  /** A torrent that was already on the account waits for its owner to pick the files there. Maglev doesn't pick for them. */
  chooseOnService: (service: DebridService) => `请先在 ${DEBRID_NAMES[service]} 上选择文件`,
  choose: (service: DebridService) => `已在 ${DEBRID_NAMES[service]} 就绪 · 选择文件`,
  ready: (service: DebridService) => `正在从 ${DEBRID_NAMES[service]} 获取链接`,
  freshLink: (service: DebridService | null) => (service ? `正在从 ${DEBRID_NAMES[service]} 获取新链接` : '正在获取新链接'),
  signIn: (service: DebridService) => `请重新登录 ${DEBRID_NAMES[service]}`,
  failed: (service: DebridService) => `${DEBRID_NAMES[service]} 无法获取此项`,
  removing: (service: DebridService) => `正在从 ${DEBRID_NAMES[service]} 移除`,
  done: '已下载',
  paused: '已暂停',
  /** The phone is offline: the transfer waits for its link to come back, nothing is wrong. */
  offline: '等待连接',
  /** "TorBox isn't answering. Trying again in 2 min." `retryAtMs` is the next try; whole minutes, at least 1. */
  notAnswering: (service: DebridService, retryAtMs: number | null, nowMs: number) => {
    const n = DEBRID_NAMES[service];
    if (retryAtMs == null) return `${n} 无响应`;
    const mins = Math.max(1, Math.ceil((retryAtMs - nowMs) / 60_000));
    return `${n} 无响应。将在 ${mins} 分钟后重试。`;
  },
};

/** The detail screen. */
export const debridDetailCopy = {
  /** Before the engine's first list after a cold start (a notification tap): the job may well be there. */
  loading: 'Loading…',
  missingTitle: '此传输已不存在',
  missingBody: '它可能已被移除。',
  back: '返回传输',
  filesHeading: '文件',
  noFiles: '服务收到种子后就会显示文件列表。',
  askBody: (service: DebridService, direct = true, onService = false) => onService
    ? `此种子已在你的 ${DEBRID_NAMES[service]} 账号上，Maglev 不会改动它。请等待 ${DEBRID_NAMES[service]} 获取它${direct ? '，或直接从做种的人那里下载' : ''}。`
    : `${DEBRID_NAMES[service]} 可以帮你获取它，这会占用你在那里一个活动下载。${direct ? ' 或者直接从做种的人那里下载。' : ''}`,
  moreFiles: '下载更多文件',
  moreHint: '只列出你尚未选择的文件。之前的下载保持不变。',
  manageCopy: (service: DebridService) => `管理 ${DEBRID_NAMES[service]} 上的文件`,
  chooseHint: '选择要下载的内容。其余内容会留在服务上。',
  chooseStart: (count: number, bytes: string) => (count === 0 ? '请选择要开始的文件' : `开始下载 · ${bytes}`),
  copyMagnet: '复制磁力链接',
  magnetCopied: '已复制磁力链接',
  magnetFailed: "无法复制磁力链接",
  removeTitle: '移除此传输？',
  removeAlso: (service: DebridService) => `如果账号匹配，Maglev 还会尝试从 ${DEBRID_NAMES[service]} 移除它。`,
  /** The torrent was already on the service before Maglev sent it, so Remove leaves that copy alone. */
  removeStays: (service: DebridService) => `Maglev 不会改动 ${DEBRID_NAMES[service]} 上已有的副本。`,
  removeKeep: '移除（保留文件）',
  removeDelete: '移除并删除文件',
  checkCopies: (service: DebridService) => `已取消的传输可能仍在 ${DEBRID_NAMES[service]} 上。`,
  stillOnService: (service: DebridService) =>
    service === 'premiumize' ? '传输或文件可能仍在 Premiumize 上。请检查你的账户。' : `副本可能仍在 ${DEBRID_NAMES[service]} 上。请检查你使用的账户。`,
  openService: (service: DebridService) => `Open ${DEBRID_NAMES[service]}`,
  archives: (n: number, ext: string) => `已按原样保存：${n} ${ext} ${n === 1 ? 'file' : 'files'}.`,
  fileSkipped: '未下载',
  fileWaiting: '等待链接',
  handedToMaglev: '正在直接下载。',
  handedMayStay: (service: DebridService) => `正在直接下载。副本可能留在 ${DEBRID_NAMES[service]} 上。`,
  actionFailed: "无法完成该操作。请重试。",
  viaLine: (service: DebridService) => `via ${DEBRID_NAMES[service]}`,
};

/**
 * The line on the Remove sheet about the service's copy: a torrent Maglev put there comes off again (until the job is
 * over); one that was already there stays. Null when an older engine did not say, or nothing is left to say.
 */
export function debridRemoveNote(job: { service: DebridService; phase: string; addedByMaglev?: boolean; retainedSelection?: boolean; onService?: boolean }): string | null {
  if (job.retainedSelection) return `副本会留在 ${DEBRID_NAMES[job.service]} 上。`;
  if (job.service === 'premiumize') {
    if (job.phase === 'done') return null;
    if (job.addedByMaglev) {
      return 'Maglev 会尝试移除该传输。云端文件和文件夹会留在 Premiumize 上。';
    }
    if (job.phase === 'failed' || job.phase === 'adding' || job.addedByMaglev == null) {
      return '请在 Premiumize 上查看传输。如果无法确认是谁添加的，Maglev 会把它留在那里。';
    }
    return null;
  }
  if (job.addedByMaglev === true) return job.phase !== 'done' ? debridDetailCopy.removeAlso(job.service) : null;
  if (job.addedByMaglev === false) {
    // Nothing was sent yet, so there is nothing to say about a copy.
    if (job.onService === false) return null;
    return debridDetailCopy.removeStays(job.service);
  }
  return null;
}

/** Service sites the detail screen can open ("It's still on TorBox"). Plain pages, no account data. */
export const DEBRID_SITES: Record<DebridService, string> = {
  torbox: 'https://torbox.app',
  alldebrid: 'https://alldebrid.com',
  realdebrid: 'https://real-debrid.com',
  offcloud: 'https://offcloud.com',
  premiumize: 'https://www.premiumize.me',
};

/** What a failed call says: the error table's title for a debrid code, else the plain "couldn't do that". Never the engine's own text. */
export function debridFailText(code: string | undefined, service: DebridService): string {
  return code && isDebridCode(code) ? debridErrorCopy(code, service).title : debridDetailCopy.actionFailed;
}
