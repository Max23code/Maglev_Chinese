import { RELINK, sessionCopy } from '../../constants/copy.ts';
import { passwordCopy as c } from '../../constants/passwordCopy.ts';
import { PERMISSION_TEXT } from '../downloadCopy.ts';
import type { PasswordFailure, Reply } from './types.ts';

/** What the button next to the text does. The screen that shows it decides how. */
export type FailureAction = 'settings' | 'edit' | 'retry' | 'open' | 'import' | 'pickFile' | 'pickFolder';
export type Failure = { text: string; action?: FailureAction; label?: string };

const LABEL: Record<FailureAction, string> = {
  settings: c.page.noLock.action,
  edit: c.entry.edit,
  retry: c.tryAgain,
  open: '打开',
  import: '导入',
  pickFile: '选择文件',
  pickFolder: '选择文件夹',
};

const LINES: Record<string, [string, FailureAction?, string?]> = {
  PW_NO_SCREEN_LOCK: [c.page.noLock.body, 'settings'],
  PW_KEY_LOST: [c.entry.lost, 'edit'],
  PW_UNLOCK_FAILED: ["无法确认是你本人。", 'retry'],
  PW_UNLOCK_LOCKED: ['尝试次数过多。请锁定手机后再解锁，然后重试。', 'retry'],
  PW_USE_PIN: ['这次请使用 PIN、图案或密码。', 'retry'],
  PW_BUSY: [c.page.busy.body, 'retry'],
  PW_STORE_UNREADABLE: ["Maglev 无法读取你保存的密码。", 'retry'],
  PW_WRITE_FAILED: ["无法保存。手机存储可能已满。未做任何改动。", 'retry'],
  PW_CLEAR_PARTIAL: ["密码已移除，但清除尚未完成。请重试。", 'retry'],
  PW_CLEAR_CHANGED: ['你保存的密码已变化。再次清除前请先检查。', 'retry'],
  PW_GONE: ["此密码已不再保存。"],
  PW_EXISTS: ['该站点已保存此名称。', 'open'],
  PW_BAD_ADDRESS: ['请输入网站地址，例如 example.com。'],
  PW_NOT_SECURE: ["此地址不安全，Maglev 不会为它保存或填充密码。"],
  PW_EMPTY: ['请输入密码。'],
  PW_TOO_LONG: ["内容太长，无法保存。"],
  PW_PICK_ACCOUNT: ['请选择这是哪个账户。'],
  PW_PAGE_CHANGED: ['页面已变化，因此未填充任何内容。请再次点按输入框。'],
  PW_OFFER_GONE: ['已没有可保存的内容。'],
  PW_OLD_WEBVIEW: [c.page.oldWebView.body],
  PW_IMPORT_CHANGED: [c.import.changed, 'import'],
  PW_IMPORT_GONE: ['请重新选择文件。', 'pickFile'],
  PW_FILE_UNREADABLE: ["Maglev 无法读取该文件。", 'pickFile', '选择其他文件'],
  PW_FILE_EMPTY: ['该文件中没有密码。', 'pickFile', '选择其他文件'],
  PW_FILE_TOO_BIG: ['该文件过大。', 'pickFile', '选择其他文件'],
  PW_FILE_LOCKED: ['该文件已用密码加密。请重新导出为无密码的文件。', 'pickFile', '选择其他文件'],
  PW_FILE_NOT_PASSWORDS: ['该文件没有地址、名称和密码列。', 'pickFile', '选择其他文件'],
  PW_UNDO_GONE: ["此导入已无法撤销。"],
  PW_EXPORT_FAILED: ["无法写入文件。请选择其他文件夹。", 'pickFolder'],
  PW_NOT_AVAILABLE: [`${c.needsAndroid}.`],
};

/** The person closed the prompt, or the phone's app took over meanwhile: nothing to say. */
const QUIET = new Set(['PW_UNLOCK_CANCELLED', 'PW_NOT_IN_CHARGE']);

/**
 * What a failed call says and offers. Null: say nothing. One code can have several texts, so the one that came with the
 * reply is shown; the table is for a code without one. A code that isn't in the contract shows none of its own text.
 */
export function failure(reply: PasswordFailure): Failure | null {
  if (QUIET.has(reply.code)) return null;
  const line = LINES[reply.code];
  if (!line) return { text: c.unknownError };
  const [text, action, label] = line;
  return { text: reply.message || text, action, label: label ?? (action && LABEL[action]) };
}

/**
 * The one line after a saved name was tapped for a download. Null: it goes on, or the person closed the prompt. The first two
 * codes come only for a password that the site got and refused, so nobody is sent to check a good one.
 * `gaveLink`: the download has a link you gave that nothing has proven yet, so that link leads to the other file.
 */
export function signInLine(reply: Reply, gaveLink = false): string | null {
  if (reply.ok) return null;
  // Nothing goes out before that time is over, so "try again" alone would be wrong.
  if (reply.retryAfterSecs) return sessionCopy.stripWait(reply.retryAfterSecs);
  switch (reply.code) {
    case 'AUTH_REQUIRED':
    case 'LINK_REFUSED':
      return c.download.refused;
    case 'SITE_CHECK':
      return sessionCopy.check.title;
    case 'BLOCKED':
      return RELINK.blocked;
    case 'FILE_CHANGED':
      return gaveLink ? c.download.wrongLink : c.download.otherFile;
    // Nothing could be compared, so nobody knows whether that link is another file.
    case 'ADD_AGAIN':
      return RELINK.addAgain;
    // The bytes on disk may all still be there, so nobody should remove the download.
    case 'STORAGE_UNAVAILABLE':
      return RELINK.storageFailed;
    case 'PERMISSION':
      return PERMISSION_TEXT;
    default:
      return failure(reply)?.text ?? null;
  }
}
