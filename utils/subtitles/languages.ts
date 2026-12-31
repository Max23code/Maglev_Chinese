/**
 * Subtitle languages: ISO 639-1 codes plus the regional tags pt-BR, zh-CN,
 * zh-TW and es-419. Pure. `normalizeLanguage` turns what providers return ("eng", "English", "pob",
 * "Portuguese (Brazil)", "pt_BR") into one of these codes.
 */

export interface LanguageInfo {
  code: string;
  /** English name, for search and for messages ("No German subtitles found."). */
  name: string;
  /** The language's own name, shown next to the English one in the picker. */
  native: string;
}

// [code, English name, native name, ...aliases (ISO 639-2/B, 639-2/T, 639-3 and other names, any case)]
const ROWS: [string, string, string, ...string[]][] = [
  ['en', '英语', '英语', 'eng'],
  ['es', '西班牙语', 'Español', 'spa', 'castilian', 'spanish (spain)', 'español (españa)', 'es-es'],
  ['es-419', '西班牙语（拉丁美洲）', 'Español (Latinoamérica)', 'spl', '西班牙语（拉丁美洲）', 'spanish (latinoamérica)', 'spanish (latam)', '拉美西班牙语', 'spanish (mexico)', 'spanish (argentina)', 'spanish (colombia)', 'spanish (chile)', 'es-la', 'es-latam', 'esla'],
  ['pt', '葡萄牙语', 'Português', 'por', 'portuguese (portugal)', 'portuguese (pt)', 'pt-pt', 'portugues'],
  ['pt-BR', 'Portuguese (Brazil)', 'Português (Brasil)', 'pob', 'ptb', 'ptbr', 'brazilian', '巴西葡萄牙语', 'portuguese (br)', 'portuguese-br', 'portuguese (brazilian)', 'portugues (brasil)'],
  ['fr', '法语', 'Français', 'fre', 'fra', 'francais', 'français'],
  ['de', '德语', '德语', 'ger', 'deu'],
  ['it', '意大利语', '意大利语', 'ita'],
  ['nl', '荷兰语', '荷兰语', 'dut', 'nld', 'flemish'],
  ['ru', '俄语', 'Русский', 'rus'],
  ['uk', '乌克兰语', 'Українська', 'ukr'],
  ['pl', '波兰语', '波兰语', 'pol'],
  ['cs', '捷克语', 'Čeština', 'cze', 'ces'],
  ['sk', '斯洛伐克语', 'Slovenčina', 'slo', 'slk'],
  ['sl', '斯洛文尼亚语', 'Slovenščina', 'slv', 'slovene'],
  ['hr', '克罗地亚语', '克罗地亚语', 'hrv'],
  ['sr', '塞尔维亚语', 'Српски', 'srp'],
  ['bs', '波斯尼亚语', '波斯尼亚语', 'bos'],
  ['bg', '保加利亚语', 'Български', 'bul'],
  ['mk', '马其顿语', 'Македонски', 'mac', 'mkd'],
  ['ro', '罗马尼亚语', 'Română', 'rum', 'ron', 'moldavian'],
  ['hu', '匈牙利语', '匈牙利语', 'hun'],
  ['el', '希腊语', 'Ελληνικά', 'gre', 'ell'],
  ['tr', '土耳其语', 'Türkçe', 'tur'],
  ['ar', '阿拉伯语', 'العربية', 'ara'],
  ['fa', '波斯语', 'فارسی', 'per', 'fas', 'farsi'],
  ['he', '希伯来语', 'עברית', 'heb'],
  ['hi', '印地语', 'हिन्दी', 'hin'],
  ['bn', '孟加拉语', 'বাংলা', 'ben', 'bangla'],
  ['ta', '泰米尔语', 'தமிழ்', 'tam'],
  ['te', '泰卢固语', 'తెలుగు', 'tel'],
  ['ml', '马拉雅拉姆语', 'മലയാളം', 'mal'],
  ['kn', '卡纳达语', 'ಕನ್ನಡ', 'kan'],
  ['mr', '马拉地语', 'मराठी', 'mar'],
  ['gu', '古吉拉特语', 'ગુજરાતી', 'guj'],
  ['pa', '旁遮普语', 'ਪੰਜਾਬੀ', 'pan', 'panjabi'],
  ['ur', '乌尔都语', 'اردو', 'urd'],
  ['ne', '尼泊尔语', 'नेपाली', 'nep'],
  ['si', '僧伽罗语', 'සිංහල', 'sin', 'sinhalese'],
  ['ja', '日语', '日本語', 'jpn'],
  ['ko', '韩语', '한국어', 'kor'],
  ['zh', '中文', '中文', 'chi', 'zho', 'chinese (any)', 'mandarin', 'cantonese', 'yue', 'cmn'],
  ['zh-CN', 'Chinese (Simplified)', '简体中文', 'chs', 'zh-hans', 'zh-hans-cn', 'zh-sg', 'zh-cn', 'chinese (simplified)', '简体中文', '简体中文', 'chinese (china)', 'chinese (prc)', 'chinese (mainland)'],
  ['zh-TW', 'Chinese (Traditional)', '繁體中文', 'cht', 'zh-hant', 'zh-hant-tw', 'zh-hk', 'zh-mo', 'zh-tw', 'chinese (traditional)', '繁体中文', '繁体中文', 'chinese (taiwan)', '中文（香港）', '中文 bg 代码'],
  ['th', '泰语', 'ไทย', 'tha'],
  ['vi', '越南语', '越南语', 'vie'],
  ['id', '印度尼西亚语', '印度尼西亚语', 'ind', 'in'],
  ['ms', '马来语', '马来语', 'may', 'msa'],
  ['fil', '菲律宾语', '菲律宾语', 'tl', 'tgl', 'fil', 'tagalog'],
  ['sv', '瑞典语', '瑞典语', 'swe'],
  ['no', '挪威语', '挪威语', 'nor', 'nb', 'nob', 'nn', 'nno', '挪威语（书面）', '挪威语（新挪威语）', 'bokmål'],
  ['da', '丹麦语', '丹麦语', 'dan'],
  ['fi', '芬兰语', '芬兰语', 'fin'],
  ['is', '冰岛语', 'Íslenska', 'ice', 'isl'],
  ['et', '爱沙尼亚语', '爱沙尼亚语', 'est'],
  ['lv', '拉脱维亚语', 'Latviešu', 'lav'],
  ['lt', '立陶宛语', 'Lietuvių', 'lit'],
  ['sq', '阿尔巴尼亚语', '阿尔巴尼亚语', 'alb', 'sqi'],
  ['hy', '亚美尼亚语', 'Հայերեն', 'arm', 'hye'],
  ['ka', '格鲁吉亚语', 'ქართული', 'geo', 'kat'],
  ['az', '阿塞拜疆语', 'Azərbaycanca', 'aze'],
  ['kk', '哈萨克语', 'Қазақша', 'kaz'],
  ['uz', '乌兹别克语', 'Oʻzbekcha', 'uzb'],
  ['ca', '加泰罗尼亚语', 'Català', 'cat', 'valencian'],
  ['eu', '巴斯克语', '巴斯克语', 'baq', 'eus'],
  ['gl', '加利西亚语', '加利西亚语', 'glg'],
  ['ga', '爱尔兰语', '爱尔兰语', 'gle'],
  ['cy', '威尔士语', '威尔士语', 'wel', 'cym'],
  ['af', '南非荷兰语', '南非荷兰语', 'afr'],
  ['sw', '斯瓦希里语', '斯瓦希里语', 'swa'],
  ['am', '阿姆哈拉语', 'አማርኛ', 'amh'],
  ['mn', '蒙古语', 'Монгол', 'mon'],
  ['km', '高棉语', 'ខ្មែរ', 'khm'],
  ['my', '缅甸语', 'မြန်မာ', 'bur', 'mya'],
  ['lo', '老挝语', 'ລາວ', 'lao'],
  ['la', '拉丁语', '拉丁语', 'lat'],
  ['eo', '世界语', '世界语', 'epo'],
  ['mt', '马耳他语', '马耳他语', 'mlt'],
  ['be', '白俄罗斯语', 'Беларуская', 'bel'],
];

