/**
 * Settings › Tips.
 * `focus` is the settings search id of the row to scroll to and highlight (utils/settingsIndex.ts, the same
 * mechanism a search result uses). A card whose feature is only on the video-sites branch carries `needs`.
 */
import type { PixelIconName } from '../components/PixelIcon';

export type TipTopicId = 'yours' | 'links' | 'browser' | 'finding' | 'subtitles' | 'downloads' | 'data' | 'phone';

export interface TipTopic {
  id: TipTopicId;
  name: string;
  icon: PixelIconName;
}

export interface TipAction {
  /** The button text. */
  label: string;
  /** Screen the button opens, or (with `steps`) the screen the steps sheet offers at its end. */
  route?: string;
  /** Settings search id of the row to scroll to on that screen. */
  focus?: string;
  /** Numbered steps shown in a sheet. A card with steps gets the outlined button. */
  steps?: string[];
  /** Label of the sheet's own button when a card has both steps and a route. */
  routeLabel?: string;
}

export interface Tip {
  id: string;
  topic: TipTopicId;
  title: string;
  body: string;
  where: string;
  action: TipAction;
  icon: PixelIconName;
  /** Hidden unless this feature exists in the build. */
  needs?: 'videoSites';
}

export const tipsCopy = {
  title: '技巧',
  rowValue: '使用指南',
  topicsTitle: '主题',
  steps: '步骤',
  pickTopic: '换个主题',
  prev: '上一条技巧',
  next: '下一条技巧',
  done: '完成',
  whereLabel: '位置',
  tipCount: (n: number) => (n === 1 ? '1 tip' : `${n} 条提示`),
  position: (i: number, n: number) => `${i} / ${n}`,
  endTitle: (topic: string) => `关于 ${topic} 的内容就到这里`,
  endBody: (n: number, topic: string) => `接下来：关于 ${topic} 的 ${n === 1 ? '1 tip' : `${n} 条提示`}。`,
  endNext: (topic: string) => `Next: ${topic}`,
  topicLabel: (name: string, n: number) => `主题：${name}，${n === 1 ? '1 tip' : `${n} 条提示`}。更换主题`,
} as const;

export const TIP_TOPICS: readonly TipTopic[] = [
  { id: 'yours', name: '随心定制', icon: 'interface' },
  { id: 'links', name: '接收链接', icon: 'link' },
  { id: 'browser', name: '浏览器', icon: 'network' },
  { id: 'finding', name: '查找内容', icon: 'search' },
  { id: 'subtitles', name: '字幕', icon: 'subtitles' },
  { id: 'downloads', name: '下载', icon: 'download' },
  { id: 'data', name: '流量与电池', icon: 'bandwidth' },
  { id: 'phone', name: '手机周边', icon: 'bell' },
];

