import type { DetailFile, ShareTorrentFile } from 'maglev-engine';

type ShareSelection = { files: ShareTorrentFile[]; reason?: never } | { files?: never; reason: string };

/** Capture every chosen file by identity for Android to verify against the current torrent. */
export function prepareTorrentFileShare(
  selection: ReadonlySet<number> | null,
  filesByIndex: ReadonlyMap<number, DetailFile>,
  missing: ReadonlySet<number>,
  moving: boolean,
): ShareSelection | null {
  if (!selection?.size) return null;
  if (moving) return { reason: '请等文件移动完成。' };

  const files: ShareTorrentFile[] = [];
  for (const index of selection) {
    const file = filesByIndex.get(index);
    if (!file || missing.has(index)) return { reason: '取消选择缺失的文件以分享其余文件。' };
    if (!file.included || file.priority === 'skip') return { reason: '取消勾选已跳过的文件，以分享其余文件。' };
    if (file.length <= 0 || file.progressBytes < file.length) {
      return { reason: '取消选择未完成的文件以分享其余文件。' };
    }
    files.push({ index, path: file.path, length: file.length });
  }
  return { files };
}
