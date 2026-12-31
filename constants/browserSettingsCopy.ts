/**
 * Copy for Settings › Browser: the hub, its section screens and the site lists.
 * Kept apart from copy.ts so the browser settings land in one place. Titles are the visible labels the settings
 * search index matches (utils/settingsIndex.ts).
 */
import type { BrowserPrefs, PopupPolicy } from '../utils/prefs/browser';
import type { CustomEngine, SearchEngine } from '../utils/browserUrl';

export type HubSection = 'general' | 'startPage' | 'privacy' | 'blocking' | 'more';

export const searchEngineNames: Record<SearchEngine, string> = {
  duckduckgo: 'DuckDuckGo',
  google: 'Google',
  bing: 'Bing',
  brave: 'Brave',
};

/** The name shown for the selected engine: a preset's, or the saved name of a custom one. */
export function engineName(id: string, customs: readonly CustomEngine[]): string {
  // No runtime import of utils/browserUrl here: the settings checks load this file on its own.
  const custom = customs.find((c) => `custom:${c.id}` === id);
  if (custom) return custom.name;
  return searchEngineNames[id as SearchEngine] ?? searchEngineNames.duckduckgo;
}

const popupShort: Record<PopupPolicy, string> = { ask: '询问', block: '拦截', allow: '允许' };

