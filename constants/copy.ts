import type { QueueNoun } from '../utils/videoPlaylist.ts';
import { sizeLabel } from './format.ts';

/**
 * One voice for notices, banners and empty states. Every string a notice, banner or empty state
 * shows lives here, grouped by screen, so scripts/test-copy-voice.js can lint them all.
 * (Native error messages, assistant output and the assistant system prompt are out of scope.)
 *
 * Voice
 *   - Plain, calm, second person. Sentence case. No "!", "Successfully", "Oops", "Uh oh",
 *     "Error:", emoji, ALL CAPS words (acronyms such as VPN, URL, RSS are fine) or ellipses.
 *   - Contractions: "Couldn't", "Can't". Never "Could not", "Cannot", "Please", or a sentence that starts "Unable to" or "Failed to".
 *
 * Notices (toasts)
 *   - Say what happened in the past tense, or what is true now. At most 12 words. Ends with a period.
 *   - An error names the cause in plain words. When the user can do something, the notice carries an
 *     action (Undo, Retry, Open settings), matching AGENTS.md rule 8 (errors) and components/detail/errorActions.ts.
 *     Do not repeat that mapping here.
 *
 * Banners
 *   - A title of at most 8 words with no period, then an optional body of at most 16 words that ends
 *     with a period. At most one action.
 *
 * Empty states
 *   - A title saying what is empty: at most 5 words, no period.
 *   - One line saying how to fill it: at most 16 words, ends with a period.
 *   - At most one primary action. The same structure on every screen.
 *   - A body that comes from the engine at run time (an error message) is passed in by the screen.
 *
 * Glossary: the same word for the same thing everywhere.
 *   - transfer: any item in the Transfers list. The tab, filters and bulk actions say "transfers".
 *   - torrent: an item added from a magnet link or a .torrent file ("Add torrent", the torrent screen).
 *   - download: an item added from a web link ("Add download"), and the act of downloading.
 *   - magnet link: never "magnet URL". folder: never "directory" or "path".
 *   - source: a place Search looks in. Never "provider" or "indexer" on screen.
 *   Known outliers left alone because they come from outside this file: native error messages
 *   ("already in your list") and the assistant ("Already in your downloads").
 */

export const glossary = {
  transfer: { use: 'transfer', avoid: [/\byour list\b/i, /\bqueue item\b/i] },
  torrent: { use: 'torrent', avoid: [/\btorrent url\b/i] },
  magnet: { use: 'magnet link', avoid: [/\bmagnet url\b/i] },
  folder: { use: 'folder', avoid: [/\bdirectory\b/i, /\bfile path\b/i] },
  source: { use: 'source', avoid: [/\bprovider\b/i, /\bindexer\b/i] },
} as const;

/** Words that may be written in capitals. */
export const ACRONYMS = ['VPN', 'URL', 'RSS', 'SD', 'DHT', 'IP', 'ID', 'USB', 'UI', 'OK', 'API', 'VLC', 'HTTP', 'HTTPS', 'UPnP'] as const;

/** Capitalised words that may appear mid-sentence. */
export const PROPER_WORDS = ['Maglev', "Maglev's", 'Android', 'Transfers', 'Wi-Fi', 'Atom', 'Settings', 'Search', 'Feeds', 'Undo', 'Retry', 'Install', 'Remove'] as const;

const toName = (s: string | number) => String(s);

// ---------------------------------------------------------------------------------------------
// Notices
// ---------------------------------------------------------------------------------------------
export const notices = {
  statsForgotten: '已清除统计历史记录。',
  statsForgetFailed: "无法清除统计历史记录。请重试。",
  statsTicketFailed: "无法分享小票。请重试。",
  /** Used by more than one screen. */
  common: {
    retryFailed: "无法重试。",
  },
  /** Inline errors set by a screen and shown in a banner or sheet. */
  inline: {
    notTorrentFile: "这不是 .torrent 文件。",
    openFileFailed: "无法打开该文件。",
    clipboardEmpty: '剪贴板是空的。',
    clipboardNoLink: "你复制的内容不是链接。",
    startDownloadFailed: "无法开始此下载。",
    transfersNotChecked: "无法检查传输。",
    folderPickerFailed: "无法打开文件夹选择器。请重试。",
    defaultFolderFailed: "无法重置下载文件夹。请重试。",
    folderNotDirect: "无法保持对此文件夹的访问权限。请重新选择或另选一个。",
    storageRefused: '存储权限被拒绝。文件将改为保存在应用存储中。',
    readFileFailed: "无法读取该文件。请另选一个。",
    removeTorrentFailed: "无法移除这个种子。请重试。",
    shareFailed: "无法分享。请重试。",
    resumeFailed: "无法继续该种子。",
    streamFailed: "无法开始串流。",
    noPlayer: '未找到视频播放器。请安装 VLC 或其他播放器。',
    readInfoFailed: "无法读取种子信息。",
    apiKeyFailed: "无法在此设备上保存 API 密钥。请重试。",
  },
  /** context/EngineContext.tsx */
  engine: {
    removed: (name: string | number) => `Removed ${toName(name)}.`,
    removedMany: (count: string | number) => `已移除 ${toName(count)} 个传输。`,
    removeFailed: (name: string | number) => `无法移除 ${toName(name)}。请重试。`,
    removeFailedMany: (count: string | number) => `无法移除 ${toName(count)} 个传输。请重试。`,
    /** A finished file couldn't be moved into the chosen folder (deleted, say). It stays in app storage. */
    copyFailed: "无法保存到你的文件夹。",
    pauseFailed: (label: string | number) => `无法暂停 ${toName(label)}。请重试。`,
    resumeFailed: (label: string | number) => `无法继续 ${toName(label)}。请重试。`,
    pauseAllFailed: "无法全部暂停。请重试。",
    resumeAllFailed: "无法全部继续。请重试。",
    /** A resume the engine held as Storage full because the room for what is left isn't there. */
    resumeNoSpace: '空间不足，无法继续。请腾出空间。',
    /** A Retry the engine held as Storage full the same way. */
    retryNoSpace: '空间不足，无法重试。请腾出空间。',
    /** Held the same way, but it alone would fit: the downloads already writing on that storage take the room. */
    resumeNoSpaceOthers: '其他下载需要这部分空间。请暂停一个或腾出空间。',
    downloadActionFailed: (verb: string | number) => `无法${toName(verb)}。请重试。`,
  },
  /** Multi-select actions on Transfers. */
  bulk: {
    removed: (count: string | number) => `Removed ${toName(count)}.`,
    unconfirmedFiles: (count: string | number) => `无法确认 ${toName(count)} 的文件清理。`,
    unconfirmedRemoval: (count: number) => count === 1
      ? "无法确认移除。请先检查传输再重试。"
      : `无法确认 ${toName(count)} 项移除。请先检查传输再重试。`,
    someFailed: (done: string | number, failed: string | number, verb: string | number) =>
      `已${toName(verb)} ${toName(done)}。未能完成 ${toName(failed)}。`,
    allFailed: (failed: string | number, verb: string | number) => `未能${toName(verb)} ${toName(failed)}。`,
  },
  /** app/(tabs)/search.tsx */
  search: {
    noTracker: "该源未提供追踪器。",
    insecureLink: "此链接不安全，Maglev 不会下载它。",
    following: (title: string | number) => `Following ${toName(title)}.`,
    alreadyFollowing: (title: string | number) => `已在关注 ${toName(title)}。`,
    pageCheck: (source: string | number) => `${toName(source)} 需要验证。请在浏览器中打开结果。`,
  },
  /** An add from Search or Feeds that didn't go through (utils/addErrorNotice.ts). */
  addError: {
    duplicate: '已在传输中。',
    badLink: '该链接不是有效的种子。',
    failed: "无法添加种子。",
    tryAgain: '请稍后重试。',
  },
  browser: {
    popup: '已拦截一个弹窗。',
    scheme: '已拦截一个会打开其他应用的链接。',
    permission: '已拦截对摄像头、麦克风或位置的请求。',
    drm: "此视频受保护，Maglev 无法保存。",
    /** Copying a file the page built itself (a Download or Export button). */
    fileBusy: '正在从页面获取文件。',
    interruptedDownload: '页面中断了下载。',
    retryExpired: '请在页面上再次点按该文件。',
    fileFailed: "无法从此页面保存该文件。",
    fileTooBig: '此文件太大，无法从页面保存。',
    fileNoSpace: "空间不足，无法保存此文件。",
    linkCopied: '链接已复制。',
    linkCopyFailed: "无法复制链接。",
    /** A refused file of a private tab, when no sign-in could go with it (components/browser/privateRefusal.ts). */
    privateRefusal: {
      closed: '该无痕会话已结束。请打开页面并重新登录。',
      none: '此链接按无痕方式处理，因此未携带登录信息。',
    },
    addedToTransfers: '已添加到传输。',
    /** The app was closed while a big batch was still being added. */
    batchUnfinished: (n: number) => `${n} ${n === 1 ? '个文件' : '个文件'}在 Maglev 关闭前未添加。`,
    /** The summary after a batch. `duplicate` is files already in Transfers. `queued`: the batch was added with Add to queue. */
    batchDone: (added: string | number, duplicate: string | number, failed: string | number, queued = false) => {
      const a = Number(added);
      const d = Number(duplicate);
      const f = Number(failed);
      if (a === 0 && d === 0) return `无法添加 ${f} ${f === 1 ? '个文件' : '个文件'}。`;
      return [a > 0 ? (queued ? `${a} ${a === 1 ? '个文件' : '个文件'}已加入队列。` : `Added ${a}.`) : '', d > 0 ? `${d} 项已在传输中。` : '', f > 0 ? `${f} failed.` : ''].filter(Boolean).join(' ');
    },
    adsAllowed: (site: string | number) => `已对 ${toName(site)} 关闭拦截。`,
    adsBlocked: (site: string | number) => `已对 ${toName(site)} 开启拦截。`,
    listAddressAdded: '已添加列表地址。',
    dataCleared: '已清除浏览数据。',
    dataClearFailed: "无法清除浏览数据。",
    historyCleared: '已清除历史记录。',
    historyClearFailed: "无法清除历史记录。",
    historyRemoved: '已从历史记录中移除。',
    historyHostRemoved: (count: string | number, host: string | number) =>
      `已从 ${toName(host)} 移除 ${toName(count)} ${Number(count) === 1 ? '个页面' : '个页面'}。`,
    historyRemoveFailed: "无法移除该页面。",
    historyRestoreFailed: "无法恢复它。",
    /** Filter list update errors, keyed by the native error code. Blocking always keeps the lists in use. */
    listError: {
      BLOCKED: '已被你的网络设置拦截。',
      INVALID_STATE: '拦截正忙。请稍后重试。',
      NO_WEBVIEW: "此手机无法打开浏览器，因此不会使用其列表。",
      OTHER: "无法更新列表。拦截仍使用手机上的副本。",
    },
  },
  addDownload: {
    duplicate: '此链接已在传输中。',
    /** Shown on Add a link above the name of the finished download that has the same link. */
    alreadyDownloaded: '你已经下载过它。',
  },
  addTorrent: {
    addedWaiting: '已添加。详情到达后即可选择文件。',
    otherTorrent: "该源的文件属于另一个种子。请换一个结果。",
    repaired: '种子详情已恢复。',
    addFailed: '出了点问题，请重试。',
  },
  detail: {
    keepOneFile: '至少保留一个文件。',
    skippedSome: (n: number | string) => `已跳过 ${n} ${Number(n) === 1 ? 'file' : 'files'}。已完成的文件无法跳过，请使用移除。`,
    finishedCantSkip: "已完成的文件无法跳过。请使用移除来删除它们。",
    priorityFailed: "无法更改文件优先级。",
    lookingForPeers: '正在寻找更多节点。',
    retryIn: (seconds: string | number) => `请在 ${toName(seconds)} 秒后重试。`,
    peersFailed: "无法请求更多节点。",
    magnetCopied: '已复制磁力链接。',
    magnetCopyFailed: "无法复制磁力链接。",
    magnetShareFailed: "无法分享磁力链接。",
    torrentSaveFailed: "无法保存 .torrent 文件。",
    limitFailed: "无法更改速度限制。",
    stopWhenDoneFailed: "无法更改此种子的分享设置。",
    moving: '正在移动文件。',
    checking: '正在检查文件。',
    openFolderFailed: "无法打开文件夹。",
    stateFailed: "无法更改种子状态。",
    resumedToStream: '已恢复播放。',
  },
  storage: {
    folderUpdated: '下载文件夹已更新。',
    defaultFolderRestored: '正在使用默认下载文件夹。',
    /** After Delete files, when some couldn't be shown to be Maglev's or couldn't be deleted. */
    filesStayed: (n: number | string, folder: string) =>
      Number(n) === 1 ? `1 个文件留在 ${toName(folder)}。请在文件管理器中删除。` : `${n} 个文件留在 ${toName(folder)}。请在文件管理器中删除。`,
  },
} as const;

// ---------------------------------------------------------------------------------------------
// Banners (inline notices with a title, an optional body and at most one action)
// ---------------------------------------------------------------------------------------------
export const banners = {
  settings: {
    notificationsOff: { title: '通知已关闭', body: '下载可能会在后台停止。' },
    batteryRestricted: { title: '电池限制可能会停止下载' },
    legacyStorageDenied: { title: '存储权限被拒绝', body: '文件改为保存在应用存储中。' },
  },
  storage: {
    folderAccessLost: { title: '文件夹访问权限已丢失', body: 'Maglev 无法再写入你选择的文件夹。' },
    appStorageFallback: { title: '文件保存在应用存储中', body: '选择文件夹，把它们保存到文件管理器可见的位置。' },
  },
  browser: {
    installer: { title: '这是一个应用安装包', body: '只有信任该站点时再下载。' },
    sslRefused: { title: "无法安全打开此页面", body: "该站点的证书不受信任，Maglev 已停止。" },
    localRefused: { title: '已拦截网络中的一台设备', body: "网页无法带你去那里。如果信任该地址，请自行输入。" },
    streamProtected: { title: '此视频受保护' },
    streamLive: { title: '这是直播流' },
    streamUnsupported: { title: "Maglev 无法保存此类流" },
    streamFailed: { title: "无法读取此流" },
  },
  addDownload: {
    notEnoughSpace: { title: '空间不足', body: '请释放一些存储空间，然后重试。' },
  },
  addTorrent: {
    addFailed: { title: "无法添加此种子" },
  },
  feeds: {
    loadFailed: (name: string | number) => ({ title: `无法加载 ${toName(name)}` }),
  },
  transfers: {
    magnetInClipboard: { title: '添加你复制的磁力链接？' },
    torrentLinkInClipboard: { title: '添加你复制的种子链接？' },
    linkInClipboard: { title: '添加你复制的链接？' },
  },
  detail: {
    updatesPaused: { title: '更新已暂停' },
    // A magnet that has found no one to ask for its file list after a couple of minutes.
    noMetadata: {
      title: '还没有人发送文件列表',
      body: "部分列表已不再共享。站点的页面或 .torrent 文件也许还能用。",
      openPage: '打开页面',
      tryTorrent: '试试 .torrent',
    },
    torrentProblem: { title: '此种子有问题' },
    deleteFailed: { title: "无法删除" },
    removeFailed: { title: "无法移除" },
    shareFailed: { title: "无法分享" },
    actionFailed: { title: "无法执行此操作" },
    moveFailed: { title: "无法移动" },
  },
  sources: {
    unsafe: { title: '不安全的源' },
  },
} as const;

// ---------------------------------------------------------------------------------------------
// Empty states: a title (what is empty) and a body (how to fill it)
// ---------------------------------------------------------------------------------------------
/** Prompt shown when switched-off sources could have answered. */
export const SEARCH_TURN_ON_MORE = '开启更多源';
/** The button on the idle Search screen that opens Settings → Search sources. */
export const SEARCH_ADD_SOURCES = '添加源';
/** A source that refused a search right after you passed its check, in Search and in Settings → Search sources. */
export const refusedSourceCopy = {
  line: (source: string | number): string => `${toName(source)} 在检查后仍然拒绝 Maglev。你可以在浏览器中搜索它。`,
  open: (source: string | number): string => `Open ${toName(source)}`,
  dismiss: (source: string | number): string => `隐藏关于 ${toName(source)} 的这条提示`,
  /** The short reason in the list of sources that did not answer. */
  reason: '检查后拒绝 Maglev',
};
/** In Settings → Search sources, after a check was passed. */
export const sourceCheckCopy = {
  tap: '点按 ? 可打开一次该站点',
  asking: '正在询问源…',
  answered: (source: string | number): string => `${toName(source)} answered`,
  noAnswer: "已通过，但源没有响应。点按 ? 重试。",
  /** In the check itself, after a minute on a page that shows no check. */
  noCheck: (source: string | number): string => `此页面没有检查？请重试，或在浏览器中搜索 ${toName(source)}。`,
  /** Under "Clear robot-check passes". A source that refuses Maglev leaves no pass, only the refusal to forget. */
  clear: (sites: number): string => `清除 ${sites === 0 ? 'which sources refused Maglev' : `the checks you passed on ${sites} ${sites === 1 ? 'site' : 'sites'}`}。之后会再次询问你。`,
};
export const offSourcesSentence = (k: number): string => (k === 1 ? '还有 1 个源已关闭。' : `还有 ${k} 个源已关闭。`);

/** The button on empty.engineStuck, on the waiting screen and over the saved list. */
export const RESTART_MAGLEV = '重启 Maglev';

export const empty = {
  settingsFeedRules: { title: '还没有规则', body: '规则用于挑选要下载的新条目。' },
  settingsFeedRulesNoFeeds: { title: '未关注任何订阅源', body: '请先在订阅中添加订阅源，然后在这里创建规则。' },
  settingsScheduleRules: { title: '还没有规则', body: '添加一条，在特定时间暂停或限制速度。' },
  settingsSourcesNoneOn: { title: '没有开启的源', body: '在下方开启一个源。' },
  settingsSourcesNoneCover: (category: string) => ({ title: '没有覆盖此项的源', body: `已开启的源都不覆盖 ${category}。` }),
  statsCargo: { title: '这里没有已完成项', body: '此范围内的已完成下载会按来源显示在这里。' },
  statsSites: { title: '还没有站点', body: '来自视频站点、链接和浏览器的下载会在这里显示其站点。种子没有站点。' },
  statsQuality: { title: '还没有站点下载', body: '从视频站点下载时选择清晰度，这里就会显示。' },
  statsSpeed: { title: '下载量还不够', body: '完成 5 次下载后，这里会显示你最忙的一天和时段。' },
  statsBlocker: { title: '尚未拦截任何内容', body: '在浏览器中打开页面，被拦截的广告和跟踪器就会显示在这里。' },
  statsStreak: { title: '还没有连续记录', body: '今天完成一次下载即可开始。' },
  statsAll: { title: '还没有下载任何内容', body: '下载一些东西，你的第一座建筑就会出现在这里。' },
  transfers: {
    none: { title: '没有正在下载的内容', body: '粘贴视频、文件、磁力或种子的链接，或者去找点东西。' },
    /** Under the finder tiles: the Share route, which the screen's buttons don't cover. */
    shareHint: '在其他应用中点按「分享」，然后选 Maglev。',
    noMatch: { title: '没有匹配的传输', body: '换个搜索词试试。' },
    noneInFilter: (filter: string | number) => ({
      title: `没有 ${toName(filter).toLowerCase()} 类的传输`,
      body: '选择其他筛选条件查看更多。',
    }),
  },
  search: {
    unavailable: { title: '搜索当前不可用', body: '请检查网络连接后重试。' },
    noSource: { title: '没有源覆盖此分类', body: '开启一个可搜索该分类的源。' },
    /** Every source is off, so no category (including All) can be searched. */
    noneOn: { title: '没有开启的源', body: '请在 设置 → 搜索源 中开启源。' },
    /** `canAdd`: some source is still off and can be turned on, so the body points at the Add sources button. */
    idle: (sources: number | string, canAdd = false) => ({
      title: `一次搜索 ${toName(sources)} ${Number(sources) === 1 ? 'source' : 'sources'}`,
      body: canAdd ? '添加更多源以获得更广的结果。点按输入框查看最近搜索。' : '点按输入框查看你的最近搜索。',
    }),
    noAnswer: { title: '没有源响应', body: '请检查网络连接或尝试其他源。' },
    /** `off`: the sources that are switched off and could have answered. */
    noResults: (query: string | number, off = 0) => ({
      title: '无结果',
      body: `没有匹配「${toName(query)}」的结果。试试更少的关键词或换个分类。${off > 0 ? ` ${offSourcesSentence(off)}` : ''}`,
    }),
  },
  feeds: {
    none: { title: '还没有订阅源', body: '关注一个订阅源，这里就会显示新发布。' },
    nothingNew: { title: '还没有新内容', body: '下拉以检查新发布。' },
  },
  addTorrent: {
    noFiles: { title: '没有列出文件', body: '此种子没有可选择的文件。' },
    noMatchingFiles: { title: '没有匹配的文件', body: '换个搜索词，或清除筛选。' },
    duplicate: { title: '已在「传输」中', body: '此种子已添加。' },
    timedOut: { title: "无法找到种子信息" },
    timedOutMagnet: '没有节点及时响应。请重试，或照常添加，Maglev 会继续寻找。',
    timedOutFile: '没有节点及时响应。',
    readFailed: { title: "无法读取此种子" },
    /** A .torrent another app handed over could not be read (Android only shares it for a moment): the picker is the way out. */
    fileUnreadable: { title: "无法读取此文件", body: '请重新选择。' },
  },
  addDownload: {
    waitingForNetwork: { title: '正在等待 Wi-Fi' },
    deviceOnNetwork: { title: '你网络中的一台设备' },
    badLink: { title: "无法使用此链接" },
  },
  detail: {
    notFound: { title: '未找到种子', body: '它可能已被移除。' },
    /** The page of a link download whose id is not in the list (removed, or a stale link). */
    downloadNotFound: { title: '未找到下载', body: '它可能已被移除。' },
    loadFailed: { title: "无法加载此种子" },
    noFiles: { title: '还没有文件', body: '种子获取元数据后会显示文件信息。' },
    noMatchingFiles: { title: '没有匹配的文件', body: '换个搜索词，或清除筛选。' },
    peersUnavailable: (connected: string | number) => ({
      title: "节点详情暂不可用",
      body: `已连接 ${toName(connected)} 个。列表稍后会补全。`,
    }),
    noPeers: { title: '没有已连接的节点', body: '种子运行时才会显示节点。' },
    noTrackers: { title: '没有追踪器', body: '没有追踪器也能找到节点。添加追踪器可寻找更多。' },  },
  browser: {
    start: { title: '还没有打开的页面', body: '在上方输入地址或搜索内容。' },
    crashed: { title: '此页面停止工作', body: '重新加载再试一次。' },
    noFiles: { title: '还没有发现文件', body: '播放视频或打开含文件的页面，Maglev 会把找到的内容列在这里。' },
    noAllowedSites: { title: '没有允许的站点', body: '关闭了拦截的站点会显示在这里。' },
    historyEmpty: { title: '还没有历史记录', body: '你在浏览器中打开的页面会显示在这里。' },
    historyOff: { title: '历史记录已关闭', body: '请在浏览器设置中开启，以保存你打开的页面。' },
    historyNoneInRange: { title: '这里什么都没有', body: '此时间段内没有页面。再次点按该标签即可查看全部。' },
    historyNoResults: { title: '没有匹配项', body: '换个词或地址的一部分试试。' },
    historyFailed: { title: "历史记录不可用", body: "Maglev 无法打开它。请重试。" },
  },
  engineError: {
    title: "下载器没有启动",
  },
  /** app/_layout.tsx, once the start outlasts the splash. A long list can take a while to load, so this is not a warning. */
  engineStarting: {
    title: '正在启动下载器',
    body: '正在加载已保存的下载。',
  },
  /** app/_layout.tsx and NoticeHost, when the start has gone on so long that it may never end. */
  engineStuck: {
    title: "下载器尚未启动",
    body: '重启 Maglev 再试一次。你的下载仍会留在列表中。',
    restartFailed: "Maglev 无法重启。请从最近任务中关闭它，然后重新打开。",
  },
  /** utils/addErrorNotice.ts, app/add-torrent.tsx, app/engine-error.tsx */
  engineStopped: {
    title: '下载器已停止',
    noReason: "无法再次启动。",
  },
} as const;