export const TIPS: readonly Tip[] = [
  // Make it yours
  { id: 'font', topic: 'yours', icon: 'text-size', title: '选择字体风格', body: 'Clean、Retro 或 Mono。Retro 会让 Maglev 呈现像素风格。', where: 'Settings › Appearance › Font', action: { label: '更改字体', route: '/settings/interface', focus: 'appearance-font' } },
  { id: 'accent', topic: 'yours', icon: 'interface', title: '选择强调色', body: "八种颜色。Maglev 的按钮和高亮会用你选的那一种。", where: 'Settings › Appearance › Accent', action: { label: '更改强调色', route: '/settings/interface', focus: 'appearance-accent' } },
  { id: 'app-icon', topic: 'yours', icon: 'file-app', title: '更改应用图标', body: '给主屏幕换个图标。离开 Maglev 后就会变。', where: '设置 › 外观 › 应用图标', action: { label: '更改应用图标', route: '/settings/interface', focus: 'appearance-app-icon' } },
  { id: 'mode', topic: 'yours', icon: 'moon', title: '选择浅色、深色或跟随系统', body: '跟随系统会跟着手机走。OLED 和 Dim 会让 Maglev 保持深色。', where: 'Settings › Appearance › Mode', action: { label: '更改模式', route: '/settings/interface', focus: 'appearance-mode' } },
  { id: 'tabs', topic: 'yours', icon: 'grid', title: '选择你的标签页', body: '显示你常用的标签页，隐藏其他的，再拖动排好顺序。', where: 'Settings › Appearance › Tabs', action: { label: '更改标签页', route: '/settings/interface', focus: 'appearance-tabs' } },
  { id: 'density', topic: 'yours', icon: 'card-text', title: '紧凑或详细', body: '紧凑模式显示速度和剩余时间。详细模式还会显示数量、连接数和耗时。', where: '设置 › 外观 › 下载页样式', action: { label: '更改下载页样式', route: '/settings/interface', focus: 'appearance-transfer-details' } },
  { id: 'video-defaults', topic: 'yours', icon: 'file-video', needs: 'videoSites', title: '设置视频默认值', body: '选择视频链接保存为视频还是音频、画质以及声音语言。视频卡片会使用这些设置。', where: '设置 › 视频站点 › 保存为', action: { label: '打开视频站点', route: '/settings/video-sites', focus: 'video-sites-type' } },
  { id: 'audio-defaults', topic: 'yours', icon: 'file-audio', needs: 'videoSites', title: '设置音频默认值', body: '音频质量、音频格式和 MP3 码率是视频卡片、下载选项和播放列表的初始选择。你可以为每个视频单独更改。', where: '设置 › 视频站点 › 音频质量', action: { label: '打开音频质量', route: '/settings/video-sites', focus: 'video-sites-audio-quality' } },

  // Getting links in
  { id: 'share', topic: 'links', icon: 'share', title: '把链接分享给 Maglev', body: '在任何应用中点「分享」并选择 Maglev。会在应用上方打开一个小卡片，你仍然停在原来那里。', where: '任意应用 › 分享 › Maglev', action: { label: '给我演示', steps: ['在任意应用中打开链接，点「分享」。', '在分享面板中选择 Maglev。', '点「下载」。你会留在那个应用里。'] } },
  { id: 'text-menu', topic: 'links', icon: 'copy', title: '用 Maglev 下载', body: '在任意位置选中一个链接。「用 Maglev 下载」在文本菜单里，有时藏在 ⋮ 下面。', where: '任意应用 › 选中链接 › 文本菜单', action: { label: '给我演示', steps: ['长按链接将其选中。', '点「用 Maglev 下载」。如果看不到，先点 ⋮。', '在打开的弹窗里点「下载」。'] } },
  { id: 'clipboard', topic: 'links', icon: 'clipboard', title: '复制链接，Maglev 会给出提示', body: '在任意应用里复制链接，然后打开 Maglev。点一下就能下载。Android 会在读取链接时显示通知。', where: '设置 › 添加与完成 › 询问复制的链接', action: { label: '更改剪贴板设置', route: '/settings/downloads', focus: 'downloads-offer-links' } },
  { id: 'magnets', topic: 'links', icon: 'magnet', title: '磁力链接和 .torrent 文件', body: '在其他应用中点击磁力链接或 .torrent 文件。Maglev 会打开「添加种子」，你在那里选文件并点「添加」。', where: '任意应用 › 点击磁力链接或 .torrent 链接', action: { label: '给我演示', steps: ['在网页上点一个磁力链接。', '如果手机询问用哪个应用，选 Maglev。', '勾选文件并点「添加」。'] } },
  { id: 'video-sites', topic: 'links', icon: 'link', needs: 'videoSites', title: '从 YouTube、X、Instagram 等下载视频', body: '粘贴视频页面链接，或把它分享给 Maglev。Maglev 会列出可用画质，你挑一个就行。有些站点可能会失败。', where: '传输 › + › 输入链接', action: { label: '输入链接', route: '/add-torrent' } },
  { id: 'quick-card', topic: 'links', icon: 'share', needs: 'videoSites', title: '通过分享弹出的视频卡片', body: '把视频链接分享给 Maglev，会在你的应用上方打开一张卡片。点「下载」按你平时的画质保存，点「更多选项」来自己选。', where: '任意应用 › 分享 › Maglev', action: { label: '给我演示', steps: ['在任意应用中打开视频，点「分享」。', '选择 Maglev。会在应用上方打开一张卡片。', '点「下载」，或先点「更多选项」自己选。'] } },
  { id: 'any-site', topic: 'links', icon: 'search', needs: 'videoSites', title: 'Maglev 未列出的站点', body: 'Maglev 几乎能在任何页面上查找视频。大约 20 秒后会停止。如果没有视频，它会提议用 Maglev 的浏览器打开这个页面。', where: '传输 › + › 输入链接', action: { label: '输入链接', route: '/add-torrent' } },
  { id: 'multiple-links', topic: 'links', icon: 'queue', title: '一次添加多个链接', body: '粘贴链接列表，或导入 .txt 文件。Maglev 会找出所有链接，你勾选想要的，点一下就能全部添加。', where: '传输 › + › 添加多个链接', action: { label: '给我演示', steps: ['在「传输」页点 +。', '点「添加多个链接」。', '粘贴你的链接，或点「导入 .txt 文件」。', '点「查看」，勾选想要的，再点「添加」。'] } },
  { id: 'playlist', topic: 'links', icon: 'queue', needs: 'videoSites', title: '从播放列表挑选视频', body: '分享或粘贴播放列表链接。勾选你想要的视频，Maglev 会在后台逐个添加。够了就点「停止添加」。', where: '任意应用 › 分享 › Maglev › 选择视频', action: { label: '给我演示', steps: ['把播放列表链接分享给 Maglev，或直接粘贴。', '点「选择视频」。', '勾选你想要的视频，点「下载」。', '想提前停止，就点「停止添加」。'] } },
  { id: 'music-links', topic: 'links', icon: 'file-audio', needs: 'videoSites', title: '从音乐站点下载歌曲和专辑', body: '分享或粘贴来自 YouTube Music、SoundCloud、Bandcamp、Audiomack 或 JioSaavn 的歌曲、专辑或播放列表链接。会保存为音频。对于专辑或播放列表，勾选你想要的歌曲。', where: '任意应用 › 分享 › Maglev', action: { label: '输入链接', route: '/add-torrent' } },
  { id: 'spotlight', topic: 'links', icon: 'file-video', needs: 'videoSites', title: 'Snapchat Spotlight 视频', body: '把 Spotlight 链接分享给 Maglev，像其他视频一样保存。', where: 'Snapchat › Share › Maglev', action: { label: '输入链接', route: '/add-torrent' } },
  { id: 'open-with', topic: 'links', icon: 'external', title: '用 Maglev 打开网页链接', body: '手机询问用哪个应用打开网页链接时，选 Maglev。Maglev 会在自己的浏览器里打开页面，并列出上面的视频和文件。', where: '设置 › 浏览器 › 通用 › 打开其他应用的链接', action: { label: '打开该设置', route: '/settings/browser-general', focus: 'browser-open-links' } },
  { id: 'firefox', topic: 'links', icon: 'external', title: '来自 Firefox 的下载', body: 'Firefox 及基于它的浏览器在询问由哪个应用管理下载时，可以把文件交给 Maglev。', where: 'Firefox › 待下载的文件 › 应用列表', action: { label: '给我演示', steps: ['在 Firefox 里点一个文件链接。', '当它询问由哪个应用管理下载时，选 Maglev。', '在打开的卡片里点「下载」。'] } },

  // Browser
  { id: 'browser', topic: 'browser', icon: 'network', title: 'Maglev 有浏览器', body: '打开一个页面，Maglev 会列出上面的视频和文件。', where: '「浏览器」标签页', action: { label: '打开浏览器', route: '/browse' } },
  { id: 'long-press', topic: 'browser', icon: 'file-video', title: '长按视频', body: '在任何页面上，长按视频即可下载它或它的视频流。', where: '浏览器 › 任何有视频的页面', action: { label: '给我演示', steps: ['在页面上长按该视频。', '从菜单中选择「下载视频」。'] } },
  { id: 'header-swipe', topic: 'browser', icon: 'forward', title: '滑动顶部栏切换标签页', body: '在顶部栏左右滑动可切换标签页。向下滑动可查看全部。', where: '浏览器 › 滑动顶部栏', action: { label: '给我演示', steps: ['向右滑动顶部栏切到上一个标签页。', '向左滑动切到下一个。', '向下滑动查看所有标签页。'] } },
  { id: 'private', topic: 'browser', icon: 'lock', title: '无痕浏览', body: '不保留历史记录和打开的标签页。访问过的站点的 Cookie 和缓存页面会在你离开时清除。站点存储和第三方 Cookie 可能仍会保留。', where: '设置 › 浏览器 › 隐私与站点数据', action: { label: '开启', route: '/settings/browser-privacy', focus: 'browser-private-browsing' } },
  { id: 'bookmarks', topic: 'browser', icon: 'bookmark', title: '书签', body: '在页面菜单中选择「添加书签」。书签会显示在起始页和输入网址时。', where: '浏览器 › ⋮ 页面菜单 › 添加书签', action: { label: '打开书签', route: '/browser-bookmarks' } },
  { id: 'dark-pages', topic: 'browser', icon: 'sun', title: '暗色页面', body: '在 Maglev 为深色时，让只有浅色外观的页面变暗。', where: '设置 › 浏览器 › 通用 › 深色页面', action: { label: '打开深色页面设置', route: '/settings/browser-general', focus: 'browser-dark-pages' } },
  { id: 'ad-blocking', topic: 'browser', icon: 'shield', title: '广告拦截，由你决定', body: '广告和追踪器已被拦截。可以让你想支持的站点显示广告。', where: '设置 › 浏览器 › 广告与弹窗', action: { label: '打开广告拦截', route: '/settings/browser-blocking', focus: 'browser-ad-blocking' } },
  { id: 'filter-lists', topic: 'browser', icon: 'filter', title: '选择过滤列表', body: '选择 Maglev 用哪些列表拦截广告和追踪器。开启的列表会立即下载。', where: '设置 › 浏览器 › 广告与弹窗 › 过滤列表', action: { label: '打开过滤列表', route: '/settings/browser-blocking', focus: 'browser-block-lists' } },
  { id: 'cookie-notices', topic: 'browser', icon: 'close', title: '更少的 Cookie 弹窗', body: 'Cookie 提示和「在应用中打开」横幅默认会被隐藏。如果某个站点无法正常使用，就把那个列表关掉。', where: '设置 › 浏览器 › 过滤列表 › 干扰元素', action: { label: '打开干扰元素', route: '/settings/browser-blocklists', focus: 'browser-group-annoyances' } },
  { id: 'site-blocking', topic: 'browser', icon: 'shield', title: '为单个站点关闭拦截', body: '开着拦截时无法使用的站点可以被放行。其他站点仍保持拦截。', where: '浏览器 › ⋮ 页面菜单 › 站点设置 › 在此站点拦截', action: { label: '给我演示', steps: ['在浏览器中打开该站点，点 ⋮。', '点「站点设置」。', '关闭「在此站点拦截」。'], route: '/settings/browser-blocking', focus: 'browser-allowed-ads', routeLabel: '打开已允许的站点' } },
  { id: 'reload-without', topic: 'browser', icon: 'retry', title: '页面显示不正常？', body: '不拦截地重新加载一次。到下一个页面拦截会重新生效。', where: '浏览器 › ⋮ 页面菜单 › 不拦截重新加载', action: { label: '给我演示', steps: ['在浏览器中打开页面，点 ⋮。', '点「不拦截重新加载」。', '完成后，点页面底部的「重新开启」。'] } },
  { id: 'popups', topic: 'browser', icon: 'warning', title: '逐个站点拦截弹窗', body: '站点的弹窗会先询问。可以在弹窗卡片上屏蔽该站点，或允许一次。5 秒内可撤销。', where: '浏览器 › 锁形图标或 ⋮ 页面菜单 › 站点设置', action: { label: '打开拦截设置', route: '/settings/browser-blocking', focus: 'browser-popups-ask' } },
  { id: 'pull-reload', topic: 'browser', icon: 'retry', title: '下拉刷新', body: '在页面顶部向下拉即可重新加载。', where: '浏览器 › 任何页面的顶部', action: { label: '给我演示', steps: ['在浏览器中打开一个页面。', '从页面顶部向下拉。', '松手即可重新加载。'] } },
  { id: 'third-party-cookies', topic: 'browser', icon: 'shield', title: '阻止其他网站的 Cookie', body: '浏览时阻止其他站点设置 Cookie，从而限制它们能对你的追踪程度。', where: '设置 › 浏览器 › 隐私与站点数据', action: { label: '打开隐私设置', route: '/settings/browser-privacy', focus: 'browser-block-cookies' } },
  { id: 'https-first', topic: 'browser', icon: 'lock', title: '尽可能使用 https', body: '优先打开网站的安全版本，失败时回退到 http。', where: 'Settings › Browser › More', action: { label: '打开更多浏览器设置', route: '/settings/browser-more', focus: 'browser-https-first' } },
  { id: 'search-engine', topic: 'browser', icon: 'search', title: '添加自己的搜索引擎', body: '用 SearXNG 或 Kagi 这样的站点来处理你在地址栏输入的内容。', where: '设置 › 浏览器 › 通用 › 添加搜索引擎', action: { label: '添加搜索引擎', route: '/settings/browser-general', focus: 'browser-add-search-engine' } },

  // Finding things
  { id: 'search', topic: 'finding', icon: 'search', title: '同时搜索多个来源', body: '「搜索」标签页会同时向多个种子源查询，并对结果排序。成人内容源会保持隐藏，直到你手动开启。', where: '「搜索」标签页', action: { label: '打开搜索', route: '/search' } },
  { id: 'watch', topic: 'finding', icon: 'alarm', title: '关注一个标题', body: '关注一个搜索，Maglev 会在后台检查。有新的资源出现时会通知你。', where: 'Search › Watch. Saved: Settings › Watches', action: { label: '打开关注列表', route: '/settings/watch' } },
  { id: 'feeds', topic: 'finding', icon: 'feeds', title: '自动下载新剧集', body: '添加一个订阅源和一条规则，新剧集就会自动下载。', where: '「订阅」标签页。可在 设置 › 外观 › 标签页 中开启', action: { label: '打开订阅', route: '/feeds' } },
  { id: 'share-magnet', topic: 'finding', icon: 'share', title: '分享但不添加', body: '点一个搜索结果，然后选「分享」或「复制」来转发它的磁力链接。', where: '搜索 › 点一个结果', action: { label: '打开搜索', route: '/search' } },
  { id: 'jackett', topic: 'finding', icon: 'link', title: '接入 Jackett 或 Prowlarr', body: '已经运行 Jackett 或 Prowlarr？连接它，它的结果就会并入「搜索」。', where: '设置 › 搜索源', action: { label: '连接一个', route: '/settings/search-providers', focus: 'search-jackett' } },

  // Subtitles
  { id: 'subtitles', topic: 'subtitles', icon: 'subtitles', title: '一键获取字幕', body: '从免费来源查找字幕，默认已开启几个。无需账号。开启「为新视频获取字幕」后，每个视频下载完成时 Maglev 就会去查找。', where: 'Settings › Subtitles', action: { label: '打开字幕', route: '/settings/subtitles', focus: 'subtitles-sources' } },
  { id: 'season', topic: 'subtitles', icon: 'subtitles', title: '一次处理整季', body: '每集一行。「为 N 集使用最佳匹配」会一键为所有有匹配的剧集保存字幕。', where: '传输 › 打开该季 › 字幕', action: { label: '给我演示', steps: ['在「传输」中打开该季。', '点「字幕」。', '点「为 N 集使用最佳匹配」，N 是有匹配的剧集数量。'] } },
  { id: 'video-subtitles', topic: 'subtitles', icon: 'subtitles', needs: 'videoSites', title: '保存视频自带的字幕', body: '在「下载选项」中开启「保存字幕」并选择语言。每种字幕都会作为单独文件保存在视频旁边。', where: '视频卡片 › 更多选项 › 字幕', action: { label: '给我演示', steps: ['分享一个视频链接，点「更多选项」。', '开启「保存字幕」。', '选择语言。', '点「下载」。'] } },
  { id: 'opensubtitles', topic: 'subtitles', icon: 'subtitles', title: '添加 OpenSubtitles', body: '添加一个来自 opensubtitles.com 的免费密钥，Maglev 也能搜索它的字幕库。它会按文件内容而不仅是文件名来匹配已完成的视频。', where: 'Settings › Subtitles › OpenSubtitles', action: { label: '打开 OpenSubtitles', route: '/settings/opensubtitles', focus: 'opensubtitles-enabled' } },

  // Downloads
  { id: 'swipe-row', topic: 'downloads', icon: 'forward', title: '滑动下载项', body: '向右滑可暂停或继续，向左滑可从列表中移除。文件会保留。', where: '设置 › 外观 › 滑动暂停或移除', action: { label: '给我演示', steps: ['向右滑动下载项可暂停或继续。', '向左滑可把它从列表中移除。'], route: '/settings/interface', focus: 'appearance-swipe-actions', routeLabel: '打开外观' } },
  { id: 'limit-one', topic: 'downloads', icon: 'speed-limit', title: '限制单个下载', body: '在下载项自己的页面上为它单独设置速度限制。', where: '传输 › 打开一个下载 › ⋮ › 速度限制', action: { label: '打开传输', route: '/' } },
  { id: 'files', topic: 'downloads', icon: 'file', title: '选择种子里的文件', body: '只下载你需要的文件，并选择哪些优先下载。', where: '传输 › 打开一个种子 › 文件', action: { label: '打开传输', route: '/' } },
  { id: 'play', topic: 'downloads', icon: 'play', title: '边下边播', body: '在下载完成前就能开始观看视频。适用于含视频或音频文件的种子。', where: '传输 › 打开一个种子 › 播放', action: { label: '打开传输', route: '/' } },
  { id: 'filter-files', topic: 'downloads', icon: 'filter', title: '筛选种子里的文件', body: '在「筛选文件」框中输入文件名的一部分。之后「全部」和「无」只对匹配的文件生效。种子里有多个文件时才会显示。', where: '添加种子 以及 种子 › 文件标签页 › 筛选文件', action: { label: '打开添加种子', route: '/add-torrent' } },
  { id: 'select-these', topic: 'downloads', icon: 'select', title: '一次更改多个文件', body: '在「文件」标签页中按名称筛选并点「选择这些」。之后「优先」「普通」「跳过」或「移除」会应用到所有匹配项。', where: '传输 › 打开一个种子 › 文件 › 筛选文件 › 选择这些', action: { label: '给我演示', steps: ['在「传输」中打开一个种子，点「文件」。', '在「筛选文件」中输入文件名的一部分。', '点「选择这些」。', '选择「优先」「普通」「跳过」或「移除」。'] } },
  { id: 'parts', topic: 'downloads', icon: 'pieces', title: '分段下载更快', body: '链接会分成多个分段同时下载。可选择分段数。', where: '设置 › 添加与完成 › 每个下载的分段数', action: { label: '更改分段数', route: '/settings/downloads', focus: 'downloads-parts' } },
  { id: 'retry', topic: 'downloads', icon: 'retry', title: '自动重试', body: '因网络差或服务器繁忙而失败的下载会自动重试，每次重试之间会有停顿。', where: '设置 › 添加与完成 › 重试失败的下载', action: { label: '更改重试', route: '/settings/downloads', focus: 'downloads-retry' } },
  { id: 'move', topic: 'downloads', icon: 'move', title: '移动已完成的下载', body: "把种子的文件移到其他文件夹。", where: '传输 › 打开一个种子 › ⋮ › 移动到…', action: { label: '打开传输', route: '/' } },
  { id: 'change-link', topic: 'downloads', icon: 'link', title: '链接失效了？', body: '打开该下载，点「链接」旁边的「更改」。粘贴新链接，或使用「在页面中查找」。', where: '传输 › 打开一个下载 › 链接 › 更改', action: { label: '打开传输', route: '/' } },
  { id: 'debrid', topic: 'downloads', icon: 'cloud', title: '通过网盘解析服务下载', body: '连接 TorBox、AllDebrid、Real-Debrid、Offcloud 或 Premiumize，添加种子时选择「直连」或「Debrid」。需要该服务的付费套餐。实验性功能。', where: '设置 › Debrid 服务', action: { label: '打开 Debrid 服务', route: '/settings/debrid', focus: 'debrid-services' } },
  { id: 'stream-mp4', topic: 'downloads', icon: 'file-video', title: '流媒体保存为 MP4', body: '视频流现在会保存为可在任何地方播放和分享的 MP4 文件。画质保持不变。', where: 'Browser › Found › Download', action: { label: '打开浏览器', route: '/browse' } },
  { id: 'slow-link', topic: 'downloads', icon: 'link', title: '太慢？换个链接试试', body: '下载缓慢或卡住 30 秒时会提示「太慢？换个链接试试」。点它即可粘贴新链接。如果是同一个文件，进度会保留。', where: '传输 › 慢速下载 › 太慢？换个链接试试。', action: { label: '打开传输', route: '/' } },
  { id: 'save-audio', topic: 'downloads', icon: 'file-audio', needs: 'videoSites', title: '只保存声音', body: '在「下载选项」中选择「音频」即可只保留视频的声音。对把画面和声音一起提供的站点也有效。', where: '视频卡片 › 更多选项 › 音频', action: { label: '给我演示', steps: ['把视频链接分享给 Maglev。', '点「更多选项」。', '在顶部选择「音频」。', '点「下载」。'] } },
  { id: 'audio-format', topic: 'downloads', icon: 'file-audio', needs: 'videoSites', title: '选择音频格式', body: '「最佳质量」是默认值。「原始」保留站点的原文件。Opus 在同等体积下音质最好。M4A 和 MP3 到处都能播放。', where: '下载选项 › 音频 › 格式', action: { label: '给我演示', steps: ['分享一个视频链接，点「更多选项」。', '选择「音频」。', '在「格式」下选择「最佳质量」「原始」「Opus」「M4A」或「MP3」。'], route: '/settings/video-sites', focus: 'video-sites-audio-format', routeLabel: '打开默认设置' } },
  { id: 'mp3', topic: 'downloads', icon: 'file-audio', needs: 'videoSites', title: '生成 MP3', body: '选择 MP3，然后选「可变」或 96 到 320 kbps 之间的码率。Maglev 会添加标题、艺术家和封面。高于源文件的码率只会让文件更大，音质不会更好。', where: '下载选项 › 音频 › MP3 码率', action: { label: '打开 MP3 码率', route: '/settings/video-sites', focus: 'video-sites-mp3-bitrate' } },
  { id: 'sort-by-type', topic: 'downloads', icon: 'sort', title: '按类型整理新下载', body: '新下载会放进对应类型的文件夹，比如「视频」或「音乐」。已有的文件留在原处不动。', where: '设置 › 存储 › 按类型整理', action: { label: '打开存储', route: '/settings/storage', focus: 'storage-sort-by-type' } },
  { id: 'default-folder', topic: 'downloads', icon: 'folder', title: '回到默认文件夹', body: '选过其他下载文件夹？「使用默认文件夹」会回到 Maglev 最初的那个。', where: '设置 › 存储 › 使用默认文件夹', action: { label: '打开存储', route: '/settings/storage', focus: 'storage-default' } },
  { id: 'sign-in', topic: 'downloads', icon: 'lock', needs: 'videoSites', title: '需要你账号的视频', body: '视频需要你的账号时 Maglev 会提示你。在 Maglev 的浏览器里登录那个站点后再试一次。它只会用你的账号访问那个站点。你随时可以停止。', where: '设置 › 视频站点 › 使用你账号的站点', action: { label: '打开「使用你账号的站点」', route: '/settings/video-sites', focus: 'video-sites-sign-in' } },
  { id: 'cookies-file', topic: 'downloads', icon: 'file-doc', needs: 'videoSites', title: '无法登录的站点', body: '从电脑上以 cookies 文件形式导入你的登录信息。Maglev 会在手机上加密保存，且绝不会备份它。', where: '设置 › 视频站点 › 使用你账号的站点 › 导入 cookies 文件', action: { label: '给我演示', steps: ['在电脑上用 Chrome 或 Firefox 登录该站点。', '使用能保存 "cookies.txt" 文件的浏览器扩展。', '把文件发送到手机，然后在此点按导入。'], route: '/settings/video-sites-sign-in', focus: 'video-sites-sign-in-other', routeLabel: '打开导入' } },
  { id: 'fresh-link', topic: 'downloads', icon: 'retry', needs: 'videoSites', title: '获取新链接', body: '站点拒绝视频链接时，Maglev 会请求更新的视频解析器或新的链接，然后重试。实验性：有些站点可能会失败。', where: '传输 › 标记为「视频站点需要更新」或「链接已过期」的下载', action: { label: '打开传输', route: '/' } },

  // Data and battery
  { id: 'wifi-only', topic: 'data', icon: 'wifi', title: '仅 Wi-Fi', body: '移动数据下暂停下载，连上 Wi-Fi 后继续。', where: '设置 › 网络 › 仅 Wi-Fi', action: { label: '打开网络', route: '/settings/network', focus: 'network-wifi-only' } },
  { id: 'boost', topic: 'data', icon: 'bandwidth', title: '加速模式：Wi-Fi 与移动数据', body: '加速模式会同时使用 Wi-Fi 和移动数据来加快下载。达到你设置的移动数据上限后会停止。如果你的套餐流量不限，可关闭上限。耗电会更多。', where: '设置 › 速度与分享 › 加速模式', action: { label: '打开速度与分享', route: '/settings/speed', focus: 'speed-boost' } },
  { id: 'night', topic: 'data', icon: 'schedule', title: '夜间下载', body: '设置你的时段，时段外下载会暂停。夜间预设为 01:00 至 07:00。', where: '设置 › 定时 › 仅在夜间下载', action: { label: '打开定时', route: '/settings/scheduling', focus: 'scheduling-night' } },
  { id: 'battery', topic: 'data', icon: 'power', title: '省电', body: '仅在充电时下载，或电量低时暂停。', where: 'Settings › Power', action: { label: '打开电源', route: '/settings/power', focus: 'power-charging-only' } },
  { id: 'vpn', topic: 'data', icon: 'lock', title: '仅通过 VPN', body: '下载会等到 VPN 连接后才开始。', where: '设置 › 网络 › 仅通过 VPN 下载', action: { label: '打开网络', route: '/settings/network', focus: 'network-vpn-only' } },

  // Around the phone
  { id: 'quick-tile', topic: 'phone', icon: 'settings', title: '快捷设置磁贴', body: "从手机的快捷设置中暂停或继续所有下载。", where: "手机的快捷设置 › Maglev 磁贴", action: { label: '给我演示', steps: ['从屏幕顶部向下滑打开快捷设置。', '打开磁贴编辑（通常是铅笔图标或「编辑」按钮）。', '把 Maglev 磁贴拖进已启用的磁贴区域。'] } },
  { id: 'status-bar', topic: 'phone', icon: 'bell', title: '状态栏中的进度', body: '不用打开 Maglev 就能看到下载进展。', where: '设置 › 通知 › 状态栏实时进度', action: { label: '打开通知', route: '/settings/notifications', focus: 'notifications-progress' } },
  { id: 'stats', topic: 'phone', icon: 'grid', title: '把你的下载画成一座城市', body: '「统计」会按你下载的内容画出一座像素城市。在周或月视图中，每栋建筑代表一天；在年视图中代表一周。', where: 'Settings › App › Stats', action: { label: '打开统计', route: '/stats' } },
  { id: 'backup', topic: 'phone', icon: 'upload', title: '备份你的设置', body: '选择要保存什么。需要的话，在每次备份时开启「浏览历史记录」。任何拿到该文件的人都能读取它。已下载的文件请单独复制。', where: '设置 › 备份与恢复 › 导出备份', action: { label: '打开备份', route: '/settings/backup', focus: 'backup-export' } },
  { id: 'assistant', topic: 'phone', icon: 'assistant', title: '询问助手', body: '它可以搜索种子并给出建议。由你点击添加。实验性功能，开启前处于关闭状态。你需要自己的 AI 服务商密钥，有些服务商会收费。', where: 'Settings › Assistant', action: { label: '打开助手', route: '/settings/assistant', focus: 'assistant-enable' } },
  { id: 'updates', topic: 'phone', icon: 'download', title: 'Maglev 内置更新', body: 'Maglev 可以自行检查更新，只有签名校验通过时才提供更新。你也可以随时手动检查。', where: '设置 › 更新 › 自动检查', action: { label: '打开更新', route: '/settings/updates', focus: 'updates-auto-check' } },
  { id: 'support', topic: 'phone', icon: 'heart', title: '支持 Maglev', body: '一行列出了支持本应用的方式。Maglev 免费且没有广告。', where: '设置 › 关于 › 支持 Maglev', action: { label: '打开关于', route: '/settings/about', focus: 'about-support-maglev' } },
];
