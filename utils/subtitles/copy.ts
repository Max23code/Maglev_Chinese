/**
 * Plain-English subtitle copy, in one place. Each error has one sentence and
 * one action. Pure.
 */
import { languageName } from './languages.ts';
import type { SubtitleErrorCode } from './payload.ts';

export interface ErrorCopy {
  message: string;
  action: string;
}

export const SETTINGS_TITLE = '字幕';
export const SETTINGS_SWITCH_SUBTITLE = '在视频上显示查找字幕';
export const HEARING_OPTIONS = { both: '两者都显示', prefer: '优先', avoid: 'Avoid' } as const;
export const PRIVACY_LINE =
  "Looking up subtitles sends the video's file name and a short code that identifies the exact file to the source you use. The source can see what you're watching. Nothing is sent until you tap Find subtitles.";
export const TURNED_OFF_BY_MAGLEV = '已被 Maglev 关闭';

export const FIND_SUBTITLES = '查找字幕…';
// Shown while a video has no bytes on disk yet. Find subtitles turns on once any of the file is saved.
export const FILE_NOT_STARTED = '文件开始时';
export const SHEET_TITLE = '字幕';
// The Download bar. It names the language of the tab once a row is chosen.
export const downloadButton = (language: string): string => `下载 ${language} 字幕`;
/** The Download bar's label while sources are still being asked and nothing is chosen. */
export const DOWNLOAD_WAIT = '下载';
/** The Download bar's label once every source has answered and nothing is chosen. */
export const DOWNLOAD_PICK = '选择字幕';
// The "Searching for" row: the name the search uses. The pencil turns on the edit mode.
export const SEARCHING_FOR_LABEL = '正在搜索';
export const CHANGE_NAME_LABEL = '更改要搜索的名称';
// The edit mode.
export const SEARCH_FOR_LABEL = '搜索';
export const USE_FILE_NAME = '改用文件名';
export const TYPE_A_TITLE = '输入标题';
export const SEARCH_BUTTON = 'Search';
export const CANCEL_EDIT_BUTTON = '取消';
export const CLEAR_NAME_LABEL = '清除名称';
/** The one status line under the chips while sources are still being asked. */
export const searchingSources = (asked: number, total: number): string => `搜索中… 已应答 ${asked}/${total} 个源`;
const sourcesWord = (n: number): string => `${n} 个源`;
const noAnswerTail = (n: number): string => (n > 0 ? ` \u00B7 ${n} 未应答` : '');
/** The one line under the rows once every source has answered. The last part is left out when every source answered. */
export const searchEndLine = (total: number, found: number, noAnswer: number): string => `${sourcesWord(total)} \u00B7 ${found} found${noAnswerTail(noAnswer)}`;
// Notes under the results. An unfinished file has no fingerprint, so it is matched by name only.
export const NOTE_MATCHED_BY_NAME = '已按名称匹配。文件下载完成后才能精确匹配。';
export const NOTE_MATCHED_BY_TYPED = '已按你输入的名称匹配。';
/** Row tags: a fingerprint match, and a release-name match without one (shown quieter, in the normal row colour). */
export const FITS_THIS_FILE = '匹配此文件';
export const PROBABLY_FITS = '可能匹配';
/** The line above the rows when none of them is for this exact release. The second sentence is the warning. */
export const NOT_THIS_RELEASE = '这些都不匹配此确切版本。';
export const TIMING_MAY_BE_OFF = '时间轴可能不准。';
/** The heading when a tab has nothing. */
export const noSubtitlesFound = (language: string): string => `未找到 ${languageName(language)} 字幕`;
/** The detail line under it: what was searched and how many sources were asked. */
export const noResultsDetail = (name: string, total: number, noAnswer: number): string => `for "${name}" \u00B7 ${sourcesWord(total)}${noAnswerTail(noAnswer)}`;
/** The action that opens the sources screen, when some sources are off. */
export const turnOnMoreSources = (k: number): string => `再开启 ${k} 个${k === 1 ? 'source' : 'sources'}`;
export const OTHER_LANGUAGE_TAB = 'Other…';
export const HEARING_IMPAIRED_TAG = '听障人士';