/**
 * The Filter files box on Add torrent and on a torrent's Files tab, and the buttons that act on the files that match.
 * Short labels and button names, not sentences.
 */
/** Torrent page, Trackers tab: the count beside Add tracker, over the list. */
export const trackerListCopy = {
  count: (n: number) => (n === 1 ? '1 tracker' : `${n} trackers`),
} as const;

export const addTorrentFilterCopy = {
  placeholder: '筛选文件',
  clear: '清除文件筛选',
  label: '按名称筛选文件',
  clearButton: '清除筛选',
  match: 'match',
  matches: 'matches',
  selectAllMatching: '选择所有匹配的文件',
  selectAll: '选择所有文件',
  deselectAllMatching: '取消选择所有匹配的文件',
  deselectAll: '取消选择所有文件',
  /** Files tab: starts selecting with every matching file ticked, so First, Normal, Skip or Remove act on them. */
  selectThese: '选择这些',
} as const;

/** The selection card on Add torrent: how many files are ticked and whether they fit on the phone. */
export const addTorrentSpaceCopy = {
  selected: (n: number, of: number) => `已选择 ${n} / ${of}`,
  fits: (leaves: string, afterOthers: boolean) => `放得下。剩余可用 ${leaves}${afterOthers ? ' after your other downloads finish' : ''}。`,
  tight: (leaves: string, afterOthers: boolean) => `刚刚好。剩余可用 ${leaves}${afterOthers ? ' after your other downloads finish' : ''}。`,
  over: (over: string, othersUseRest: boolean) =>
    `超出 ${over}。取消勾选文件以放下。${othersUseRest ? ' Your other downloads are using the rest.' : ''}`,
  picked: (size: string) => `${size} picked`,
  roomFor: (size: string) => `可容纳 ${size}`,
  biggestFirst: '从最大的开始',
  biggestFirstHint: '取消勾选最大的文件，直到其余部分放得下',
  skipToFit: '取消勾选此项就能放下',
  stagingMaglev: 'Maglev 存储',
  stagingTarget: '目标文件夹',
  stagingFree: (size: string) => `${size} free`,
  stagingNote: '文件在移动前会暂存在 Maglev 存储中，所以那里的空间要算两份。',
  barLabel: (picked: string, room: string, over: boolean) =>
    `已选 ${picked}。可容纳 ${room}。${over ? ' Over the room.' : ''}`,
} as const;

/**
 * The "Not enough space" banner on the download sheets. The banner re-checks on its own (coming back to the app, every
 * few seconds while it shows); Check again does it at once.
 */
export const spaceCheckCopy = {
  checkAgain: '重新检查',
  freeUp: '清理空间',
  /** Opens the download named in the body. */
  openHolder: '打开',
  /** The download holding the most space, and the rest when there are others. */
  holder: (name: string, more: string, others: number, othersMore: string) =>
    `${name} 还需要 ${more}${others > 0 ? `，还有 ${others === 1 ? '1 个其他下载需要' : `${others} 个其他下载需要`} ${othersMore}` : ''}。`,
  /** Pausing it alone makes room: a link download the user paused holds no space. Shown only when it can be paused. */
  pauseToFit: '暂停它，先下载这个。',
} as const;

/** Labels for browser history: the screen, the suggestions, the clear sheet and its settings. */
/** The full-screen address surface while the address bar is being edited. */
export const addressCopy = {
  back: '返回',
  clear: 'Clear',
  thisPage: '此页面',
  copyLink: '复制链接',
  share: '分享',
  edit: '编辑地址',
  bookmarks: '书签',
  recent: '最近',
  surfaceLabel: '地址建议',
  searchFor: (engine: string, text: string) => `用 ${engine} 搜索 \u201c${text}\u201d`,
  goTo: (address: string) => `前往 ${address}`,
  addMagnet: '添加此磁力链接',
  copiedLink: '你复制的链接',
  copiedMagnet: '你复制的磁力链接',
  copiedText: '搜索你复制的文本',
  fill: (title: string) => `将 ${title} 放入地址栏`,
} as const;

export const historyCopy = {
  title: '历史记录',
  menuRow: '历史记录',
  searchPlaceholder: '搜索历史记录',
  searchLabel: '搜索历史记录',
  clear: '清除历史记录',
  clearLabel: '清除历史记录',
  /** Day headers always carry the full date; Today and Yesterday keep their name in front of it. */
  todayDate: (date: string) => `Today · ${date}`,
  yesterdayDate: (date: string) => `Yesterday · ${date}`,
  /** "12 pages"; with more still to load the last day reads "100+ pages". */
  pageCount: (n: number, atLeast: boolean) => `${n}${atLeast ? '+' : ''} ${n === 1 && !atLeast ? 'page' : 'pages'}`,
  expandHint: '显示这一天的页面',
  collapseHint: '隐藏这一天的页面',
  rangesLabel: '跳转到某个时间段',
  ranges: { today: '今天', yesterday: '昨天', week: 'Last 7 days', month: '本月', older: '更早' },
  rowMenuLabel: (title: string | number) => `${title} 的选项`,
  remove: 'Remove',
  removeHost: (host: string | number) => `移除 ${host} 的全部记录`,
  loadMore: '正在加载更多',
  retry: 'Retry',
  suggestionsLabel: '来自历史记录的建议',
  bookmarkHint: '书签',
  /** The ⋮ sheet title: with a page open, and on a blank tab. */
  menuTitlePage: '此页面',
  menuTitleBlank: '浏览器',
  /** "Recent" on the new-tab page. */
  recent: { title: '最近', label: '最近页面', seeAll: '查看全部', seeAllLabel: '查看全部历史记录' },
  settings: {
    section: '历史记录',
    private: '无痕浏览',
    privateSubtitle: '不保存历史记录和标签页。离开时会清除 Cookie。站点存储和第三方 Cookie 可能会保留。',
    privateIndicator: '无痕浏览已开启',
    keepSiteChoices: '保留无痕标签页中的弹窗和广告选择',
    keepSiteChoicesSubtitle:
      '关闭：你在无痕标签页中允许或拦截的站点，会在退出无痕浏览后恢复正常。',
    save: '保存历史记录',
    saveSubtitle: '保存你在此手机上打开的页面。',
    savePrivateNote: '开启无痕浏览时不会保存任何内容。',
    suggest: '从历史记录中建议',
    suggestSubtitle: '输入地址时显示匹配的页面。',
    suggestPrivateNote: '开启无痕浏览时隐藏。',
    clearOnClose: 'Maglev 关闭时清除历史记录',
    open: '历史记录',
    clear: '清除历史记录',
  },
  sheet: {
    rangeTitle: '清除历史记录',
    rangeSubtitle: '移除你在浏览器中打开的页面。',
    dataTitle: '清除浏览数据',
    dataSubtitle: '会让你退出站点登录，并重置在搜索中通过的站点检查。少数站点可能要到重启 Maglev 才会退出登录。已保存的密码除非你勾选，否则会保留。',
    ranges: { hour: '最近一小时', today: '今天', week: 'Last 7 days', all: '全部时间' },
    history: '历史记录',
    cookies: 'Cookie 和网站数据',
    cache: '缓存',
    clear: 'Clear',
    cancel: '取消',
    retry: 'Retry',
    clearing: '正在清除',
  },
} as const;

/** Labels for browser tabs, the link menu and pop-ups. */
/**
 * A phone with no working WebView (Chrome and Android System WebView both off or broken). Maglev's browser, its sign-in
 * and the Cloudflare check need one; downloads, torrents and video links don't.
 */
export const noWebView = {
  title: "浏览器无法打开",
  body:
    "Maglev's browser needs Android System WebView or Chrome. Turn one of them on in app settings, then come back. If the browser still doesn't open, close Maglev from your recent apps and open it again. Downloads, torrents and video links still work.",
  openSettings: '打开应用设置',
  back: '返回',
  /** A WebView part broke while no WebView was on: only a new start of Maglev brings the browser back. */
  restartBody:
    "Maglev 的浏览器需要 Android System WebView 或 Chrome。请在应用设置中启用其中之一，然后重启 Maglev，以便浏览器使用它。下载、种子和视频链接仍然可用。",
  /** The same, while downloads run: Maglev restarts itself only when nothing would be cut off. */
  restartBusyBody:
    "Maglev's browser needs Android System WebView or Chrome. Turn one of them on in app settings. Then Maglev has to restart, and it can only do that while nothing is downloading or seeding. Pause your downloads, then come back here.",
  restart: '重启 Maglev',
  restartFailed: "Maglev 无法重启。请从最近任务中关闭它，然后重新打开。",
  solver:
    "此检查需要 Android System WebView 或 Chrome。请启用其中之一后返回。如果仍然打不开，请从最近任务中关闭 Maglev 再重新打开。",
};

export const browserTabs = {
  retryDownload: 'Retry',
  tabButtonLabel: (count: number | string) => `Tabs, ${count} open`,
  /** Shown in the tab button above 99. */
  tabButtonMany: ':D',
  switcher: {
    title: '标签页',
    view: '显示标签页或分组',
    openCount: (n: number) => `Open (${n})`,
    groupCount: (n: number) => `Groups (${n})`,
    searchTabs: '搜索打开的标签页',
    searchGroups: '搜索分组及其标签页',
    clearSearch: '清除搜索',
    noGroups: '没有打开的分组',
    noTabs: '没有打开的标签页',
    noResults: '没有匹配项',
    optionsFor: (title: string) => `${title} 的选项`,
    selectTabs: '选择标签页',
    selected: (count: number) => `${count} selected`,
    selectTab: (name: string) => `Select ${name}`,
    selectAll: '全选',
    deselectAll: '全部取消选择',
    cancelSelection: '取消选择',
    group: '分组',
    close: '关闭',
    groupSelected: '将所选标签页分组',
    ungroupSelected: '取消所选标签页的分组',
    closeSelected: '关闭所选标签页',
    oneKind: '请分别选择普通标签页和无痕标签页。',
    selectAgain: '标签页已变化，请重新选择。',
    newTab: '新建标签页',
    menuLabel: '标签页选项',
    closeAll: '全部关闭',
    closeAllGroups: '关闭所有分组',
    confirmAll: (n: number) => n === 1 ? '关闭此标签页？' : `关闭全部 ${n} 个标签页？`,
    confirmGroups: (n: number) => n === 1 ? '关闭此分组？' : `关闭全部 ${n} 个分组？`,
    groupsOnly: '分组外的标签页会保持打开。',
    includesGroups: '这包含所有标签页分组。',
    cancel: '取消',
    closeTabLabel: (title: string | number) => `Close ${title}`,
    blankTitle: '新建标签页',
  },
  closedTab: '标签页已关闭。',
  closedAll: '所有标签页已关闭。',
  closedGroups: '所有分组已关闭。',
  undo: 'Undo',
  capNotice: '你已打开 50 个标签页。关闭一些才能再打开。',
  longPress: {
    openNewTab: '在新标签页打开',
    openBackground: '在后台标签页中打开',
    copyLink: '复制链接',
    downloadLink: '下载链接',
    shareLink: '分享链接',
    openImageNewTab: '在新标签页中打开图片',
    downloadImage: '下载图片',
    copyImageLink: '复制图片链接',
    shareImageLink: '分享图片链接',
    addTorrent: '添加种子',
  },
  openedInNewTab: '已在新标签页中打开。',
  switchTo: '切换',
  popup: {
    windowTitle: '此页面想要打开弹窗',
    redirectTitle: '此页面想要带你去其他站点',
    appTitle: '此链接想要打开其他应用',
    open: '打开',
    block: '拦截',
    alwaysAllow: (host: string | number) => `始终允许 ${host}`,
    moreBlocked: (n: number | string) => `另有 ${n} 项被拦截`,
    noApp: '没有应用可以打开此链接。',
  },
  thisPage: {
    popupsRow: 'Pop-ups',
    blockedOnPage: (n: number | string) => `此页面已拦截 ${n} 项`,
    clearSiteRow: "清除此站点的数据",
    clearSiteTitle: "清除此站点的数据？",
    clearSiteBody: (host: string) => `你将在 ${host} 上退出登录。`,
    /** On every page: WebView keeps an HTTP sign-in on plain http and in private tabs too. */
    clearSiteLive: ' 如果此站点在显示页面前要求登录，你可能要保持登录状态直到重启 Maglev。',
    /** Only where a sign-in can be saved: https, outside private browsing. */
    clearSiteSignIns: ' 已保存的密码会保留。',
    clearSiteAction: 'Clear',
    clearSiteDone: "已清除此站点的数据",
    /** In a private tab whose session closed before its data was cleared. Your normal sign-in was not touched. */
    clearSiteEnded: '该无痕会话已结束。其他内容未被清除。',
    clearSiteFailed: "无法清除此站点的数据。",
  },
  settings: {
    section: '弹窗和重定向',
    ask: '每次询问',
    block: '始终拦截',
    allow: '始终允许',
    allowedSites: '允许打开弹窗的站点',
    remove: 'Remove',
    darkPages: '暗色页面',
    darkPagesSubtitle: '当 Maglev 使用暗色主题时，将只有浅色外观的页面变暗。',
  },
  /** Tab groups (handbook/designs/tab-groups.md). */
  groups: {
    newGroup: '新建标签页分组',
    editGroup: '编辑分组',
    nameLabel: '名称',
    namePlaceholder: '可选',
    colourLabel: '颜色',
    create: '创建分组',
    done: '完成',
    count: (n: number) => (n === 1 ? '1 tab' : `${n} 个标签页`),
    unnamed: '未命名分组',
    addToGroup: '将标签页添加到分组',
    newGroupRow: '新建分组',
    removeFromGroup: '从分组中移除',
    closeTab: '关闭标签页',
    openInGroup: '在分组内的新标签页中打开',
    newTabInGroup: '分组内的新标签页',
    rename: '重命名',
    changeColour: '更改颜色',
    ungroup: '取消分组',
    closeGroup: '关闭分组',
    openTab: '打开标签页',
    deleteGroup: '删除分组',
    confirmDelete: (name: string) => name ? `Delete ${name}?` : '删除此分组？',
    deleteDetail: '这会从书库中移除该分组及其标签页。',
    recent: '最近关闭',
    reopen: '重新打开',
    reopenLabel: (name: string, n: number) => `Reopen ${name}, ${n === 1 ? '1 tab' : `${n} 个标签页`}`,
    open: '打开',
    closedSelected: (n: number) => n === 1 ? '标签页已关闭。' : `已关闭 ${n} 个标签页。`,
    ungrouped: '已取消标签页分组。',
    reopenCap: '关闭一些标签页才能重新打开此分组。',
    menuLabel: '分组选项',
    tabMenuLabel: (title: string, at: number, of: number) => `${title} 的选项，第 ${at} 个，共 ${of} 个`,
    moveUp: '上移',
    moveDown: '下移',
    deleted: (name: string) => (name ? `Deleted ${name}.` : '分组已删除。'),
    closed: (name: string) => (name ? `Closed ${name}.` : '分组已关闭。'),
    added: (name: string) => (name ? `已添加到 ${name}。` : '已添加到分组。'),
    openedInGroup: (name: string) => (name ? `已在 ${name} 中打开。` : '已在分组中打开。'),
    setting: '在此分组中打开链接',
    settingSubtitle: '从分组内的标签页打开的新标签页会加入该分组。',
    settingsSection: '标签页',
    hidePreviews: '在标签页预览中隐藏网站内容',
    hidePreviewsSubtitle: '只显示页面标题和站点名称，不显示截图。同样适用于无痕标签页。',
    stripSetting: '站点图标',
    stripSubtitle: '在标签页、书签、历史记录和起始页中显示图标。关闭后底栏会显示站点名称。',
    colours: {
      blue: '蓝色',
      purple: '紫色',
      pink: '粉色',
      red: '红色',
      orange: '橙色',
      yellow: '黄色',
      green: '绿色',
      cyan: '青色',
      brown: '棕色',
      grey: '灰色',
    },
    cardLabel: (name: string, n: number, colour: string) =>
      name ? `${name}, group, ${n === 1 ? '1 tab' : `${n} 个标签页`}, ${colour.toLowerCase()}` : `Group, ${n === 1 ? '1 tab' : `${n} 个标签页`}, ${colour.toLowerCase()}`,
    deleteGroupLabel: (name: string) => (name ? `关闭分组 ${name}` : '关闭分组'),
    colourDotLabel: (colour: string) => `颜色：${colour.toLowerCase()}。更改颜色`,
    titleLabel: (title: string) => `${title}。重命名分组`,
    newTabInLabel: (name: string) => (name ? `在 ${name} 中新建标签页` : '分组内的新标签页'),
    stripGroupLabel: (name: string, n: number) => `${name ? `${name} group` : 'Group'}, ${n === 1 ? '1 tab' : `${n} 个标签页`}. 显示分组`,
  },
} as const;