export const browserSettingsCopy = {
  hubTitle: '浏览器',
  sections: {
    general: '通用',
    startPage: '起始页',
    privacy: '隐私和网站数据',
    blocking: '广告和弹窗',
    blocklists: '过滤列表',
    extras: '已找到的文件和安全',
  },
  /** Hub group headers, then the section headers on each screen. */
  groups: { browsing: '浏览', privacySafety: '隐私和安全', pages: '你的页面', more: '更多' },
  headers: {
    searchEngine: '搜索引擎',
    textSize: '文字大小',
    pages: '页面',
    ads: '广告',
    popups: '弹窗和重定向',
    history: '历史记录',
    cookies: 'Cookie 和网站数据',
    blankTab: '在空白标签页',
    foundFiles: '已找到的文件',
    security: '安全',
    blockList: '屏蔽列表',
    listAddresses: '列表地址',
    otherApps: '来自其他应用的链接',
  },
  /** One line under each pop-up choice. */
  popupLines: {
    ask: '打开弹窗前会先弹出卡片询问。',
    block: '始终不打开弹窗。',
    allow: '弹窗在新标签页打开。',
  },
  textPreview: '敏捷的棕色狐狸跳过了懒狗。',
  privacy: {
    blockCookies: '阻止其他网站的 Cookie',
    blockCookiesSubtitle: '阻止其他网站在不同页面间跟踪你。',
    gpc: '请求网站不要出售或分享我的数据',
    gpcSubtitle: '会告知你访问的每个网站。有些网站只在你亲自打开的页面上能看到。',
  },
  advanced: {
    httpsFirst: '尽可能使用 https',
    httpsFirstSubtitle: '优先打开网站的安全版本，失败时回退到 http。',
  },
  general: {
    desktopSite: '默认使用桌面版网站',
    desktopSiteSubtitle: '默认向网站请求桌面版。',
    engineCaption: '输入文字而非地址时使用。',
    openLinks: '打开其他应用中的链接',
    openLinksSubtitle: '点击链接的打开方式时显示 Maglev。',
    openLinksCaption: "网页在 Maglev 的浏览器中打开。文件和视频链接会打开下载卡片。",
    openLinksDefaultNote: 'Maglev 已成为你的默认浏览器。',
    openLinksOffNotice: 'Maglev 不再是你的默认浏览器。',
    openLinksFailed: "无法更改此项。请重试。",
    addEngine: '添加搜索引擎',
    addEngineSubtitle: '可使用 SearXNG 或 Kagi 之类的网站。',
    editEngine: '编辑搜索引擎',
    nameField: '名称',
    namePlaceholder: 'SearXNG',
    addressField: '搜索地址',
    addressHelper: 'Use %s where the search words go, like https://example.com/search?q=%s',
    save: '保存',
    full: (max: number) => `最多可添加 ${max} 个搜索引擎。移除一个后可再添加。`,
    editLabel: (name: string) => `Edit ${name}`,
    deleteLabel: (name: string) => `Delete ${name}`,
    deleted: (name: string) => `Removed ${name}.`,
    deletedFallback: (name: string) => `已移除 ${name}。现在使用 DuckDuckGo 搜索。`,
    undo: 'Undo',
  },
  startPage: {
    showFrequent: '显示常访问的网站',
    showFrequentSubtitle: '根据历史记录显示你最常打开的网站。',
    showBookmarks: '显示书签',
    showBookmarksSubtitle: '以磁贴形式显示你保存的页面。',
    caption: '保存历史记录时，起始页下方仍会显示最近页面。',
    allHidden: { title: '起始页为空', body: '可在浏览器设置的起始页下重新开启某个区块。' },
  },
  blocking: {
    adBlock: '广告拦截',
    adBlockSubtitle: '拦截你打开的页面上的广告和追踪器。',
    blocklists: '过滤列表',
    blocklistsSubtitle: 'Maglev 所拦截的广告和追踪器列表。',
    /** "7 lists on, updated 3 h ago". */
    listsSummary: (n: number, when: string | null) => `已开启 ${n} 个列表${when ? `，更新于 ${when}` : ''}`,
    offSummary: '广告拦截关闭时此项也关闭',
    adSites: '已允许的网站',
    adSitesCaption: '已关闭拦截的网站。移除一个即可重新拦截。',
    sitesCount: (n: number) => (n === 0 ? '无' : n === 1 ? '1 site' : `${n} 个站点`),
    hint: "可在页面的 ⋮ 菜单中关闭单个网站的拦截。",
    offHint: '页面加载时会带广告和追踪器。',
    siteRules: '有单独设置的网站',
  },
  siteRules: {
    add: '添加网站',
    addHint: '输入网站地址，以设置其弹窗、重定向和 Cookie 选项。',
    invalidSite: '请输入网站地址。',
    empty: { title: '尚未添加网站', body: '有单独弹窗、重定向或 Cookie 设置的网站会显示在这里。' },
    popups: 'Pop-ups',
    useDefault: '使用浏览器默认',
    useDefaultHint: '使用浏览器设置中的弹窗选项。',
    popupAllowed: '允许弹窗',
    popupBlocked: '已拦截弹窗',
    redirectsBlocked: '已拦截重定向',
    cookiesAllowed: '允许其他网站的 Cookie',
    reset: '重置网站设置',
    allowRedirect: '始终允许',
    redirectScope: (from: string, to: string) => `从 ${from} 到 ${to}`,
    destinations: '允许的重定向目标',
    addDestination: '添加目标',
    addDestinationHint: (host: string) => `允许 ${host} 将你跳转到此地址。`,
    addSubmit: '添加',
    remove: 'Remove',
    destinationPlaceholder: 'example.com',
    from: (host: string) => `From ${host}`,
    removeDestination: (from: string, to: string) => `移除从 ${from} 到 ${to} 的重定向`,
    sameDestination: '请输入其他网站的地址。',
    duplicateDestination: '此重定向已被允许。',
  },
  blocklists: {
    unavailable: "此版本不提供过滤列表。",
  },
  media: {
    hideSmall: '在已找到中隐藏小文件',
    hideSmallSubtitle: '小于 1 MB 的音视频、小于 50 KB 的图片。',
    namePage: '用页面名称为已找到的文件命名',
    namePageSubtitle: "当文件自身的名称毫无意义时。",
    sayFound: '找到文件时提示',
    sayFoundSubtitle: '仅在已找到按钮关闭时，在页面上方显示简短提示。',
    filesButton: '显示已找到按钮',
    filesButtonPlace: '已找到按钮位置',
    filesButtonPlaceCaption: '即使按钮关闭，已找到文件的提示也会显示在那里。',
    filesButtonPlaces: {
      'top-left': '左上',
      'top-right': '右上',
      'middle-left': '左中',
      'middle-right': '右中',
      'bottom-left': '左下',
      'bottom-right': '右下',
    },
    filesButtonSubtitle: "悬浮在网页上方。按住拖动可移动，也可在下面选择位置。已找到始终也在页面的 ⋮ 菜单中。",
  },
  sites: {
    search: '搜索网站',
    noMatch: '没有匹配的网站',
    noMatchBody: '试试地址的其他部分。',
    popupEmpty: { title: '没有已允许的网站', body: '你允许打开弹窗的网站会显示在这里。' },
    blockInstead: '改为拦截',
  },
  popupCard: {
    block: '拦截',
    allowOnce: '允许一次',
    alwaysAllowShort: '始终允许',
    alwaysAllow: (host: string) => `始终允许 ${host}`,
    /** The 5 s notice after Block. */
    blockedOn: (host: string) => `已拦截 ${host} 的弹窗`,
    undo: 'Undo',
  },
  /** The site's pop-up choice in the ⋮ page menu. */
  popupSite: {
    ask: '询问',
    allow: '允许',
    block: '拦截',
    hint: { ask: '每次询问', allow: '在此始终允许', block: '在此始终拦截' },
  },
  blockedPopups: {
    title: '已拦截的弹窗',
    row: '已拦截的弹窗',
    none: '无',
    empty: { title: '尚未拦截任何内容', body: '你拦截的弹窗会显示在这里，并注明来源网站。' },
    countLine: (n: number, last: string) => (last ? `${n} blocked · last ${last}` : `${n} blocked`),
    alwaysBlocked: '始终拦截',
    /** What a blocked link was: a new window, a redirect, or another app. */
    kinds: { window: 'Pop-up', redirect: '重定向', app: '打开其他应用' } as Record<string, string>,
    siteTitle: '已拦截的链接',
    siteEmpty: { title: '没有已拦截的链接', body: '此网站没有保存的已拦截弹窗。' },
    copyHint: '点按或长按链接即可复制。',
    copied: '链接已复制。',
    unblock: '取消拦截',
    unblockBody: '此网站不再被始终拦截。它的弹窗会再次询问你。',
    allowInstead: '改为允许',
    allowInsteadBody: '将允许此网站打开弹窗。',
    clearLog: '清除日志',
    clearLogBody: '移除此网站保存的已拦截链接。拦截本身仍然保留。',
  },
} as const;

/** The live one-line summaries the hub shows under each section. */
export function hubSummaries(p: BrowserPrefs): Record<HubSection, string> {
  const start = [p.showFrequentSites && '常访问的网站', p.showBookmarksOnStart && '书签'].filter(Boolean);
  return {
    general: `${engineName(p.searchEngine, p.customEngines)} · Text ${p.browserTextZoom}% · ${p.darkPages ? '深色页面：开' : '深色页面：关'}`,
    startPage: start.length ? start.join(' · ') : '不显示任何内容',
    privacy: `${p.privateBrowsing ? '无痕浏览：开' : '无痕浏览：关'} · ${p.privateBrowsing || !p.saveHistory ? '不保存历史记录' : '保存历史记录'}`,
    blocking: `${p.adBlock ? '已拦截广告' : '已允许广告'} · Pop-ups: ${popupShort[p.popupPolicy]}`,
    more: `${p.hideSmallFiles ? '隐藏小文件' : '显示小文件'} · ${p.httpsFirst ? '尽可能用 https' : '按输入打开地址'}`,
  };
}