export const LANGUAGES: readonly LanguageInfo[] = ROWS.map(([code, name, native]) => ({ code, name, native }));

const clean = (s: string) => s.trim().toLowerCase().replace(/_/g, '-').replace(/\s+/g, ' ');

const ALIASES = new Map<string, string>();
for (const [code, name, native, ...aliases] of ROWS) {
  for (const key of [code, name, native, ...aliases]) {
    const k = clean(key);
    // The first row to claim a key keeps it, so a short code never moves to a regional row.
    if (!ALIASES.has(k)) ALIASES.set(k, code);
  }
}
const BY_CODE = new Map(LANGUAGES.map((l) => [l.code, l]));

export function isLanguageCode(code: string): boolean {
  return BY_CODE.has(code);
}

export function languageInfo(code: string): LanguageInfo | undefined {
  return BY_CODE.get(code);
}

/** English name for messages; the code itself when unknown. */
export function languageName(code: string): string {
  return BY_CODE.get(code)?.name ?? code;
}

const ES_LATIN_REGIONS = new Set(['419', 'mx', 'ar', 'co', 'cl', 'pe', 've', 'uy', 'ec', 'bo', 'py', 'cr', 'pa', 'gt', 'hn', 'ni', 'sv', 'do', 'cu', 'pr', 'la', 'latam']);