/** Labels on the browser's found-files list. Short field names, not notices. */
export const foundTray = {
  title: '已找到',
  /** The floating Found button (components/browser/FilesButton.tsx) shows no words: this is its spoken name, then its hint and actions. */
  buttonLabel: (files: number, n: { failed: number; downloading: number; waiting: number; finished: number }) =>
    [
      '已找到',
      files === 0 ? '无文件' : `${files} ${files === 1 ? 'file' : 'files'}`,
      n.failed > 0 && `${n.failed} failed`,
      n.downloading > 0 && `${n.downloading} downloading`,
      n.waiting > 0 && `${n.waiting} 个已暂停或等待中`,
      n.finished > 0 && `${n.finished} finished`,
    ].filter(Boolean).join(', '),
  buttonHint: '打开此页面找到的文件列表。',
  buttonOpen: '打开',
  buttonMoveSide: '移到另一侧',
  buttonMoveUp: '上移',
  buttonMoveDown: '下移',
  buttonMovedVertical: (dir: 'up' | 'down') => `“已找到”按钮已移到${dir}`,
  /** Read out after "Move to the other side", with the side the button now sits on. */
  buttonMoved: (side: 'left' | 'right') => `“已找到”按钮已移到${side}`,
  count: (n: string | number) => `本页找到 ${n} 个`,
  /** The page has reached the most files one list holds. Older files made room. */
  countFull: (n: string | number, most: number) => `已找到 ${n} 个 · 列表上限为 ${most}`,
  hideSmall: '隐藏小文件',
  countWithSmall: (n: string | number, small: string | number) => `本页找到 ${n} 个 · 已显示 ${small} 个小文件`,
  countOf: (k: number, n: number) => `${k}/${n} 个文件`,
  checkingSizes: (k: number, n: number) => `${k}/${n} 个文件，正在检查大小`,
  clearAll: '全部清除',
  clearAllLabel: (n: number) => `从列表中清除全部 ${n} 个文件`,
  remove: (name: string | number) => `从列表中移除 ${name}`,
  showSmall: (n: number) => `显示 ${n} 个小文件`,
  hideShownSmall: (n: number) => `隐藏 ${n} 个小文件`,
  onlySmall: (n: number) => (n === 1 ? '这里的这个文件很小，已隐藏。' : `这里的 ${n} 个文件很小，已隐藏。`),
  smallTag: '小文件',
  outsideSize: '超出大小范围',
  playing: '播放中',
  sizeUnknown: '大小未知',
  about: 'about',
  types: { all: '全部', video: '视频', audio: '音频', image: '图片', subtitle: '字幕', document: '文档', archive: '压缩包', app: '应用', other: '其他' },
  typePlural: { video: 'videos', audio: '音频文件', image: 'images', subtitle: 'subtitles', document: 'documents', archive: 'archives', app: 'apps', other: '其他文件' },
  typeSpoken: (label: string, n: number) => `${label}, ${n} ${n === 1 ? 'file' : 'files'}`,
  sorts: { largest: '最大', newest: '最新', name: '名称', found: '发现顺序' },
  sortLines: { largest: '从大到小', newest: '最新发现', name: '按名称', found: '按发现顺序' },
  searchButton: '搜索文件',
  closeSearch: '关闭搜索',
  searchLabel: '按名称筛选文件',
  searchPlaceholder: '按名称筛选',
  searchClear: '清除筛选文字',
  close: '关闭',
  sortAndFilter: '排序和筛选',
  filtersOn: (n: number) => (n === 0 ? '排序和筛选' : `排序和筛选，已启用 ${n} 个 ${n === 1 ? 'filter' : 'filters'}`),
  sortBy: '排序方式',
  size: '大小',
  smallestSize: '最小大小',
  largestSize: '最大大小',
  unknownTitle: '显示大小未知的文件',
  unknownBody: "有些网站不会说明文件有多大。",
  format: '格式',
  hideSection: '隐藏',
  showSection: '显示',
  allImages: '所有图片',
  allImagesBody: '包括小图片和页面背景，仅在此标签页。',
  allImagesLabel: '显示所有图片',
  smallFiles: '小文件',
  smallFilesBody: '对所有页面生效。',
  transferFiles: '传输中已有的文件',
  hideTransferFiles: '隐藏传输中已有的文件',
  notInTransfers: '不在传输中',
  showing: (k: number, n: number) => `正在显示 ${k}/${n} 个文件`,
  done: '完成',
  reset: '重置',
  resetFilters: '重置筛选',
  noMatch: '没有匹配的文件',
  noName: (q: string) => `这里没有名为“${q}”的文件。`,
  hiddenName: (n: number, q: string) => (n === 1 ? `有 1 个名称含“${q}”的文件被隐藏。` : `有 ${n} 个名称含“${q}”的文件被隐藏。`),
  showHidden: (n: number) => (n === 1 ? '显示' : '显示'),
  noneOf: (what: string, size: string, formats: string) => ['No', what || 'files', size, formats ? `in ${formats}` : ''].filter(Boolean).join(' '),
  showNew: (n: number) => `显示 ${n} 个新文件`,
  newFiles: (n: number) => `${n} 个新文件`,
  sortAgain: '重新排序',
  looking: '正在查找文件',
  /** On a row found since the list was opened, or by the last Scan again. */
  newTag: '新',
  /** After Scan again, in the line under the chips. */
  foundNew: (n: number) => `发现 ${n} 个新 ${n === 1 ? 'file' : 'files'}。`,
  nothingNew: '没有发现新文件。',
  show: '显示',
  shownCleared: (n: number) => `已清除筛选，以显示新的 ${n === 1 ? 'file' : 'files'}。`,
  holdHint: '长按可多选文件',
  streamAlone: '单独下载此文件',
  streamAloneSpoken: "无法选择，请单独下载",
  inTransfers: '在传输中',
  /** A file of a batch that sits on a device the person has not allowed. A tap on the row offers to allow it. */
  needsOk: (device: string) => `需要你确认。它在 ${device} 上，这是你网络中的一台设备。`,
  view: '查看',
  select: '选择',
  /** Button on the already-in-Transfers notice. */
  open: '打开',
  selectLabel: '选择多个文件',
  selectTitle: '选择文件',
  selectAll: '全选',
  selectNone: '全不选',
  cancelSelect: '取消',
  downloadN: (n: string | number) => `Download (${n})`,
  copyLink: '复制链接',
  copyLinks: '复制链接',
  copyLinksSpoken: (n: number) => `复制 ${n} 条链接`,
  copied: '已复制',
  linksCopied: (n: number) => (n === 1 ? '链接已复制' : `已复制 ${n} 条链接`),
  copyFailed: "复制失败",
  removeTicked: 'Remove',
  removeTickedSpoken: (n: number) => `从列表中移除 ${n} 个 ${n === 1 ? 'file' : 'files'}`,
  /** Select all left files out. A tap on it opens the reasons. */
  leftOut: (n: number) => `已排除 ${n} 个。为什么？`,
  leftOutOpen: (n: number) => `已排除 ${n} 个。隐藏`,
  leftWhy: {
    stream: (n: number) => (n === 1 ? '1 个流媒体。请单独下载。' : `${n} 个流媒体。请逐个单独下载。`),
    app: (n: number) => (n === 1 ? '1 个应用。如果信任该网站，请自行勾选。' : `${n} 个应用。如果信任该网站，请自行勾选。`),
    transfers: (n: number) => `${n} 个已在传输中。`,
    unknown: (n: number) => `${n} 个大小未知，且已开启大小限制。`,
    outside: (n: number) => `${n} 个超出大小范围。`,
    small: (n: number) => `${n} small ${n === 1 ? 'file' : 'files'}.`,
  },
  /** Button on "38 files were not added before Maglev closed." */
  addMissing: (n: number) => (n === 1 ? '添加' : '添加'),
  addingToQueue: (n: number) => `正在将 ${n} 个 ${n === 1 ? 'file' : 'files'} 加入队列。`,
  tapToSelect: '点击需要的文件',
  /** The same with large text or a low window, where it has one line. */
  tapShort: '点击文件',
  selectedLabel: (n: string | number) => `${n} selected`,
  selectedHidden: (n: number) => `${n} 个未显示`,
  /** The size of the ticked files when some of them have no known size. */
  overSize: (size: string) => `over ${size}`,
  batchTitle: (n: string | number) => `下载 ${n} 个文件`,
  batchKnown: (size: string) => `共 ${size}`,
  /** Under Save to when the batch is big. Active downloads is the setting's name in Speed and sharing. */
  batchPace: '它们会按“同时下载数”的设置，一次开始几个。',
  unknownSizes: (n: string | number) => (Number(n) === 1 ? '1 个文件大小未知，因此未计入。' : `${n} 个文件大小未知，因此未计入。`),
  nameField: (name: string | number) => `${name} 的文件名`,
  renameFile: (name: string | number) => `Rename ${name}`,
  doneRenaming: '重命名完成',
  checking: '正在检查文件…',
  startReady: '可以开始了。',
  unchecked: (n: string | number) => (Number(n) === 1 ? "无法检查 1 个文件。它可能是一个应用。" : `无法检查 ${n} 个文件。它们可能是应用。`),
  scanAgain: '重新扫描',
  scanAgainLabel: '再次扫描页面以查找更多文件',
  undo: 'Undo',
  removed: (name: string | number) => `Removed ${name}.`,
  removedMany: (n: number) => `Removed ${n} ${n === 1 ? 'file' : 'files'}.`,
  cleared: (n: string | number) => `已清除 ${n} 个文件。`,
} as const;

/** The Parts row on Add a link: your Settings value, Change for this file, or the reason the file decides. */
export const partsRow = {
  title: '分片',
  change: '更改',
  close: '关闭',
  defaultTag: 'default',
  thisFile: '此文件',
  chipDefault: (n: number) => `${n} default`,
  decided: {
    sizeUnknown: '大小未知',
    oneServer: "此服务器不支持安全分片",
    small: '小文件',
  },
  /** Screen reader text: the row reads as one sentence, and Change stays its own button. */
  readDefault: (n: number) => `分片数 ${n}（默认）`,
  readPicked: (n: number) => `分片数 ${n}（仅此下载）`,
  readDecided: (n: number, why: string) => `Parts, ${n}, ${why}`,
} as const;

/**
 * The "Save to" card on every add screen and the browser's download card (components/add/SaveToCard.tsx): the chips,
 * the More sheet and the New folder sheet. A pick is for one download and never changes the default folder.
 */
export const saveToCard = {
  title: '保存到',
  chipDefault: '默认',
  /** The type chip while Maglev can't tell the type yet, and for a batch, where each file has its own. */
  chipByType: '按类型',
  chipMore: '更多',
  noteDefault: '直接保存到下载文件夹',
  noteStaged: '仅用于此下载。在 Maglev 复制到此处之前，完整文件需要先占用手机空间。',
  noteUnverified: '无法检查此文件夹。下载前请确认它可用。',
  noteOnlyThis: '仅对此下载',
  noteBatchByType: '每个文件放入对应的类型文件夹',
  sheetSubtitle: '仅用于此下载。',
  defaultFolder: '默认文件夹',
  typeFolders: '分类文件夹',
  yourFolders: '你的文件夹',
  newFolder: '新建文件夹',
  newFolderHint: (root: string) => `位于 ${root} 内`,
  choosePhone: '从手机选择',
  choosePhoneHint: "打开 Android 的文件夹选择器",
  nameTitle: '新建文件夹',
  nameHint: 'Maglev 会把它记录在“你的文件夹”中。',
  nameLabel: '文件夹名称',
  useFolder: '使用此文件夹',
  cancel: '取消',
  missingTitle: (name: string) => `Maglev 无法保存到 ${name}`,
  missingBody: '该文件夹已被移动或删除，或访问权限已被撤销。',
  /** A folder picked just now that was never saved: it did not stop working, it never worked. */
  neverWorkedBody: '请另选一个。',
  pickAgain: '重新选择',
  /** Spoken for the radio group of chips. */
  groupLabel: '选择保存位置',
} as const;

/** Settings, Storage, Saved folders: the list of folders Maglev remembers from the Save to card. */
export const savedFoldersCopy = {
  title: '已保存的文件夹',
  subtitle: '为单次下载挑选的文件夹',
  caption: '移除文件夹只会把它从这个列表中删去，你的文件仍留在原处。',
  clearAll: '全部清除',
  clearTitle: '清除所有已保存的文件夹？',
  clearBody: 'Maglev 会忘记这些文件夹，你的文件仍留在原处。',
  keep: '保留',
  remove: (name: string) => `Remove ${name}`,
  removed: (name: string) => `Removed ${name}.`,
  cleared: (n: number) => (n === 1 ? '已清除 1 个已保存的文件夹。' : `已清除 ${n} 个已保存的文件夹。`),
  undo: 'Undo',
  emptyTitle: '还没有已保存的文件夹',
  emptyBody: '添加下载时从“更多”里选择一个文件夹。Maglev 会把你最近用过的保存在这里。',
} as const;

/** Labels on the browser's stream sheet. Not linted as notices; they are short field names. */
export const streamSheet = {
  title: '视频流',
  reading: '正在读取流',
  quality: '画质',
  audio: '音频',
  name: '名称',
} as const;

// ---------------------------------------------------------------------------------------------
// Onboarding: what each step says. Plain, concrete, no hype.
// ---------------------------------------------------------------------------------------------
export const onboarding = {
  welcome: {
    title: '几乎任何链接都能下载',
    body: '分享到 Maglev，或粘贴到这里。种子也可以。',
    detail: '一次搜索多个源，在浏览器中查找视频，并订阅源以获取新发布。',
  },
  notifications: {
    title: '完成时及时知道',
    body: '下载完成时 Maglev 会通知你，并在后台运行时显示进度。',
  },
  folder: {
    title: '下载文件夹',
    body: '完成的文件保存在这里。之后可在“设置”中更改。',
  },
  background: {
    title: '保持运行',
    body: 'Android 为省电可能会停止下载。允许 Maglev 继续运行？',
  },
  mobileData: {
    title: '使用移动数据下载？',
    body: '大文件下载可能消耗大量流量。',
  },
};
/** The + button's menu (components/add/AddMenuSheet.tsx). */
export const addMenu = {
  title: '添加',
  magnet: '磁力链接',
  pasteHint: '使用你复制的链接',
  typeHint: '输入任意链接，包括磁力链接',
  fileHint: '从手机中选择',
  searchHint: '在源中查找',
  browseHint: '在网页上查找文件或视频',
  multipleTitle: '添加多个链接',
  multipleHint: '粘贴列表或导入 .txt 文件',
} as const;

/** The refusal shown inside the in-app browser, where "open the page in Maglev's browser" would send people in a circle. */
export const BROWSER_LINK_REFUSED = '网站拒绝了此视频。先播放一会儿，然后重试。';
/** The same refusal for a file in the browser sheet, where playing a video does nothing. */
export const BROWSER_FILE_REFUSED = '网站拒绝了此下载。请重新加载页面，然后再次点击该文件。';

/** Add multiple links: the Add a link field's count, the review screen, and what Add says. */
export const linkBatchCopy = {
  title: '检查链接',
  fieldLabel: '链接',
  found: (n: number) => `Found ${n} ${n === 1 ? 'link' : 'links'}`,
  foundInFile: (file: string, n: number) => `${file}: found ${n} ${n === 1 ? 'link' : 'links'}`,
  noneFound: '这段文字中没有找到链接。',
  review: (n: number) => `Review ${n} ${n === 1 ? 'link' : 'links'}`,
  importTxt: '导入 .txt 文件',
  fileTooBig: '此文件太大，无法读取。请拆分后重试。',
  fileUnreadable: "无法读取此文件。",
  counts: {
    found: (n: number) => `${n} found`,
    ticked: (n: number) => `${n} ticked`,
    inTransfers: (n: number) => `${n} 条已在传输中`,
    cantAdd: (n: number) => `${n} 条无法添加`,
  },
  filters: { label: '显示', all: '全部', ticked: '已勾选', notTicked: '未勾选', selectAll: '全选', clear: 'Clear' },
  add: (n: number) => `Add ${n} ${n === 1 ? 'link' : 'links'}`,
  addNone: '请至少勾选一条链接',
  capNote: (n: number) => `只添加前 ${n} 条`,
  lines: {
    torrent: '磁力链接',
    hash: '信息哈希。勾选后作为种子添加。',
    hashName: '通过信息哈希添加种子',
    serviceOn: '你保存的服务已开启。请单独添加此项。',
    torrentFile: (host: string) => `种子文件 · ${host}`,
    video: (host: string) => `视频页面 · ${host}`,
    post: (host: string) => `Post · ${host}`,
    stream: (host: string) => `Stream · ${host}`,
    file: (host: string) => `File · ${host}`,
    link: (host: string) => `Link · ${host}`,
    playlist: '这是一个播放列表。请单独添加以挑选视频。',
    ownNetwork: '在你自己的网络上。请单独添加。',
    unsupported: "不是网页链接，Maglev 无法添加。",
    inTransfers: '已在「传输」中',
    overCap: '超过单次添加上限',
    later: '链接 · 添加时检查',
  },
  notices: {
    added: (ok: number, total: number) => `已添加 ${ok}/${total} 条链接。`,
    someFailed: (n: number) => `${n} 条无法添加。`,
  },
  undo: 'Undo',
  /** The options row above Add: folder, video quality (only when a video page is ticked) and when it starts. */
  options: {
    row: (folder: string, videos: string | null, paused: boolean) =>
      ['选项', folder, videos, paused ? '添加后暂停' : '立即开始'].filter(Boolean).join(' · '),
    title: '这些链接的选项',
    videoPages: '视频页面',
    videoNote: (q: string) => `每个视频按不超过 ${q} 的最高画质获取。声音遵循你的音频设置。`,
    audioNote: '每个视频只保存为纯音频，格式遵循你的音频设置。',
    whenAdded: '添加时',
    startNow: '立即开始',
    addPaused: '添加后暂停',
    network: '遵循“设置 › 网络”。开启“仅 Wi-Fi”时，这些任务会等待 Wi-Fi。',
    done: '完成',
  },
  saveFailed: "无法保存链接列表。请重试。",
  /** The Transfers line for a batch. */
  line: {
    adding: (at: number, total: number) => `正在添加链接：${at}/${total}`,
    videos: (n: number) => `${n} 个 ${n === 1 ? 'page is' : 'pages are'} 逐个读取。`,
    waitingWifi: '正在等待 Wi-Fi',
    waitingOnline: '无网络连接',
    waitingTurn: '等待前一个列表',
    removing: '正在移除你添加的链接',
  },
  /** Words for an entry's result on the details screen. `failed` entries use the one-link messages. */
  results: {
    added: '添加时间',
    duplicate: '已在「传输」中',
    no_space: '未添加：存储已满',
    stopped: '未添加：你已停止',
    listStopped: '未添加：网站已停止这些操作',
    timeout: '耗时太久',
    removed: '已移除',
    waiting: '等待中',
    reading: 'Reading…',
    adding: 'Adding…',
  },
  /** `failed` counts only real failures: already in Transfers and stopped by you are not failures. */
  summary: (added: number, total: number, failed: number) =>
    failed > 0 ? `已添加 ${added}/${total}。${failed} 条无法添加。` : `已添加 ${added}/${total}。`,
  summaryUndone: '已移除你添加的链接。',
  removalUnconfirmed: "移除未确认",
  undoRetryFailed: "无法完成移除下载项。",
  summaryUndoIncomplete: "无法确认所有内容都已移除。请检查“传输”。",
  detailsTitle: '链接',
  notAFile: '不是文件，页面上也没有媒体。',
  /** A link that isn't a video page and couldn't be added, by its kind, on the details screen. */
  failedByKind: {
    file: "无法下载此文件。请重试。",
    stream: "无法下载此文件。请重试。",
    torrent: "无法添加此种子。请重试。",
    link: "无法使用此链接。请重试。",
  },
  /** Why a file or link entry failed, by the check's own code. Anything not listed reads as the one-link message. */
  failures: {
    NETWORK: "无法访问此站点。请检查地址。",
    HTTP_404: "此页面不存在（404）。",
    HTTP_STATUS: '服务器返回了错误。',
    AUTH_REQUIRED: '此链接需要登录。',
    LINK_REFUSED: '网站拒绝了此链接。',
    SITE_CHECK: "此站点要求确认你是真人。",
  },
  siteStopped: (site: string) => `${site} 停止了这些。其余继续。`,
  shareGone: "这个共享列表已不存在。",
} as const;

// ---------------------------------------------------------------------------------------------
// Mobile data note on the add screens (one quiet line; the size is formatted at run time)
// ---------------------------------------------------------------------------------------------
/**
 * The one line the add screens show under the size. Null when there is nothing to say: not on mobile data,
 * or on mobile data with Wi-Fi only off and no known size. With Wi-Fi only on the download waits, so the
 * size doesn't matter.
 */
export function mobileDataLine(onMetered: boolean, wifiOnly: boolean, sizeBytes: number | null, exact = true): string | null {
  if (!onMetered) return null;
  if (wifiOnly) return '此项等待 Wi-Fi。';
  if (sizeBytes == null || !(sizeBytes > 0)) return null;
  return `你正在使用移动数据。大小为 ${sizeLabel(sizeBytes, exact)}。`;
}
/** The count form of `mobileDataLine` for a list: sizes aren't known before Add, so it says how many links and when sizes arrive. */
export function mobileDataCountLine(onMetered: boolean, wifiOnly: boolean, n: number): string | null {
  if (!onMetered) return null;
  if (wifiOnly) return '此项等待 Wi-Fi。';
  if (!(n > 0)) return null;
  return `你正在使用移动数据。${n} 个 ${n === 1 ? 'link' : 'links'}。检查后才知道各自大小。`;
}

/**
 * A link download whose link had only a private key in it (a TorBox direct link with a token): Maglev keeps such links
 * on the phone, encrypted, so a restart resumes them. When it couldn't bring one back (the phone was restored, or Maglev
 * closed before it saved it), the download waits with its bytes for the link again.
 */
export const keptLinkCopy = {
  lead: '再次粘贴链接以继续',
  title: '请再次粘贴链接',
  body: "Maglev 关闭后无法恢复此链接。请再次粘贴该链接或新的链接，以从上次中断处继续。",
} as const;

/**
 * Settings > Interface > Font. Each description is linted by scripts/test-copy-voice.js like a
 * banner body: at most 16 words, ends with a period. The sample is a made-up file shown in each style.
 */
export const fontStyleCopy = {
  label: '字体',
  sampleName: 'Big Buck Bunny 1080p',
  sampleSize: '691 MB',
  options: [
    { value: 'clean', title: '简洁', description: '平滑易读。' },
    { value: 'retro', title: '复古', description: '像素风标题，像老式终端。' },
    { value: 'mono', title: '等宽', description: '标题、名称和数字使用等宽字体。' },
  ],
} as const;

