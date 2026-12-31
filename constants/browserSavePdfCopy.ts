/** Save as PDF in the browser's page menu (utils/browser/savePage.ts). */
export const savePdfCopy = {
  /** Under the row. "Save as PDF" is Android's own name for the choice on its print screen. */
  next: "打开 Android 的打印界面，在其中选择另存为 PDF。",
  waiting: '页面加载完成后即可使用。',
  noPage: '请先打开一个网页。',
  stillLoading: '页面仍在加载。请加载完成后再试。',
  busy: '此页面已在打印界面中。',
  noPrint: "此手机没有打印界面，无法将页面保存为 PDF。",
  failed: "打印界面没有打开。请重试。",
} as const;
