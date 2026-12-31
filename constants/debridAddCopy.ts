import { debridSettingsCopy } from './debridSettingsCopy';

/**
 * Words for the "Download with" choice on Add torrent. Service names come from the one table in utils/debridCopy.ts.
 * Kept apart from the Settings and Transfers words so the three screens can change without touching each other.
 */
export const debridAddCopy = {
  directLabel: debridSettingsCopy.directLabel,
  debridLabel: debridSettingsCopy.debridLabel,
  /** The caption under the one-line choice: it follows what is picked. */
  directCaption: debridSettingsCopy.directCaption,
  debridCaption: debridSettingsCopy.debridCaption,
  choiceLabel: '下载方式',
  serviceSheetTitle: 'Debrid 服务',
  chooseService: '选择服务',
  checking: (service: string) => `Checking ${service}`,
  ready: (service: string) => `${service} 已就绪`,
  checkFailed: (service: string) => `无法检查 ${service}`,
  willCheck: (service: string) => `${service} 会检查是否有这个文件。`,
  notThereTitle: (service: string) => `${service} 还没有这个文件`,
  notThereBody: (service: string) =>
    `${service} 可以为你获取它，这会占用你在该服务的一个活动下载。也可以直接从分享者处下载。`,
  fetchIt: (service: string) => `在 ${service} 上获取`,
  sendTo: (service: string) => `发送到 ${service}`,
  /** The preview's main button once the service has the files. */
  download: '下载',
  sent: (service: string) => `已发送到 ${service}。`,
  useMaglev: (service: string) => `${service} 没有这个文件，正在直接下载。`,
  /** A torrent that goes back to the queue: only a direct download can wait there. */
  queueNeedsDirect: `只有直接下载才能在队列中等待。请选择上面的 ${debridSettingsCopy.directLabel}。`,
  sizeUnknown: (service: string) => `在 ${service} 拥有它之前，大小未知`,
  fileOnly: (service: string) => `${service} 暂时无法接收 .torrent 文件，请改为直接下载。`,
  sendFailed: (service: string) => `无法将此内容发送到 ${service}。`,
  alreadyThere: '此种子已在传输中。',
  /** The saved default service is signed out: Add torrent waits instead of reading the magnet from peers. */
  signInAgainTitle: (service: string) => `${service} 需要你重新登录`,
  /** Maglev is still asking the service about the saved account. The screen goes on by itself once it answers. */
  checkingAccountTitle: (service: string) => `正在检查你的 ${service} 账号`,
  checkingAccountBody: (service: string) => `此种子正在等待 ${service} 回应。你也可以直接下载。`,
  /** To Settings, where a check the service could not settle can be made again. */
  openAccount: (service: string) => `打开 ${service} 设置`,
  /** The accounts could not be read, so Maglev can't tell whether the default service works. */
  unreadableTitle: (service: string) => `无法加载你的 ${service} 账号`,
  blockedBody: (service: string) => `种子已设置为使用 ${service} 下载。请登录以继续使用，或直接下载这个种子。`,
  signIn: '登录',
  downloadDirectly: debridSettingsCopy.downloadDirectly,
} as const;
