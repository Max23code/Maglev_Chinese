/**
 * Words for Settings → Debrid services and its account sheet.
 * Service names come from the one table in utils/debridCopy.ts; the "code" a service shows is a PIN on AllDebrid.
 */
export const debridSettingsCopy = {
  rowTitle: 'Debrid 服务',
  pageTitle: 'Debrid 服务',
  hubOff: '关闭',
  hubSignIn: '重新登录',
  intro:
    '付费服务：代你下载种子，再通过高速链接把文件传给你。可选。',
  servicesHeader: '服务',
  notConnected: '未连接',
  signedOut: '已退出登录 · 重新登录',
  /** After an update, Maglev asks the service once whose saved key this is. */
  checkingAccount: '正在检查你的账号',
  connectedAs: (name: string | null, plan: string | null) => ['已连接', name ? `as ${name}` : null].filter(Boolean).join(' ') + (plan ? ` · ${plan}` : ''),
  planFree: '免费套餐',
  planTrial: '试用',
  planPremium: '高级套餐',
  premiumUntil: (date: string) => `高级套餐有效期至 ${date}`,
  addingHeader: '添加种子',
  useDebridTitle: '使用 Debrid',
  useDebridSubtitle: '添加种子时显示「直接」或「Debrid」。',
  defaultTitle: '新种子的默认方式',
  defaultCaption: '添加种子时默认选中此项。每次都可以更改。',
  defaultPrivacy: "使用 Debrid 时，磁力链接不会通过节点查找。",
  /** The two segments of the one-line choice (Add torrent and this page) and the words under it. */
  directLabel: '直接',
  debridLabel: (service: string) => `Debrid · ${service}`,
  directCaption: '从分享者处下载',
  debridCaption: (service: string) => `由 ${service} 获取，然后保存到你的手机`,
  /** The fallback button and the "If the service doesn't have it" option. */
  downloadDirectly: '直接下载',
  notCachedTitle: "如果服务没有该文件",
  notCachedCaption: "获取会占用你账号的一个活动下载。",
  notCachedAsk: '询问',
  notCachedFetch: '在那里获取',
  notCachedMaglev: '直接下载',
  removeDoneTitle: '下载后从服务中移除',
  removeDoneSubtitle: "尝试移除保存文件后 Maglev 添加的传输项。此项不适用于 Premiumize。Premiumize 会保留云文件和文件夹。关闭它可在以后选择更多文件。",
  seesNote: '该服务能看到你发给它的每个种子，以及你的 IP 地址。节点看到的是该服务，而不是你。',
  bannerTitle: (service: string) => `${service} 已将你登出`,
  bannerBody: '请重新登录以继续传输。',
  bannerAction: '重新登录',
  /** Under the Services card. Every service is Experimental. */
  experimentalNote: '实验性功能。每一项都需要付费方案，且并非每个账号都能用。',
  /** Under a TorBox row on its Free plan. The account stays connected. */
  torboxFreeNote: "TorBox 免费版在应用中不可用，付费方案可以。",
} as const;

/** One account sheet. `code` is "code" for TorBox and Real-Debrid, "PIN" for AllDebrid; Offcloud and Premiumize use pasted keys. */
export const debridSheetCopy = {
  limits: (used?: number | null, points?: number | null) =>
    [
      used == null ? null : `公平使用已用 ${Math.round(used * 100)}%`,
      points == null ? null : `${points} 加速点${points === 1 ? '' : 's'}`,
    ].filter(Boolean).join(' · '),
  connectTitle: (service: string) => `Connect ${service}`,
  connectBody: (service: string) => `在 ${service} 网站上登录，或粘贴你的 API 密钥。`,
  /** For a service with no sign-in on its website (Offcloud). */
  connectBodyKeyOnly: (service: string) => `粘贴你的 ${service} API 密钥。`,
  experimental: (service: string) =>
    `实验性功能：需要付费的 ${service} 方案，且并非每个账号都能用。请在 GitHub 上告诉我们使用情况。`,
  /** The sheet's title already names the service. */
  signInButton: (_service: string) => '登录',
  pasteKeyButton: '粘贴 API 密钥',
  signedOutBody: (service: string) => `${service} 已将你登出。请重新登录以继续传输。`,
  openBody: (service: string, word: string) => `打开 ${service} 并输入这个${word}。`,
  codeWord: { torbox: 'code', alldebrid: 'PIN', realdebrid: 'code', offcloud: 'code', premiumize: 'code' },
  /** A long name doesn't fit beside Back. */
  openButton: (service: string) => (service.length > 8 ? '打开网站' : `Open ${service}`),
  copyButton: (word: string) => `Copy ${word}`,
  copied: (word: string) => (word === 'PIN' ? '已复制 PIN。' : '已复制代码。'),
  copyFailed: "复制失败。请选中文本后复制。",
  openFailed: (service: string) => `无法打开 ${service}。请复制代码后自行打开。`,
  footer: (minutes: number) => `该代码有效期为 ${minutes} 分钟。`,
  footerPin: 'PIN 有效期为 10 分钟。',
  expired: (word: string) => `该${word}已过期。`,
  newCode: (word: string) => `获取新的${word}`,
  denied: (service: string) => `已在 ${service} 上取消登录。`,
  tryAgain: '重试',
  noNetwork: (service: string) => `无法连接 ${service}。请检查网络。`,
  waiting: '正在等待你确认…',
  keyLabel: 'API 密钥',
  keyHelp: {
    torbox: '在 TorBox 的「设置 → API 密钥」中可以找到。',
    alldebrid: '可在 alldebrid.com/apikeys 找到。',
    realdebrid: '你的专属 API 令牌可在 real-debrid.com/apitoken 找到。',
    offcloud: '在 Offcloud 的「账户 → API 密钥」中可以找到。',
    premiumize: '在 Premiumize 的「账户 → API 密钥」中可以找到。',
  },
  connect: '连接',
  keyRefused: (service: string) => `${service} 不接受此密钥。`,
  back: '返回',
  close: '关闭',
  connected: (service: string) => `已连接到 ${service}。`,
  checkingBody: (service: string) => `Maglev 正在检查你的 ${service} 账号。在它回应之前，你的传输会等待。`,
  checkAgain: '重新检查',
  signInAgain: '重新登录',
  linesName: (name: string) => `已连接为 ${name}`,
  linesPlan: (plan: string) => `Plan: ${plan}`,
  disconnect: '断开连接',
  disconnectTitle: (service: string) => `Disconnect ${service}?`,
  disconnectBody: (service: string) => `Maglev 会忘记你的密钥。已在 ${service} 上的种子仍留在你的 ${service} 账号中。`,
  disconnectJobs: (n: number, service: string) =>
    `${n === 1 ? '1 transfer using' : `${n} transfers using`} ${service} 将停止。其未完成的文件会留在你的下载中，不会删除任何内容。`,
  cancel: '取消',
  disconnected: (service: string) => `已从 ${service} 断开连接。`,
  stopped: (n: number, service: string) => `已在 ${service} 上停止 ${n === 1 ? '1 transfer' : `${n} transfers`}。`,
  disconnectFailed: "无法断开连接。请重试。",
} as const;
