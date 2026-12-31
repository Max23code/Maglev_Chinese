import { REPO_URL } from '../components/settings/StarTicket';

export const LICENCE_URL = `${REPO_URL}/blob/main/LICENSE`;

export const SPONSORS_URL = 'https://github.com/sponsors/Kaos599';
export const KOFI_URL = 'https://ko-fi.com/kaos599';
export const REDDIT_URL = 'https://www.reddit.com/r/MaglevDownloader/';
export const UPI_ID = 'dayal.28@superyes';

export const aboutExtrasCopy = {
  tagline: '几乎可以下载任何链接：视频、文件、磁力链接和种子。',
  licence: { title: '开源许可证', value: 'GPL-3.0', hint: '打开许可证页面' },
  website: { title: '网站', hint: '在浏览器中打开 Maglev 网站' },
  privacy: { title: '隐私政策', hint: '在浏览器中打开隐私政策' },
  reddit: { title: 'Reddit 社区', subtitle: 'r/MaglevDownloader', hint: '打开 Reddit 上的 Maglev 社区' },
  sections: { help: '帮助', community: '社区', legal: '法律信息' },
  help: {
    title: '帮助与指南',
    subtitle: '用户指南、所有设置和错误信息',
    hint: '在浏览器中打开 Maglev 文档',
  },
  releaseNotes: '更新日志',
  openFailed: "无法打开该链接。请在浏览器中重试。",
  releaseNotesFor: (version: string) => `${version} 的更新日志`,
  licences: {
    title: '许可证',
    intro: 'Maglev 是依据 GNU 通用公共许可证 v3.0 发布的自由软件。',
    read: '查看许可证',
    readHint: '在 GitHub 上打开许可证文本',
    builtWith: '技术栈',
    rowHint: '打开项目页面',
  },
  debugLog: {
    title: '导出调试日志',
    subtitle: '用于问题反馈',
    dialogTitle: '分享调试日志？',
    dialogBody: '日志可能包含文件名和网站地址。请只发送给你信任的人。',
    share: '分享',
    cancel: '取消',
    failed: "无法生成调试日志。",
  },
  notes: {
    title: "更新内容",
    noneTitle: '暂无更新说明',
    none: '此版本没有更新说明。',
  },
  support: {
    // The row on the About list.
    row: { title: '支持 Maglev', subtitle: '帮助它保持免费、无广告', hint: '打开支持 Maglev 的方式' },
    sheetTitle: '支持 Maglev',
    intro:
      'Maglev 免费开源，没有广告，也没有付费版。你的支持用于支付修复问题、在真机上测试，以及实现大家提出的需求所需的时间。',
    sponsors: {
      title: 'GitHub Sponsors',
      subtitle: '按月或一次赞助',
      hint: '打开 GitHub Sponsors',
      linkCopied: "无法打开链接，链接已复制。",
      linkFailed: (url: string) => `无法打开链接。${url}`,
    },
    kofi: {
      title: 'Ko-fi',
      subtitle: '一次性赞助',
      hint: '打开 Ko-fi',
      linkCopied: "无法打开链接，链接已复制。",
      linkFailed: (url: string) => `无法打开链接。${url}`,
    },
    upi: {
      title: 'UPI',
      subtitle: '扫码或复制 ID',
      hint: '显示 UPI 码和 ID',
      back: '返回',
      backHint: '返回支持选项',
      copied: 'ID 已复制',
      copyFailed: `UPI ID：${UPI_ID}`,
      qrLabel: `用于 ${UPI_ID} 的 UPI 二维码`,
      copy: '复制 ID',
      note: '扫描此码，或把 ID 复制到你的支付应用。',
    },
    ticket: {
      top: '免费 · 无广告 · 开源',
      title: '喜欢 Maglev？支持一下',
      body: 'GitHub Sponsors、Ko-fi 或 UPI。每一份支持都能让它继续。',
      stub: 'TIP',
      label: '喜欢 Maglev？支持一下',
      hint: '打开支持选项',
    },
  },
  carousel: {
    region: '推广，2 项',
    slide: (n: number, total: number, name: string) => `${n}/${total}：${name}`,
    starName: '在 GitHub 给 Maglev 点星',
    supportName: '支持 Maglev',
    show: (n: number, total: number, name: string) => `小票 ${n}/${total}：${name}`,
  },
} as const;

