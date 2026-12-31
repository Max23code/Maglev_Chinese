// Ported from LavX/bazarr-provider-catalog providers/gestdown (MIT), https://github.com/LavX/bazarr-provider-catalog/blob/main/providers/gestdown/provider.py
// Gestdown has a show search by name (/shows/search/<name>), so no TVDB id is needed.
import type { SubtitleCandidate, SubtitleContext, SubtitleProvider, SubtitleQuery } from '../types.ts';
import { httpText, parseJson, ProviderError } from '../../search/http.ts';
import { baseLanguage } from '../languages.ts';
import { httpBytes, toPayload } from '../http.ts';
import { episodeOf, sameTitle, stripSlash } from '../match.ts';

export const ID = 'gestdown';

/** Maglev language code -> Gestdown's language name (Addic7ed labels). */
const NAMES: Record<string, string> = {
  ar: '阿拉伯语', az: '阿塞拜疆语', bn: '孟加拉语', bs: '波斯尼亚语', bg: '保加利亚语', ca: 'Català', cs: '捷克语', da: '丹麦语',
  de: '德语', el: '希腊语', en: '英语', eu: '巴斯克语', fa: '波斯语', fi: '芬兰语', fr: '法语', gl: '加利西亚语',
  he: '希伯来语', hr: '克罗地亚语', hu: '匈牙利语', hy: '亚美尼亚语', id: '印度尼西亚语', it: '意大利语', ja: '日语',
  ko: '韩语', mk: '马其顿语', ms: '马来语', nl: '荷兰语', no: '挪威语', pl: '波兰语', pt: '葡萄牙语',
  'pt-BR': 'Portuguese (Brazilian)', ro: '罗马尼亚语', ru: '俄语', sk: '斯洛伐克语', sl: '斯洛文尼亚语', es: '西班牙语',
  sq: '阿尔巴尼亚语', sr: '塞尔维亚语', sv: '瑞典语', th: '泰语', tr: '土耳其语', uk: '乌克兰语', vi: '越南语',
  'zh-CN': 'Chinese (Simplified)',
};
const CODE_OF = new Map(Object.entries(NAMES).map(([code, name]) => [name, code]));
const LANGUAGES = Object.keys(NAMES);

/** The Gestdown name for a requested language, or null when the site doesn't have it. */
export function gestdownLanguage(code: string): string | null {
  if (NAMES[code]) return NAMES[code];
  if (code === 'zh' || code === 'zh-CN') return NAMES['zh-CN'];
  if (code === 'zh-TW') return null;
  return NAMES[baseLanguage(code)] ?? null;
}

export interface Show {
  id: string;
  name: string;
}

/** `{shows: [{id, name, tvDbId, ...}]}` from /shows/search/<name>. */
export function parseShows(body: string): Show[] {
  const j = parseJson(body);
  const list = j && typeof j === 'object' ? j.shows : null;
  if (!Array.isArray(list)) return [];
  const out: Show[] = [];
  for (const s of list) {
    if (s && typeof s === 'object' && s.id && typeof s.name === 'string') out.push({ id: String(s.id), name: s.name });
  }
  return out;
}

/** Shows whose name is the title; when none is, a lone result of the name search is taken. */
export function pickShows(shows: Show[], title: string): Show[] {
  const exact = shows.filter((s) => sameTitle(s.name, title));
  if (exact.length > 0) return exact;
  return shows.length === 1 ? shows : [];
}

const pad = (n: number) => String(n).padStart(2, '0');