/** Settings > Interface > Tabs. */
export const tabsCopy = {
  label: '标签页',
  hint: '选择显示哪些标签页以及它们的顺序。',
  reorderHint: '长按标签页并拖动以重新排序。',
  reorder: {
    title: '重新排序标签页',
    position: (n: number, total: number) => `第 ${n} 个，共 ${total} 个`,
    moveUp: (name: string) => `上移 ${name}`,
    moveDown: (name: string) => `下移 ${name}`,
  },
  showNames: {
    title: '显示标签页名称',
    subtitle: '关闭后，栏中只显示图标，且高度更低。',
  },
  alwaysShown: '始终显示',
  assistantNote: '在设置中开启助手后，才能在此添加它的标签页。',
  names: {
    index: 'Transfers',
    search: 'Search',
    feeds: 'Feeds',
    assistant: '助手',
    browse: '浏览器',
    settings: 'Settings',
  },
} as const;

/** Settings > Appearance > App icon. The hint is linted like a banner body: at most 16 words, ends with a period. */
export const appIconCopy = {
  label: '应用图标',
  hint: '离开 Maglev 后生效。',
  /** "Teal app icon, selected" */
  a11y: (name: string, selected: boolean) => `${name} 应用图标${selected ? ', selected' : ''}`,
} as const;

/** The screen shown when a screen crashes, and the crash log row in Settings > About. */
export const errorScreenCopy = {
  title: '出错了',
  body: 'Maglev 在此界面遇到了问题。请重新加载重试。',
  reload: '重新加载',
  copy: '复制崩溃报告',
  copied: '报告已复制',
  copyFailed: '无法复制报告',
  about: {
    title: '崩溃报告',
    subtitle: '仅保存在此手机上，不会发送任何内容。',
    copySlowStart: '复制启动缓慢报告',
    clear: '清除崩溃日志',
    clearSlowStart: '清除启动缓慢记录',
  },
} as const;

// ---------------------------------------------------------------------------------------------
// play (0.19: Play while downloading)
// ---------------------------------------------------------------------------------------------
export const playCopy = {
  label: '播放',
  a11y: (name: string) => `Play ${name}`,
  needsResume: '请先恢复下载。',
  storageFull: '手机存储已满。请清理空间以继续下载。',
  noFile: "此种子中暂时没有可播放的内容。",
  failed: "无法开始播放。",
  resumedToPlay: '已恢复下载以便播放。',
} as const;

// ---------------------------------------------------------------------------------------------
// storage (0.19: low-storage protection and the Free up space screen)
// ---------------------------------------------------------------------------------------------
export const storageCopy = {
  /** Same words as the notification: StorageGuard.PAUSED_TITLE / PAUSED_TEXT. */
  pausedTitle: '已暂停：手机存储将满',
  freeUp: '清理空间',
  screenTitle: '清理空间',
  freeLabel: '当前可用',
  reserveLabel: '为手机保留的空间',
  unknown: '—',
  listTitle: '已完成的下载，从大到小',
  emptyTitle: '没有可移除的已完成项',
  emptyBody: '已完成的种子和下载会显示在这里，从大到小排列。',
  removeAction: '移除并删除文件',
  removeSelected: (n: number) => `移除并删除 ${n} 个 ${n === 1 ? 'item' : 'items'}`,
  confirmTitle: '从手机中删除文件？',
  confirmBody: (count: number, size: string) =>
    `这将移除 ${count} 个 ${count === 1 ? 'item' : 'items'}，并从手机中删除最多 ${size}。无法撤销。`,
  /** Where files stayed, when the folder has no name or there is more than one (notices.storage.filesStayed). */
  yourFolder: '你的文件夹',
  yourFolders: '你的文件夹',
  /** Under every question that deletes files. A picked folder can hold files saved by an earlier version, or changed since. */
  someMayStay: "Maglev 无法确认已保存的文件会留在你的文件夹中。",
  removed: (count: number) => `Removed ${count} ${count === 1 ? 'item' : 'items'}.`,
  removeFailed: "无法移除全部内容。请重试。",
  selectNone: '全不选',
  selectAll: '全选',
} as const;

export const sortByTypeCopy = {
  toggle: {
    title: '按类型分类',
    subtitle: '新下载会放入对应类型的文件夹，例如“视频”或“音乐”。',
  },
  section: {
    title: '分类文件夹',
    caption: '仅针对新下载。现有文件仍留在原处。',
    captionOff: '开启“按类型分类”后才能重命名这些文件夹。',
  },
  subtitles: {
    videos: '电影、剧集、片段和字幕',
    music: '歌曲、专辑、纯音频下载',
    documents: 'PDF、书籍、文本和办公文件',
    archives: 'Zip、RAR、7z 和光盘映像',
    apps: 'APK 文件',
    images: '照片和图片',
    other: '其他所有内容',
  },
  examples: {
    videos: '存放：mp4、mkv、avi、mov 等。',
    music: '存放：mp3、flac、m4a、opus 等。',
    documents: '存放：pdf、epub、docx、txt 等。',
    archives: '存放：zip、rar、7z、iso 等。',
    apps: '存放：apk、xapk、apks、aab 等。',
    images: '存放：jpg、png、webp、heic 等。',
    other: '存放：bin、cue 及其他所有内容。',
  },
  unwritableBanner: {
    title: (folderName: string) => `无法使用 ${folderName} 文件夹`,
    body: (rootName: string) =>
      `此类型的新下载将直接保存到 ${rootName}。请重命名该文件夹，或在“文件”中检查它。`,
    action: '重命名',
  },
  renameSheet: {
    title: (folderName: string) => `重命名 ${folderName} 文件夹`,
    label: '文件夹名称',
    help: '旧文件夹中已有的文件会保留在原处。',
    rename: '重命名',
    useDefault: (def: string) => `Use "${def}"`,
    cancel: '取消',
    emptyError: '请输入文件夹名称。',
    takenError: (otherName: string) => `${otherName} 已在使用此名称。`,
  },
  preview: {
    sortedByType: '按类型分类',
    pickedAsIs: '你选择的文件夹会按原样使用。',
    sortedCopiedWhenDone: '按类型分类。下载完成后复制到这里。',
    torrentLargestDecides: (fileName: string) => `按类型分类。由你勾选的最大文件决定：${fileName}。`,
    pickedWhenItStarts: '文件夹：开始时选择',
    unwritableFallback: (folderName: string, rootName: string) =>
      `无法使用 ${folderName} 文件夹，因此保存到 ${rootName}。`,
  },
  transferRow: {
    savedToRoot: (rootName: string) => `完成 · 已保存到 ${rootName} 文件夹`,
  },
  detailBanner: {
    title: (rootName: string) => `已保存到 ${rootName} 文件夹`,
    body: (folderName: string) => `Maglev 无法写入 ${folderName}，因此保存到了这里。`,
  },
} as const;

// ---- backup (Settings > Backup and restore) ----
export const backupCopy = {
  title: '备份与恢复',
  /** The name of the queue a restore hands its video downloads to. */
  restoredQueueTitle: '已恢复的下载',
  export: { title: '导出备份', subtitle: '把设置、书签和列表保存到一个文件。' },
  restore: { title: '从备份恢复', subtitle: '从此手机中选择备份文件。' },
  includeStats: {
    title: '包含统计', restore: '统计',
    note: '每日和每月总计包含私密活动。所选公开传输的统计可能包含名称和站点。',
    restoreNote: '总计包含私密活动。即使关闭“下载”记录，统计也可能恢复名称和站点。',
  },
  exportPartsHeader: '要备份的内容',
  selectNone: '全不选',
  selectStandard: '选择标准',
  exportAction: (n: number) => `导出备份（${n}）`,
  historyNote: '包含你访问过的站点。任何拿到该文件的人都能看到。',
  fileAccess: '此备份未加密。任何拿到该文件的人都能读到其中的内容。',
  last: (when: string) => `上次备份：${when}`,
  never: '还没有备份',
  secrets: '密码管理器中的密码绝不会保存到备份中。Maglev 会移除它识别出的 Cookie、密钥和令牌。链接仍可能包含私密信息。',
  notIncluded: '私密浏览记录、私密种子、隐私状态未知的种子、已下载文件、聊天记录和崩溃日志都不会放入备份。',
  exportDone: '备份已保存',
  /** The file name goes in the body with break points after each dash and dot, so a narrow screen wraps it between words, not inside one. */
  exportDoneName: (name: string) => name.replace(/([-.])/g, '$1\u{200b}'),
  exportOmittedDownloads: (n: number) => n === 1
    ? '此备份中排除了 1 条下载链接。'
    : `此备份中排除了 ${n} 条下载链接。`,
  exportFailed: "无法保存备份",
  exportFailedFolder: "该文件夹已不存在。请另选一个。",
  exportEmpty: "此选择中没有可备份的内容。请选择其他类别。",
  exportTransfersFailed: "无法读取所有选中的传输项。请重试或将其排除。",
  exportFailedOther: '请重试，或另选一个文件夹。',
  readFailed: "无法读取该文件",
  restoreFailed: "无法恢复备份",
  previewTitle: '恢复此备份',
  partsHeader: '要恢复的内容',
  parts: {
    settings: 'Settings',
    browser: '浏览器偏好设置',
    bookmarks: '书签和文件夹',
    history: '浏览记录',
    search: '搜索源',
    feeds: '订阅源、规则和关注的作品',
    schedule: '计划',
    assistant: '助手设置',
    torrents: '种子',
    downloads: '下载',
  },
  scheduleNote: '这会替换本手机上的计划。',
  feedRulesNote: '新订阅源规则默认关闭。请在「订阅源」中开启。',
  torrentsNote: '种子和下载会以暂停状态添加。文件不在备份中。Maglev 会先检查已保存的文件夹。缺失的文件夹以及默认位置的临时副本会使用本手机的默认文件夹。',
  settingsConfirm: {
    title: '替换你的设置？',
    body: '此备份中的设置会替换本手机上的设置。',
    action: '替换并恢复',
  },
  restoreAction: '恢复',
  preparing: '正在准备备份',
  opening: '正在打开备份',
  restoring: '正在恢复',
  doneTitle: '恢复完成',
  added: (n: number) => `${n} added`,
  skipped: (n: number) => `${n} 个已存在，已跳过`,
  failed: (n: number) => `${n} 个无法添加`,
  queued: (n: number) => (n === 1 ? '1 个下载正在读取，准备好后会显示在下载中' : `${n} 个下载正在读取，准备好后会显示在下载中`),
  expired: (n: number) => (n === 1 ? "1 个下载无法恢复，因为它的链接已过期" : `${n} 个下载无法恢复，因为它们的链接已过期`),
  signInAgain: (name: string) => `请重新登录 ${name}`,
  openDebrid: '打开 Debrid 服务',
  /** A key or login that the restore left out, and why. */
  secretRemoved: {
    assistantKey: "助手的已保存密钥已被移除，因为此备份使用了其他服务商或地址。请在「设置 › 助手」中添加密钥。",
    proxyLogin: '代理用户名和密码已被移除，因为此备份使用了其他代理地址。请在「设置 › 网络 › 高级」中添加。',
    proxyLoginNoProxy: "代理用户名和密码已被移除，因为此备份不使用代理。若要再次使用代理，请在「设置 › 网络 › 高级」中设置。",
    feedKey: '部分订阅源链接缺少密钥或其他登录信息。请在「订阅源」中移除受影响的订阅，并用完整链接重新添加。',
  },
  defaultFolder: (n: number) => `${n} 项已设为使用本手机的默认文件夹`,
  folderUnavailable: "无法验证已保存的文件夹。请重新选择该文件夹，然后重试恢复。",
  sortFoldersReset: (defaults: string[]) =>
    defaults.length === 1
      ? `已恢复。有一个文件夹名称无效，因此 ${defaults[0]} 已恢复为默认值。`
      : `已恢复。部分文件夹名称无效，因此 ${defaults.join(', ')} 已恢复为默认值。`,
  restartNote: '部分更改会在重启 Maglev 后显示。',
  startAll: '全部开始',
  started: (n: number) => `Started ${n}`,
  restoredTorrentsNotStarted: (n: number) => `无法启动 ${n} 个已恢复的${n === 1 ? '种子' : '种子'}。请检查传输。`,
  done: '完成',
} as const;

// ---- stats (Stats screen) ----
export const statsCopy = {
  title: '统计',
  ranges: { week: '周', month: '月', year: '年', all: '全部' },
  allTitle: '全部时间',
  /** The city readout when the week, month or year on screen has nothing: "Nothing downloaded this week", "… in October". */
  emptyRange: { title: (period: string) => `${period}没有任何下载`, body: '每完成一个下载，它的大楼就会升起' },
  sections: { overview: '概览', cargo: '来源', saved: '已保存', speed: '速度', blocker: '拦截', records: '记录' },
  sectionBarLabel: '统计分区',
  hero: {
    week: '本周已下载', weekOpen: '本周至今已下载',
    month: (m: string) => `在${m}下载`, monthOpen: (m: string) => `${m}至今已下载`,
    year: (y: string) => `在 ${y} 下载`, yearOpen: (y: string) => `${y} 至今已下载`,
    all: '使用 Maglev 下载',
    vs: (size: string, more: boolean, what: string, soFar: boolean) => `${size} ${more ? 'more' : 'less'} than ${what}${soFar ? ' 至今' : ''}`,
    same: (what: string) => `与${what}相同`,
    since: (d: string) => `Since ${d}`,
  },
  tiles: {
    finished: '完成时间', failed: (n: string) => `${n} failed`, noneFailed: '没有失败',
    time: '耗时', timeSub: '下载用时',
    topSource: '主要来源', ofBytes: (p: number) => `占已完成字节的 ${p}%`, notEnough: '数据不足',
    blocked: '已拦截', blockedSub: '广告和追踪器', countingFromToday: '从今天开始计数',
  },
  vias: { torrent: '种子', video: '视频网站', link: '文件链接', browser: '浏览器', debrid: '网盘解析', share: '分享到 Maglev', unknown: '未知（更新前）' },
  viaShort: { torrent: 'torrent', video: '视频网站', link: '文件链接', browser: 'browser', debrid: 'debrid', share: 'shared' },
  cargo: {
    title: '来源', size: '大小', count: '数量', measureLabel: '计量方式',
    biggest: '占比最大', selected: '已选', ofDownloads: '占全部下载',
    items: (count: number, shown: string) => `${shown} ${count === 1 ? 'item' : 'items'}`,
    olderLeftOut: "部分较早的下载未计入此处",
    ofFinishedBytes: '占已完成字节',
  },
  sites: {
    title: '主要网站', rankLabel: '网站排序依据', lead: '你的下载来自这些网站。种子没有来源网站，因此不计入。',
    debridTag: 'Debrid 服务', mainTag: 'top',
  },
  saved: {
    title: '你省下的内容',
    video: '视频', videoSub: '占观看时长', videoOnly: '仅视频网站',
    songs: '歌曲', albums: (n: string, count: number) => `in ${n} ${count === 1 ? '专辑或播放列表' : '专辑或播放列表'}`,
    photos: '照片', photosSub: '图片和帖子',
    files: '其他文件', filesSub: 'apps, archives, documents',
    records: '记录', noNames: '不显示名称',
    biggest: '最大', longestVideo: '最长视频', longestWait: '等待最久',
  },
  quality: {
    title: '画质和格式',
    mostly: (q: string) => `Mostly ${q}.`, picked4k: (count: number, shown: string) => ` 你选择了 4K，共 ${shown} ${count === 1 ? '次' : '次'}。`,
    video: '视频', audio: '仅音频', photo: '照片',
    videos: (n: number) => (n === 1 ? 'video' : 'videos'), tracks: (n: number) => (n === 1 ? 'track' : 'tracks'), photosUnit: (n: number) => (n === 1 ? 'photo' : 'photos'),
    lowest: '480p 或更低', original: '原声',
    favouriteNote: '青柠色方块是每组中你最喜欢的。',
  },
  speed: {
    title: '速度专区', scope: '给极客看的',
    fastest: '最快下载', bySource: '按来源统计的平均速度',
    debridFaster: (x: string) => `Debrid 比你的种子快 ${x}×。`,
    boostFaster: (x: string) => `加速下载比同一网站的其他下载快 ${x}×。`,
    boost: '加速模式', boosted: (count: number) => (count === 1 ? '下载已加速' : '下载已加速'), boostOf: '指加速下载中的字节。',
    wifi: 'Wi-Fi', mobile: '移动网络',
    busiest: '最忙的日期和时段', usually: (h: string) => `下载通常在 ${h} 前后完成`,
    heatHint: '轻点或拖动方块即可查看。', heatLabel: '按星期和时段排列的完成下载',
    heatRead: (d: string, from: string, to: string, n: string, busiest: boolean) => `${d} ${from}–${to} · ${n} finished${busiest ? ' · busiest' : ''}`,
    histTitle: '下载速度分布（MB/s）',
    histMost: (a: string, b: string) => `大多数在 ${a} 到 ${b} MB/s 之间。轻点柱条查看。`,
    histTop: (a: string) => `大多数达到 ${a} MB/s 以上。轻点柱条查看。`,
    histRead: (k: string, count: number, shown: string) => `${k} MB/s · ${shown} ${count === 1 ? 'download' : 'downloads'}`,
  },
  blocker: {
    title: '广告拦截', lead: '已在浏览器中拦截', sub: '广告、追踪器和 Cookie 提示',
    ads: '广告', trackers: '追踪器', cookies: 'Cookie 提示', adsAndTrackers: '广告和追踪器',
    dataSaved: '未加载的数据', timeSaved: '省下的等待时间', estimate: '估算', about: 'about',
    howTitle: '估算方式说明',
    how: 'Each blocked request counts as about 24 KB and 0.3 seconds, the average for ad and tracker requests. Hidden cookie notices are not counted. Real numbers vary a lot per site, so these are rounded and always say "about".',
    since: (d: string) => `自 ${d} 起统计`,
  },
  streak: {
    title: '连续记录与里程碑', scope: '全部时间',
    inARow: '连续天数', longest: (n: string, span: string) => `Longest: ${n}, ${span}`,
    stripLabel: '最近 28 天，实心方块表示当天有内容完成',
    today: '今天',
    quiet: '新的小票会在这里静静盖上。不闪动，不弹窗。',
    notYet: '尚未', fresh: '新', ticketsLabel: '里程碑小票',
    milestones: {
      gb100: 'First 100 GB', dl1000: '1,000 downloads', first4k: '首个 4K 视频', streak: '最长连续记录',
      firstDebrid: '首个 Debrid 下载', night50: '午夜后下载 50 个',
      tb1: (gb: string) => `${gb} of 1,024 GB`, dl5000: (n: string) => `${n} of 5,000`,
    },
  },
  year: {
    title: '年度回顾',
    teaser: (y: string) => `你的 ${y} 年度卡片将于 12 月 1 日送达`, teaserSub: '它会保留到 1 月 31 日。',
    here: (y: string) => `你的 ${y} 年度卡片会保留到 1 月 31 日。选好要显示的内容，然后分享。`,
    shareTicket: '分享卡片', shareLabel: '分享年度卡片', nothing: '还没有可放到卡片上的内容',
    sheetTitle: (y: string) => `你的 ${y} 卡片`,
    sheetLead: '在本手机上生成。在你分享图片之前，任何内容都不会离开手机。',
    show: '卡片上显示',
    options: { media: '视频和音乐', shared: '分享回来', run: '最长运行', speed: '最高速度', biggest: '最大文件', site: '主要网站', ads: '已拦截的广告和追踪器', hour: '常在几点出发' },
    /** The short labels under each figure on the card. */
    labels: { media: 'video & music', shared: '分享回来', run: '最长运行', speed: '最高速度', biggest: '最大文件', site: '主要网站', ads: 'blocked' },
    /** "blocked" counts ads and trackers; the longer words do not fit under a figure in a row of three. */
    loadFailed: "无法加载你的卡片。", retry: 'Retry',
    downloadsUnit: (count: number) => (count === 1 ? 'download' : 'downloads'),
    privacyNote: '最多只有数量和至多一个网站名称。绝不含标题、文件名、页面地址或搜索词。',
    shareImage: '分享图片', close: '关闭',
    /** Drawn in capitals on the card (textTransform), so the copy itself stays in sentence case. */
    kicker: (y: string) => `我的 Maglev ${y}`,
    /** "1,284 downloads, mostly after dark." The night words only when most finishes were from 21:00 to 04:59. Without the count (it is the big number) only the night words. */
    story: (n: string, count: number, night: boolean, withCount = true) =>
      withCount ? `${n} ${count === 1 ? 'download' : 'downloads'}${night ? '，多半在深夜。' : '.'}` : night ? '多半在深夜。' : '',
    /** The hour goes where the bar is, so it can be bold. */
    departs: '通常在 | 出发。',
    tagline: '几乎能下载任何链接',
  },
  board: {
    title: '极客详情', button: '发车看板', sub: '此时间范围的原始数据',
    head: { platform: '平台', number: '数字' },
    p1: 'Platform 1 · Torrents', p2: 'Platform 2 · Network', p3: 'Platform 3 · Reliability', p4: 'Platform 4 · Time',
    downloaded: '已下载', uploaded: '已上传', ratio: '分享率',
    wifi: '通过 Wi-Fi', mobile: '通过移动数据', boost: '加速模式的移动数据字节', debrid: '经 Debrid',
    firstTry: '一次完成', retried: '已重试', failed: '失败', cancelled: '已取消',
    downloading: '下载中', avgWait: '平均等待完成时间', kept: '保留的记录',
  },
  tabsLabel: '范围', prev: (k: string) => `Previous ${k}`, next: (k: string) => `Next ${k}`,
  footer: '统计数据只留在本手机上。',
  menu: { title: '统计选项', label: '更多选项', shareCard: '分享年度卡片', keepsLabel: '统计保留的内容' },
  privacy: {
    title: '统计保留的内容',
    rows: { title: '每个完成的下载记一行', keep: '1 year', what: '大小、时间、Wi-Fi 和移动数据字节、重试次数、类型、文件名、来源、网站名称（仅主机名）、格式、时长。' },
    days: { title: '每日合计', keep: '直到你清除', what: '字节、完成、失败、耗时、已拦截的广告和追踪器（仅总体）。' },
    months: { title: '每月合计', keep: '直到你清除', what: '超过 1 年的记录会合并到这里。' },
    names: '文件名只留在本手机上。绝不会出现在分享的小票里。',
    never: '从不保留：页面地址、页面标题、搜索词。',
    backup: '勾选后，统计数据（含新数据）会加入备份。',
    forget: '清除历史记录', close: '关闭',
    keep: '保留统计', keepOn: '新的下载会在本手机上计入统计。', keepOff: "关闭：不再计入新数据。已保留的内容会一直保留到你清除为止。",
  },
  forget: {
    title: '清除统计历史记录？',
    body: "这会移除所有记录过的下载、每日和每月数据。已下载的文件会保留。此操作无法撤销。",
    confirm: '清除历史记录', cancel: '取消',
  },
  off: { title: '统计已关闭', body: "Maglev 当前未记录统计。", turnOn: '开启统计', card: '开启统计即可在此查看你的下载。关闭期间不会记录任何数据。' },
  failedRead: { title: "无法读取统计", body: '请稍后再试。' },
} as const;

