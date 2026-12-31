/** Copy for bookmarks and the browser start page. Kept apart from copy.ts so it lands without touching shared files. */
/** 4982 -> "4,982". Written out because Intl isn't something every phone's JS engine ships. */
function groupDigits(n: number): string {
  return String(Math.max(0, Math.floor(n))).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

export const bookmarkCopy = {
  section: '书签',
  sectionLabel: '书签',
  frequent: '常访问的网站',
  frequentLabel: '常访问的网站',
  recent: '最近',
  recentLabel: '最近页面',
  seeAll: '查看全部',
  seeAllLabel: '查看全部历史记录',
  seeAllBookmarksLabel: '查看全部书签',
  screenTitle: '书签',
  menuRow: '书签',
  searchPlaceholder: '搜索书签',
  searchLabel: '搜索书签',
  noResults: { title: '没有匹配项', body: '换个词或地址的一部分试试。' },
  moreLabel: (title: string | number) => `${title} 的选项`,
  empty: { title: '还没有书签', body: '打开一个页面，然后在页面菜单中选择书签。' },
  savedIndicator: '已加入书签',
  tileHint: '打开页面。长按可查看更多。',
  menu: { openNewTab: '在新标签页打开', moveToTop: '移到顶部', rename: '重命名', remove: '移除书签' },
  sheet: {
    addTitle: '添加书签',
    editTitle: '编辑书签',
    nameLabel: '名称',
    addressLabel: '地址',
    save: '保存',
    cancel: '取消',
  },
  toggle: { add: '添加书签', remove: '移除书签', addSubtitle: '将此页面保存在起始页。', removeSubtitle: '已保存在起始页。' },
  menuButtonLabel: '书签选项',
  transfer: {
    importRow: '导入书签',
    importSubtitle: "从 HTML 文件或 Safari 导出的 ZIP 导入。",
    exportRow: '导出书签',
    exportSubtitle: '保存为 HTML 文件。',
    importLabel: '导入书签',
  },
  /** One line after an import or export. Plain counts, no jargon. */
  importResult: {
    notBookmarks: "这不是书签文件。请在另一个浏览器中把书签导出为 HTML。",
    empty: '此文件中没有书签。',
    unreadable: "Maglev 无法读取该文件。",
    tooBig: '该文件太大，不可能是书签文件。',
    zipNoEntry: '该 ZIP 中没有书签文件。请在另一个浏览器中把书签导出为 HTML。',
    zipUnreadable: "Maglev 无法打开该 ZIP。",
    importing: '正在导入书签…',
    undoGone: '这些书签已被移除。',
    pickAnother: '选择其他文件',
    full: (cap: number) => `书签已满。Maglev 最多保留 ${groupDigits(cap)} 个。`,
    allThere: (n: number) => (n === 1 ? '该书签已存在。' : `${groupDigits(n)} 个书签全都已存在。`),
    fileTooLong: (limit: number) => ` 只读取了文件中的前 ${groupDigits(limit)} 个链接。`,
    added: (added: number, duplicates: number, overCap: number, cap: number, fileLimit: number = 0) => {
      const head = `Added ${groupDigits(added)} ${added === 1 ? 'bookmark' : 'bookmarks'}.`;
      const dup = duplicates > 0 ? ` 其中 ${duplicates === 1 ? '1 个' : `${groupDigits(duplicates)} 个`}已存在。` : '';
      const rest = overCap > 0 ? ` 其余的放不下：Maglev 最多保留 ${groupDigits(cap)} 个。` : '';
      return head + dup + rest + (fileLimit > 0 ? bookmarkCopy.importResult.fileTooLong(fileLimit) : '');
    },
  },
  exportResult: {
    saved: (count: number) => `Saved ${groupDigits(count)} ${count === 1 ? 'bookmark' : 'bookmarks'}.`,
    folder: "无法保存文件。请重新选择文件夹。",
    downloadRoot: "Android 不允许应用直接保存到 Download。请在其中选择或新建一个文件夹，例如 Download/Maglev。",
    picker: "Maglev 无法打开文件夹选择器。",
    pickFolder: '重新选择文件夹',
  },
  folders: {
    heading: '文件夹',
    none: '无文件夹',
    newFolder: '新建文件夹',
    nameLabel: '文件夹名称',
    create: '创建文件夹',
    rename: '重命名',
    renameTitle: '重命名文件夹',
    remove: '删除文件夹',
    removeSubtitle: '其中的书签会保留，移到文件夹外。',
    exists: '已存在同名文件夹。',
    full: "无法再添加文件夹。请先删除一个。",
    pages: (n: number) => (n === 1 ? '1 page' : `${groupDigits(n)} 个页面`),
    moreLabel: (name: string) => `文件夹 ${name} 的选项`,
    rowLabel: (name: string, n: number) => `Folder ${name}, ${n === 1 ? '1 page' : `${groupDigits(n)} 个页面`}`,
    empty: { title: '此文件夹为空', body: '长按书签，然后选择移到。' },
    deleted: (name: string) => `已删除文件夹 ${name}。`,
  },
  select: {
    row: '选择',
    hint: '打开页面。长按可选择。',
    count: (n: number) => `已选择 ${groupDigits(n)} 项`,
    moveTo: '移动到…',
    moveTitle: '移到',
    remove: 'Remove',
    moved: (n: number, folder: string) => `已移动 ${n === 1 ? '1 个书签' : `${groupDigits(n)} 个书签`} ${folder ? `到 ${folder}` : '到文件夹外'}。`,
    removed: (n: number) => (n === 1 ? 'Removed 1 bookmark.' : `已移除 ${groupDigits(n)} 个书签。`),
  },
  notices: {
    chooseFolder: '选择文件夹',
    added: '已添加书签。',
    exists: '已在你的书签中。',
    full: '书签已满。请先移除一个。',
    invalid: "只有网页可以加入书签。",
    removed: (title: string) => `Removed ${title}.`,
    undo: 'Undo',
  },
} as const;