/**
 * One of the codes in LANGUAGES, or null when the input isn't a language we know. Accepts ISO 639-1/-2/-3 codes,
 * English and native names, and BCP-47 style tags ("pt_BR", "zh-Hans-CN", "en-US" gives "en").
 */
export function normalizeLanguage(input: string | null | undefined): string | null {
  if (typeof input !== 'string') return null;
  const k = clean(input);
  if (!k) return null;
  const direct = ALIASES.get(k);
  if (direct) return direct;
  // "Name (Region)" that we have no row for: use the name alone.
  const paren = /^([^()]+?)\s*\(.*\)$/.exec(k);
  if (paren) {
    const base = ALIASES.get(paren[1].trim());
    if (base) return base;
  }
  const parts = k.split('-');
  if (parts.length > 1) {
    const base = ALIASES.get(parts[0]);
    if (!base) return null;
    if (base === 'es') return parts.slice(1).some((p) => ES_LATIN_REGIONS.has(p)) ? 'es-419' : 'es';
    if (base === 'zh') {
      const rest = parts.slice(1);
      if (rest.includes('hant') || rest.some((p) => p === 'tw' || p === 'hk' || p === 'mo')) return 'zh-TW';
      if (rest.includes('hans') || rest.some((p) => p === 'cn' || p === 'sg')) return 'zh-CN';
      return 'zh';
    }
    if (base === 'pt') return parts.slice(1).includes('br') ? 'pt-BR' : 'pt';
    return base;
  }
  return null;
}

/** The part before the region: "pt-BR" gives "pt". */
export function baseLanguage(code: string): string {
  return code.split('-')[0];
}

/** The phone's locale tag ("en-US"), or null where Intl isn't there. */
export function phoneLocale(): string | null {
  try {
    const tag = Intl.DateTimeFormat().resolvedOptions().locale;
    return typeof tag === 'string' && tag ? tag : null;
  } catch {
    return null;
  }
}

/** Default languages: the phone's language, then English if that isn't English. */
export function defaultLanguages(locale: string | null | undefined = phoneLocale()): string[] {
  const own = normalizeLanguage(locale ?? '');
  if (!own) return ['en'];
  return baseLanguage(own) === 'en' ? ['en'] : [own, 'en'];
}

/**
 * How well a candidate's language fits the user's ordered choice: the index of an exact match, the index plus 0.5
 * for a same-base-language match (pt for pt-BR and back), Infinity otherwise.
 */
export function languageRank(candidate: string, wanted: readonly string[]): number {
  const exact = wanted.indexOf(candidate);
  if (exact >= 0) return exact;
  const base = baseLanguage(candidate);
  const loose = wanted.findIndex((w) => baseLanguage(w) === base);
  return loose >= 0 ? loose + 0.5 : Infinity;
}

// Bare three-letter tails that are also everyday words or common file-name parts, so they say nothing on their own.
const AMBIGUOUS_TAILS = new Set(['may', 'per', 'ice', 'geo', 'bur', 'lat', 'cat', 'bel', 'est', 'fin', 'ind', 'mar', 'sin', 'pan', 'ben', 'kan', 'tel', 'mal', 'mon', 'dan', 'nor', 'lit', 'lao', 'arm', 'gle', 'wel']);

/**
 * The language a release name says it is in, read only from a tag at its very end: "[eng]", "(Hindi)", "_eng",
 * ".eng" or ".en", after any subtitle extension and a "(machine translated)" note. Null when the end of the name
 * says nothing clear. A word in the middle of a title ("The Italian Job") is never read.
 */
export function taggedLanguage(releaseName: string): string | null {
  const name = releaseName
    .trim()
    .replace(/\s*\(machine translated\)$/i, '')
    .replace(/\.(srt|ass|ssa|vtt|sub|zip)$/i, '');
  const bracket = /[[(]([A-Za-z][A-Za-z -]{1,24})[\])]$/.exec(name);
  if (bracket) return normalizeLanguage(bracket[1]);
  const three = /[._]([A-Za-z]{3})$/.exec(name);
  if (three && !AMBIGUOUS_TAILS.has(three[1].toLowerCase())) return normalizeLanguage(three[1]);
  const two = /\.([a-z]{2})$/.exec(name);
  if (two && two[1] !== 'in' && isLanguageCode(two[1])) return two[1];
  return null;
}

/** True when a release name's own tag names another language than the one the source listed it under. */
export function namedForOtherLanguage(releaseName: string, language: string): boolean {
  const tag = taggedLanguage(releaseName);
  return tag !== null && baseLanguage(tag) !== baseLanguage(language);
}