// region photos
/**
 * Photo, the third choice beside Video and Audio for a post with photos (Instagram): on Download options, and on the
 * Quick card (share/QuickShareText.kt holds the card's words; scripts/test-video-sites.js keeps them equal).
 */
export const photoCopy = {
  label: '照片',
  listLabel: '照片',
  row: (position: number) => `Photo ${position}`,
  size: (width: number | null, height: number | null) => (width && height ? `${width} × ${height}` : '原始尺寸'),
  one: (width: number | null, height: number | null) => (width && height ? `Photo · ${width} × ${height}` : '照片'),
  youllGetOne: (width: number | null, height: number | null) => (width && height ? `你将获得这张照片 · ${width} × ${height}` : "你将获得这张照片"),
  youllGetSome: (n: number) => (n === 1 ? "你将获得 1 张照片" : `你将获得 ${n} 张照片`),
  oneByOne: '原始尺寸，依次保存。',
  picked: (k: number, n: number) => `已选 ${k}/${n}`,
  /** A preview tile's name: its place among the post's photos (or videos) and how many there are. */
  tileName: (kind: 'photo' | 'video', place: number, count: number) => `${kind === 'photo' ? '照片' : '视频'} 第 ${place}/${count} 张`,
  /** A tile's state, said after its name - "Photo 3 of 6, ticked". */
  ticked: 'ticked',
  notTicked: '未勾选',
  pickAll: '全选',
  enlarge: (name: string) => `Enlarge ${name}`,
  noPreview: '无预览',
  unknownVideo: "该视频不可用。",
  changed: '选择已变化。请检查所选项，再次点击下载。',
  clearAll: '全部清除',
  pickOne: '请至少选择一张照片。',
  /** The file names of a carousel: the name you type, then each photo's place in the post. */
  namesHint: (ext: string) => `每张照片都按序号命名：2.${ext}、3.${ext}…`,
  /** All: a post with photos and videos, every item saved, photos as photos and videos as video. Where such a post opens. */
  allLabel: '全部',
  itemsLabel: '照片和视频',
  videoRow: (position: number) => `Video ${position}`,
  youllGetItems: (photos: number, videos: number) =>
    photos === 0
      ? `你将获得 ${videos === 1 ? '1 个视频' : `${videos} 个视频`}`
      : videos === 0
        ? `你将获得 ${photos === 1 ? '1 张照片' : `${photos} 张照片`}`
        : `你将获得 ${photos === 1 ? '1 张照片' : `${photos} 张照片`}和 ${videos === 1 ? '1 个视频' : `${videos} 个视频`}`,
  allOneByOne: (quality: string) =>
    quality === 'best' ? '照片为原始尺寸，视频为最高画质，依次保存。' : `照片为原始尺寸，视频最高 ${quality}，依次保存。`,
  itemNamesHint: '每张照片和每个视频都按在帖子中的位置编号。',
  pickOneItem: '请至少选择一张照片或一个视频。',
} as const;
// endregion photos
// region snapchat
/**
 * Snapchat's read errors. Its reader breaks whenever Snapchat changes its pages and catches up when the video reader
 * updates itself, so the message says to come back later rather than to try again or open the browser. Kotlin's
 * `VideoSites` and `QuickShareText` hold the same words; scripts/test-video-sites.js keeps them equal.
 */
export const snapchatCopy = {
  downTitle: '请稍后再试 Snapchat',
  down: "Snapchat 当前不可用。Maglev 会自动更新视频解析器，请稍后再试。",
  storyTitle: "Maglev 无法从 Snapchat 保存此内容",
  story: "Snapchat 的快拍和资料无法保存。",
} as const;
// endregion snapchat

// region quick share
/** The card that floats over the app you shared from. Mirrored in share/QuickShareText.kt; scripts/test-quick-share.js keeps them equal. */
export const quickShareCopy = {
  setting: {
    title: '立即开始分享的链接',
    subtitle: '来自其他应用的磁力链接、种子文件和文件链接会立即开始，并包含其中所有文件。设置了默认 Debrid 服务时，磁力链接会改为发到该服务。网页仍会先询问。',
  },
  gettingDetails: '正在获取详情…',
  magnetName: '磁力链接',
  torrentName: '种子文件',
  adding: 'Adding…',
  sizeUnknown: '大小未知',
  savesTo: '保存到',
  download: '下载',
  downloadAnyway: '仍然下载',
  openInMaglev: '在 Maglev 中打开',
  freeUpSpace: '清理空间',
  findVideos: '查找此页面上的媒体',
  close: '关闭',
  webPage: '这是网页，不是文件',
  /** A link whose name doesn't say what it is, while the card asks its server (at most 5 s). */
  checking: '正在检查链接…',
  /** The server answered 429 or 503 when the card asked what the link is. */
  serverBusy: '服务器繁忙',
  /** The card got no usable answer (no network, an error, or 5 s passed). It is not a claim that the link is a page. */
  couldNotCheck: "无法检查此链接",
  tryAgain: '重试',
  /** A cloud share link with no file behind it (a folder, a private or deleted file): opens Add a link. */
  pasteAnother: '粘贴其他链接',
  /** The server refused a signed link whose own date has passed. Add a link shows the same words. */
  linkExpired: '链接已过期',
  linkExpiredBody: '此链接已失效。请打开它所在的页面并复制新链接。',
  noLink: '分享的内容中没有链接',
  copyDetails: '复制详情',
  detailsCopied: '已复制。请粘贴到你的问题报告中。',
  alreadyIn: '已在 Maglev 中',
  /** Add to queue: the same add, paused. Mirrored in share/QuickShareText.kt. */
  addToQueue: '加入队列',
  addedToQueue: '已加入队列',
  addingToQueue: '正在加入队列',
  added: '已添加到 Maglev',
  repair: '恢复种子详情',
  repairNote: '你的文件夹和文件选择保持不变。',
  repaired: '种子详情已恢复。',
  addedServiceLater: '已添加到 Maglev。打开应用后开始。',
  couldNotAdd: "无法添加。请重试。",
  /** A magnet sent to the default debrid service without the card. The service gets it a few seconds later, so this
   * says it is on its way, not that it arrived. Mirrored in share/QuickShareText.kt sendingTo. */
  sendingTo: (service: string) => `正在发送到 ${service}`,
  engineFailed: "Maglev 无法启动。请打开应用后重试。",
  /** The low-space line. Same wording as freeUpLine in utils/admissionCopy.ts; mirrored in QuickShareText.kt notEnoughSpace. */
  notEnoughSpace: (shortfall: string, othersPending: boolean) =>
    `空间不足。请腾出 ${shortfall} 来下载此项。${othersPending ? ' 你的其他下载正在占用其余空间。' : ''}`,
  /** Mirrored in share/QuickShareText.kt someKept. */
  someKept: (kept: number, total: number) => `已添加 ${total} 个文件中的 ${kept} 个。其余文件无法读取。`,
  /**
   * The bar a share shows with Download right away on (share/QuickShareBar.kt): "Adding to Maglev" with Undo and Open,
   * its muted line is the site and what will be saved (`video.upTo`, the audio format), never a claim about the video.
   */
  bar: {
    startsLater: '打开应用后开始。',
    already: '正在添加此链接',
    cancelled: '已取消',
    undo: 'Undo',
    open: '打开',
  },
  /** The Quick card for a video link (share/QuickVideoFlow.kt) and its background job's notices (VideoJobs.kt). */
  video: {
    experimental: '实验性',
    readingVideo: '正在读取视频…',
    lookingForVideo: '正在此页面查找视频…',
    /** Before the read of a post or an unknown page, which can hold photos, a video or sound. */
    readingMedia: '正在读取媒体…',
    lookingForMedia: '正在此页面查找媒体…',
    readingPlaylist: '正在读取播放列表…',
    stillReading: '仍在读取。部分网站需要一些时间。',
    downloadAfterRead: "读取完成后会立即下载保存。",
    gettingReady: '正在准备视频支持…',
    moreOptions: '更多选项',
    pickQuality: '选择画质',
    readThisVideo: '读取此视频',
    pageLinkTitle: '视频页面链接',
    lookForMedia: '查找媒体',
    pageMediaTitle: '可能包含媒体的页面',
    /** The left half of the switch while a post or an unknown page is read. */
    media: 'Media',
    partOfPlaylist: '播放列表的一部分',
    getPlaylist: '下载播放列表',
    chooseVideos: '选择视频',
    openInBrowser: '浏览器',
    updateNow: '立即更新',
    addingToMaglev: '正在添加到 Maglev',
    slowTitle: '此网站响应太慢',
    slowBody: "Maglev 会再多试一会儿。你也可以在 Maglev 的浏览器中打开。",
    playlistTitle: '此链接是播放列表',
    playlistBody: '选择要下载的视频。',
    tooLongBody: "请重试，或在 Maglev 的浏览器中打开。",
    noSpaceTitle: '空间不足，无法下载',
    alreadyBody: "它已在传输中。",
    /** A background job whose add the engine refused because the download folder can't be written. */
    storageTitle: "Maglev 无法保存到你的下载文件夹",
    storageBody: '请在存储设置中重新选择文件夹。',
    openStorage: '存储设置',
    show: '显示',
    /** Under the quality chips when Download right away is on and Video quality is Ask each time; Change opens the setting. */
    askHint: '你将视频画质设为「每次都询问」。若想不经过此卡片直接下载，请在「设置 › 视频网站」中选择画质。',
    change: '更改',
    /** Under the title when Download right away is on but notifications are off, so the card opened. */
    needsNotifications: '「立即下载」需要通知权限。请在设置中开启。',
    upTo: (quality: string) => `最高 ${quality === '720p' ? '720p' : '1080p'}`,
    videosAndPhotos: (quality: string) => `视频最高 ${quality === '720p' ? '720p' : '1080p'}，照片为原始尺寸`,
    postVideos: (n: number) => `此帖子有 ${n} 个视频。Maglev 会保存第一个。`,
    tooLong: (host: string) => `${host} 响应超时`,
    freeUp: (size: string) => `请腾出 ${size} 以下载它。`,
    /** Error titles, banner style. The bodies are VIDEO_SITE_MESSAGES' wording. */
    errorTitles: {
      SITE_NOT_SUPPORTED: '此处没有 Maglev 可保存的媒体',
      SITE_STREAM_ONLY: "请在 Maglev 的浏览器中保存此项",
      SITE_NO_FORMAT: "Maglev 无法保存此视频",
      SITE_PROTECTED: '此视频已锁定',
      SITE_UNAVAILABLE: "此视频不可用",
      SITE_NEEDS_LOGIN: '需要你的账号',
      SITE_SIGN_IN_REFUSED: "你的账号无法观看此内容",
      SITE_BLOCKED_WITH_SIGN_IN: 'YouTube 已拦截',
      SITE_RATE_LIMITED: '下载次数暂时过多',
      SITE_MAY_NEED_LOGIN: '可能需要你的账号',
      SIGN_IN_PRIVATE: '无痕浏览已开启',
      SIGN_IN_BROWSER_UNSUPPORTED: "无法使用 Maglev 的浏览器",
      SIGN_IN_MISSING: '需要你的账号',
      /** `SIGN_IN_MISSING` from your cookies file. */
      SIGN_IN_MISSING_FILE: '不在你的 Cookie 文件中',
      SIGN_IN_FILE_UNREADABLE: '请重新导入 Cookie 文件',
      SIGN_IN_UNAVAILABLE: "无法使用你的账号",
      SITE_NO_VIDEO: '此处没有媒体',
      SITE_SNAPCHAT_DOWN: snapchatCopy.downTitle,
      SITE_SNAPCHAT_STORY: snapchatCopy.storyTitle,
      STREAM_LIVE: '这是直播流',
      SITE_UPCOMING: "此视频尚未开始",
      NETWORK: "你处于离线状态",
      VIDEO_SITES_OUTDATED: '视频支持需要更新',
      SITE_RESTORE_PENDING: '重启 Maglev',
      SITE_READER_FAILED: "视频解析器无法启动",
      SITE_JS_ENGINE_FAILED: "无法在此手机上读取 YouTube",
      SITE_BLOCKS_READER: '此网站正在屏蔽 Maglev',
      PLAYLIST_EMPTY: '此播放列表中没有可下载的内容',
      LAN_ADDRESS: '此地址位于你自己的网络中',
      SITE_FAILED: "无法读取此视频",
    },
  },
} as const;
// endregion quick share

// region watch
/** Watch for a title. Screens: Settings > Watches, the Watch button on Search. */
export const watchCopy = {
  title: '关注',
  rowTitle: '关注',
  rowValue: (n: number) => (n === 0 ? '无' : n === 1 ? '1 title' : `${n} titles`),
  intro: '当某部作品出现新资源时通知你。',
  emptyTitle: '还未关注任何内容',
  empty: '搜索作品并点击「关注」。',
  watchButton: '关注',
  watchHint: '关注此搜索',
  watching: (q: string) => `Watching "${q}"`,
  watchingBody: '出现新资源时会通知你。可在「设置 › 关注」中更改。',
  capNotice: '最多可关注 20 部作品。请先删除一个。',
  alreadyNotice: '你已关注该内容。',
  mobileData: '使用移动数据',
  mobileDataHint: '关闭即仅使用 Wi-Fi。',
  pause: '暂停',
  resume: '继续',
  paused: '已暂停',
  delete: '删除',
  deleteTitle: '删除此关注？',
  deleteBody: '你将不再收到它的通知。',
  lastNew: (name: string) => `最新资源：${name}`,
  noneNew: '还没有新内容',
  every: '检查间隔',
  backgroundNote: '检查可能会稍有延迟。强制停止 Maglev 会暂停检查。',
  riskyRow: '从风险源下载',
  riskyHint: '关闭：仅在风险源找到的资源会先在「搜索」中打开，并显示警告。',
  riskyHintNoWarnings: '请在「设置 › 搜索源」中开启「对风险源发出警告」。',
  /** The Add screen banner for a copy a watch found only on risky sources. Same words as the Search row. */
  riskyBanner: (names: string) => `风险源：${names}`,
} as const;
// endregion watch

// region updates
/** In-app updates and Report a bug. Screens: Settings > About. */
export const updateCopy = {
  versionBadge: '有可用更新',
  check: {
    title: '检查更新',
    checking: 'Checking…',
    upToDate: "已是最新版本",
    failed: "无法检查。请重试。",
    /** GitHub's rate limit, and github.com's own address couldn't answer either. `time` is local, like 14:20. */
    busy: (time: string | null) => (time ? `GitHub 当前繁忙。请在 ${time} 后重试。` : 'GitHub 当前繁忙。请稍后再试。'),
    unverified: "无法验证更新信息",
    noKey: "此版本无法检查更新",
  },
  /** The newest release needs a newer Android than this phone has. */
  newerAndroid: (version: string, needs: string, stays: string, here: string) =>
    `Maglev ${version} 需要 Android ${needs}。此手机将停留在 ${stays}，这是 Android ${here} 的最后一个版本。`,
  /** Settings > Updates: the manual check that reads GitHub's tags and digests, not the signed update information. */
  unsigned: {
    title: '用其他方式检查更新',
    subtitle: '仅在常规检查失败时使用。Maglev 会先询问。',
    dialogTitle: '不校验签名直接检查？',
    dialogBody:
      "Maglev normally offers only releases whose update information is signed. This check reads GitHub's release list instead. Maglev and Android still check that the file is ours and newer before it installs. It won't install on its own, and nothing it finds is remembered.",
    confirm: '去 GitHub 查看',
    cancel: '取消',
  },
  available: (version: string) => `Maglev ${version} 已可用`,
  managedBy: (by: 'fdroid' | 'obtainium' | 'play' | 'accrescent' | 'store') =>
    by === 'accrescent'
      ? '更新来自 Accrescent。'
      : by === 'store'
        ? '更新来自你安装 Maglev 的应用商店。'
        : `更新来自 ${by === 'fdroid' ? 'F-Droid' : by === 'obtainium' ? 'Obtainium' : 'Google Play'}。`,
  updatesRow: { title: '更新', autoCheck: '自动检查', autoCheckHint: 'Maglev 每天向 GitHub 查询一次最新版本。' },
  modes: [
    { value: 'ask', title: '通知我', description: '有新版本时发送通知。' },
    { value: 'download', title: '在 Wi-Fi 下下载，然后询问', description: '文件在 Wi-Fi 下下载，由你决定何时安装。' },
    { value: 'auto', title: '自动安装', description: '在 Wi-Fi 下下载，没有进行中的传输时安装。' },
  ],
  card: {
    title: (version: string) => `Maglev ${version}`,
    whatsNew: "更新内容",
    noNotes: '没有更新说明。',
    download: '下载',
    unsigned: "未找到更新签名。Maglev 仍会在安装前检查文件，并由你确认安装。",
    later: '稍后',
    openNetwork: '打开网络设置',
    skip: '跳过此版本',
    checkAgain: '重新检查',
    stillNewest: '这仍是最新版本。',
    checkAgainFailed: "无法检查，请稍后重试。",
    install: 'Install',
    retry: '重试',
    allowInstalls: '允许安装',
    downloading: '下载中',
    waitingForWifi: '正在等待 Wi-Fi',
    /** A tapped Download while Wi-Fi only is on and the phone is on mobile data. */
    waitingForWifiRule: '正在等待 Wi-Fi。「设置 → 网络」中开启了仅用 Wi-Fi。',
    installing: '安装中',
    confirm: '在 Android 显示的屏幕上确认。',
    ready: (version: string) => `Maglev ${version} 已就绪`,
  },
  /** Two-sentence status lines on the card; they name the setting and the way out, so they run past the notice length. */
  blockedBy: {
    wifi: '已开启仅用 Wi-Fi，因此会等待 Wi-Fi。请连接 Wi-Fi，或到「设置 → 网络」中更改。',
    vpn: '已开启仅用 VPN，因此会等待 VPN。请打开 VPN，或到「设置 → 网络」中更改。',
  },
  /** Why a file failed its checks, one short line under the notice. The keys are the engine's reason strings. */
  refusals: {
    'missing file': '下载文件已损坏。',
    'size mismatch': '下载文件已损坏。',
    'sha256 mismatch': '下载文件已损坏。',
    'unreadable package': '下载文件已损坏。',
    'installed app unreadable': "Maglev 无法读取已安装的应用。",
    'installed signer unreadable': "Maglev 无法读取已安装的应用。",
    'not a release copy': "此版 Maglev 无法自行更新。请从 GitHub 安装正式版。",
    'wrong package': "这不是 Maglev 的更新。",
    'different signer': "未使用 Maglev 签名。",
    'signer unreadable': "未使用 Maglev 签名。",
    "versionCode not the manifest's": "与公布的版本不一致。",
    "versionCode not the tag's": "与公布的版本不一致。",
    pulled: '此版本已撤回。',
    'not newer': "并不比当前版本新。",
    'needs a newer Android': '需要更新的 Android 版本。',
    "no code for this phone's ABI": "不是为这台手机构建的。",
    'too large': "文件过大。",
    'unexpected address': '来源地址异常。',
  } as Record<string, string>,
  notices: {
    invalid: "此更新未通过 Maglev 的检查，因此未安装。",
    needsPermission: '要安装更新，请允许 Maglev 安装应用。',
    restartWarning: 'Maglev 会关闭以进行安装。点按通知可重新打开。',    downloadFailed: "无法下载更新，请重试。",
    blocked: "当前无法下载。请检查网络连接后重试。",
    storageFull: "空间不足，无法更新。",
    installFailed: "Android 未安装此更新，请重试。",
    cantInstallHere: "此更新无法安装在这台手机上。",
    notOffered: '此更新已不再提供，正在重新检查。',
    androidBlocked: 'Android 阻止了此更新。点按重试。',
    checkFirst: "无法重新检查更新，请稍后再试。",
    checkFirstAt: (time: string) => `无法重新检查更新，请在 ${time} 后重试。`,
    /** The install never reported back, so the file is still here and Install tries again. */
    installDidntFinish: "安装未完成。点按「安装」重试。",
  },
  hints: {
    firstUpdate: '首次更新时 Android 会要求你确认。之后更新便可自行安装。',
  },
  /** A copy signed with another key than the releases: Android refuses every update over it. */
  foreign: {
    body: "此版 Maglev 由其他人构建，无法自行更新。从 GitHub 安装一次，之后即可正常更新。",
    button: '打开 GitHub',
    devBuild: "这是调试版本，不会自行更新。",
  },
  report: {
    title: '报告问题',
    subtitle: '打开 GitHub',
  },
} as const;
// endregion updates

