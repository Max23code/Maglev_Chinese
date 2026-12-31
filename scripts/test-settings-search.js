#!/usr/bin/env node
// Settings search (Settings tab): every settings page has index entries, ids are unique, and
// searchSettings finds Wi-Fi and Appearance rows. Also checks the Settings tab wiring.
// Needs Node 22.18+ (imports the TypeScript index directly via type stripping).

process.removeAllListeners("warning");

const fs = require("fs");
const path = require("path");
const { pathToFileURL } = require("url");
const root = path.join(__dirname, "..");
const read = (p) => fs.readFileSync(path.join(root, p), "utf8");
const exists = (p) => fs.existsSync(path.join(root, p));

let failed = 0;
function check(name, cond, extra) {
  if (cond) console.log(`  ok   ${name}`);
  else {
    failed++;
    console.error(`  FAIL ${name}${extra ? ` (${extra})` : ""}`);
  }
}

async function main() {
  console.log("Settings search");
  const indexPath = path.join(root, "utils/settingsIndex.ts");
  if (!exists("utils/settingsIndex.ts")) {
    check("utils/settingsIndex.ts exists", false);
    process.exit(1);
  }
  const { SETTINGS_INDEX, searchSettings, SYNONYM_GROUPS } = await import(pathToFileURL(indexPath).href);

  // Pages: every app/settings/*.tsx except redirects and host-parameterized detail screens must have at least one entry.
  const paramPages = new Set(["browser-blocked-popups-site", "browser-site-rules", "passwords-entry"]);
  // Pages with no setting of their own: the row that opens them is what a search finds, and it must lead there.
  const openedBy = { "passwords-saved": "passwords-saved", "passwords-add": "passwords-saved", "passwords-import": "passwords-import", "passwords-never": "passwords-never" };
  const settingsDir = path.join(root, "app/settings");
  const pages = fs
    .readdirSync(settingsDir)
    .filter((f) => f.endsWith(".tsx"))
    .map((f) => f.replace(/\.tsx$/, ""));
  const redirects = pages.filter((p) =>
    /<Redirect\b/.test(read(`app/settings/${p}.tsx`)),
  );
  const indexedPages = new Set(SETTINGS_INDEX.map((e) => e.page));

  for (const e of SETTINGS_INDEX.filter((x) => !x.route)) {
    const file = `app/settings/${e.page}.tsx`;
    check(
      `entry "${e.id}" page file ${file} exists`,
      exists(file),
      exists(file) ? "" : "missing; updates.tsx may still be in progress",
    );
  }

  const ids = SETTINGS_INDEX.map((e) => e.id);
  check(
    "ids are unique",
    new Set(ids).size === ids.length,
    ids.filter((id, i) => ids.indexOf(id) !== i).join(", "),
  );

  for (const p of pages) {
    if (redirects.includes(p)) {
      check(`${p} is a redirect (no entries needed)`, true);
      continue;
    }
    if (paramPages.has(p)) {
      check(`${p} is a parameterized detail screen (indexed via parent)`, true);
      continue;
    }
    if (openedBy[p]) {
      const entry = SETTINGS_INDEX.find((e) => e.id === openedBy[p]);
      const opener = p === "passwords-add" ? "passwords-saved" : entry?.page;
      check(`page "${p}" opens from an indexed row`, !!entry && read(`app/settings/${opener}.tsx`).includes(p));
      continue;
    }
    check(`page "${p}" has at least one entry`, indexedPages.has(p));
  }

  // Changed since v1.7: each query lands on the actual row that opens or contains the action.
  const { pickAnchor, rowKey, sectionKey } = await import(pathToFileURL(path.join(root, 'components/settings/settingsFocusMatch.ts')).href);
  const changed = [
    ['清除密码', 'browser-clear-data', 'browser-privacy', '清除浏览数据'],
    ['捐赠提醒', 'notifications-reminders', 'notifications', '提醒'],
    ['打开提醒设置', 'notifications-reminders', 'notifications', '提醒'],
    ['更新追踪器', 'updates-sources', 'updates', '搜索源和追踪器'],
    ['更新过滤器', 'updates-ad-list', 'updates', '过滤列表'],
    ['做种时间', 'speed-share-for', 'speed', '最多做种时长'],
    ['做种比率', 'speed-upload-until-shared', 'speed', '做种直到上传量达到文件大小的此倍数'],
    ['立即检查过滤列表', 'updates-ad-list', 'updates', '过滤列表'],
    ['立即检查搜索源和追踪器', 'updates-sources', 'updates', '搜索源和追踪器'],
    ['添加密码', 'passwords-saved', 'passwords', '已保存的密码'],
    ['恢复之前的密码', 'passwords-saved', 'passwords', '已保存的密码'],
    ['撤销上次导入', 'passwords-undo', 'passwords', '撤销上次导入'],
    ['粘贴 Premiumize API 密钥', 'debrid-premiumize', 'debrid', 'Premiumize'],
    ['检查 Debrid 副本', 'debrid-services', 'debrid', 'Debrid 服务'],
    ['found button corner', 'browser-files-button-place', 'browser-more', '已找到按钮位置'],
    ['clear robot check passes', 'search-clear-checks', 'search-providers', '清除人机验证通过记录'],
    ['site cookies exception', 'browser-site-cookies', 'browser-site-list', '允许来自其他网站的 Cookie'],
    ['恢复备份的下载', 'backup-restore', 'backup', '从备份恢复'],
    ['download alerts sound', 'notifications-finished', 'notifications', '下载完成提醒'],
  ];
  for (const [query, id, page, title] of changed) {
    const entry = SETTINGS_INDEX.find((e) => e.id === id);
    const results = searchSettings(query);
    check(`changed setting: ${query} finds ${id} in the top 3`, results.slice(0, 3).some((e) => e.id === id), results.slice(0, 3).map((e) => e.id).join(', '));
    check(`changed setting: ${id} targets the visible row`, !!entry && entry.page === page && entry.title === title && pickAnchor(entry, [rowKey(title)]) === rowKey(title));
  }
  for (const query of ['ratio', '比率限制', '分享比率', '分享比率上限', '分享比率', '分享比率', '做种比率上限']) {
    check(query + ' targets the ratio chips, never the duration chips', searchSettings(query)[0]?.id === 'speed-upload-until-shared');
  }
  for (const query of ['分享时间', '分享时长', '做种时间上限']) {
    check(query + ' targets the duration chips', searchSettings(query)[0]?.id === 'speed-share-for');
  }
  // Render the page with actual copy, service names and conditions. Collect the anchors of the
  // controls that mounted, so a target cannot prove itself by supplying its own title.
  {
    const ts = require('typescript');
    const js = ts.transpileModule(read('app/settings/debrid.tsx'), {
      compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.React },
    }).outputText;
    const copy = require('../constants/debridSettingsCopy.ts').debridSettingsCopy;
    const words = require('../utils/debridCopy.ts');
    const react = {
      createElement: (type, props, ...children) => ({ type, props: props ?? {}, children }),
      useCallback: f => f, useMemo: f => f(), useState: x => [x, () => {}],
    };
    const names = new Proxy({}, { get: (_, name) => name });
    const pending = service => ({ phase: 'cancelled', privateDiscovery: true, stillOnService: true, service });
    for (const enabled of [null, false, true]) for (const warning of [false, true]) {
      const jobs = warning ? [pending('torbox'), pending('premiumize')] : [{ ...pending('torbox'), stillOnService: false }];
      const modules = {
        react: { ...react, default: react }, 'react-native': { StyleSheet: { create: x => x }, Text: 'Text' },
        'expo-router': { Stack: { Screen: 'Screen' }, useFocusEffect() {} }, 'maglev-engine': {},
        EngineContext: { useEngineTelemetry: () => ({ debridJobs: jobs }), useEngineActions: () => ({}) },
        SettingsContext: { useSettings: () => ({ settings: { debrid: { enabled }, network: {} } }) },
        ThemeContext: { useTheme: () => ({ colors: {} }) }, theme: { type: { size: {} }, spacing: {} },
        debridSettingsCopy: { debridSettingsCopy: copy }, ui: names, SettingsParts: names, DebridAccountSheet: names,
        debridCopy: words, debridAccounts: { DEBRID_SERVICES: Object.keys(words.DEBRID_NAMES), useDebridAccounts: () => ({ accounts: [] }) },
        DebridChoice: names, debridAdd: require('../utils/debridAdd.ts'), settingsFocus: { rowKey, sectionKey, FocusAnchor: 'FocusAnchor' },
      };
      const out = {};
      new Function('require', 'exports', js)(id => modules[id] ?? modules[id.split('/').pop()], out);
      const anchors = new Map();
      const walk = node => {
        if (Array.isArray(node)) return node.forEach(walk);
        if (!node || !node.props) return;
        const key = node.type === 'ListRow' ? rowKey(node.props.title)
          : node.type === 'SectionHeader' ? sectionKey(node.props.title) : node.props.anchorKey;
        if (key) {
          check('one anchor for ' + key, !anchors.has(key));
          anchors.set(key, JSON.stringify(node));
        }
        walk(node.children);
      };
      walk(out.default());
      const target = query => anchors.get(pickAnchor(searchSettings(query)[0], [...anchors.keys()])) ?? '';
      check('Premiumize has a reachable target with enabled=' + enabled,
        searchSettings('粘贴 Premiumize API 密钥')[0]?.id === 'debrid-premiumize'
        && target('粘贴 Premiumize API 密钥').includes(enabled ? 'Premiumize' : copy.useDebridTitle)
        && anchors.has(rowKey('Premiumize')) === !!enabled);
      for (const query of ['检查 Debrid 副本', 'debrid copies', '私有副本', '服务上剩余的副本']) {
        const text = target(query);
        check(query + ' never suggests switching Debrid on to check copies',
          !searchSettings(query).some(entry => entry.id === 'debrid-use'));
        check(query + ' targets the current warnings or page explanation', !text.includes('Toggle') &&
          (warning ? ['torbox', 'premiumize'].every(service => text.includes(words.debridDetailCopy.checkCopies(service))) : text.includes(copy.intro)));
      }
    }
  }
  for (const q of ['节省流量', '节省移动数据']) {
    check(q + ' prioritizes Wi-Fi only', searchSettings(q)[0]?.id === 'network-wifi-only');
  }
  for (const q of ['donation', 'donations', 'donate']) {
    check(q + ' prioritizes support', searchSettings(q)[0]?.id === 'about-support-maglev');
  }
  for (const query of ['分享时长', '分享时长', '做种时长', '做种时长', 'duration']) {
    check(query + ' prioritizes the sharing duration control', searchSettings(query)[0]?.id === 'speed-share-for');
  }
  check('donation reminders prioritizes Reminders', searchSettings('捐赠提醒')[0]?.id === 'notifications-reminders');
  check('manual filter update is first', searchSettings('更新过滤器')[0]?.id === 'updates-ad-list');
  check('seeding time and ratio identify the right limit first', searchSettings('做种时间')[0]?.id === 'speed-share-for' && searchSettings('做种比率')[0]?.id === 'speed-upload-until-shared');
  check('stop using my data finds the Wi-Fi only switch', searchSettings('停止使用我的流量').slice(0, 3).some((e) => e.id === 'network-wifi-only'));
  check('manual tracker update outranks automatic checks', searchSettings('更新追踪器')[0]?.id === 'updates-sources');
  check('password undo falls back to its section when the conditional row is absent', pickAnchor(SETTINGS_INDEX.find((e) => e.id === 'passwords-undo') ?? { title: '' }, [sectionKey('保存在 Maglev 中')]) === sectionKey('保存在 Maglev 中'));
  check('nested password and reminder targets exist on their actual pages', read('app/settings/browser-privacy.tsx').includes('title="清除浏览数据"') && read('components/browser/ClearHistorySheet.tsx').includes('data.passwords') && read('app/settings/notifications.tsx').includes('title="提醒"'));

  for (const q of ['reminders', 'news', 'reddit', 'star', 'sponsor', 'tips', '更新日志']) {
    check(q + ' finds the Reminders switch', searchSettings(q).some(e => e.page === 'notifications' && e.title === '提醒'));
  }
  const ids1 = searchSettings("wifi").map((e) => e.id);
  const ids2 = searchSettings("Wi-Fi").map((e) => e.id);
  const ids3 = searchSettings("wi fi").map((e) => e.id);
  check(
    "'wifi' and 'Wi-Fi' return the same ids",
    JSON.stringify(ids1) === JSON.stringify(ids2),
    `${ids1} vs ${ids2}`,
  );
  check(
    "'wi fi' returns the same ids",
    JSON.stringify(ids1) === JSON.stringify(ids3),
  );
  check(
    "'wifi' returns at least 2 results",
    ids1.length >= 2,
    `got ${ids1.length}`,
  );

  const dark = searchSettings("dark");
  check(
    "'dark' finds the Appearance mode entry",
    dark.some((e) => e.page === "interface" && /mode/i.test(e.title)),
    dark.map((e) => e.title).join(", "),
  );

  check("'' returns []", searchSettings("").length === 0);
  check("'   ' returns []", searchSettings("   ").length === 0);
  check("'zzzz' returns []", searchSettings("zzzz").length === 0);
  check("results are capped at 30", searchSettings("e").length <= 30);
  const redirectToggle = searchSettings("阻止自动跳转")[0];
  check(
    "the exact redirect switch label opens the site manager",
    redirectToggle?.title === "阻止自动跳转" && redirectToggle.page === "browser-site-list",
    redirectToggle ? redirectToggle.title + " / " + redirectToggle.page : "no result",
  );

  // Words need not sit side by side (review finding, 0.25).
  check(
    "'mobile wifi' finds a setting",
    searchSettings("mobile wifi").length >= 1,
  );
  check(
    "'pause battery' finds a setting",
    searchSettings("pause battery").length >= 1,
  );
  check("'wi fi' still finds Wi-Fi rows", searchSettings("wi fi").length >= 2);
  check("'dark zzzz' finds nothing", searchSettings("dark zzzz").length === 0);

  // Stop words: filler words are dropped before matching; an all-filler query falls back to its words.
  const top = (q, n = 1) =>
    searchSettings(q)
      .slice(0, n)
      .map((e) => e.id);
  check(
    "stop words: 'make it dark' finds Mode (second to Dark pages, whose title says dark)",
    top("make it dark", 2).includes("appearance-mode"),
    top("make it dark").join(","),
  );
  check(
    "stop words: 'stop when battery low' finds Pause below",
    top("stop when battery low")[0] === "power-pause-below",
    top("stop when battery low").join(","),
  );
  check(
    "stop words: 'how many downloads at once' finds Active downloads",
    top("how many downloads at once")[0] === "speed-active-downloads",
    top("how many downloads at once").join(","),
  );
  check(
    "stop words: 'download over wifi only' finds Wi-Fi only",
    top("download over wifi only")[0] === "network-wifi-only",
    top("download over wifi only").join(","),
  );
  check(
    "stop words: '停止使用我的流量' finds a data setting",
    searchSettings("停止使用我的流量").length >= 1,
  );
  check(
    "stop words: all-filler query 'on' still returns results",
    searchSettings("on").length > 0,
  );
  check(
    "stop words: all-filler query 'the' does not throw",
    Array.isArray(searchSettings("the")),
  );

  // Short words: 1-2 letter words are ignored for word matching unless they are the whole query.
  check(
    "short words: 'dark xq' still finds Mode (second to Dark pages, whose title says dark)",
    top("dark xq", 2).includes("appearance-mode"),
    top("dark xq").join(","),
  );
  check(
    "short words: 'xq zzzz' finds nothing",
    searchSettings("xq zzzz").length === 0,
  );
  check(
    "short words: 'ai' alone finds Assistant",
    searchSettings("ai").some((e) => e.id === "assistant-enable"),
  );
  check(
    "short words: 'ai chat' finds Assistant first",
    top("ai chat")[0] === "assistant-enable",
    top("ai chat").join(","),
  );
  check(
    "short words: 'wi fi' joined form finds Wi-Fi only first",
    top("wi fi")[0] === "network-wifi-only",
    top("wi fi").join(","),
  );
  check(
    "short words: '在 4G 上分享' finds Share on mobile data",
    top("在 4G 上分享")[0] === "network-share-mobile",
    top("在 4G 上分享").join(","),
  );
  check(
    "short words: 'ads' finds Ad blocking in top 3, and no Downloads row (3 letters match word starts only)",
    top("ads", 3).includes("browser-ad-blocking") &&
      !searchSettings("ads").some((e) => e.id === "speed-active-downloads"),
    top("ads", 3).join(","),
  );
  check(
    "short words: 'wif' finds Wi-Fi (3 letters match word starts)",
    top("wif", 3).includes("network-wifi-only"),
    top("wif", 3).join(","),
  );

  // Typos: 4+ letter words match one edit away; 3-letter words match by one deletion.
  check(
    "typo: 'bandwith' finds Download limit in top 3",
    top("bandwith", 3).includes("speed-download-limit"),
    top("bandwith", 3).join(","),
  );
  check(
    "typo: 'notifs' finds finished-download alerts",
    top("notifs", 3).includes("notifications-finished"),
    top("notifs", 3).join(","),
  );
  check(
    "typo: 'wfi' finds Wi-Fi only in top 3",
    top("wfi", 3).includes("network-wifi-only"),
    top("wfi", 3).join(","),
  );
  check(
    "typo: 'wfi' does not match a 3-letter word one edit away",
    searchSettings("wfi", [
      { id: "x", title: "Wsi", page: "p", pageTitle: "P", keywords: [] },
    ]).length === 0,
  );
  const typoIndex = [
    {
      id: "typo",
      title: "Zebra",
      page: "p",
      pageTitle: "P",
      keywords: ["wifo"],
    },
    {
      id: "exact",
      title: "其他",
      page: "p",
      pageTitle: "P",
      keywords: ["wifi"],
    },
  ];
  check(
    "typo: exact keyword ranks above typo match",
    searchSettings("wifi", typoIndex)[0].id === "exact",
  );
  check(
    "typo: 4-letter word with one substitution matches",
    searchSettings("nafe", [
      { id: "x", title: "名称", page: "p", pageTitle: "P", keywords: [] },
    ]).length === 1,
  );
  check(
    "typo: transposed letters match (adjacent swap)",
    searchSettings("nmae", [
      { id: "x", title: "名称", page: "p", pageTitle: "P", keywords: [] },
    ]).length === 1,
  );
  check(
    "typo: two edits do not match",
    searchSettings("nxxe", [
      { id: "x", title: "名称", page: "p", pageTitle: "P", keywords: [] },
    ]).length === 0,
  );

  // Ranking: more query words in the title first, then title-start > title-contains > keyword > section/page.
  const rankIndex = [
    {
      id: "kw",
      title: "Alpha",
      page: "p",
      pageTitle: "P",
      keywords: ["wifi", "network"],
    },
    {
      id: "title2",
      title: "Network wifi",
      page: "p",
      pageTitle: "P",
      keywords: [],
    },
  ];
  check(
    "rank: entry with two title hits beats entry with keyword hits",
    searchSettings("wifi network", rankIndex)[0].id === "title2",
  );
  const tierIndex = [
    { id: "place", title: "Zed", page: "p", pageTitle: "速度", keywords: [] },
    { id: "kw", title: "Zed", page: "p", pageTitle: "P", keywords: ["speed"] },
    {
      id: "contains",
      title: "The speed",
      page: "p",
      pageTitle: "P",
      keywords: [],
    },
    {
      id: "start",
      title: "速度限制",
      page: "p",
      pageTitle: "P",
      keywords: [],
    },
  ];
  check(
    "rank: title start > title contains > keyword > section/page",
    JSON.stringify(searchSettings("speed", tierIndex).map((e) => e.id)) ===
      JSON.stringify(["start", "contains", "kw", "place"]),
    searchSettings("speed", tierIndex)
      .map((e) => e.id)
      .join(","),
  );
  check(
    "rank: 'clear history' puts the shorter exact title first",
    top("clear history")[0] === "browser-clear-history",
    top("clear history", 2).join(","),
  );
  check(
    "rank: '上传速度' puts Upload limit first",
    top("上传速度")[0] === "speed-upload-limit",
    top("上传速度", 2).join(","),
  );
  check(
    "rank: 'limit speed' puts a speed limit row first",
    ["speed-download-limit", "speed-upload-limit"].includes(
      top("limit speed")[0],
    ),
    top("limit speed", 2).join(","),
  );

  // Synonyms from the search eval (keywords must be plausible for the setting).
  check(
    "synonym: 'SD 卡' finds the download folder",
    top("SD 卡", 2).includes("storage-folder"),
    top("SD 卡", 2).join(","),
  );
  check(
    "synonym: '端口转发' finds UPnP",
    top("端口转发", 3).includes("network-upnp"),
    top("端口转发", 3).join(","),
  );
  check(
    "synonym: 'start on boot' finds resume after restart",
    top("start on boot", 3).includes("downloads-resume-restart"),
    top("start on boot", 3).join(","),
  );
  check(
    "synonym: '色情网站' finds adult sources",
    top("色情网站", 3).includes("search-adult"),
    top("色情网站", 3).join(","),
  );
  check(
    "synonym: 'only at night' finds night downloads",
    top("only at night")[0] === "scheduling-night",
    top("only at night").join(","),
  );
  check(
    "synonym: 'notify me when done' finds finished alerts",
    top("notify me when done", 3).includes("notifications-finished"),
    top("notify me when done", 3).join(","),
  );
  check(
    "synonym: '更换字体' finds Font",
    top("更换字体")[0] === "appearance-font",
    top("更换字体").join(","),
  );
  check(
    "synonym: '停止使用流量' finds Wi-Fi only or Share on mobile data",
    top("停止使用流量", 3).some((id) =>
      ["network-wifi-only", "network-share-mobile"].includes(id),
    ),
    top("停止使用流量", 3).join(","),
  );
  check(
    "negative: 'keep screen on' finds nothing",
    searchSettings("keep screen on").length === 0,
  );
  check(
    "negative: 'bitcoin wallet' finds nothing",
    searchSettings("bitcoin wallet").length === 0,
  );
  check(
    "'应用版本' entry is not on About (it is a footer there)",
    !SETTINGS_INDEX.some(
      (e) => e.page === "about" && e.title === "应用版本",
    ),
  );
  const ssid = searchSettings("wifi");
  check(
    "'wifi' top result is a Wi-Fi row on the network page",
    ssid[0] && ssid[0].page === "network",
    ssid[0] && ssid[0].title,
  );

  const settingsTab = read("app/(tabs)/settings.tsx");
  check(
    "settings.tsx has no persistentScrollbar",
    !settingsTab.includes("persistentScrollbar"),
  );
  check(
    "settings.tsx contains '搜索源'",
    settingsTab.includes("搜索源"),
  );
  check(
    "settings.tsx routes to 'updates'",
    /route:\s*'updates'/.test(settingsTab),
  );
  check(
    'settings.tsx sets keyboardShouldPersistTaps="handled"',
    settingsTab.includes('keyboardShouldPersistTaps="handled"'),
  );

  // Generalisation rules (0.25 wave): soft AND, light stemming, synonym groups, typo range, new rows.
  check(
    "soft AND: 3 words, 2 match: 'plugged charging zzzz' finds Charging only",
    top("plugged charging zzzz")[0] === "power-charging-only",
    top("plugged charging zzzz").join(","),
  );
  check(
    "soft AND: 2 words need both: 'plugged zzzz' finds nothing",
    searchSettings("plugged zzzz").length === 0,
  );
  check(
    "soft AND: 3 meaningful words need 2 matches ('mobile zzzz qqqq' finds nothing)",
    searchSettings("mobile zzzz qqqq").length === 0,
  );
  check(
    "single word must match: 'plugged' alone finds Charging only",
    top("plugged")[0] === "power-charging-only",
  );
  check(
    "stem: 'opening' finds Open Feeds",
    top("opening", 3).includes("feeds-open"),
    top("opening", 3).join(","),
  );
  check(
    "stem: 'websites' finds a Browser setting in top 3",
    top("websites", 3).some((id) => id.startsWith("browser-")),
    top("websites", 3).join(","),
  );
  check(
    "typo: 'baterry' (two edits, 7 letters) finds Charging only in top 3",
    top("baterry", 3).includes("power-charging-only"),
    top("baterry", 3).join(","),
  );
  check(
    "typo: fuzzy does not match a section or page name",
    searchSettings("speeeding", [
      { id: "x", title: "Zed", page: "p", pageTitle: "P", section: "Speeding", keywords: [] },
    ]).length === 0,
  );
  check(
    "synonym: 'cellular' finds Share on mobile data in top 3",
    top("cellular", 3).includes("network-share-mobile"),
    top("cellular", 3).join(","),
  );
  check(
    "synonym: 'bigger' finds Text size in top 3",
    top("bigger", 3).includes("browser-text-size"),
    top("bigger", 3).join(","),
  );
  check(
    "synonym: 'hot' finds a power setting in top 3",
    top("hot", 3).some((id) => id.startsWith("power-")),
    top("hot", 3).join(","),
  );
  check(
    "synonym: 'violet' finds Accent",
    top("violet")[0] === "appearance-accent",
    top("violet").join(","),
  );
  check(
    "synonym table: exported, 1 to 25 groups",
    Array.isArray(SYNONYM_GROUPS) &&
      SYNONYM_GROUPS.length >= 1 &&
      SYNONYM_GROUPS.length <= 25,
  );
  const accentEntry = SETTINGS_INDEX.find((e) => e.id === "appearance-accent");
  check(
    "accent entry lists violet, blue, amber, mint",
    ["violet", "blue", "amber", "mint"].every((k) =>
      accentEntry?.keywords.includes(k),
    ),
  );
  for (const t of [
    "从图库隐藏",
    "询问复制的链接",
    "每个下载的分片数",
    "视频串流同时分片数",
    "重试失败的下载",
    "无限次重试",
    "查看许可证",
    "技术栈",
    "开源许可证",
    "更新日志",
    "GitHub 上的源代码",
  ]) {
    check(`index has "${t}"`, SETTINGS_INDEX.some((e) => e.title === t));
  }

  // Rows added with swipe, file icons, tab swipe and stats backup are searchable.
  for (const [q, id] of [
    ["swipe", "appearance-swipe-actions"],
    ["swipe to remove a download", "appearance-swipe-actions"],
    ["文件图标", "appearance-file-icons"],
    ["file type icons", "appearance-file-icons"],
    ["标签名称", "appearance-tab-names"],
    ["隐藏文字", "appearance-tab-names"],
    ["仅图标", "appearance-tab-names"],
    ["底部栏", "appearance-tab-names"],
    ["缩小导航栏", "appearance-tab-names"],
    ["backup stats", "backup-include-stats"],
    ["export statistics", "backup-include-stats"],
  ]) {
    check(
      `search: '${q}' finds ${id} in top 3`,
      top(q, 3).includes(id),
      top(q, 3).join(","),
    );
  }

  // The 1.3 audit: queries that used to land on the wrong row or on nothing, each with the row that must come first.
  for (const [q, id] of [
    ["update", "updates-check"],
    ["incognito", "browser-private-browsing"],
    ["退出登录", "video-sites-sign-in"],
    ["退出登录", "video-sites-sign-in"],
    ["background", "notifications-progress"],
    ["停止做种", "speed-stop-when-done"],
    ["停止上传", "speed-share-for"],
    ["language app", "subtitles-languages"],
    ["音质", "video-sites-audio-quality"],
    ["音频质量", "video-sites-audio-quality"],
    ["mp3", "video-sites-audio-format"],
    ["format", "video-sites-audio-format"],
    ["stats", "stats-open"],
    ["忘记统计", "stats-forget"],
    ["年度回顾", "stats-year-ticket"],
    ["清除 Cookie", "browser-clear-data"],
    ["cookies", "browser-block-cookies"],
    ["更换链接", "tips-open"],
    ["链接已过期", "tips-open"],
    ["整理下载", "storage-sort-by-type"],
    ["整理文件", "storage-sort-by-type"],
    ["最佳质量", "video-sites-quality"],
    ["每次询问", "video-sites-quality"],
    ["总是询问", "video-sites-quality"],
    ["首选质量", "video-sites-quality"],
    ["vibrate", "appearance-vibration"],
    ["vibration", "appearance-vibration"],
    ["notification vibration", "notifications-finished"],
    ["自动重试", "downloads-retry"],
    ["folder", "storage-folder"],
    ["下载保存到哪", "storage-folder"],
    ["登录", "video-sites-sign-in"],
    ["同时几个", "speed-active-downloads"],
    ["port", "network-port"],
    ["cookies.txt", "video-sites-sign-in-other"],
    ["下载保存", "video-sites-type"],
    ["站点选择", "browser-keep-private-site-choices"],
    ["视频网站解析", "video-sites-helper"],
    ["yt-dlp", "video-sites-helper"],
    ["youtube not working", "video-sites-keep-working"],
    ["屏蔽列表中的 IP", "network-ip-blocklist"],
    ["清除站点验证", "search-clear-checks"],
    ["source refuses maglev", "search-clear-checks"],
    ["stop waiting for peers", "speed-peer-timeout"],
  ]) {
    check(`audit: '${q}' finds ${id} first`, top(q, 1)[0] === id, top(q, 3).join(","));
  }
  // Someone who saves music looks a setting up by the site's name. Save as is left out: a music link starts on Audio
  // whatever it says.
  for (const site of ["SoundCloud", "Bandcamp", "Mixcloud", "Audiomack"]) {
    const found = searchSettings(site).map((x) => x.id);
    const wanted = ["video-sites-page", "video-sites-audio-quality", "video-sites-audio-format", "video-sites-playlist-folders"];
    check(
      `music sites: '${site}' finds the Video sites page, Audio quality, Audio format and the playlist folder`,
      wanted.every((id) => found.includes(id)),
      found.join(",") || "nothing",
    );
  }
  const typo = searchSettings("downlaod")[0];
  check("audit: 'downlaod' finds a row with download in its title", !!typo && /download/i.test(typo.title), typo && typo.title);
  // Two words, one of them weak: the other word alone qualifies; two strong words still both need to match.
  check("audit: 'dark zzzz' still finds nothing", searchSettings("dark zzzz").length === 0);

  // Moved, renamed and merged rows: the index points at the page that shows them, under the visible label.
  for (const [id, page, title] of [
    ["video-sites-keep-working", "video-sites", "自动更新"],
    ["video-sites-update-mobile", "video-sites", "在移动数据下更新"],
    ["video-sites-helper", "video-sites", "视频解析器"],
    ["video-sites-type", "video-sites", "保存为"],
    ["browser-hide-small", "browser-more", "在已找到中隐藏小文件"],
    ["browser-https-first", "browser-more", "尽可能使用 https"],
    ["browser-keep-private-site-choices", "browser-privacy", "保留无痕标签页中的弹窗和广告选择"],
  ]) {
    const entry = SETTINGS_INDEX.find((x) => x.id === id);
    check(`entry ${id} is "${title}" on ${page}`, !!entry && entry.page === page && entry.title === title, entry && `${entry.page} / ${entry.title}`);
  }
  check("the Browser hub entries for the removed pages are gone", !SETTINGS_INDEX.some((x) => x.id === "browser-hub-media" || x.id === "browser-hub-advanced"));
  check("the removed browser pages have no file", !exists("app/settings/browser-media.tsx") && !exists("app/settings/browser-advanced.tsx") && exists("app/settings/browser-more.tsx"));
  check(
    "Private browsing: the site-choices row sits right under it and is greyed out while it is off",
    /historyCopy\.settings\.private\}[\s\S]{0,400}historyCopy\.settings\.keepSiteChoices\}[\s\S]{0,300}disabled=\{!prefs\.privateBrowsing\}/.test(read("app/settings/browser-privacy.tsx")),
  );
  const home = read("app/(tabs)/settings.tsx");
  check("Settings home: Browser has its own icon and sits outside Network and power", /icon: 'browser', title: '浏览器'/.test(home) && !/networkRows[\s\S]{0,400}title: '浏览器'/.test(home));

  if (failed > 0) {
    console.error(`\n${failed} check(s) failed`);
    process.exit(1);
  }
  console.log("\nall checks passed");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
