/**
 * Copy for the browser's filter lists: Settings › Filter lists, and the list names the blocked page and notices use.
 * Kept apart from browserSettingsCopy.ts so its section keys (ads, privacy...) don't shadow the hub's.
 */
/** Settings › Browser › Blocking › Filter lists. One plain line per list; the names are the lists' own. */
export const filterListsCopy = {
  sections: { ads: '广告', privacy: '隐私', security: '安全', fixes: '修复', hosts: '主机' },
  lists: {
    easylist: { name: 'EasyList', line: '大多数网站上的广告。' },
    'ubo-filters': { name: 'uBlock Origin 过滤器', line: 'EasyList 漏掉的更多广告和弹窗。' },
    easyprivacy: { name: 'EasyPrivacy', line: '从一个网站跟踪到另一个网站的追踪器。' },
    'ubo-privacy': { name: 'uBlock Origin 隐私', line: '更多追踪器，以及添加到链接里的跟踪。' },
    'ubo-badware': { name: 'uBlock Origin 恶意软件', line: '以诈骗和恶意软件闻名的网站。' },
    'ubo-unbreak': { name: 'uBlock Origin 网站修复', line: '放行网站正常运行所需的内容。' },
    'ubo-quick-fixes': { name: 'uBlock Origin 快速修复', line: '修复被其他列表弄坏的网站，通常当天更新。' },
    'anti-adblock': { name: 'Adblock 警告移除列表', line: '隐藏“关闭广告拦截器”的警告，让网站允许你阅读。' },
    'maglev-fixes': { name: 'Maglev 修复', line: '其他列表漏掉的登录弹窗和“在应用中打开”横幅。' },
    'hagezi-pro': { name: 'HaGeZi Pro：追踪器与遥测', line: 'DNS 拦截器能拦下的跟踪、遥测和广告服务器。' },
    stevenblack: { name: 'StevenBlack hosts 列表', line: '一份大型广告和恶意软件地址列表。' },
  } as Record<string, { name: string; line: string }>,
  /** The groups of uBlock Origin's catalog, in its order after Maglev's own lists. */
  groups: {
    builtIn: '内置',
    ads: '广告',
    privacy: '隐私',
    malware: '恶意软件',
    annoyances: '烦扰内容',
    multipurpose: '多功能',
    regions: '地区',
  },
  /** Regions: a closed row with the count; the codes under a list are its countries. */
  regions: {
    count: (n: number) => `${n} 个列表`,
    on: (n: number) => `已开启 ${n} 个`,
    show: '显示',
    hide: '隐藏',
    codes: (codes: string[]) => codes.join(' · '),
  },
  /** An address added before 1.4, shown under Hosts by its host name. */
  customLine: '你添加的列表地址。',
  notOnPhone: '开启后才会到你的手机上。',
  /** The line under the title. */
  status: {
    ready: (n: number, auto: boolean) =>
      `已开启 ${n} 个列表。${auto ? ' 通过 Wi-Fi 每天更新。' : ''}`,
    applying: '正在应用更改',
    applyingBody: "现在打开的页面会等到更改完成。",
    updating: (n: number) => `正在检查新版本（${n} 个列表）`,
    updatingBody: '在此期间拦截仍会继续工作。',
    starting: '正在准备列表。',
    /** No engine yet on a 2 GB phone: it comes into memory only with the browser. */
    loadsWithBrowser: '为节省内存，列表会在你首次打开浏览器时加载。',
    /** A phone with no working WebView: there is no browser to block for. */
    noBrowser: "这台手机无法打开浏览器，所以列表未被使用。",
  },
  /** A row's last line. */
  row: {
    updated: (when: string) => `更新于 ${when}`,
    downloading: '下载中…',
    rules: (n: number) => `${String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',')} ${Math.round(n) === 1 ? '条规则' : '条规则'}`,
    couldntUpdate: "无法更新",
    waiting: '还不在你的手机上。点「立即更新」获取。',
    /** A first download that didn't work: the switch went back off (you tapped it) or stays on and tries again. */
    couldntDownload: "无法下载此列表。请检查网络后重试。",
    couldntDownloadRetry: "还无法下载此列表。Maglev 会在下次更新时再试。",
    unusable: "无法使用它发来的文件。开启它以重试。",
    unusableRetry: "无法使用它发来的文件。Maglev 会在下次更新时再试。",
    /** Downloaded, but your phone couldn't load it with the other lists on; the switch went back off. */
    couldntLoad: "你的手机无法加载此列表。开启它以重试。",
  },
  updateNow: '立即更新',
  /** Under the button while a list that is on is waiting for its first download. */
  updateNowHint: '等待中的列表也会一并下载。',
  updating: '正在更新',
  /** Update now's result line. Not stored; the "Updated" times are the answer when a list went live. */
  upToDate: '已是最新',
  refused: (names: string) => `未使用 ${names} 的新版本。拦截仍使用你手机上的副本。`,
  failedTitle: (n: number) => `无法更新（${n} 个列表）`,
  failedBody: (hosts: string) => `${hosts} 没有响应。拦截仍使用你手机上的副本。`,
  failedBodyNoHost: '列表主机没有响应。拦截仍使用你手机上的副本。',
  tryAgain: '重试',
  /** A rebuild after a switch failed or ran out of time: the switch went back. */
  couldntApply: (names: string) => `无法把这项更改应用到 ${names}。`,
  addList: '添加列表地址',
  addListSubtitle: '指向 hosts 文件的链接。',
  addListInvalid: '请使用以 https 开头的地址。',
  remove: (name: string) => `移除 ${name}`,
  credit: '这些列表来自制作它们的项目：easylist.to、GitHub 上的 uBlock Origin 和 StevenBlack。',
  /** Lists from uBlock Origin's catalog are not part of Maglev. */
  downloadedNote: '你开启的列表会从作者处下载到你的手机。列表清单来自 uBlock Origin，版本至少是一天前的。',
} as const;

/** The names of uBlock Origin's catalog lists (`ubo:<id>`), filled by utils/filters/catalogStore.ts. */
export const catalogNames = new Map<string, string>();

/** The plain name of a list id, for rows, notices and the blocked page. */
export function filterListName(id: string, url?: string | null): string {
  const known = filterListsCopy.lists[id];
  if (known) return known.name;
  const fromCatalog = catalogNames.get(id);
  if (fromCatalog) return fromCatalog.replace(/^(?:[a-z]{2,3}\s+)*[a-z]{2,3}:\s*/, '');
  if (url) {
    const m = /^https:\/\/([^/?#]+)/i.exec(url);
    if (m) return m[1];
  }
  return '你添加的列表';
}