// region self-updating lists
export const listsCopy = {
  autoUpdate: '自动更新列表',
  checkNow: '立即检查',
  checking: '正在检查',
  adList: {
    title: '过滤列表',
    updated: (when: string) => `Updated ${when}`,
  },
  sources: {
    title: '搜索源和追踪器',
    updated: (when: string) => `Updated ${when}`,
    /** After a check that found the list current or applied a new one. */
    checked: (when: string) => `Checked ${when}`,
    builtIn: '内置',
  },
  /** Short results shown in the row value. */
  values: {
    upToDate: '已是最新',
    updated: '已更新',
    updatedSources: (n: number | string) => `已更新。${n} 个源有变动`,
    failed: "无法检查。请重试。",
  },
  /** Sentences shown under a row. */
  hints: {
    autoUpdateSubtitle: '每天一次更新过滤列表、搜索源和追踪器。',
    rejected: "该列表未通过 Maglev 的检查，因此未使用。",
    blocked: '当前网络设置阻止了此下载。',
    noBrowser: "这台手机无法打开浏览器，因此未使用广告列表。",
  },
  providers: {
    turnedOff: '已被 Maglev 关闭',
    turnedOffWithNote: (note: string) => `已被 Maglev 关闭。${note}`,
  },
  browser: {
    upToDate: '拦截列表已是最新。',
  },
} as const;
// endregion self-updating lists

// region browser find and text size
export const findCopy = {
  menuRow: '页内查找',
  placeholder: '页内查找',
  noMatches: '没有匹配项',
  count: (n: number | string, total: number | string) => `${n}/${total}`,
  matchLabel: (n: number | string, total: number | string) => `匹配 ${n}/${total}`,
  previous: '上一个匹配',
  next: '下一个匹配',
  close: '关闭查找',
} as const;

export const textSizeCopy = {
  menuRow: '文字大小',
  title: '文字大小',
  settingsLabel: '文字大小',
  value: (percent: number | string) => `${percent}%`,
  smaller: '缩小文字',
  larger: '放大文字',
  reset: '重置',
} as const;
// endregion browser find and text size

// region long names: a transfer's whole name on its detail screen and above the selection bar
export const longNameCopy = {
  more: '显示更多',
  less: '显示更少',
} as const;
// endregion long names

export const remindersCopy = {
  title: '想偶尔收到提醒吗？',
  choose: '偶尔提醒',
  body: '小技巧、更新消息和支持 Maglev 的方式。最多每 14 天一次。下载提醒保持不变。',
  settingsBody: '偶尔发送小技巧、更新消息和支持 Maglev 的方式。',
  stop: '连续两次选择「暂不」，即可永久停止提醒。',
  locked: '关闭 · 已锁定。你已两次选择「暂不」，提醒已永久停止。',
  blocked: 'Android 已拦截这些提醒。',
  unavailable: '无法检查提醒设置，请重试。',
  failed: '无法保存你的选择，请重试。',
} as const;

// region subtitle settings. Strings shared with the sheet live in utils/subtitles/copy.ts.
export const subtitleSettingsCopy = {
  languages: {
    title: '语言',
    caption: '优先采用列表靠前的语言。留空则跟随手机设置。',
    yours: '你的语言',
    all: '所有语言',
    search: '搜索语言',
    followsPhone: '在你选择语言之前，跟随手机设置。',
    noMatchTitle: '未找到语言',
    noMatch: (query: string) => `没有匹配“${query}”的语言。`,
    moveUp: (name: string) => `上移 ${name}`,
    moveDown: (name: string) => `下移 ${name}`,
    remove: (name: string) => `Remove ${name}`,
  },
  hearing: {
    title: '听障人士',
    caption: '同时描述声音的字幕。选择「两者都显示」时，会与其他字幕并列显示。',
  },
  sources: {
    title: '字幕源',
    pageTitle: '字幕源',
    caption: '点按「查找字幕」时，Maglev 会向你启用的字幕源查询。',
    empty: '暂无源',
    emptyBody: '字幕源会随应用和列表更新下发。',
    on: (n: number) => `On · ${n}`,
    off: '关闭',
    nothingOnTitle: '没有开启的源',
    nothingOn: '在下方开启一个源。',
    footer: "Maglev 不托管任何字幕，字幕源均为第三方网站。",
    listLine: (when: string) => `源列表：${when}`,
    toggle: (name: string) => `使用 ${name} 获取字幕`,
    matchesBy: '查找字幕',
    spokenLanguages: '语言',
    website: '网站',
  },
  account: {
    title: 'OpenSubtitles 账号',
    subtitle: '登录以提高每日额度',
  },
  opensubtitles: {
    addTitle: '添加 OpenSubtitles',
    addSubtitle: '需要免费 API 密钥',
    title: 'OpenSubtitles',
    pageTitle: 'OpenSubtitles',
    enableTitle: '使用 OpenSubtitles',
    enableSubtitle: '按文件指纹和标题搜索',
    enableNeedKey: '请先在下方添加 API 密钥',
    keySection: 'API 密钥',
    keyHelp: '在 opensubtitles.com 的 API Consumers 下创建免费密钥。密钥保存在安全存储中。',
    testAndSave: '测试并保存密钥',
    recheck: 'Re-check',
    removeKey: '移除密钥',
    testing: '测试中',
    accountSection: '账号',
    modeKeyOnly: '仅密钥 · 5 次/天',
    modeAccount: '免费账号 · 20 次/天',
    anonNote: '不登录时每天可下载 5 次。',
    passwordNote: '仅用于换取 24 小时令牌。密码不会被保存。',
    signIn: '登录',
    signingIn: '登录中',
    signOut: '退出登录',
    quotaSection: "今日额度",
    useForAutoTitle: '用于自动获取字幕',
    useForAutoSubtitle: '在每日额度内下载完全匹配的字幕。',
    privacyCaption:
      '搜索时会把文件名和已完成视频的 64 KB 指纹发送给 OpenSubtitles。手动输入的名字不会发送指纹。',
    banners: {
      rejectedTitle: "OpenSubtitles 不接受此密钥",
      rejectedBody: '请重新粘贴密钥，或在 opensubtitles.com 上新建密钥。',
      badCredentialsTitle: "无法登录",
      badCredentialsBody: '请检查 OpenSubtitles 用户名和密码后重试。',
      exhaustedTitle: "今日 OpenSubtitles 下载次数已用完",
      exhaustedBody: (time: string) => `${time} 后还有更多。仍可搜索，只是无法下载。`,
      offlineTitle: "无法连接 OpenSubtitles",
      offlineBody: '请检查网络连接后重试。',
      tokenExpiredTitle: 'OpenSubtitles 登录已过期',
      tokenExpiredBody: '请重新登录以使用每日 20 次下载额度。',
      saveFailedTitle: "无法在这台手机上保存密钥",
      saveFailedBody: '请重试。',
    },
    sheet: {
      rejectedTitle: "OpenSubtitles 不接受此密钥",
      quotaUsedUp: (time: string) => `OpenSubtitles 下载次数已用完，${time} 后恢复`,
      openSettings: '打开设置',
      quotaLeft: (remaining: number, limit: number) => `OpenSubtitles · 今日还剩 ${remaining}/${limit}`,
    },
  },
} as const;
// endregion subtitle settings

// region new-feature highlight
export const highlightCopy = {
  notNow: '以后再说',
  allNotes: '全部更新说明',
  footer: '可在「设置 → 更新」中关闭',
  settingTitle: '更新后显示新功能',
  settingSubtitle: '大版本更新后显示一张简短的卡片。',
} as const;
// endregion new-feature highlight

// region network advanced
/** app/settings/network.tsx, app/settings/network-advanced.tsx, components/settings/NetworkRestartBanner.tsx, utils/networkStatus.ts */
export const networkAdvancedCopy = {
  rowTitle: '高级',
  rowSubtitle: '端口、加密、代理、节点发现和已屏蔽地址。',
  pageTitle: '高级网络',
  restartTitle: '重启下载器以应用这些更改',
  restartAction: '重启',
  restarting: 'Restarting\u2026',
  restarted: '下载器已重启。',
  restartFailed: "无法重启下载器，请重试。",
  noFile: '未选择文件',
  unreadable: "无法读取屏蔽列表",
  rules: (count: number) => (count === 1 ? '1 rule' : `${toName(count)} rules`),
  // Peer connection encryption. Each choice says what it costs; the note is true for all three.
  encryptionTitle: '加密节点连接',
  encryptionPrefer: '尽量',
  encryptionPreferDetail: '对端支持时加密。未加密的连接仍可能被识别。',
  encryptionRequire: '始终',
  encryptionRequireDetail: "跳过无法加密的节点。某些种子可能找不到任何节点。",
  encryptionOff: '关闭',
  encryptionOffDetail: "从不加密。部分节点将无法连接。",
  encryptionCaption: '让运营商更难识别种子流量。',
  encryptionNote: "它不会向节点隐藏你下载的内容和你的地址。需要时请使用 VPN。",
} as const;
// endregion network advanced

// region boost
/** components/settings/BoostCard.tsx, components/transfers/BoostStrip.tsx, components/transfers/DownloadStats.tsx. The notification's words live in Kotlin. */
export const networkCopy = {
  boost: {
    header: '加速模式',
    title: '加速模式',
    subtitle: '同时使用 Wi-Fi 和移动数据，下载更快。',
    caption: '更耗电。达到限额、漫游或使用 VPN 时会停止。',
    limitLabel: '移动数据限额',
    noLimit: '不限速',
    limitRange: '在 50 MB 到 1 TB 之间选择。',
    limitAmountLabel: '移动数据限额数值',
    limitUnitLabel: (unit: string) => `单位：${unit}。点按可更改。`,
    periodLabel: '统计已用流量',
    perDay: '每天',
    perMonth: '每月',
    monthStartTitle: '每月起始日',
    monthStartSheetTitle: '每月起始日',
    monthStartSheetBody: '套餐续订的日期，1 到 31。',
    monthStartInvalid: '请输入 1 到 31 的整数。',
    chargingTitle: '仅在充电时',
    chargingSubtitle: '手机未充电时，加速模式会暂停。',
    usedDay: '今日已用',
    usedMonth: '本月已用',
    reset: '重置统计',
    disabledVpnOnly: "开启「仅通过 VPN 下载」时，加速模式无法运行。",
    disabledProxy: "设置了代理时，加速模式无法运行。",
    disabledWifiOnly: "开启仅用 Wi-Fi 时，加速模式无法运行。",
    sheetTitle: '开启加速模式？',
    sheetBody: '加速模式运行时会使用移动数据并更耗电。若设置了限额，达到限额时会停止；漫游或使用 VPN 时也会停止。',
    sheetNote: '某些网站只支持单一连接，这类网站仍使用 Wi-Fi。',
    sheetConfirm: '开启',
    sheetCancel: '取消',
    stripOn: '加速模式已开启',
    stripStarting: '加速模式正在启动',
    stripWaiting: '正在等待移动数据',
    stripUnavailable: "移动数据不可用",
    stripUnavailableLine: '请为加速模式开启移动数据。',
    stripMobileFailing: "移动数据无法连接到服务器",
    stripMobileFailingLine: 'Wi-Fi 继续传输，加速模式会持续尝试。',
    stripPaused: '加速模式已暂停',
    stripLimitDay: (size: string) => `今日的 ${size} 已用完。Wi-Fi 继续传输。`,
    stripLimitMonth: (size: string) => `本月的 ${size} 已用完。Wi-Fi 继续传输。`,
    stripVpn: '使用 VPN 时加速模式关闭',
    stripVpnLine: 'VPN 会隐藏你的地址。',
    stripRoaming: '漫游时加速模式关闭',
    stripHot: (tempC: number | null) => `手机温度偏高${tempC === null ? '' : ` (${tempC}°C)`}。降温后加速模式会恢复。`,
    stripBatterySaver: '省电模式已开启。',
    stripCharging: '加速模式仅在充电时运行。',
    stripDataSaver: '加速模式已关闭',
    stripDataSaverLine: 'Maglev 的流量节省程序已开启。',
    stop: 'Stop',
    changeLimit: '更改限额',
    openSettings: '打开设置',
    onMobileData: '使用移动数据',
    connectionsOnMobile: (n: number) => `${n} 使用移动数据`,
    oneConnection: '此网站仅支持单一连接，因此仍使用 Wi-Fi。',
  },
} as const;
// endregion boost

/** The browser's ⋮ page menu: icon-row labels and the Site settings row. */
export const pageMenuCopy = {
  forward: '前进',
  /** The icon row's Found: opens the found-files list, with the count once something is found. */
  files: (n: number) => (n > 0 ? `Found · ${n}` : '已找到'),
  /** The icon row's switch for "Blocking on this site", lit while it is on. */
  blockAds: '拦截广告',
  reload: '重新加载',
  stop: 'Stop',
  bookmark: '书签',
  share: '分享',
  desktopSite: '桌面版网站',
  savePdf: '保存为 PDF',
  /** One site's exception to "Block cookies from other sites". The page menu and Site settings show the same row. */
  siteCookies: '允许来自其他网站的 Cookie',
  siteCookiesOff: "已关闭。若此处的播放器或登录无法使用，请开启。",
  siteCookiesOn: (site: string) => `仅对 ${site} 开启。`,
  siteSettings: '网站设置',
  browserSettings: '浏览器设置',
  closeBrowser: '关闭浏览器',
  adsBlocked: '拦截已开启',
  adsAllowed: '拦截已关闭',
  /** "Reload without blocking": this visit only. */
  reloadWithout: '不拦截重新加载',
  reloadWithoutLine: '适用于页面显示异常时。',
  reloadWith: '启用拦截重新加载',
  reloadWithLine: '本次访问已关闭拦截。',
  /** The note at the bottom of an exempt page. */
  visitOff: '本次访问已关闭拦截',
  visitOn: '重新开启',
  popupsSummary: (mode: '询问' | '允许' | '拦截') => `Pop-ups: ${mode}`,
  blockedHere: (n: number | string) => `已在此拦截 ${n} 项`,
} as const;

/** The Site settings sheet: opens from the ⋮ menu and from the padlock in the address bar. */
export const siteSheetCopy = {
  title: '网站设置',
  secure: '安全连接',
  notSecure: '不安全',
  adsSection: '广告和追踪器',
  adsToggle: '此网站的拦截',
  adsOff: '已关闭。此处会加载广告和追踪器。',
  cookiesSection: 'Cookie',
  popupsSection: '弹窗和重定向',
  blockedOnPage: (n: number | string) => `此页面已拦截 ${n} 项`,
  ask: '询问',
  allow: '允许',
  block: '拦截',
  askHint: '打开弹窗前会先弹出卡片询问。',
  allowHint: '此网站的弹窗会在新标签页中打开。',
  blockHint: '此网站的弹窗一律不打开。',
  redirectToggle: '阻止自动跳转',
  redirectHint: '防止此网站自动将你带到其他网站。',
  redirectBlocked: '已阻止跳转',
  redirectChoices: '已阻止的跳转',
  redirectUnavailable: '无法再次打开',
  redirectFrom: (host: string) => `From ${host}`,
  redirectOpenOnce: '打开一次',
  redirectApp: '其他应用',
  clear: '清除此网站的数据',
  padlockLabel: '网站设置',
} as const;

/**
 * The browser's blocked page: a filter list blocks the whole address (a scam site, a tracking redirect), or the first
 * filter engine never came. What was stopped, why in one plain sentence, and two ways out.
 */
export const blockedPageCopy = {
  siteTitle: 'Maglev 已阻止此网站',
  linkTitle: 'Maglev 已阻止此链接',
  /** Lists of trackers: the page is a tracking link on the way somewhere else. */
  trackerBody: (host: string, list: string) => `此链接经由 ${host}，它位于 ${list} 名单中，该名单列出会追踪你的网站。`,
  scamBody: (host: string, list: string) => `${host} 位于 ${list} 名单中，该名单列出已知的诈骗和恶意软件网站。`,
  adBody: (host: string, list: string) => `${host} 位于 ${list} 名单中，该名单列出广告和追踪器地址。`,
  unknownBody: (host: string) => `${host} 在你的某个过滤列表中。`,
  openOnce: "如果你确定它是安全的，可以仅打开这一次。",
  goBack: '返回',
  openAnyway: '仍然打开',
  couldntStartTitle: "无法启动拦截",
  couldntStartBody: "Maglev 无法准备好广告拦截，因此没有在不拦截的情况下打开此页面。",
  tryAgain: '重试',
} as const;

/** The browser's own page for a load that failed. A title that says what happened, one line on what to do, Try again. */
export const loadErrorCopy = {
  notFound: { title: "找不到此网站", body: '请检查地址是否有拼写错误后重试。' },
  redirectNotFound: { title: "找不到此链接的指向", body: '该网站将你带到了一个不存在的地址。' },
  offline: { title: '无连接', body: '请检查 Wi-Fi 或移动数据后重试。' },
  timeout: { title: '此网站响应超时', body: '网站可能已下线或较慢，请稍后再试。' },
  refused: { title: "无法连接此网站", body: "该网站未接受连接，可能已下线。" },
  other: { title: "无法打开此页面", body: '加载被某处中断，请重试。' },
  tryAgain: '重试',
  goBack: '返回',
} as const;

/** Detail screens: when a download was added and when it finished. Unknown times hide their row. */
export const timeRowsCopy = {
  started: '已开始',
  finished: '完成时间',
} as const;

/** Search: the Custom size sheet under the size slider. */
export const customSizeCopy = {
  button: '自定义大小',
  title: '自定义大小',
  subtitle: '未知大小的文件始终显示。',
  smallest: '最小',
  largest: '最大',
  noMinimum: '无最小值',
  noMaximum: '无最大值',
  clearSmallest: '清除最小值',
  clearLargest: '清除最大值',
  smallestUnit: '最小单位',
  largestUnit: '最大单位',
  apply: '应用',
  cancel: '取消',
  removeChip: '移除大小筛选',
  errors: {
    bad: '请输入数字，例如 1.5',
    over: "超出 1024 TB",
    zero: '最大值必须大于 0',
    order: '最小值必须小于最大值',
  },
} as const;

