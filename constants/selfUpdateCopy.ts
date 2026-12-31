// Words for the parts that update themselves with no app update: the video page reader and the ad block
// list. Only About and the licences name yt-dlp.

export const videoSitesCopy = {
  /** "Version 2026.11.23 · checked 2 h ago". */
  readerLine: (version: string | null, checked: string | null) =>
    `版本 ${version ?? 'built in'} · ${checked ? `checked ${checked}` : 'not checked yet'}`,
  /** Under the reader line while the copy that came with the app still runs. */
  builtIn: '仍是随应用附带的版本，网站会拒绝它。它会在 Wi-Fi 下更新，或点「立即检查」。',
  results: {
    blocked: '当前网络设置阻止了此下载。',
    rolledBack: '上次记录的检查恢复了之前的视频阅读器。点「立即检查」重试。',
    unavailable: "The video reader failed its startup check. Go to Android Settings → Apps → Maglev → Storage. If Maglev is on an SD card, tap Change → Internal storage. Leave your download folder as it is. Then try again.",
    slowStart: '视频阅读器启动太慢。点「立即检查」重试。',
    waiting: '检查耗时太长。它可能仍会完成。点「立即检查」再次检查。',
    /** Under the rolled-back line: which kind of failure it was. The run's own text stays in the debug log. */
    rolledBackError: '它因错误而停止。',
    rolledBackTimeout: '耗时太长。',
    failed: (why: string | null) => (why ? `上次检查未完成：${why}` : "上次检查未完成。Maglev 稍后会再试。"),
  },
  notices: {
    updated: (version: string | null) => `已将视频阅读器更新到 ${version ?? 'the newest version'}`,
    current: (version: string | null) => `视频阅读器已是最新版本${version ? ` (${version})` : ''}`,
    blocked: '当前网络设置阻止了此下载。',
    unavailable: "视频阅读器启动检查失败。请检查 Maglev 的安装位置。",
    failed: "无法检查视频阅读器。请重试。",
  },
  /** The add screen, after a read failed on the copy that came with the app. */
  add: {
    updateNow: '立即更新',
    updating: '正在更新视频支持…',
    updateFailed: "无法更新视频支持。请重试，或在「设置」中检查视频阅读器。",
  },
} as const;

/** Only this check can explain its own failure. */
export function readerStartHelp(failure: string | null | undefined): string | null {
  if (failure === 'error') return videoSitesCopy.results.unavailable;
  if (failure === 'timeout') return `视频阅读器启动太慢。点 ${videoSitesCopy.add.updateNow} 重试。`;
  if (failure === 'blocked') return videoSitesCopy.notices.blocked;
  return null;
}