export const NAME_TAKEN_TITLE = '已存在同名字幕。';
export const NAME_TAKEN_ACTIONS = { replace: '替换', keepBoth: '两者都保留', cancel: '取消' } as const;
export const KEEP_BOTH_NOTE = "播放器可能不会自动加载第二份。";

/** Copies .2 to .9 all exist. */
export const COPIES_FULL_TITLE = '已有 9 份副本。请替换一份或取消。';
/** Every row of this language already failed. */
export const NO_OTHER_ROWS = '该语言没有其他可尝试的字幕。';
/** SAF (file picker) folders. Shown on the menu row and in Settings > Subtitles. */
export const SAF_UNAVAILABLE = '通过文件选择器选取的文件夹暂不支持';

export const NOTICE_CONTINUE = '继续';
export const NOTICE_NOT_NOW = '以后再说';

/** Shown instead of "No English subtitles found." when a subtitle in that language already sits next to the video. */
export function alreadyHasCopy(language: string): string {
  return `此视频已有 ${languageName(language)} 字幕。`;
}

/** One-time notice before the first lookup. `names` are the sources that are on. */
export function privacyNotice(names: readonly string[]): string {
  return `查找字幕会把此视频的文件名和一个标识该确切文件的短代码发送给你已开启的源（${names.join(', ')}）。它们能看到你在看什么。`;
}

const AMBIGUOUS_PACK = "此文件含有多集的字幕，Maglev 无法判断哪一集是你正在看的。";
const UNREADABLE_TEXT = "Maglev 无法读取此字幕的文本。";
const UNSUPPORTED_FILE = "不支持此字幕的文件类型。";

/** "1 video", "2 videos": the noun takes the singular for exactly 1. */
export const plural = (n: number, one: string, many = `${one}s`): string => (n === 1 ? one : many);

export function groupFoundLine(count: number): string {
  return `${count} ${plural(count, 'subtitle')}`;
}

export interface CopyArgs {
  /** The source's display name. */
  source?: string;
  /** A language code; shown by its English name. */
  language?: string;
}

/** The sentence and the action for an error code. */
export function errorCopy(code: SubtitleErrorCode, a: CopyArgs = {}): ErrorCopy {
  const source = a.source ?? '此源';
  switch (code) {
    case 'offline':
      return { message: "你已离线。", action: 'Retry' };
    case 'timeout':
    case 'error':
    case 'challenge':
      return { message: `${source} 没有响应。`, action: '重试' };
    case 'limit':
      return { message: `${source} 提示你已达到今天的上限。`, action: '使用其他源' };
    case 'nothing':
      return { message: a.language ? `未找到 ${languageName(a.language)} 字幕。` : '未找到字幕。', action: '其他语言' };
    case 'missing':
      return { message: "视频已不存在。", action: '关闭' };
    case 'CANT_WRITE':
      return { message: "Maglev 无法写入此文件夹。", action: '打开文件夹' };
    case 'NO_SPACE':
      return { message: '空间不足。', action: '关闭' };
    case 'VERIFY_FAILED':
      return { message: "字幕保存失败。", action: '重试' };
    case 'unreadable_text':
      return { message: UNREADABLE_TEXT, action: '选择其他' };
    case 'ambiguous_pack':
      return { message: AMBIGUOUS_PACK, action: '选择其他' };
    case 'REPLACE_DENIED':
      // Replace failed because another app (or an earlier install) owns the file. Never say "can't write to this folder" here.
      return { message: '该文件属于其他应用。改为另存一份？', action: NAME_TAKEN_ACTIONS.keepBoth };
    case 'NAME_TAKEN':
      return { message: NAME_TAKEN_TITLE, action: NAME_TAKEN_ACTIONS.replace };
    case 'unsupported_archive':
    default:
      return { message: UNSUPPORTED_FILE, action: '选择其他' };
  }
}

// ---------------------------------------------------------------- the "Added" message and requests