/** Playlists: the Choose videos screen, its result list and the lines on Transfers. */
export const PLAYLIST_COPY = {
  stopFailed: "无法停止添加。",
  cleanupFailed: "无法完成停止操作，请重试。",
  accountStopFailed: "无法停止使用你的账号。",
  chooseAgain: '重新选择',
  oldSelection: '此旧列表只保存了条目位置。请打开帖子重新选择要下载的内容。',
  omittedVideos: (n: number) => `Maglev 已跳过 ${n === 1 ? '1 个不可用的视频' : n + ' 个不可用的视频'}。`,
  title: '选择视频',
  reading: '正在读取播放列表…',
  readFailedTitle: "无法读取此播放列表",
  tryAgain: '重试',
  /** On a finished playlist: runs only the videos that failed again, in the same list. */
  tryAgainFailed: (n: number) => `重试失败的 ${n} 项`,
  back: '返回',
  picked: (n: number, total: number) => `已选 ${n}/${total}`,
  showingFirst: (shown: number, total: number) => `显示前 ${shown} 个，共 ${total} 个`,
  /** List entries the site gave no address for. The video card says the same (QuickShareText.noLinkLine). */
  noLink: (n: number) => (n === 1 ? '有 1 个视频被略过，网站未提供其链接。' : `有 ${n} 个视频被略过，网站未提供它们的链接。`),
  selectAll: '全选',
  clear: 'Clear',
  pickRange: '选择范围',
  rangeTitle: '选择范围',
  from: '开始',
  to: 'To',
  pickThese: '选择这些',
  rangeHelper: "会追加到已选内容中。",
  rangeError: (total: number) => `请输入 1 到 ${total} 的数字，起始值在前。`,
  loadMore: 'Load 100 more',
  loadingMore: 'Loading…',
  qualityLabel: '统一画质',
  qualities: { best: '最佳', '720p': '720p', '480p': '480p', audio: '仅音频' },
  unavailable: "无法下载",
  pickAtLeastOne: '请至少选择一个视频',
  download: '下载',
  /** Above Download: how many this add takes. */
  toDownload: (n: number) => `待下载的 ${n} ${n === 1 ? '个视频' : '个视频'}`,
  /** One add takes this many videos (the engine keeps the same cap), so a long playlist goes in several adds. */
  addLimit: 500,
  /** Shown under the picks when more than `addLimit` are picked: the first ones go in, the rest wait for another add. */
  capNote: (limit: number, picked: number) =>
    `一次最多添加前 ${limit.toLocaleString('en-US')} 个，共选了 ${picked.toLocaleString('en-US')} 个。剩下的请稍后重新选择。`,
  starting: 'Starting…',
  startFailed: "无法开始处理列表，请重试。",
  /** A queue that is running: `at` is the video being added. */
  adding: (at: number, total: number) => `正在添加 ${at}/${total}…`,
  stopAdding: '停止添加',
  stopping: 'Stopping…',
  resultsTitle: '结果',
  done: '完成',
  gone: "此列表已不存在。",
  results: {
    added: '添加时间',
    duplicate: '已在 Maglev 中',
    timeout: '耗时太久',
    no_space: '未添加：存储已满',
    stopped: '未添加：你已停止',
    /** An entry that never ran because the list stopped itself: it has not failed, and Resume goes on with it. Why is said once, above the list (`signInCopy.queueListStoppedLine`). */
    listStopped: '等待中',
    waiting: '等待中',
    reading: 'Reading…',
    adding: 'Adding…',
  },
  /**
   * The line on Transfers and the top of the result list once a queue has ended. `added` is only what this queue added;
   * `already` is what was in Maglev before, said apart so adding the same list again never reads as new downloads.
   */
  summary: {
    done: (added: number, total: number, notAdded: number, already = 0) =>
      `已添加 ${added}/${total}。${already > 0 ? ` ${already} 项已在 Maglev 中。` : ''}${notAdded > 0 ? ` ${notAdded} 项无法下载。` : ''}`,
    full: (added: number, total: number, already = 0) =>
      `存储空间已满。已添加 ${added}/${total}。${already > 0 ? ` ${already} 项已在 Maglev 中。` : ''}`,
    stopped: (added: number, total: number, already = 0) =>
      `已停止。已添加 ${added}/${total}。${already > 0 ? ` ${already} 项已在 Maglev 中。` : ''}`,
  },
  showDetails: '显示详情',
  dismiss: 'Dismiss',
  openJob: '打开',
  jobWaiting: '等待开始…',
  jobAdding: '正在添加到 Maglev',
  jobFailedTitle: "无法添加此下载",
  /** On a job's banner while it waits, reads or adds: stops it. */
  cancelJob: '取消',
} as const;

/** The same screen on a music site's album or set: songs, not videos. Only the words that name the items differ. */
const PLAYLIST_SONGS_COPY = {
  ...PLAYLIST_COPY,
  title: '选择歌曲',
  reading: '正在读取列表…',
  readFailedTitle: "无法读取此列表",
  noLink: (n: number) => (n === 1 ? '有 1 首歌曲被略过，网站未提供其链接。' : `有 ${n} 首歌曲被略过，网站未提供它们的链接。`),
  pickAtLeastOne: '请至少选择一首歌曲',  toDownload: (n: number) => `待下载的 ${n} ${n === 1 ? '首歌曲' : '首歌曲'}`,
  capNote: (limit: number, picked: number) =>
    `一次最多添加前 ${limit.toLocaleString('en-US')} 首，共选了 ${picked.toLocaleString('en-US')} 首。剩下的请稍后重新选择。`,
} as const;

/** The Choose videos words for a video list, or the song words for a music list. */
export function playlistCopy(music: boolean): typeof PLAYLIST_COPY | typeof PLAYLIST_SONGS_COPY {
  return music ? PLAYLIST_SONGS_COPY : PLAYLIST_COPY;
}

// region sign-in
/**
 * Sign-in for video sites: every word a screen shows about it. Built from codes only (never an engine message or a
 * code string); the card's and the notifications' copy is `share/QuickShareText.kt`, mirrored in
 * `quickShareCopy.video.errorTitles`. `{site}` in the spec is the `site` argument, `{n}` a count.
 */
export const signInCopy = {
  needsTitle: '此视频需要你的账号',
  needsTitleShort: '需要你的账号',
  needsBody: (site: string) => `${site} 仅向已登录的用户显示此视频。`,
  mayNeedAccountBody: '此帖子可能需要登录，也可能已被删除。',
  signInTo: (site: string) => `登录 ${site}`,
  /** Half of a button pair; the sheet's title already names the site. */
  signIn: '登录',
  signInToCaption: "会打开 Maglev 的浏览器。完成后请回到这里。",
  tryWithAccount: '用我的账号重试',
  signedInTo: (site: string) => `已登录 ${site}`,
  anotherAccount: '使用其他账号登录',
  otherWays: '使用 Cookie 文件',
  otherWaysCaption: "适用于无法在此登录的网站",
  askNextTime: (site: string) => `下次自动使用你在 ${site} 的账号？`,
  yes: '是',
  no: 'No',
  ytRisk: '用账号进行大量下载，可能被 YouTube 限制或封禁。',
  optionsRow: '你的账号',
  optionsDontUse: "不使用",
  optionsUse: '使用我的账号',
  optionsExpired: '你的账号选择已过期',
  optionsExpiredBody: '此页面是用你的账号读取的。请再次用账号才能从中下载。',
  tabBar: '已登录？回到视频',
  tabNotPrivate: "此标签页不是隐私标签页，因此会保持登录。隐私标签页仍保持隐私。",
  privateSignInTitle: '无痕浏览已开启',
  privateSignInBody: '在这台手机上，登录状态只持续到离开浏览器为止。',
  openSettings: '打开设置',
  close: '关闭',
  tryAgain: '重试',
  openCookiesFile: '打开 Cookie 文件',
  queueUseAccount: (n: number) => `为这 ${n} 个视频使用我的账号`,
  queueNextTime: (site: string) => `下次也在 ${site} 使用`,
  queueTryWithAccount: '用我的账号尝试这些',
  queueListStopped: '列表已停止',
  queueListStoppedLine: (reason: string) => `列表已停止。${reason}`,
  queueNeedAccount: (n: number) => `${n} 项需要你的账号`,
  queueRetryFailed: "无法再次运行这些项目。",
  queueStopAccount: '停止使用我的账号',
  /** Why a queue stopped itself, by the code that stopped it (`VideoQueue.listStoppedBy`). */
  listStoppedReasons: {
    SITE_RATE_LIMITED: 'YouTube 正在限制你的账号，最长一小时。',
    SIGN_IN_PRIVATE: '无痕浏览已开启。',
    SIGN_IN_FILE_UNREADABLE: '请重新导入你的 cookies 文件。',
    SIGN_IN_BROWSER_UNSUPPORTED: "Maglev 的浏览器无法在这台手机上共享登录状态。",
  },
  listStoppedRateLimited: (site?: string | null) =>
    site && site !== 'youtube.com'
      ? `${site} 目前正在限制你的账号或连接。`
      : 'YouTube 正在限制你的账号，最长一小时。',
  listStoppedNotSignedIn: (site: string) => `Maglev 尚未登录 ${site}。`,
  settingsRow: '使用你账号的站点',
  settingsRowNone: '暂无',
  settingsRowMore: (site: string, n: number) => `${site} 等 ${n} 个`,
  pageIntro:
    '仅在视频需要时使用，且只用于该站点。下载器会获得一份登录信息的副本，用完后删除。',
  /** The status word of a site's row (`SignInStatusWord`). */
  status: {
    signedIn: '已登录',
    notSignedIn: '未登录',
    signedInHere: '已在此登录',
    notSignedInYet: '尚未登录',
    file: '使用你的 cookies 文件',
    private: '关闭无痕浏览后即可使用',
  },
  addSite: '添加站点',
  siteField: '站点',
  add: '添加',
  siteBad: "Maglev 无法在这个站点使用你的账号。试试 youtube.com 这样的地址。",
  stopUsing: '停止使用我的账号',
  removeTitle: (site: string) => `停止在 ${site} 使用你的账号？`,
  removeKeep: '保持登录',
  removeSignOut: '同时退出登录',
  /** Screen readers hear what each short button does to the account. */
  removeKeepLabel: '停止使用你的账号，保持登录',
  removeSignOutLabel: '停止使用你的账号并退出登录',
  cancel: '取消',
  removeSignOutCaption: (site: string) => `还会在 Maglev 的浏览器中退出 ${site} 的登录。`,
  removeSignOutCaptionGoogle: "还会在 Maglev 的浏览器中退出 YouTube 和 Google（包括 Gmail）的登录。",
  otherIntro:
    "如果某个站点不允许在 Maglev 的浏览器中登录，你可以从电脑上以 cookies 文件的方式带入登录状态。",
  otherStep1: '在电脑上用 Chrome 或 Firefox 登录该站点。',
  otherStep2: '使用能保存 "cookies.txt" 文件的浏览器扩展。',
  otherStep3: '把文件发送到手机，然后在此点按导入。',
  importRow: '导入 cookies 文件',
  importCaption: 'Maglev 会在这台手机上加密保存它，且从不备份。',
  fileRow: 'cookies 文件',
  /** `list` is up to three sites joined with commas and "and", then "and {n} more"; `date` is the short date (2 Dec). */
  fileCovers: (list: string, date: string) => `Covers ${list}. Imported ${date}.`,
  fileUnreadable: '请重新导入 Cookie 文件',
  imported: (n: number) => `已为 ${n} 个站点（${n === 1 ? 'site' : 'sites'}）导入 cookies。`,
  /** The inline line under Import, by the code Kotlin answered. */
  importErrors: {
    COOKIES_FILE_UNREADABLE: "Maglev 无法打开该文件。",
    COOKIES_FILE_TOO_BIG: '该文件太大，不适合作为 cookies 文件。',
    COOKIES_FILE_JSON: '这是 JSON 格式的 cookies 文件。请改为导出为 cookies.txt（Netscape 格式）。',
    COOKIES_FILE_NOT_NETSCAPE: "这不是 cookies.txt 文件。请按 Netscape 格式导出。",
    COOKIES_FILE_EMPTY: '该文件中没有 Maglev 能用的 cookies，可能已经过期。',
    /** The engine could not save a good file just now, or answered a code this screen doesn't know. */
    SAVE_FAILED: "Maglev 刚才没能保存，请重试。",
  },
  replace: '替换',
  removeFile: 'Remove',
  ytRotation:
    '在 YouTube 上，请从无痕窗口导出：登录后在同一标签页打开 youtube.com/robots.txt，导出，然后关闭窗口。否则 YouTube 会注销这份副本。',
  privateOffTitle: '关闭无痕浏览？',
  privateOffBody:
    "这会退出 Maglev 浏览器中所有站点的登录。",
  privateOffYes: '关闭',
  privateOffNo: '保持开启',
  /** A title by code, for the screens (the card's shorter ones are `quickShareCopy.video.errorTitles`). */
  titles: {
    SITE_NEEDS_LOGIN: '此视频需要你的账号',
    SITE_SIGN_IN_REFUSED: "你的账号无法观看此内容",
    SITE_BLOCKED_WITH_SIGN_IN: 'YouTube 已拦截',
    SITE_RATE_LIMITED: '下载次数暂时过多',
    SITE_MAY_NEED_LOGIN: '可能需要你的账号',
    SIGN_IN_PRIVATE: '无痕浏览已开启',
    SIGN_IN_BROWSER_UNSUPPORTED: "无法使用 Maglev 的浏览器",
    SIGN_IN_MISSING: '此视频需要你的账号',
    SIGN_IN_FILE_UNREADABLE: '请重新导入 Cookie 文件',
    SIGN_IN_UNAVAILABLE: "无法使用你的账号",
  },
  openInBrowser: '浏览器',
  notInCookiesFile: '不在你的 Cookie 文件中',
} as const;
// endregion sign-in

/**
 * The title of the error card when reading a video's options fails, by what went wrong: a slow site is not an
 * unusable link, and a missing video is not an outdated reader. Other codes get the general title.
 */
export function videoReadErrorTitle(code: string | null | undefined, post = false, song = false, page = false): string {
  switch (code) {
    case 'NETWORK':
      return "你处于离线状态";
    case 'READ_TIMEOUT':
      return '站点响应超时';
    case 'SITE_UNAVAILABLE':
      return post ? "此帖子不可用" : "此视频不可用";
    case 'SITE_NEEDS_LOGIN':
      return signInCopy.needsTitle;
    case 'SITE_SIGN_IN_REFUSED':
      return post ? "你的账号无法查看此项" : signInCopy.titles.SITE_SIGN_IN_REFUSED;
    case 'SITE_MAY_NEED_LOGIN':
    case 'SITE_BLOCKED_WITH_SIGN_IN':
    case 'SITE_RATE_LIMITED':
    case 'SIGN_IN_PRIVATE':
    case 'SIGN_IN_BROWSER_UNSUPPORTED':
    case 'SIGN_IN_FILE_UNREADABLE':
    case 'SIGN_IN_UNAVAILABLE':
      return signInCopy.titles[code];
    case 'SIGN_IN_MISSING':
      return signInCopy.needsTitle;
    case 'SITE_PROTECTED':
      return "Maglev 无法保存此视频";
    case 'SITE_UPCOMING':
    case 'STREAM_LIVE':
      return "此视频尚未就绪";
    case 'SITE_NO_VIDEO':
      return post ? "无法读取此帖子" : '此处没有媒体';
    case 'SITE_SNAPCHAT_DOWN':
      return snapchatCopy.downTitle;
    case 'SITE_SNAPCHAT_STORY':
      return snapchatCopy.storyTitle;
    case 'SITE_NO_FORMAT':
    case 'SITE_STREAM_ONLY':
    case 'SITE_NOT_SUPPORTED':
      return "Maglev 暂时无法保存此项";
    case 'VIDEO_SITES_OUTDATED':
    case 'OUTDATED':
      return '视频支持需要更新';
    case 'VIDEO_SITES_UNAVAILABLE':
      return "视频站点不可用";
    case 'SITE_READER_FAILED':
      return "视频解析器无法启动";
    case 'SITE_JS_ENGINE_FAILED':
      return "无法在此手机上读取 YouTube";
    case 'SITE_BLOCKS_READER':
      return '此网站正在屏蔽 Maglev';
    case 'LAN_ADDRESS':
      return empty.addDownload.badLink.title;
    default:
      if (song) return "无法读取此歌曲";
      if (page) return "无法读取此链接";
      return post ? "无法读取此帖子" : "无法读取此视频";
  }
}

/** Giving a link download a new link: the row, the Change link sheet, the choice and the browser's hand-off (`specs/link-downloads`). */
export const RELINK = {
  rowTitle: '链接',
  change: '更改',
  copy: '复制',
  slowHint: '太慢？换个链接试试。',
  sheetTitle: '更换链接',
  pausedWhile: '更换链接期间已暂停',
  currentLink: '当前链接',
  copyLink: '复制链接',
  newLink: '新链接',
  checking: '正在检查链接…',
  use: 'Use link',
  openSettings: '打开设置',
  fromPage: '在页面上查找',
  fieldLabel: '粘贴同一文件的新链接',
  pasteLabel: '粘贴',
  notALink: "这不是链接。",
  clipboardEmpty: '剪贴板是空的。',
  /** The browser's banner while it waits: a short title beside Cancel, and the download's name in the line under it. */
  waitingTitle: '点按你需要的文件',
  waitingBody: (name: string) => `Maglev 将用它的链接下载 ${name}。`,
  /** Short enough to sit beside Cancel; screen readers hear the whole sentence (useForThisLabel). */
  useForThis: '使用此链接',
  useForThisLabel: '将此链接用于此下载',
  /** On a stream whose name says nothing about the download that waits for a link. */
  useFor: (name: string) => `对 ${name} 使用此链接`,
  heldWifi: '等到「仅限 Wi-Fi」设置允许下载时再继续。',
  heldOffline: '等待你重新联网。',
  heldVpn: '等到「仅限 VPN」设置允许下载时再继续。',
  updated: '链接已更新。',
  /** A pasted link the site refused, after the download's own page gave a fresh one. */
  refusedReadPage: '该链接被拒绝，改为从页面获取了新链接。',
  keepOld: '保留旧链接',
  startOver: '重新开始',
  choiceBody: '保留旧链接，或用这个链接从 0 重新开始。重新开始会删除此下载已有的内容。',
  differentFile: '该链接是另一个文件。',
  failed: "无法使用该链接。",
  /** The site asks for a sign-in, and nothing the download has could tell whether a new link leads to its file, or the site's answer can't be compared with it. */
  addAgain: "无法使用该链接。请移除此下载并重新添加链接。",
  /** The engine has one code for a card that is out and for storage that fails, the phone's own too, so no card is blamed. */
  storageFailed: "Maglev 无法保存到此文件夹。请重试。如果在 SD 卡上，请检查卡是否已插入。",
  blocked: "在你的「仅 Wi-Fi」或「仅 VPN」设置阻止下载时，Maglev 无法检查链接。请在 Wi-Fi 下重试，或在设置中更改。",
} as const;

/**
 * A download the site stopped for a check or a sign-in, or by sending a page: you do what it asks on its own page, and
 * the download goes on with the session it gave you (`specs/link-downloads/PassedCheck.tla`).
 */
export const sessionCopy = {
  /** The row, then the block on the download's page, by what stopped it. */
  check: { lead: '等待你处理', title: "此站点要确认你是真人", body: '打开页面完成验证，下载随后会自动继续。' },
  signin: { lead: '需要登录', title: '你需要先登录', body: '在站点上登录，下载随后会自动继续。' },
  refused: { lead: '站点拒绝', title: '站点拒绝', body: '网站拒绝了此链接。' },
  pageInstead: { lead: '站点拒绝', title: '站点拒绝', body: '站点发送的是网页，不是文件。' },
  /** Any other answer a try got (a server error, no connection). */
  other: { lead: '等待你处理', title: "站点未发送文件", body: '打开页面并按站点要求操作，下载随后会自动继续。' },
  openPage: '打开页面',
  signIn: '登录',
  /** The three tries are used up. */
  over: '站点仍然拒绝。请粘贴新链接，或在它的页面上重新查找文件。',
  /** No session can help (a private tab's download): the check is named, and the page still has the file. */
  checkOnly: "此站点要确认你是真人。请在它的页面上重新查找文件，或粘贴新链接。",
  /** The strip over the page, by what it was opened for. */
  strip: {
    check: '在此页面完成验证，下载随后会继续。',
    signin: '在此页面登录，下载随后会继续。',
    page: '在此页面按站点要求操作，下载随后会继续。',
    refused: '在此页面按站点要求操作，下载随后会继续。',
  },
  /** The strip's button: a sign-in Maglev can't see starts nothing by itself. */
  tryAgain: '再次尝试下载',
  /** After a tap that came too soon: the site was busy, or something in between answered for it. */
  stripWait: (secs: number) => {
    const [n, unit] = secs > 90 ? [Math.ceil(secs / 60), 'minute'] : [secs, 'second'];
    return `站点暂时无法回应。请在 ${n} ${unit}${n === 1 ? '' : 's'} 后重试。`;
  },
  /** The same strip after the last no, after a no to your tap, and on a page opened only to find the file. */
  stripOver: '站点仍然拒绝。请点按此页面上的文件，或粘贴新链接。',
  taken: (name: string) => `${name} 已重新开始下载。`,
  /** You paused it, or a rule holds it: the link works, and nothing runs by itself. */
  takenPaused: (name: string) => `链接已恢复可用。${name} 仍处于暂停状态。`,
  /** It ended another way: the link is a web page after all, or leads to another file now. */
  stopped: '下载已停止。打开查看原因。',
  back: '返回下载',
  /** Before Start, in the browser: the page is right there. */
  beforeStart: "此站点要确认你是真人。请在页面上完成验证，然后再次点按文件。",
  /** Before Start, on Add a link. */
  beforeAdd: "此站点要确认你是真人。请打开页面完成验证，然后在页面上点按文件。",
} as const;

/** Settings › Video sites: "When you share a link", the first card on the page. */
export const videoSitesCopy = {
  shareAction: {
    label: '分享链接时',
    card: '显示卡片',
    download: '立即下载',
    captionCard: '选择画质，或点按下载。',
    captionDownload: '使用下面的设置。播放列表仍会打开卡片。',
    captionAsk: '视频画质设为「每次询问」，因此仍会打开卡片。',
    captionNoNotifications: '在开启通知之前，仍会打开卡片。',
    turnOnNotifications: '开启通知',
  },
  embedInVideo: {
    title: '将附加内容保存到视频中',
    caption: '封面、章节和字幕。',
  },
  playlist: {
    folders: '播放列表使用单独的文件夹',
    foldersSubtitle: '专辑也一样。',
    numbering: '按播放列表顺序编号文件',
    numberingSubtitle: 'Example: 01 - Title',
  },
} as const;

/** Needs your choice when a bigger file with the same name is already in the torrent's folder. Adding it there would cut that file short. */
export const longerFileCopy = {
  title: '此处已有同名文件，且比这个文件更大。',
  body: "Maglev 没有改动它，其中的内容不会丢失。请为此下载另选文件夹。",
} as const;

/**
 * The sheets for files that are already in the folder: a torrent's files from another app, files that were there and
 * don't match, files Maglev can't use, and the file-link and video versions. One idea per sheet: a short title, at most
 * one line, short buttons that say what happens, anything more behind Details. No "provider", "hash", "piece" or "SAF".
 */