/** `{matchingSubtitles: [...]}` from /subtitles/get/<show>/<season>/<episode>/<language>. Unfinished ones are dropped. */
export function parseSubtitles(body: string, show: string, season: number, episode: number): SubtitleCandidate[] {
  const j = parseJson(body);
  const list = j && typeof j === 'object' ? j.matchingSubtitles : null;
  if (!Array.isArray(list)) return [];
  const out: SubtitleCandidate[] = [];
  const seen = new Set<string>();
  for (const it of list) {
    if (!it || typeof it !== 'object' || !it.completed) continue;
    const id = String(it.subtitleId ?? '');
    if (!/^[A-Za-z0-9]+$/.test(id) || seen.has(id)) continue;
    seen.add(id);
    const version = String(it.version ?? '').split(',').map((v) => v.trim()).filter(Boolean).join(' ');
    const lang = CODE_OF.get(String(it.language ?? ''));
    if (!lang) continue;
    const c: SubtitleCandidate = {
      providerId: ID,
      id,
      language: lang,
      releaseName: `${show} S${pad(season)}E${pad(episode)}${version ? ` ${version}` : ''}`,
      hearingImpaired: !!it.hearingImpaired,
      format: 'srt',
      matchedBy: 'title',
    };
    if (typeof it.downloadCount === 'number') c.downloads = it.downloadCount;
    const when = typeof it.discovered === 'string' ? Date.parse(it.discovered) : NaN;
    if (Number.isFinite(when)) c.uploadedAt = Math.floor(when / 1000);
    out.push(c);
  }
  return out;
}

export function showsUrl(base: string, title: string): string {
  return `${stripSlash(base)}/shows/search/${encodeURIComponent(title.trim())}`;
}

export function subtitlesUrl(base: string, showId: string, season: number, episode: number, language: string): string {
  return `${stripSlash(base)}/subtitles/get/${encodeURIComponent(showId)}/${season}/${episode}/${encodeURIComponent(language)}`;
}

export function downloadUrl(base: string, id: string): string | null {
  return /^[A-Za-z0-9]+$/.test(id) ? `${stripSlash(base)}/subtitles/download/${id}` : null;
}

/** 404 (nothing there) and 423 (Gestdown is still fetching that show) both mean "no results yet". */
function soft(e: unknown): boolean {
  return e instanceof ProviderError && e.kind === 'http' && (e.status === 404 || e.status === 423);
}

export const gestdown: SubtitleProvider = {
  id: ID,
  name: 'Gestdown',
  homepage: 'https://www.subvault.tv',
  mirrors: ['https://api.gestdown.info'],
  languages: LANGUAGES,
  kinds: ['episode'],
  matches: ['name'],
  group: 'A',
  enabledByDefault: true,
  async search(q: SubtitleQuery, ctx: SubtitleContext) {
    const ep = episodeOf(q);
    if (!ep || !q.title.trim()) return [];
    const wanted: string[] = [];
    for (const l of q.languages) {
      const name = gestdownLanguage(l);
      if (name && !wanted.includes(name)) wanted.push(name);
    }
    if (wanted.length === 0) return [];
    let shows: Show[];
    try {
      shows = pickShows(parseShows(await httpText(showsUrl(ctx.baseUrl, q.title), { signal: ctx.signal, accept: 'application/json' })), q.title);
    } catch (e) {
      if (soft(e)) return [];
      throw e;
    }
    // One request per show and language, side by side: one after another, a few languages on a slow connection run past
    // the time a source gets, and everything already found is lost with it.
    const jobs = shows.flatMap((show) => wanted.map((name) => ({ show, name })));
    const lists = await Promise.all(
      jobs.map(async ({ show, name }) => {
        try {
          const text = await httpText(subtitlesUrl(ctx.baseUrl, show.id, ep.season, ep.episode, name), { signal: ctx.signal, accept: 'application/json' });
          return parseSubtitles(text, show.name, ep.season, ep.episode);
        } catch (e) {
          if (soft(e)) return [];
          throw e;
        }
      }),
    );
    const out: SubtitleCandidate[] = [];
    const seen = new Set<string>();
    for (const c of lists.flat()) {
      if (seen.has(c.id)) continue;
      seen.add(c.id);
      out.push(c);
    }
    return out;
  },
  async download(c: SubtitleCandidate, ctx: SubtitleContext) {
    const url = downloadUrl(ctx.baseUrl, c.id);
    if (!url) throw new ProviderError('parse', '字幕 ID 无效');
    const { bytes } = await httpBytes(url, { signal: ctx.signal });
    return toPayload(bytes, c.language);
  },
};
