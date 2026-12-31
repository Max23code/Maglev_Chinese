// Playback advice from a parsed release name and the device codec probe
// for the "On your phone:" line on a result card. Pure TypeScript, never throws.
// Rule: an unknown probe never gives "smooth".
import type { ParsedRelease } from './releaseName';
import type { PlaybackSupport, CodecSupport } from '../../modules/maglev-engine/src/MaglevEngine.types';

export type PlaybackVerdict = 'smooth' | 'may_stutter' | 'needs_other_player' | 'unknown';

export interface PlaybackAdvice {
  verdict: PlaybackVerdict;
  /** The "On your phone:" value. null when unknown: the UI hides the line. */
  label: '播放流畅' | '可能卡顿' | '需要其他播放器' | null;
  /** One plain sentence. */
  reason: string;
}

const LABELS: Record<PlaybackVerdict, PlaybackAdvice['label']> = {
  smooth: '播放流畅',
  may_stutter: '可能卡顿',
  needs_other_player: '需要其他播放器',
  unknown: null,
};

function advice(verdict: PlaybackVerdict, reason: string): PlaybackAdvice {
  return { verdict, label: LABELS[verdict], reason };
}

function fromLevel(level: CodecSupport | undefined, what: string): PlaybackAdvice {
  switch (level) {
    case 'hardware': return advice('smooth', `你的手机用硬件解码 ${what}。`);
    case 'software': return advice('may_stutter', `你的手机用软件解码 ${what}，可能会卡顿并耗电。`);
    case 'none': return advice('needs_other_player', `你的手机无法解码 ${what}。试试 VLC 或 Just Player。`);
    default: return advice('unknown', `还无法判断你的手机是否能播放 ${what}。`);
  }
}

export function playbackVerdict(parsed: ParsedRelease, support: PlaybackSupport | null | undefined): PlaybackAdvice {
  if (!support) return advice('unknown', "还无法确定你手机的视频支持情况。");

  const tenBit = parsed.bitDepth === 10;
  const hdr = parsed.hdr ?? [];
  const wantsHdr = hdr.includes('hdr10') || hdr.includes('hdr10plus') || hdr.includes('hlg') || hdr.includes('dv');
  const deep = tenBit || wantsHdr;
  let base: PlaybackAdvice;

  switch (parsed.codec) {
    case 'avc':
      base = fromLevel(support.avc, 'H.264');
      // 10-bit H.264 (Hi10P) has almost no hardware decoders.
      if (tenBit && base.verdict !== 'needs_other_player') {
        base = advice('may_stutter', '10 位 H.264 在大多数手机上由软件解码，可能卡顿。');
      }
      break;
    case 'hevc':
      base = fromLevel(deep ? support.hevc10 : support.hevc, deep ? '10 位 HEVC' : 'HEVC');
      break;
    case 'av1':
      base = fromLevel(deep ? support.av1_10 : support.av1, deep ? '10 位 AV1' : 'AV1');
      break;
    case 'vp9':
      base = fromLevel(support.vp9, 'VP9');
      break;
    default:
      return advice('unknown', "文件名没有说明视频是怎么编码的。");
  }

  if (base.verdict === 'unknown' || base.verdict === 'needs_other_player') return base;

  // Dolby Vision without a plain HDR10 layer needs a Dolby Vision decoder.
  if (hdr.includes('dv')) {
    if (parsed.dvFallback === false) {
      if (support.dolbyVision === 'none') return advice('needs_other_player', "这是 Dolby Vision，但你的手机无法解码。试试 VLC 或 Just Player。");
      if (support.dolbyVision === 'unknown') return advice('unknown', "还无法判断你的手机是否能播放 Dolby Vision。");
      if (support.dolbyVision === 'software') return advice('may_stutter', '你的手机用软件解码 Dolby Vision，可能会卡顿。');
    } else if (support.dolbyVision === 'none' && base.verdict === 'smooth') {
      return advice('smooth', '会按 HDR10 播放。你的手机不支持 Dolby Vision，所以颜色可能略有偏差。');
    }
  }

  if (base.verdict === 'smooth' && (hdr.includes('hdr10') || hdr.includes('hdr10plus')) && support.hdr10 === false) {
    return advice('smooth', `${base.reason} 你的屏幕不支持 HDR，所以颜色可能显得发白。`);
  }
  return base;
}