/** The switch's line in Settings > Subtitles. */
export const AUTO_NEW_VIDEOS_SUBTITLE = '在 Maglev 打开期间使用你的语言';

/** The confirm sheet for the Settings switch. It always shows, because names go out in the background. */
export const AUTO_CONFIRM_TITLE = '为新视频获取字幕？';
export const AUTO_CONFIRM_BODY =
  'Maglev 打开期间，会把新增视频的名称发送给字幕源，并在找到合适字幕时自动保存。接近匹配的字幕会等你确认。';
export const AUTO_CONFIRM_TURN_ON = '开启';
export const AUTO_CONFIRM_NOT_NOW = NOTICE_NOT_NOW;

/** The sheet's text. When the one-time notice was never accepted, it comes first and Turn on accepts both. */
export function autoConfirmBody(needsNotice: boolean, names: readonly string[]): string {
  return needsNotice ? `${privacyNotice(names)}\n\n${AUTO_CONFIRM_BODY}` : AUTO_CONFIRM_BODY;
}

/** Results only in languages the user didn't pick. */
export const foundInOtherOnly = (language: string): string => `仅找到 ${languageName(language)}`;

/** What TalkBack says for the card icon, by state. */
export const CARD_ICON_WORDS = {
  getting: '正在获取字幕',
  saved: '字幕已保存',
  'needs-look': '字幕：请选择',
  none: '未找到字幕',
} as const;

// The multi-video sheet.
/** "Subtitles for 1 video", "Subtitles for 23 episodes". The singular is used for 1. */
export const multiTitle = (n: number, episodes = false): string => `${n} 个${plural(n, episodes ? 'episode' : 'video')}的字幕`;
export const USES_YOUR_LANGUAGES = '使用你的字幕语言';
export const CHANGE_LANGUAGES = '更改';
const MULTI_BUTTON_NONE = '获取字幕';
export const multiButton = (k: number): string => (k <= 0 ? MULTI_BUTTON_NONE : `为 ${k} 项获取字幕`);
export const SKIP_LABEL = '跳过';
/** Appended to a row whose title and detail match an earlier row's: " · 2nd", " · 3rd", " · 4th", " · 11th", " · 21st". */
export function ordinalSuffix(n: number): string {
  const tens = n % 100;
  const word = tens >= 11 && tens <= 13 ? 'th' : ({ 1: 'st', 2: 'nd', 3: 'rd' } as Record<number, string>)[n % 10] ?? 'th';
  return ` \u00B7 ${n}${word}`;
}
export const nonVideoOne = (name: string): string => `${name} 是音乐，因此不会获取字幕。`;
export const nonVideoMany = (k: number): string => `另有 ${k} 个${k === 1 ? 'add is' : 'adds are'}不是${k === 1 ? 'a video' : 'videos'}，因此${k === 1 ? 'it gets' : 'they get'}字幕。`;

/** A phase in words. */
export const PHASE_WORDS = {
  queued: '等待文件',
  searching: 'Getting\u2026',
  saved: '已保存',
  'needs-pick': '接近匹配 · 选择',
  none: '未找到 · 修改名称',
  'has-already': '已有字幕',
  offline: "你处于离线状态",
  limited: '已达源上限',
  skipped: '已跳过',
  failed: "源无响应",
  unavailable: "无法保存到此处",
} as const;

/** Summary line of status mode, e.g. "2 saved \u00B7 1 needs you". Empty when nothing to say. */
export function statusSummary(c: { saved: number; needsYou: number; waiting: number }): string {
  const parts: string[] = [];
  if (c.saved > 0) parts.push(`${c.saved} saved`);
  if (c.needsYou > 0) parts.push(`${c.needsYou} ${c.needsYou === 1 ? 'needs' : 'need'} you`);
  if (c.waiting > 0) parts.push(`${c.waiting} getting`);
  return parts.join(' \u00B7 ');
}

