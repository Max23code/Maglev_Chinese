// Plain-English glossary for the release-name tokens (BluRay, WEB-DL, x265 and so on).
// Pure TypeScript: no React, no engine, no network.
// Every key the parser can emit (TOKEN_KEYS in releaseName.ts) has one entry here.
// Quality tokens set chip: true and show as chips. Other keys set chip: false so the UI hides them.
// Copy never explains one term inside brackets of another: the UI links other terms as chips.

import { TOKEN_KEYS, type ParsedRelease } from './releaseName.ts';

export type TokenKey = (typeof TOKEN_KEYS)[number];

export interface GlossaryEntry {
  label: string;      // short chip text, e.g. "x265"
  plain: string;      // under 40 words, everyday English
  tradeoff?: string;  // one sentence: what you gain and what you lose
  phoneNote?: string; // one sentence about playback on a phone
  aka?: string[];     // other names people search for, e.g. "HEVC" for H.265
  chip: boolean;      // false hides the key from the UI
}

export type Chip = GlossaryEntry & { key: TokenKey };

export const GLOSSARY: Record<TokenKey, GlossaryEntry> = {
  // Sources: where the picture came from.
  cam: {
    label: 'CAM',
    plain: '有人在影院里用摄像机拍的。画面常常晃动或被前面的头挡住，声音来自现场麦克风，还带着观众的杂音。',
    tradeoff: '通常是网上最先出现的版本，但画面和声音都很差。',
    phoneNote: '在任何屏幕上都差。',
    aka: ['HDCAM'],
    chip: true,
  },
  ts: {
    label: 'TS',
    plain: '和 CAM 一样在影院拍摄，但声音直接取自影院的系统。画面依然很差。',
    tradeoff: '声音比 CAM 好，但画面依然很差。',
    phoneNote: '在任何屏幕上都差。',
    aka: ['TELESYNC'],
    chip: true,
  },
  tc: {
    label: 'TC',
    plain: '从影院用的胶片拷贝来的。现在已经很少见，质量也参差不齐。',
    tradeoff: '可能很清晰，但很少见，质量也不稳定。',
    phoneNote: '不值得优先于流媒体版选择。',
    aka: ['TELECINE'],
    chip: true,
  },
  scr: {
    label: 'SCR',
    plain: '发给影评人和评奖投票者的审片版，通常带水印。画质一般低于正式发行版。',
    tradeoff: '提前拿到的版本，但画质通常较低。',
    phoneNote: '优先选流媒体版或碟版。',
    aka: ['SCREENER'],
    chip: true,
  },
  hdtv: {
    label: 'HDTV',
    plain: '录自电视广播。质量尚可，但画面里可能出现台标和广告。',
    tradeoff: '通常比碟版小，但带台标和广告。',
    phoneNote: '空间紧张时在手机上够用。',
    chip: true,
  },
  webdl: {
    label: 'WEB-DL',
    plain: '直接从流媒体服务取下的原样文件，没经过二次编码。通常干净，没有台标。',
    tradeoff: '干净的副本，体积适中。清晰度只取决于服务提供的流本身。',
    phoneNote: '在手机上是个好选择。',
    aka: ['WEBDL'],
    chip: true,
  },
  webrip: {
    label: 'WEBRip',
    plain: '在流媒体播放时捕获后再编码。通常比原样取下的 WEB-DL 略微软一点。',
    tradeoff: '通常比 WEB-DL 略软，但体积往往更小。',
    phoneNote: '在手机上够用。',
    chip: true,
  },
  web: {
    label: 'WEB',
    plain: '属于流媒体版本，但文件名没说清是捕获的还是原样取下的。在文件名给出更多信息前，先按 WEBRip 看待。',
    tradeoff: '来源不明确，先按质量略低来考虑。',
    phoneNote: '在手机上够用。',
    chip: true,
  },
  bluray: {
    label: 'BluRay',
    plain: '从蓝光光盘重新编码而来。以这个体积来说画质很好，但糟糕的重编码可能还不如 WEB-DL 版。',
    tradeoff: '通常比流媒体版更清晰，但体积更大。',
    phoneNote: '只要体积放得下，在手机上就很好。',
    aka: ['Blu-ray'],
    chip: true,
  },
  remux: {
    label: 'REMUX',
    plain: '把光盘的视频和音频原样复制进新文件。画质是所有版本里最高的，但通常有 20 GB 甚至更大。',
    tradeoff: '画质最高，但对手机来说过剩，而且非常大。',
    phoneNote: '对大多数手机来说太大。',
    chip: true,
  },
  dvdrip: {
    label: 'DVDRip',
    plain: '从 DVD 复制而来，属于标清。画面比高清柔和，但文件通常较小。',
    tradeoff: '文件小，但明显不如高清清晰。',
    phoneNote: '空间非常紧张时，在小屏幕上够用。',
    chip: true,
  },
  hdrip: {
    label: 'HDRip',
    plain: '由另一个版本重新编码而来，通常是流媒体版。尽管名字里有 HD，HDRip 并不代表 HDR。画质通常尚可。',
    tradeoff: '画质通常尚可，但没有 HDR 色彩。',
    phoneNote: '在手机上够用。',
    chip: true,
  },

  // Resolutions: the number of lines of picture.
  '480p': {
    label: '480p',
    plain: '标清。文件小、画面偏软，但空间紧张时在小屏手机上够用。',
    tradeoff: '文件最小，但明显不如 720p 清晰。',
    phoneNote: '只有在空间非常紧张时才选。',
    aka: ['SD'],
    chip: true,
  },
  '576p': {
    label: '576p',
    plain: '标清，细节比 480p 稍多。欧洲电视常见。',
    tradeoff: '比 480p 稍清晰，文件也更大。',
    phoneNote: '在小屏幕上够用。',
    aka: ['SD'],
    chip: true,
  },
  '720p': {
    label: '720p',
    plain: '高清，画面 720 线。想省体积又能得到清晰、在手机上依然好看的画面，这是个划算的选择。',
    tradeoff: '比 1080p 小约三分之一，在大屏上细节较少。',
    phoneNote: '在手机上是个好选择。',
    aka: ['HD'],
    chip: true,
  },
  '1080p': {
    label: '1080p',
    plain: '全高清，画面 1080 线。这通常是手机上的最佳平衡点：画面清晰，体积也还算合理。',
    tradeoff: '在大屏上比 720p 更清晰。在手机上提升较小，文件却更大。',
    phoneNote: '手机上的常见选择。',
    aka: ['FHD', '全高清'],
    chip: true,
  },
  '2160p': {
    label: '2160p',
    plain: '4K 超高清，像素是 1080p 的四倍。通常带 HDR，文件也很大。',
    tradeoff: '细节最多，但文件大，很少有手机能看出差别。',
    phoneNote: '很少有手机屏幕能显示这些额外细节。',
    aka: ['4K', 'UHD'],
    chip: true,
  },
  '4320p': {
    label: '4320p',
    plain: '8K 超高清，像素是 4K 的四倍。非常少见，体积也非常大，几乎没有手机屏幕能显示那样的细节。',
    tradeoff: '手机显示不出的额外细节，体积却巨大。',
    phoneNote: '在手机上没什么用。',
    aka: ['8K'],
    chip: true,
  },

  // Video codecs and encoders.
  avc: {
    label: 'H.264',
    plain: '较老、支持最广的视频格式。所有 Android 手机都能播放。',
    tradeoff: '哪里都能播，但同样画质下文件比 H.265 大。',
    phoneNote: '在任何手机上都能流畅播放。',
    aka: ['AVC'],
    chip: true,
  },
  hevc: {
    label: 'H.265',
    plain: '较新的格式。相同画质下文件比 H.264 小约 25% 到 40%。',
    tradeoff: '同样画质下文件更小，但一些较旧的手机和电视无法流畅播放。',
    phoneNote: '近几年的大多数手机都能流畅播放。',
    aka: ['HEVC'],
    chip: true,
  },
  av1: {
    label: 'AV1',
    plain: '较新的格式，文件小且没有授权费。较新的手机用视频芯片播放；较旧的手机改用主处理器，速度更慢也更耗电。',
    tradeoff: '文件小，但只有较新的手机能流畅播放。',
    phoneNote: '只有较新的手机芯片才能流畅播放。',
    chip: true,
  },
  xvid: {
    label: 'XviD',
    plain: '老视频格式。几乎哪里都能播，但每兆字节带来的画质不如新格式。',
    tradeoff: '几乎哪里都能播，但以这个体积来说画质偏差。',
    phoneNote: '优先选较新的格式。',
    chip: true,
  },
  vp9: {
    label: 'VP9',
    plain: '谷歌的视频格式，YouTube 和一些其他网站在使用。大多数手机都能播放。',
    tradeoff: '画质与体积比较合适，但在下载里不如 H.265 常见。',
    phoneNote: '大多数手机都能播放。',
    chip: true,
  },
  mpeg2: {
    label: 'MPEG-2',
    plain: '较老的碟片和电视格式，用于 DVD 和电视广播。大多数手机靠软件播放它，速度更慢也更耗电。',
    tradeoff: '老碟片上很常见，但以画质来说体积偏大。',
    phoneNote: '在手机上常常很慢。',
    aka: ['MPEG2', 'H.262'],
    chip: true,
  },
  vc1: {
    label: 'VC-1',
    plain: '较老的微软碟片和电视格式，出现在一些光盘和录制内容里。大多数手机靠软件播放它，速度更慢也更耗电。',
    tradeoff: '老碟片上还能用，但在很多手机上解码很慢。',
    phoneNote: '在手机上常常很慢。',
    aka: ['VC1', 'WMV9'],
    chip: true,
  },
  x264: {
    label: 'x264',
    plain: '一个免费的 H.264 编码器名称。标了 x264 的文件是别人重新编码的，不是原始流。',
    tradeoff: '哪里都能用，但重编码相比原始流可能损失少许细节。',
    phoneNote: '在任何手机上都能流畅播放。',
    chip: true,
  },
  x265: {
    label: 'x265',
    plain: '一个免费的 H.265 编码器名称。标了 x265 的文件是别人重新编码的，所以细节取决于对方的设置。',
    tradeoff: '同样画质下文件更小，但细节取决于上传者的设置。',
    phoneNote: '近几年的大多数手机都能流畅播放。',
    chip: true,
  },

  // Bit depth.
  '8bit': {
    label: '8-bit',
    plain: '每种颜色占 8 位，这是大多数视频的标准位深。几乎所有播放器和屏幕都能处理。',
    tradeoff: '通用性好，但在平缓的暗部可能出现色带。',
    phoneNote: '在任何手机上都能播放。',
    chip: true,
  },
  '10bit': {
    label: '10-bit',
    plain: '每种颜色的层次更多，天空和阴影看起来更平滑。',
    tradeoff: '画面更平滑，但较旧的手机和电视可能无法解码 10 位 H.264。',
    phoneNote: '在大多数手机上没问题，尤其是 H.265。',
    chip: true,
  },
  hi10p: {
    label: 'Hi10P',
    plain: '以 10 位编码的 H.264 文件，在动漫里很常见。很多手机的视频芯片无法播放，只能由主处理器处理，速度更慢也更耗电。',
    tradeoff: '色彩更平滑，但在很多手机上播放会偏慢。',
    phoneNote: '在手机上常常很慢。优先选 8 位或 H.265 的副本。',
    aka: ['Hi10'],
    chip: true,
  },

  // HDR formats.
  hdr: {
    label: 'HDR',
    plain: '高光更亮、色彩范围更广。在没有 HDR 的屏幕上，播放器会转换画面，通常看起来还不错。',
    tradeoff: '画面更丰富，通常文件也更大。',
    phoneNote: '支持 HDR 的手机屏幕能完整显示。',
    chip: true,
  },
  hdr10: {
    label: 'HDR10',
    plain: '最常见的 HDR 格式，整部影片只用一套亮度设置。Android 要求标称支持高动态范围的手机必须支持它。',
    tradeoff: '支持最广的 HDR 格式。',
    phoneNote: '在支持 HDR 的手机上可用。',
    chip: true,
  },
  hdr10plus: {
    label: 'HDR10+',
    plain: '逐个场景改变亮度设置的 HDR10。在 Android 上是可选项，不支持时播放器会回退到基础 HDR10。',
    tradeoff: '在支持的屏幕上画面略好，其他地方没有损失。',
    phoneNote: '在大多数手机上会回退到 HDR10。',
    aka: ['HDR10 Plus'],
    chip: true,
  },
  hlg: {
    label: 'HLG',
    plain: '广播用 HDR 格式，主要用于电视直播。Android 要求支持 HDR10 的手机也必须支持它。',
    tradeoff: '主要用于电视直播。',
    phoneNote: '支持 HDR 的手机可用。',
    aka: ['混合对数伽马'],
    chip: true,
  },
  sdr: {
    label: 'SDR',
    plain: '标准动态范围，普通的亮度和色彩范围。所有屏幕和播放器都能用。',
    tradeoff: '兼容性最好的选择，画面不如 HDR 鲜艳。',
    phoneNote: '在任何手机上都能用。',
    chip: true,
  },
  dv: {
    label: 'Dolby Vision',
    plain: 'Dolby 自家的 HDR 格式，有多个版本。不是每部手机都支持，有些文件没有备用画面，所以不支持的播放器会显示绿色或紫色。',
    tradeoff: '在支持的屏幕上画面丰富，但部分手机和播放器无法显示。',
    phoneNote: '需要支持 Dolby Vision 的手机和播放器。否则选带 HDR10 的副本。',
    aka: ['DoVi', 'DV'],
    chip: true,
  },

  // Audio codecs and layouts.
  aac: {
    label: 'AAC',
    plain: '常见且高效的音频格式。所有手机和播放器都能用。',
    tradeoff: '体积小、通用性好，但细节不如无损音频。',
    phoneNote: '在任何手机上都能用。',
    chip: true,
  },
  ac3: {
    label: 'AC3',
    plain: 'Dolby Digital 环绕声。经过压缩以保持小体积。VLC 和 mpv 能播放；MX Player 需要安装插件。',
    tradeoff: '紧凑的环绕声，细节不如较新的格式。',
    phoneNote: '可在 VLC 和 mpv 中播放。',
    aka: ['Dolby Digital'],
    chip: true,
  },
  eac3: {
    label: 'DD+',
    plain: 'Dolby Digital Plus，更新、更高效的环绕格式。流媒体服务常用它来承载 Atmos。',
    tradeoff: '同样体积下优于标准 Dolby Digital，但一些较旧的播放器需要额外的解码包。',
    phoneNote: '可在 VLC 和 mpv 中播放。',
    aka: ['E-AC-3', 'DDP'],
    chip: true,
  },
  dts: {
    label: 'DTS',
    plain: 'DTS 环绕声，很多碟片在使用。经过压缩以保持小体积。大多数播放器能处理，但有些需要安装插件。',
    tradeoff: '比立体声更丰富的环绕效果，但经过压缩。',
    phoneNote: '可在 VLC 和 mpv 中播放。',
    chip: true,
  },
  dtshd: {
    label: 'DTS-HD',
    plain: '高质量的碟片音频，是 DTS 环绕声的一种。体积很大，而手机通常会降混，所以很多额外数据都浪费了。',
    tradeoff: '家庭系统里最丰富的声音，但在手机上大部分都浪费了。',
    phoneNote: '通常会被降混，所以在手机上不值得这个体积。',
    chip: true,
  },
  truehd: {
    label: 'TrueHD',
    plain: '来自 Dolby 的无损碟片音频，通常承载 Atmos。体积很大，手机一般会降混，所以多出来的体积大多浪费了。',
    tradeoff: '在家庭影院系统上是完整音质，但在手机上是浪费体积。',
    phoneNote: '通常会被降混，所以在手机上不值得这个体积。',
    aka: ['Dolby TrueHD'],
    chip: true,
  },
  flac: {
    label: 'FLAC',
    plain: '无损音频，比未压缩音频更小，却保留完整的原始声音。几乎每部手机都能播放。',
    tradeoff: '完整音质，但文件比压缩格式大。',
    phoneNote: '几乎每部手机都能播放。',
    chip: true,
  },
  opus: {
    label: 'Opus',
    plain: '现代高效的音频格式，体积小也能保持不错的音质。较新的 Android 手机可以播放。',
    tradeoff: '体积小、音质清晰，但一些较旧的播放器不认识它。',
    phoneNote: '较新的 Android 手机可播放。',
    chip: true,
  },
  mp3: {
    label: 'MP3',
    plain: '老牌且支持广泛的音频格式。日常聆听够用，但会损失一点细节。',
    tradeoff: '通用性好，但每兆字节的细节不如较新的格式。',
    phoneNote: '在任何手机上都能播放。',
    aka: ['MPEG-1 Layer 3'],
    chip: true,
  },
  atmos: {
    label: 'Atmos',
    plain: '带高度声道的环绕声。在手机上会以普通立体声播放。',
    tradeoff: '家庭系统上是完整的三维音效，在手机上只是普通声音。',
    phoneNote: '在手机上以普通立体声或环绕声播放。',
    aka: ['Dolby Atmos'],
    chip: true,
  },
  channels: {
    label: '声道',
    plain: '声音有多少个扬声器声道，例如 5.1 表示五个主音箱加一个低音炮，2.0 表示立体声。',
    phoneNote: '手机会把环绕声降混成立体声，所以 2.0 就够。',
    chip: false,
  },

  // Languages and subtitles.
  multi: {
    label: 'Multi-audio',
    plain: '文件里有多种音频语言，比如英语和法语。在播放器里选你要的那种。',
    tradeoff: '语言选择更多，文件通常也略大。',
    aka: ['MULTi'],
    chip: true,
  },
  hardsub: {
    label: '硬字幕',
    plain: '字幕直接画进了画面，无法关闭或改样式。需要字幕的话没问题，否则带独立字幕文件的副本更好。',
    tradeoff: '字幕始终显示，但无法选择关闭。',
    aka: ['HC'],
    chip: true,
  },

  // Release flags and editions: not quality chips.
  proper: {
    label: 'PROPER',
    plain: '另一个压制组发布的新版，修正了先前版本的缺陷。通常两个里选它更好。',
    chip: false,
  },
  repack: {
    label: 'REPACK',
    plain: '同一组重新发布，修正其首版里的缺陷。',
    chip: false,
  },
  rerip: {
    label: 'RERIP',
    plain: '重新采集以替换先前版本，通常是为了修正缺陷。',
    chip: false,
  },
  internal: {
    label: 'iNTERNAL',
    plain: '先在一个发布组内部分享的副本，或打了标记以免被当作重复项。这不是警告。',
    chip: false,
  },
  extended: {
    label: 'EXTENDED',
    plain: '加长的剪辑版，包含影院版删掉的场景。',
    chip: false,
  },
  remastered: {
    label: 'REMASTERED',
    plain: '从原始胶片修复而来。颜色可能与旧版本不同。',
    chip: false,
  },
  hybrid: {
    label: 'HYBRID',
    plain: '由多个来源拼接而成，所以各部分可能来自不同的版本。',
    chip: false,
  },
  '3d': {
    label: '3D',
    plain: '带景深、供 3D 屏幕使用的版本。在手机上很少用得上。',
    chip: false,
  },

  // Non-quality name parts: hidden from the UI.
  service: {
    label: '服务',
    plain: '副本来自哪个流媒体服务，比如 Amazon 或 Netflix。',
    chip: false,
  },
  year: {
    label: '年',
    plain: '影片或剧集上映的年份。有助于区分翻拍版和续集。',
    chip: false,
  },
  season: {
    label: '季',
    plain: '剧集的季数，在文件名里写作 S02。',
    chip: false,
  },
  episode: {
    label: '集',
    plain: '一季里的集数，在文件名里写作 E05。',
    chip: false,
  },
  complete: {
    label: '整季合集',
    plain: '整季都在一个下载里，而不是单集。',
    chip: false,
  },
  group: {
    label: '分组',
    plain: '制作这个发布的团队名称。它不说明副本的好坏。',
    chip: false,
  },
  extension: {
    label: '文件类型',
    plain: '文件名的最后一段，比如视频的 mkv 或程序的 exe。',
    chip: false,
  },
};

/** The glossary entry for one token key, or undefined for a key it does not know. */
export function explain(key: string): GlossaryEntry | undefined {
  return Object.prototype.hasOwnProperty.call(GLOSSARY, key) ? GLOSSARY[key as TokenKey] : undefined;
}

/**
 * Ordered chips for a parsed release: quality tokens only, in the order they
 * appear in the name, one chip per key. Never throws.
 */
export function chipsFor(parsed: Pick<ParsedRelease, 'tokens'>): Chip[] {
  const seen = new Set<string>();
  const out: Chip[] = [];
  for (const token of parsed.tokens ?? []) {
    if (seen.has(token.key)) continue;
    const entry = explain(token.key);
    if (!entry || !entry.chip) continue;
    seen.add(token.key);
    out.push({ ...entry, key: token.key as TokenKey });
  }
  return out;
}