export const existingFilesCopy = {
  // The card's lead for the first minute after files that were already there were counted.
  readyLead: (ready: number, toGo: number) => `${ready} 已就绪 · ${toGo} 待下载`,
  filesHere: {
    title: (n: number) => (n === 1 ? '此处已有 1 个文件' : `此处已有 ${n} 个文件`),
    // Both sentences stay true whoever saved the files: nothing differing is ever changed without asking.
    detailsContinue: '这些文件是其他应用保存的。Android 会请你为 Maglev 打开此文件夹。有差异的文件绝不会未经询问就更改。',
    detailsNoAccess: "这些文件是其他应用保存的，Maglev 无法打开。使用新文件夹可以让它们保持原样。",
    // The picker gave a folder that doesn't hold the torrent's folder: it opens again, and this says which to pick.
    pickFolder: (name: string) => `Pick ${name}.`,
    // Continue couldn't start the copy at all.
    failed: "无法开始检查这些文件。请重试。",
  },
  differ: {
    title: (n: number) => (n === 1 ? '有 1 个文件不同' : `有 ${n} 个文件不同`),
    more: (n: number) => `以及其他 ${n} 个`,
    // Another app made the file again while Maglev swapped its copy in, so Maglev's copy was saved under a new name.
    keptAside: (names: string) => `Maglev 的副本已保存为 ${names}`,
  },
  cantUse: {
    title: "无法使用这些文件",
    space: (more: string) => `空间不足 · 还有 ${more} 个`,
    access: '无权访问此文件夹',
    removed: '存储已移除',
  },
  buttons: {
    continue: '继续',
    newFolder: '新建文件夹',
    notNow: '以后再说',
    skip: '跳过这些',
    replace: '替换',
    keep: '保留文件',
    again: '重新下载',
    startOver: '重新开始',
  },
  checking: {
    title: '正在检查文件',
    bar: (done: string, total: string) => `已检查 ${done}/${total}`,
    notHere: (n: number) => (n === 1 ? '1 file' : `${n} 个文件`),
    ready: '就绪',
    different: '有差异',
    checking: '正在检查',
    waiting: '等待中',
    toDownload: '不在此处',
    cancel: '取消',
  },
} as const;

/** Audio defaults (Settings › Video sites) and the Audio section of Download options. Codec names stay; nothing else is jargon. */
export const audioCopy = {
  qualityLabel: '音频质量',
  qualityCaption: '或它以下最接近的一档。',
  qualities: {
    best: '最佳',
    '160': '最高 160 kbps',
    '128': '最高 128 kbps',
    '96': '最高 96 kbps',
    '64': '最高 64 kbps',
    smallest: '最小',
  },
  formatLabel: '音频格式',
  formatCaption: "原始格式保留站点的文件。M4A 和 MP3 随处可播放。",
  formats: { best: '最佳质量', original: '原声', opus: 'Opus', m4a: 'M4A', mp3: 'MP3' },
  mp3Label: 'MP3 bitrate',
  mp3Caption: '高于源文件只会让文件更大，音质不会更好。',
  lyricsLabel: '歌词',
  lyricsCaption: '随歌曲一起保存歌词。',
  /** The second line under the Lyrics toggle: exactly what leaves the phone (see LyricsStaging.kt). */
  lyricsSent: '如果站点没有歌词或响应慢，会按标题、歌手、专辑和时长在线查找。不适用于私密视频。',
  mp3Rates: { variable: '可变', '320': '320 kbps', '256': '256 kbps', '192': '192 kbps', '128': '128 kbps', '96': '96 kbps' },
  /** Download options: the section titles above the ladder, the format chips and the MP3 chips. */
  sourceQuality: '源音频',
  format: '格式',
  mp3Bitrate: 'MP3 bitrate',
  /** The lead of a Transfers row while the sound is being converted. */
  makingMp3: '正在生成 MP3…',
  makingOpus: '正在生成 Opus 文件…',
  /** The MP3 is set above what the site's sound has, so it only gets bigger. */
  mp3Above: (kbps: number) => `高于源文件（${kbps} kbps）：文件更大，音质不会更好`,
} as const;

/** Download notifications: the menu row that gives one download its own notification, and Stop Maglev (the row in Settings and in the Transfers menu, and its confirmation). */
export const notificationsCopy = {
  downloadsTitle: '下载在通知中的显示方式',
  summaryTitle: '合并为一条',
  summaryBody: '所有内容共用一条通知和一个进度条。',
  eachTitle: '每个下载单独显示',
  eachBody: '每个都有自己的进度条、暂停和取消。最多 5 个。',
  bigTitle: '大文件下载使用单独通知',
  bigBody: '超过 1 GB 的下载会使用单独的通知。',
  followTitle: '在通知中显示',
  followBody: "完成前使用单独的通知。",
  stopTitle: '停止 Maglev',
  stopBody: '停止所有下载并关闭 Maglev。',
  stopConfirmTitle: '停止 Maglev？',
  stopConfirmBody: '在你再次打开 Maglev 之前，下载会保持停止。',
  stopConfirmAction: 'Stop',
  stopFailed: "无法停止 Maglev。请重试。",
  stopRetry: '重试',
} as const;

/**
 * Sample words for the drawn notification previews in Settings → Notifications. They copy the real lines built in
 * modules/maglev-engine/android/src/main/java/com/maglev/engine/service/DownloadNoticeText.kt (severalTitle,
 * everyOwnTitle, oneText, EACH_HAS_OWN, and the PAUSE, CANCEL, PAUSE_ALL and STOP_MAGLEV labels). Names and numbers
 * are made up, never live data. With several downloads the real summary has no text line: its expanded view lists
 * one "name · percent" row per file, so the preview does the same.
 */
export const notificationPreviewCopy = {
  summaryTitle: '4 项进行中 · 12.4 MB/s · 约剩 4 分钟',
  bigSummaryTitle: '2 项进行中 · 9.1 MB/s · 约剩 3 分钟',
  files: [
    { file: '假期视频.mp4', pct: 72, text: '72% · 5.2 MB/s' },
    { file: 'Album.zip', pct: 41, text: '41% · 3.9 MB/s' },
    { file: 'Linux.iso', pct: 18, text: '18% · 3.3 MB/s' },
    { file: 'Podcast.mp3', pct: 9, text: '9% · 1.2 MB/s' },
  ],
  pauseAll: '全部暂停',
  stopMaglev: '停止 Maglev',
  previewLabel: '通知中的显示效果',
  pause: '暂停',
  cancel: '取消',
  appName: 'Maglev',
  spokenSummary: '一条通知显示所有正在下载的内容。',
  spokenSummaryBig: '一条通知显示所有正在下载的内容，大文件下载另外单独显示。',
  spokenEach: '每个下载都有自己的通知和自己的进度条。',
} as const;

/** Asked when an "Open Feeds" button is used while the Feeds tab is turned off. */
export const feedsTabOffCopy = {
  title: '订阅功能已关闭',
  body: '显示订阅标签页即可查看订阅源并添加新的订阅。',
  show: '显示订阅标签页',
  notNow: '以后再说',
} as const;

/**
 * The queue: links added with "Add to queue" wait on Transfers, under "Not started", until Start all or their own
 * Start. "Queued" already means waiting for a free slot, so it is never used for this. The share popup has its own
 * words in `quickShareCopy`.
 */
export const queueCopy = {
  addToQueue: '加入队列',
  added: '已加入队列',
  view: '查看',
  /** The row's own status line, the same words as the group header above it. */
  rowStatus: '未开始',
  groupTitle: (n: number) => `未开始 · ${n}`,
  startAll: '全部开始',
  startAllLabel: (n: number) => (n === 1 ? '开始 1 个尚未开始的下载' : `开始全部 ${n} 个尚未开始的下载`),
  /** Said when Start all could not start any row. */
  startAllFailed: "无法启动这些项目。请重试。",
  /** Said when Start all left some rows: `held` ones wait for free space and start by themselves once there is room. */
  startAllPartly: (started: number, held: number, failed: number) =>
    [started > 0 ? `Started ${started}.` : '', held > 0 ? `${held} 项等待可用空间（${held === 1 ? 'waits' : 'wait'}）。` : '', failed > 0 ? `无法启动 ${failed}。` : ''].filter(Boolean).join(' '),
};

/** The header menu on the Transfers tab. */
export const transfersMenuCopy = {
  title: '更多',
  pauseAll: '全部暂停',
  pauseAllBody: '暂停所有正在进行的下载。',
  resumeAll: '全部继续',
  resumeAllBody: '重新启动所有已暂停的下载。',
  select: 'Select…',
  selectBody: '选择多个下载以暂停、继续或移除。',
  clearFinished: '清除已完成…',
  clearFinishedBody: '从列表中移除已完成的下载。',
  clearFinishedNone: '还没有已完成的下载。',
  /** Beside Clear finished on the Done filter. */
  finishedCount: (n: number) => `${n} finished`,
  openFolder: '打开下载文件夹',
  openFolderBody: '在「文件」应用中显示你的下载。',
  openFolderFailed: "无法打开下载文件夹。请打开「文件」应用，查看「下载」目录。",
  /** Shown while a message on the message bar is hidden: puts every hidden one back. */
  showHidden: (n: number) => `显示隐藏的消息（${n}）`,
  showHiddenBody: '把你隐藏的消息重新显示在栏上。',
} as const;

// ---------------------------------------------------------------------------------------------
// small touches (#531): refresh, copied, link recognised
// ---------------------------------------------------------------------------------------------
/** Pull to refresh: the word above the track while pulling, and the one word beside the still train while it works. */
export const refreshCopy = {
  pull: '下拉刷新',
  release: '松开刷新',
  checking: '正在检查',
  accessibilityAction: '刷新',
  /** Spoken by the screen reader when a refresh starts and when it has finished. */
  refreshing: '正在刷新',
  refreshed: '已刷新',
  failed: "无法刷新。请重试。",
};

/** A torrent whose downloaded files were deleted outside Maglev: the card says how many are gone, never "Done". */
export const filesMissingCopy = {
  /** The card's status line. A count of 0 means the engine hasn't counted yet. */
  lead: (n: number): string => (n === 1 ? '缺少 1 个文件' : n > 1 ? `缺少 ${n} 个文件` : '文件缺失'),
  /** The card's button: it opens the torrent's page, where the choice (download them again, or pick a folder) is. */
  action: '修复文件',
  /** Under Fix problems → Recheck files, while files are missing: a recheck downloads them again. */
  recheckHint: '缺失的文件会重新下载',
};

/** Said to screen readers when a copy button turns into a check (nothing is shown as a toast). */
export const copiedCopy = {
  link: '链接已复制',
  code: (word: string) => `${word} copied`,
};

/** The line under the Add a link field: what Maglev recognised, before the person taps anything. */
export const recognisedCopy = {
  line: (what: string) => `Recognized: ${what}`,
  /** A video page: "YouTube video". Posts and songs are named by the site's own word. */
  video: (site: string) => `${site} video`,
  post: (site: string) => `${site} post`,
  song: (site: string) => `${site} song`,
  /** A cloud share link Maglev downloads as a file: "Google Drive file", "MediaFire folder". */
  share: (site: string, folder: boolean) => `${site} ${folder ? 'folder' : 'file'}`,
  songs: (site: string) => `${site} 专辑或播放列表`,
  /** A music site's artist page, which lists the artist's songs. */
  artist: (site: string) => `${site} artist`,
  /** A music site's featured page, a playlist the site curates. */
  featured: (site: string) => `${site} playlist`,
  /** Any other address. */
  other: (host: string) => `指向 ${host} 的链接`,
};

/** A .torrent link tapped in the browser opens Add torrent; this is the way to still keep the file itself. */
export const torrentLinkCopy = {
  opening: '正在打开种子…',
  saveFile: '保存 .torrent 文件',
  saved: '已将 .torrent 文件保存到传输。',
  alreadySaved: '该 .torrent 文件已在传输中。',
  saveFailed: "无法保存 .torrent 文件。",
};

/**
 * A file already in the folder when a link or video is added (the sheet on the download's page). One idea per sheet:
 * a short title, one line, buttons that say what happens. No file-system words.
 */
export const existingFile = {
  /** The card's status line, and its one button. */
  status: '已存在 · 请选择',
  choose: '选择',
  /** Keep file on a file Maglev can't open adds nothing to Transfers; this says so. */
  keptNotice: '已保留原处的文件。',
  failed: "无法完成该操作。请重试。",
  notNow: '以后再说',
  finished: {
    titleChecked: '已下载',
    titleUnchecked: '此处已有同名文件',
    keep: '保留文件',
    again: '重新下载',
    /** What the check found, in the closed Details row. */
    detailsLink: '与链接的大小相同，且抽样内容一致。重新下载会以新名称保存一份副本。',
    detailsVideo: '与此视频的时长和画面尺寸相同。重新下载会以新名称保存一份副本。',
    detailsOther: "它由其他应用保存，Maglev 无法检查。重新下载会以新名称保存一份副本。",
    detailsOwn: "Maglev 无法检查它。重新下载会以新名称保存一份副本。",
  },
  part: {
    title: '已有部分文件',
    continue: '继续',
    startOver: '重新开始',
    picture: '画面',
    sound: '音频',
    whole: '已下载',
    /** A stream track counts whole parts, not bytes. */
    parts: (done: number, total: number) => `${done}/${total} 部分`,
    details: 'Maglev 之前保存过这部分。重新开始会删除它并重新下载。',
    // Another downloader's shorter file of the same name: Continue takes it over once the folder is allowed.
    detailsOther: '这是其他应用保存的。Android 会请你为 Maglev 打开此文件夹。重新开始会以新名称保存一份副本。',
  },
  details: '详情',
  percent: (n: number) => `${n}%`,
  height: (h: number) => `${h}p`,
};

/** The message bar above Transfers: one line for what is not one download (see handbook/designs/message-bar.md). */
export const messageBarCopy = {
  notices: {
    /** After a swipe hid one message: its Undo brings back only that one. */
    hidden: '消息已隐藏。',
    /** Once, for someone who had blocked the old Problems channel: where those notices went. */
    needsYou: "无法添加的视频和链接现在会发送通知。",
    undoFailed: "无法移除你添加的链接。请重试。",
    videoCancelFailed: "无法移除该视频。请查看传输。",
    videoCancelPartial: "已从传输中移除该视频，但无法确认文件是否清理。",
    /** Undo was tapped after the batch's window ended (or on a list that can't be undone): nothing to try again. */
    undoEnded: '撤销已结束，你添加的链接会保留。',
    /** A batch or playlist where everything went in: the one toast it gets. */
    added: (n: number, noun: QueueNoun, already = 0) => {
      if (already > 0) return PLAYLIST_COPY.summary.done(n - already, n, 0, already);
      return n === 1 ? `Added 1 ${noun}.` : `已添加全部 ${n} 个${noun}。`;
    },
  },
  undo: 'Undo',
  tryAgain: '重试',
  openSettings: '打开设置',
  /** A batch's or playlist's line while it is being added (the folded bar's words when it leads). One link has no count. */
  adding: (done: number, total: number, noun: QueueNoun) =>
    total === 1 ? `Adding 1 ${noun}` : `正在添加 ${done}/${total} 个${noun}`,
  /**
   * What a screen reader hears when links being added start to lead the bar: the batch's size and not how many are in
   * yet, so it is said once per batch, and a new batch leading says it again.
   */
  addingAnnounce: (total: number, noun: QueueNoun) =>
    `Adding ${total} ${noun}${total === 1 ? '' : 's'}`,
  /** What a screen reader hears when Boost leads the bar, the same for every Boost state: its details are in the open bar. */
  boostAnnounce: '提速',
  /** The muted count after the lead's words: how many more items the bar holds. */
  more: (n: number) => `+${n}`,
  /** The bar's line while the train docks. */
  arrived: (n: number, noun: QueueNoun, already = 0) => {
    if (already > 0) return already === n ? `${n} 个已在 Maglev 中` : `已添加 ${n - already} 个，${already} 个已在 Maglev 中`;
    return n === 1 ? `1 ${noun} added` : `已添加全部 ${n} 个${noun}`;
  },
  lowSpace: '空间不足',
  copiedLink: '已复制链接',
  label: (n: number, line: string) => `消息栏，${n} 项（${n === 1 ? 'item' : 'items'}）。${line}`,
  openHint: '显示详情。',
  foldHint: '隐藏详情。',
  /** The screen reader's action on one open message, and the spoken name of its Hide button. */
  hideOne: '隐藏此消息',
  /** The button on an open message that hides it without a swipe. */
  hide: '隐藏',
  /** The screen reader's action on the folded bar: it hides the message its line names. */
  hideLead: '隐藏栏上的这条消息',
  /** The same action while the train plays: it ends the arrival's line ("All 8 links added"). */
  hideArrival: (line: string) => `Hide "${line}"`,
} as const;

/** Rows in the Transfers list for links and videos that aren't transfers yet. */
export const workRowCopy = {
  links: '链接',
  remove: 'Remove',
  paused: '已暂停',
  resume: '继续',
  freeSpace: '清理空间',
  update: '更新',
  openHint: '打开详情。',
} as const;

/** Folders in a torrent's file list: rows, the bar over them and the sort sheet. See handbook/designs/folder-view.md. */
export const folderViewCopy = {
  files: (n: number) => `${n} ${n === 1 ? 'file' : 'files'}`,
  filesOf: (k: number, n: number) => `${k}/${n} 个文件`,
  skipped: '已跳过',
  upTitle: '..',
  backToAll: '返回全部文件',
  backTo: (name: string) => `返回 ${name}`,
  upLabel: (to: string) => `上一级文件夹，返回 ${to}`,
  openFolder: '打开文件夹',
  folderWord: 'folder',
  ticked: { all: '全部已勾选', some: (k: number, n: number) => `已勾选 ${k}/${n}`, none: '未勾选' },
  /** The torrent page says what is wanted, not what is ticked: a box there only means "selected" in selection mode. */
  wanted: { all: '全部需要', some: (k: number, n: number) => `需要 ${k}/${n}`, none: '全部跳过' },
  selection: { all: 'selected', some: (k: number, n: number) => `已选择 ${k}/${n}`, none: '未选择' },
  missing: (n: number) => `${n} missing`,
  selectAllIn: (name: string) => `选择 ${name} 中的全部文件`,
  deselectAllIn: (name: string) => `取消选择 ${name} 中的全部文件`,
  tickFolder: (name: string) => `包含 ${name} 中的全部文件`,
  selectFolder: (name: string) => `选择 ${name} 中的全部文件`,
  search: '搜索文件',
  closeSearch: '关闭搜索',
  sort: '文件排序',
  sortTitle: '排序方式',
  ascending: '升序',
  descending: '降序',
  sortKeys: { name: '名称', size: '大小', type: '类型' },
  show: '显示',
  all: '全部',
  kinds: { video: '视频', audio: '音频', subtitles: '字幕', image: '图片', other: '其他' },
  /** What a folder row counts while one Show kind is on: "9 of 10 videos". */
  kindNouns: { video: 'videos', audio: '音频文件', subtitles: '字幕文件', image: 'images', other: '其他文件' },
  matches: (n: number) => `${n} ${n === 1 ? 'match' : 'matches'}`,
  only: (kind: string) => `${kind} only`,
  clear: 'Clear',
  clearLabel: '清除搜索和筛选',
  selectedOf: (a: string, b: string) => `已选择 ${a}/${b}`,
  doneOf: (a: string, b: string) => `已完成 ${a}/${b}`,
  doneLine: (files: number, skipped: number) => (skipped > 0 ? `${files} files · ${skipped} skipped` : `${files} files`),
  doneFilesOf: (k: number, n: number, skipped: number) => `${k}/${n} 个文件${skipped > 0 ? ` · ${skipped} skipped` : ''}`,
  done: '完成',
} as const;

/**
 * "Test this download's connection" on a file the browser found. Pull request builds only: it shows whether a site that
 * refuses Maglev's downloader serves Android's own network stacks.
 */
export const connectionTest = {
  title: "测试此下载的连接",
  action: (name: string) => `测试此下载的连接：${name}`,
  running: '用四种方式发送同一请求。这可能需要一分钟。',
  host: (host: string) => `Host: ${host}`,
  phone: (api: number, proxy: boolean) => `Android API ${api} · ${proxy ? 'proxy on' : 'no proxy'}`,
  sent: (s: { cookie: boolean; referer: boolean; origin: boolean; userAgent: boolean }) =>
    `已发送：cookie ${s.cookie ? 'yes' : 'no'}，referer ${s.referer ? 'yes' : 'no'}，origin ${s.origin ? 'yes' : 'no'}，user agent ${s.userAgent ? 'yes' : 'no'}`,
  clients: {
    maglev_h1: "Maglev 下载器，HTTP/1.1",
    maglev_h2: "Maglev 下载器，HTTP/2",
    okhttp: 'OkHttp, HTTP/1.1',
    platform: "Android 的 HttpEngine",
  },
  blockPage: 'Cloudflare 拦截页面',
  refused: 'refused',
  redirect: (host: string) => `重定向到 ${host}`,
  unsent: (names: string) => `未发送：${names}`,
  skipped: (why: string) => `Skipped: ${why}`,
  noAnswer: (why: string) => (why ? `无响应：${why}` : '无响应'),
  failed: (why: string) => `测试未运行：${why}`,
  unavailable: "此版本无法运行测试",
  copy: '复制',
  copied: '已复制结果',
  copyFailed: "无法复制结果",
  again: '再次测试',
  back: '返回文件',
  reportTitle: 'Maglev 连接测试',
} as const;