// The Subtitles row on the download page.
export const ROW_LABEL = '字幕';
export const ROW_NOT_STARTED = FILE_NOT_STARTED;
export const ROW_NOT_ASKED = '尚未请求';
export const ROW_QUEUED_NO_LIST = '文件列表到达后开始';
export const ROW_QUEUED = '等待文件';
export const ROW_SEARCHING = '正在获取字幕…';
export const ROW_CLOSE_MATCH = '找到接近匹配';
export const ROW_NONE = '暂无匹配';
export const ROW_OFFLINE = '等待网络连接';
export const ROW_LIMITED = '源忙碌 · 稍后重试';
export const ROW_SKIPPED = '已跳过';
// Row states for a run that failed, cannot save, or needs the user.
export const ROW_FAILED = "源无响应";
export const ROW_UNAVAILABLE = "无法在此文件夹保存字幕";
export const ROW_NEEDS_OK = '需要你确认';
export const ROW_BUTTONS = {
  find: '查找',
  cancel: '取消',
  change: '更改',
  pick: '选择一个',
  // While the automatic search is still going: open the sheet and choose from what has come in.
  pickNow: '立即选择',
  editName: '修改名称',
  findMore: '查找更多',
  seeAll: '查看全部',
  tryAgain: '重试',
  review: '查看',
  getSubtitles: '获取字幕',
} as const;
export const rowSaved = (language: string): string => `${languageName(language)} · saved`;
export const rowSavedNoLanguage = '已保存';
export const rowHasAlready = (language: string | null): string => (language ? `已有 ${languageName(language)} 字幕` : '已有字幕');
/** Season pack: "8 of 10 saved · 2 need you". */
export function rowPackLine(c: { saved: number; total: number; needYou: number }): string {
  const base = `已保存 ${c.saved}/${c.total}`;
  return c.needYou > 0 ? `${base} · ${c.needYou} ${c.needYou === 1 ? 'needs' : 'need'} you` : base;
}
/** What TalkBack reads: "Subtitles, {line}, button {label}". */
export const rowLabel = (line: string, button: string | null): string => (button ? `${ROW_LABEL}, ${line}, button ${button}` : `${ROW_LABEL}, ${line}`);

// ---------------------------------------------------------------- sources that are off

export const TURN_ON_MORE_SOURCES = '开启更多源';
export const MORE_SOURCES = '更多源';

/** The sheet's line. When the video is anime and an anime source is off, it names that source. */
export function offSourcesLine(k: number, animeName: string | null = null): string {
  const line = k === 1 ? '还有 1 个字幕源未开启' : `还有 ${k} 个字幕源未开启`;
  if (!animeName) return line;
  return k === 1 ? `${line} (${animeName})` : `${line}, including ${animeName}`;
}

/** The multi-video sheet's summary tail, joined to the status summary. */
export const offSourcesTail = (k: number): string => (k === 1 ? '1 个源未开启' : `${k} 个源未开启`);

/** The page row's line: "No match yet · 2 sources off". */
export const rowNoneOff = (k: number): string => `${ROW_NONE} \u00B7 ${offSourcesTail(k)}`;

// ---------------------------------------------------------------- a season

/** The main line of an episode row. */
export const episodeMain = (code: string, title: string): string => (title ? `${code} \u00B7 ${title}` : code);
/** "Saved · English". */
export const episodeSaved = (language: string | null): string => (language ? `Saved \u00B7 ${languageName(language)}` : '已保存');
/** The button in the status sheet. */
export const useBestMatchFor = (k: number): string => `为 ${k} 项使用最佳匹配`;
/** The page row's button. */
export const USE_BEST_MATCH = '使用最佳匹配';
/** While it runs. */
export const bulkProgress = (i: number, k: number): string => `正在保存 ${i}/${k}\u2026`;
/** The line after it finished. The second part is left out when nothing is left. */
export function bulkResult(saved: number, stillNeed: number): string {
  const head = `Saved ${saved}.`;
  return stillNeed > 0 ? `${head} 还有 ${stillNeed} 项${stillNeed === 1 ? 'needs' : 'need'}你处理。` : head;
}
