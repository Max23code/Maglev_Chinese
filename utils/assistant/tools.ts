// Tool definitions and argument validation for the assistant.
// The model sees OpenAI-style function definitions from TOOLS. Every call it makes goes through validateArgs,
// which checks the arguments against the schema in code, resolves session handles (r1, t1) to real ids, and
// rejects anything else. Pure TypeScript: no React, no React Native, no engine imports.
//
// Validation is hand-written and covers only the JSON Schema subset used here (object, array, string, integer,
// number, boolean, enum, length, range, pattern, uniqueItems). Every object is closed: unknown keys are rejected
// whether or not the schema says additionalProperties:false. Anthropic's compat layer ignores `strict`, so this
// check is required anyway.

import type { HandleKind, HandleRegistry } from './handles.ts';
import { normalizeLanguage } from './releaseName.ts';
import { QUERY_MAX, sanitizeText } from './sanitize.ts';

/** The subset of JSON Schema used for tool parameters. */
export interface JsonSchema {
  type?: 'object' | 'array' | 'string' | 'integer' | 'number' | 'boolean';
  description?: string;
  properties?: Record<string, JsonSchema>;
  required?: string[];
  additionalProperties?: boolean;
  items?: JsonSchema;
  enum?: readonly (string | number | boolean)[];
  minLength?: number;
  maxLength?: number;
  pattern?: string;
  minimum?: number;
  maximum?: number;
  minItems?: number;
  maxItems?: number;
  uniqueItems?: boolean;
  default?: string | number | boolean;
}

export interface ToolDef {
  type: 'function';
  function: { name: string; description: string; parameters: JsonSchema };
}

export type ValidateResult =
  | { ok: true; args: Record<string, unknown>; /** Plain-English remarks about what was fixed or ignored, for the tool result. */ notes?: string[] }
  | { ok: false; error: { code: 'bad_args' | 'unknown_tool'; message: string } };

/** The read tools the model sees. Few tools, because free models call many tools badly. */
const READ_TOOL_NAMES = ['search_torrents', 'browse_torrents', 'get_result_details', 'list_transfers', 'ask_user', 'open_screen'] as const;

const PROPOSAL_TOOL_NAMES = ['propose_add', 'propose_change', 'watch_title'] as const;

/**
 * Tools the model no longer sees. The runner still builds its cards and answers from the same code, and
 * validateArgs(..., internal = true) still accepts them, so propose_change and list_transfers reuse them.
 */
const LEGACY_TOOL_NAMES = [
  'parse_release_name',
  'get_free_space',
  'get_transfer_details',
  'explain_error',
  'propose_select_files',
  'propose_pause_resume',
  'propose_remove_files',
  'propose_delete',
  'propose_plan',
] as const;

type ExposedToolName = (typeof READ_TOOL_NAMES)[number] | (typeof PROPOSAL_TOOL_NAMES)[number];
type LegacyToolName = (typeof LEGACY_TOOL_NAMES)[number];
type ToolName = ExposedToolName | LegacyToolName;

/** Names of the read tools (run locally, return data). */
export const READ_TOOLS: ReadonlySet<string> = new Set<string>(READ_TOOL_NAMES);
/** Names of the proposal tools (create a card; nothing runs until the user confirms). */
export const PROPOSAL_TOOLS: ReadonlySet<string> = new Set<string>(PROPOSAL_TOOL_NAMES);

/**
 * Tools a plan step may use. No plan inside a plan, and no destructive step: propose_delete and
 * propose_remove_files always get their own card.
 */
const PLAN_STEP_TOOL_NAMES = ['propose_add', 'propose_select_files', 'propose_pause_resume'] as const;

/** Destructive proposal tools. The turn machine allows at most one such card per turn. */
export const DESTRUCTIVE_TOOLS: ReadonlySet<string> = new Set<string>(['propose_delete', 'propose_remove_files']);

/** Max steps in one plan. */
const PLAN_MAX_STEPS = 6;

/** Handle fields and the kind of real id they stand for. Any other field is a plain value. */
const HANDLE_FIELD_KIND: Readonly<Record<string, HandleKind>> = {
  result_id: 'result',
  transfer_id: 'transfer',
};

const RESULT_ID: JsonSchema = {
  type: 'string',
  pattern: '^r[0-9]+$',
  description: '来自 search_torrents 或 browse_torrents 的结果 id，例如 r1。',
};
const TRANSFER_ID: JsonSchema = {
  type: 'string',
  pattern: '^t[0-9]+$',
  description: '来自 list_transfers 的下载 id，例如 t1。',
};
const FILE_INDEX: JsonSchema = { type: 'integer', minimum: 0 };
const FILE_INDEX_LIST = (maxItems: number, description?: string): JsonSchema => ({
  type: 'array',
  items: FILE_INDEX,
  maxItems,
  uniqueItems: true,
  description,
});
const REASON: JsonSchema = { type: 'string', maxLength: 200, description: '给用户的一句简单话。' };

// ---- Read tools ----

const SEARCH_TORRENTS: JsonSchema = {
  type: 'object',
  properties: {
    query: { type: 'string', minLength: 2, maxLength: QUERY_MAX, description: '只填标题。仅当用户给出了年份、季或集时才添加。' },
    category: {
      type: 'string',
      enum: ['all', 'movies', 'tv', 'anime', 'music', 'apps', 'games', 'books', 'other'],
      default: 'all',
    },
    profile: { type: 'string', enum: ['phone', 'tv', 'archive'], default: 'phone' },
    sort: { type: 'string', enum: ['best', 'seeders', 'newest'], default: 'best', description: 'newest 表示最新发布，seeders 表示最热门。' },
    max_size_gb: { type: 'number', minimum: 0.1, maximum: 200 },
    min_resolution: { type: 'integer', enum: [480, 720, 1080, 2160] },
    max_resolution: { type: 'integer', enum: [480, 720, 1080, 2160] },
    min_seeders: { type: 'integer', minimum: 0, maximum: 1000, default: 1 },
    include_cam: { type: 'boolean', default: false },
    runtime_min: { type: 'integer', minimum: 1, maximum: 600, description: '用户说了才填，以分钟计的时长。' },
    limit: { type: 'integer', minimum: 1, maximum: 8, default: 6 },
    audio_language: {
      type: 'string', maxLength: 30,
      description: '仅当用户指定时才填：音频语言，例如 hindi 或 "dual audio"。带有它的资源排在前列。',
    },
    subtitles: {
      type: 'string', maxLength: 30,
      description: '仅当用户要求字幕时才填："any" 或某个语言，例如 english。带有它的资源排在前列。',
    },
  },
  required: ['query'],
  additionalProperties: false,
};

/** Kinds, orders and periods browse_torrents takes (utils/search/browse.ts). */
const BROWSE_TORRENTS: JsonSchema = {
  type: 'object',
  properties: {
    kind: { type: 'string', enum: ['movies', 'tv', 'anime', 'books', 'games', 'music', 'apps'] },
    order: { type: 'string', enum: ['new', 'popular'], default: 'new', description: 'new 表示最新发布，popular 表示分享最多。' },
    period: { type: 'string', enum: ['day', 'week', 'month', 'year'], default: 'week' },
    limit: { type: 'integer', minimum: 1, maximum: 10, default: 6 },
  },
  required: ['kind'],
  additionalProperties: false,
};

const GET_RESULT_DETAILS: JsonSchema = {
  type: 'object',
  properties: {
    result_id: RESULT_ID,
    resolve_files: { type: 'boolean', default: true },
  },
  required: ['result_id'],
  additionalProperties: false,
};

const PARSE_RELEASE_NAME: JsonSchema = {
  type: 'object',
  properties: {
    names: {
      type: 'array',
      items: { type: 'string', maxLength: 200 },
      minItems: 1,
      maxItems: 10,
    },
  },
  required: ['names'],
  additionalProperties: false,
};

const GET_FREE_SPACE: JsonSchema = {
  type: 'object',
  properties: {},
  required: [],
  additionalProperties: false,
};

const GET_TRANSFER_DETAILS: JsonSchema = {
  type: 'object',
  properties: {
    transfer_id: TRANSFER_ID,
    include_files: { type: 'boolean', default: false },
  },
  required: ['transfer_id'],
  additionalProperties: false,
};

const EXPLAIN_ERROR: JsonSchema = {
  type: 'object',
  properties: { transfer_id: TRANSFER_ID },
  required: ['transfer_id'],
  additionalProperties: false,
};

// ---- Proposal tools. Each only creates a card. ----

const PROPOSE_ADD: JsonSchema = {
  type: 'object',
  properties: {
    result_id: RESULT_ID,
    file_indices: FILE_INDEX_LIST(500, '要获取的文件。省略则获取全部文件。'),
    first_indices: FILE_INDEX_LIST(50, '优先获取的文件。必须是 file_indices 的子集。'),
    sequential: { type: 'boolean', default: false, description: '按顺序下载，以便边下边看。' },
    reason: REASON,
  },
  required: ['result_id'],
  additionalProperties: false,
};

const PROPOSE_SELECT_FILES: JsonSchema = {
  type: 'object',
  properties: {
    transfer_id: TRANSFER_ID,
    include: FILE_INDEX_LIST(500, '继续下载的文件。'),
    skip: FILE_INDEX_LIST(500, '停止下载的文件。它们不会被删除。'),
    first: FILE_INDEX_LIST(500, '优先获取的文件。'),
    reason: REASON,
  },
  required: ['transfer_id', 'reason'],
  additionalProperties: false,
};

const PROPOSE_PAUSE_RESUME: JsonSchema = {
  type: 'object',
  properties: {
    transfer_id: TRANSFER_ID,
    action: { type: 'string', enum: ['pause', 'resume'] },
    reason: REASON,
  },
  required: ['transfer_id', 'action', 'reason'],
  additionalProperties: false,
};

const PROPOSE_REMOVE_FILES: JsonSchema = {
  type: 'object',
  properties: {
    transfer_id: TRANSFER_ID,
    file_indices: {
      ...FILE_INDEX_LIST(200, '要从手机删除的文件。仅限用户提到的文件。'),
      minItems: 1,
    },
    reason: REASON,
  },
  required: ['transfer_id', 'file_indices', 'reason'],
  additionalProperties: false,
};

const PROPOSE_DELETE: JsonSchema = {
  type: 'object',
  properties: {
    transfer_id: TRANSFER_ID,
    delete_files: { type: 'boolean', default: false, description: '同时从手机删除这些文件。' },
    reason: REASON,
  },
  required: ['transfer_id', 'reason'],
  additionalProperties: false,
};

const PROPOSE_TOOL_SCHEMAS: Record<'propose_add' | 'propose_select_files' | 'propose_pause_resume' | 'propose_remove_files' | 'propose_delete', JsonSchema> = {
  propose_add: PROPOSE_ADD,
  propose_select_files: PROPOSE_SELECT_FILES,
  propose_pause_resume: PROPOSE_PAUSE_RESUME,
  propose_remove_files: PROPOSE_REMOVE_FILES,
  propose_delete: PROPOSE_DELETE,
};

// A step's args are one closed object that lists every field any step tool uses. Which fields a given step
// may carry is then checked against that step tool's own schema in validateToolArgs (exact, with required).
const STEP_ARG_PROPERTIES: Record<string, JsonSchema> = {};
for (const name of PLAN_STEP_TOOL_NAMES) {
  const props = PROPOSE_TOOL_SCHEMAS[name as keyof typeof PROPOSE_TOOL_SCHEMAS].properties ?? {};
  for (const [key, schema] of Object.entries(props)) {
    if (!hasOwn(STEP_ARG_PROPERTIES, key)) STEP_ARG_PROPERTIES[key] = schema;
  }
}

const PROPOSE_PLAN: JsonSchema = {
  type: 'object',
  properties: {
    steps: {
      type: 'array',
      minItems: 1,
      maxItems: PLAN_MAX_STEPS,
      items: {
        type: 'object',
        properties: {
          tool: { type: 'string', enum: [...PLAN_STEP_TOOL_NAMES] },
          args: { type: 'object', properties: STEP_ARG_PROPERTIES, required: [], additionalProperties: false },
        },
        required: ['tool', 'args'],
        additionalProperties: false,
      },
      description: '最多 6 个步骤，一次确认后按顺序运行。',
    },
    reason: { type: 'string', maxLength: 200, description: '给用户的一句简单话。' },
  },
  required: ['steps', 'reason'],
  additionalProperties: false,
};

const LIST_TRANSFERS_V2: JsonSchema = {
  type: 'object',
  properties: {
    filter: { type: 'string', enum: ['all', 'active', 'paused', 'error', 'finished'], default: 'all', description: '要列出哪些下载。' },
    transfer_id: { ...TRANSFER_ID, description: '单个下载，例如 t1。返回它的文件、状态以及问题的修复方法。' },
  },
  required: [],
  additionalProperties: false,
};

const PROPOSE_CHANGE: JsonSchema = {
  type: 'object',
  properties: {
    transfer_id: TRANSFER_ID,
    action: {
      type: 'string',
      enum: ['pause', 'resume', 'select_files', 'remove_files', 'delete'],
      description: 'select_files 只保留 file_indices。remove_files 从手机删除 file_indices。delete 移除该下载。',
    },
    file_indices: { ...FILE_INDEX_LIST(500, '来自 list_transfers 的文件编号。仅用于 select_files 和 remove_files。'), minItems: 1 },
    delete_files: { type: 'boolean', default: false, description: '仅用于 delete：同时从手机删除文件。' },
    reason: REASON,
  },
  required: ['transfer_id', 'action'],
  additionalProperties: false,
};

const WATCH_TITLE: JsonSchema = {
  type: 'object',
  properties: {
    query: { type: 'string', minLength: 2, maxLength: QUERY_MAX, description: '只填标题。' },
    category: {
      type: 'string',
      enum: ['all', 'movies', 'tv', 'anime', 'music', 'apps', 'games', 'books', 'other'],
      default: 'all',
    },
    min_resolution: { type: 'integer', enum: [480, 720, 1080, 2160] },
    max_size_gb: { type: 'number', minimum: 0.1, maximum: 200 },
    reason: REASON,
  },
  required: ['query'],
  additionalProperties: false,
};

const ASK_USER: JsonSchema = {
  type: 'object',
  properties: {
    question: { type: 'string', minLength: 3, maxLength: 160, description: '一个简短的问题。' },
    options: {
      type: 'array',
      items: { type: 'string', minLength: 1, maxLength: 40 },
      minItems: 2,
      maxItems: 5,
      uniqueItems: true,
      description: '2 到 5 个用户可点击的简短答案。',
    },
  },
  required: ['question', 'options'],
  additionalProperties: false,
};

const OPEN_SCREEN: JsonSchema = {
  type: 'object',
  properties: {
    screen: { type: 'string', enum: ['transfers', 'transfer', 'search', 'add_download', 'settings'] },
    filter: { type: 'string', enum: ['all', 'downloading', 'paused', 'done', 'errors'], description: '仅用于 transfers。' },
    transfer_id: { ...TRANSFER_ID, description: '仅用于 transfer：要打开的下载，例如 t1。' },
    query: { type: 'string', minLength: 1, maxLength: QUERY_MAX, description: '仅用于 search：要搜索什么。' },
    section: {
      type: 'string',
      enum: ['storage', 'network', 'assistant', 'search_providers', 'schedule', 'speed', 'downloads', 'notifications'],
      description: '仅用于 settings：设置中的哪一部分。',
    },
  },
  required: ['screen'],
  additionalProperties: false,
};

const PARAMETERS: Record<ToolName, JsonSchema> = {
  search_torrents: SEARCH_TORRENTS,
  browse_torrents: BROWSE_TORRENTS,
  get_result_details: GET_RESULT_DETAILS,
  parse_release_name: PARSE_RELEASE_NAME,
  get_free_space: GET_FREE_SPACE,
  get_transfer_details: GET_TRANSFER_DETAILS,
  explain_error: EXPLAIN_ERROR,
  list_transfers: LIST_TRANSFERS_V2,
  propose_change: PROPOSE_CHANGE,
  watch_title: WATCH_TITLE,
  ask_user: ASK_USER,
  open_screen: OPEN_SCREEN,
  ...PROPOSE_TOOL_SCHEMAS,
  propose_plan: PROPOSE_PLAN,
};

// Short, plain English. Nothing here may mention adult content.
const DESCRIPTIONS: Record<ToolName, string> = {
  search_torrents:
    '在已启用的源中搜索种子。返回最佳匹配，含体积、分享情况、已知的上传时间以及空间检查。只填标题。仅当用户给出了年份、季或集时才添加。',
  browse_torrents:
    '列出某类内容中最新的或热门的项目，不带标题。用于“最新、新的、最近、热门、趋势、最多请求”这类请求。如果还有别的词剩下，那就是标题：改用 search_torrents。',
  get_result_details:
    '查看某个搜索结果的内部：它的文件、文件安全检查以及空间检查。较慢。提议结果前先调用它。',
  parse_release_name:
    '逐项解释发布名称：来源、分辨率、编码、HDR、音频和标记。用于用户粘贴或询问的名称。',
  get_free_space:
    '下载文件夹的可用空间、已预留给未完成下载的空间，以及剩余空间。',
  list_transfers:
    "用户的下载，含状态、通俗的问题说明、修复方法和可用空间。传入 transfer_id 可查看单个下载的文件和详情。",
  get_transfer_details:
    '单个下载的详情：进度、连接数，以及可选的带大小的文件列表。',
  explain_error:
    '用通俗的话说明下载为什么卡住、暂停或失败，并附上应用提供的修复方法。猜测之前先用它。',
  propose_change:
    '提议对某个下载做更改：pause、resume、select_files、remove_files 或 delete。用户点“确认”前不会有任何改变。',
  watch_title:
    '提议监控某个标题。Maglev 会在后台检查，出现新匹配时通知你。用户点“确认”前不会开始。',
  ask_user:
    '请用户选一个选项。显示可点击的答案。用它代替在文本里提问。然后停下等待。',
  open_screen:
    '提供一个打开应用内界面的按钮：传输列表、某个下载、搜索、添加下载或某个设置分区。用户点击前不会打开。',
  propose_add:
    '提议添加某个搜索结果。用户点“确认”前不会添加。先调用 get_result_details。',
  propose_select_files:
    '提议某个下载要保留哪些文件。跳过的文件不会下载。用户点“确认”前不会有任何改变。',
  propose_pause_resume:
    '提议暂停或继续某个下载。用户点“确认”前不会有任何改变。',
  propose_remove_files:
    '提议从手机删除某个下载的部分文件。此操作无法撤销。只使用用户提到的文件。',
  propose_delete:
    '提议移除整个下载。除非 delete_files 为 true，否则文件会保留在手机上。用户点“确认”前不会有任何改变。',
  propose_plan:
    '提议最多 6 个要一起确认的独立步骤：添加、选择文件、暂停或继续。步骤不能引用前面步骤创建的下载。',
};

/** OpenAI-compatible function definitions for every read and proposal tool. */
export const TOOLS: ToolDef[] = [
  ...READ_TOOL_NAMES.map((name) => toolDef(name)),
  ...PROPOSAL_TOOL_NAMES.map((name) => toolDef(name)),
];

function toolDef(name: ToolName): ToolDef {
  return {
    type: 'function',
    function: { name, description: DESCRIPTIONS[name], parameters: PARAMETERS[name] },
  };
}

// ---- Generated summaries: the system prompt's "Your tools" list and the describe_tools result ----

/** One argument of a tool, read from its schema. */
export interface ToolArgInfo {
  name: string;
  type: string;
  required: boolean;
  /** Allowed values of an enum. */
  values?: Array<string | number | boolean>;
  default?: string | number | boolean;
  /** Range or length limits, e.g. "1 to 8". */
  limits?: string;
  description?: string;
}

export interface ToolInfo {
  name: string;
  kind: 'read' | 'propose';
  description: string;
  args: ToolArgInfo[];
}

function argType(schema: JsonSchema): string {
  if (schema.type === 'array') return `${schema.items ? argType(schema.items) : 'values'} 的列表`;
  return schema.type ?? 'value';
}

function argLimits(schema: JsonSchema): string | undefined {
  if (schema.minimum !== undefined || schema.maximum !== undefined) return `${schema.minimum ?? ''} to ${schema.maximum ?? ''}`.trim();
  if (schema.maxItems !== undefined) return `最多 ${schema.maxItems} 项`;
  if (schema.maxLength !== undefined) return `最多 ${schema.maxLength} 个字符`;
  return undefined;
}

function argsOf(name: ToolName): ToolArgInfo[] {
  const schema = PARAMETERS[name];
  const required = new Set(schema.required ?? []);
  return Object.entries(schema.properties ?? {}).map(([key, p]) => {
    const info: ToolArgInfo = { name: key, type: argType(p), required: required.has(key) };
    if (p.enum) info.values = [...p.enum];
    if (p.default !== undefined) info.default = p.default;
    const limits = argLimits(p);
    if (limits) info.limits = limits;
    if (p.description) info.description = p.description;
    return info;
  });
}

/** Every tool, or the one named, with its full description and argument summary. Generated from the same schemas the model sees. */
function describeTools(name?: string): { tools: ToolInfo[] } {
  const names: ExposedToolName[] = [...READ_TOOL_NAMES, ...PROPOSAL_TOOL_NAMES];
  const pick = name === undefined ? names : names.filter((n) => n === name);
  return {
    tools: pick.map((n) => ({
      name: n,
      kind: READ_TOOLS.has(n) ? 'read' : 'propose',
      description: DESCRIPTIONS[n],
      args: argsOf(n),
    })),
  };
}

/** Enums longer than this are not spelled out in the overview line. */
const OVERVIEW_ENUM_MAX = 5;
/** Arguments shown per line in the overview. */
const OVERVIEW_ARGS_MAX = 6;

/**
 * "Your tools" for the system prompt: one line per tool, name, plain purpose and key arguments. Generated from
 * the tool definitions so it cannot drift. Internal ids and the free-text `reason` are left out.
 */
export function toolsOverview(): string {
  return describeTools()
    .tools.map((t) => {
      const purpose = t.description.split(/(?<=\.)\s/)[0].replace(/\.$/, '');
      const shown = t.args.filter((a) => a.name !== 'reason' && a.name !== 'steps' && !/_id$/.test(a.name));
      const parts = shown.slice(0, OVERVIEW_ARGS_MAX).map((a) =>
        a.values && a.values.length <= OVERVIEW_ENUM_MAX ? `${a.name} ${a.values.join('|')}` : a.name,
      );
      if (t.name === 'propose_plan') parts.unshift('steps');
      const more = shown.length > OVERVIEW_ARGS_MAX ? ', ...' : '';
      return `- ${t.name}: ${purpose}${parts.length > 0 ? ` (${parts.join(', ')}${more})` : ''}`;
    })
    .join('\n');
}

/**
 * Validate a tool call from the model. `rawArgs` is the parsed object or the JSON string the provider sent.
 * On success `args` holds the same fields, with handle fields replaced by the real ids from `registry`.
 * Errors carry plain English and never echo a real id or a hash.
 */
export function validateArgs(name: string, rawArgs: unknown, registry: HandleRegistry, internal = false): ValidateResult {
  const known = internal ? isToolName(name) : isExposedToolName(name);
  if (!known) {
    return { ok: false, error: { code: 'unknown_tool', message: '没有该名称的工具。' } };
  }
  let input: unknown = rawArgs;
  if (typeof input === 'string') {
    try {
      input = JSON.parse(input);
    } catch {
      return bad('参数不是合法的 JSON。');
    }
  }
  if (!isPlainObject(input)) return bad('参数必须是 JSON 对象。');
  return validateToolArgs(name as ToolName, input, registry);
}

function validateToolArgs(name: ToolName, input: Record<string, unknown>, registry: HandleRegistry): ValidateResult {
  const dropped: string[] = [];
  input = applyAliases(name, input);
  if (name === 'search_torrents') input = coerceLanguageArgs(input);
  input = normalizeNode(PARAMETERS[name], input, '', dropped) as Record<string, unknown>;
  const schemaError = checkNode(PARAMETERS[name], input, 'arguments');
  if (schemaError) return bad(schemaError);

  const notes = dropped.length === 0 ? undefined : [ignoredNote(dropped)];
  if (name === 'propose_plan') return withNotes(validatePlan(input, registry), notes);

  const args: Record<string, unknown> = { ...input };
  for (const field of Object.keys(HANDLE_FIELD_KIND)) {
    if (!hasOwn(args, field)) continue;
    const kind = HANDLE_FIELD_KIND[field];
    const real = registry.resolve(args[field], kind);
    if (real === null) return bad(unknownHandleMessage(field, kind));
    args[field] = real;
  }

  const crossError = crossFieldError(name, args);
  if (crossError) return bad(crossError);
  return notes ? { ok: true, args, notes } : { ok: true, args };
}

function withNotes(r: ValidateResult, notes: string[] | undefined): ValidateResult {
  if (!r.ok || !notes) return r;
  return { ...r, notes: [...(r.notes ?? []), ...notes] };
}

function ignoredNote(keys: string[]): string {
  const shown = [...new Set(keys)].slice(0, 3).join(', ');
  return `已忽略未知字段${new Set(keys).size === 1 ? '' : 's'} ${shown}。`;
}

// ---- Lenient input: small free models send slightly wrong shapes. Fix what is unambiguous, reject the rest. ----

const CATEGORY_SYNONYMS: Record<string, string> = {
  movie: 'movies', film: 'movies', films: 'movies', cinema: 'movies',
  show: 'tv', shows: 'tv', series: 'tv', 'tv show': 'tv', 'tv shows': 'tv', 'tv series': 'tv', television: 'tv',
  song: 'music', songs: 'music', album: 'music', albums: 'music',
  book: 'books', ebook: 'books', ebooks: 'books',
  game: 'games',
  app: 'apps', software: 'apps', application: 'apps', applications: 'apps',
};

const ENUM_SYNONYMS: Record<string, Record<string, string>> = {
  category: CATEGORY_SYNONYMS,
  sort: {
    popular: 'seeders', seeds: 'seeders', seeder: 'seeders', seeded: 'seeders', 'most seeded': 'seeders', 'most popular': 'seeders',
    latest: 'newest', new: 'newest', recent: 'newest', newer: 'newest', date: 'newest',
    relevance: 'best', relevant: 'best', default: 'best',
  },
  // browse_torrents
  kind: {
    ...CATEGORY_SYNONYMS,
    episodes: 'tv', episode: 'tv', animes: 'anime', cartoon: 'anime', cartoons: 'anime',
    audiobook: 'books', audiobooks: 'books', comic: 'books', comics: 'books', program: 'apps', programs: 'apps',
  },
  order: {
    latest: 'new', newest: 'new', recent: 'new', newer: 'new', fresh: 'new', date: 'new', 'date added': 'new', released: 'new',
    trending: 'popular', top: 'popular', best: 'popular', hot: 'popular', seeders: 'popular', seeds: 'popular', seeded: 'popular',
    'most popular': 'popular', 'most seeded': 'popular', 'most shared': 'popular', sharing: 'popular',
  },
  period: {
    today: 'day', daily: 'day', '24h': 'day', '24 hours': 'day', 'last 24 hours': 'day', 'this day': 'day', tonight: 'day',
    'this week': 'week', weekly: 'week', '7 days': 'week', 'last week': 'week', 'last 7 days': 'week',
    'this month': 'month', monthly: 'month', '30 days': 'month', 'last month': 'month', 'last 30 days': 'month',
    'this year': 'year', yearly: 'year', annual: 'year', 'last year': 'year', '12 months': 'year',
  },
};

/** Field names small models use for another tool's argument, per tool: renamed when the real field is absent. */
const FIELD_ALIASES: Partial<Record<string, Record<string, string>>> = {
  search_torrents: {
    language: 'audio_language', audio: 'audio_language', lang: 'audio_language', audio_lang: 'audio_language', dub: 'audio_language',
    subtitle: 'subtitles', subs: 'subtitles', sub: 'subtitles', subtitle_language: 'subtitles', subtitles_language: 'subtitles',
  },
  browse_torrents: { category: 'kind', type: 'kind', sort: 'order', order_by: 'order', time: 'period', window: 'period', range: 'period', timeframe: 'period' },
};

function applyAliases(name: string, input: Record<string, unknown>): Record<string, unknown> {
  const aliases = FIELD_ALIASES[name];
  if (!aliases) return input;
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(input)) {
    const to = hasOwn(aliases, k) ? aliases[k] : undefined;
    if (to !== undefined && !hasOwn(input, to) && !hasOwn(out, to)) out[to] = v;
    else if (!hasOwn(out, k)) out[k] = v;
  }
  return out;
}

/** Values that mean "no subtitles wanted" or "any subtitles". */
const SUBS_OFF = new Set(['false', 'no', 'none', 'off', 'n', '0', '']);
const SUBS_ANY = new Set(['true', 'yes', 'y', 'any', 'on', '1', 'subs', 'sub', 'subtitles', 'subtitle', 'subbed', '带字幕']);

/**
 * search_torrents: audio_language and subtitles arrive as booleans, lists or loose text. A list keeps its first
 * entry; audio text goes through normalizeLanguage ("Hin" → "hindi", "dual audio" → "multi"); subtitles true or
 * "yes" become "any", false or "no" drop the field. Anything else is left for checkNode to reject.
 */
function coerceLanguageArgs(input: Record<string, unknown>): Record<string, unknown> {
  const out = { ...input };
  const first = (v: unknown): unknown => (Array.isArray(v) ? v.find((x) => typeof x === 'string' || typeof x === 'boolean') : v);
  if (hasOwn(out, 'audio_language')) {
    const v = first(out.audio_language);
    if (v === null || v === undefined || v === false || (typeof v === 'string' && v.trim() === '')) delete out.audio_language;
    else if (typeof v === 'string') {
      const lang = normalizeLanguage(v);
      if (lang === null) delete out.audio_language;
      else out.audio_language = lang;
    }
  }
  if (hasOwn(out, 'subtitles')) {
    const v = first(out.subtitles);
    if (v === true) out.subtitles = 'any';
    else if (v === false || v === null || v === undefined) delete out.subtitles;
    else if (typeof v === 'string') {
      const t = v.trim().toLowerCase();
      if (SUBS_OFF.has(t)) delete out.subtitles;
      else if (SUBS_ANY.has(t)) out.subtitles = 'any';
      else {
        const lang = normalizeLanguage(t);
        if (lang === null) delete out.subtitles;
        else out.subtitles = lang === 'multi' ? 'any' : lang;
      }
    }
  }
  return out;
}

/** "1080", "1080p", "5", "5 GB", "90 min" → a number. Other units (MB, TB) are not guessed. */
function coerceNumber(value: string, schema: JsonSchema): number | string {
  const v = value.trim();
  if (schema.enum?.includes(2160) && /^4k$/i.test(v)) return 2160;
  const m = /^(-?\d+(?:\.\d+)?)\s*(?:p|gb|g|mins?|m)?$/i.exec(v);
  return m ? Number(m[1]) : value;
}

/**
 * Copies `value` with the safe fixes applied: numeric strings to numbers, "true"/"false" to booleans, enum text
 * case-folded and mapped from near-synonyms, null optionals dropped, unknown keys dropped (their names go to `dropped`).
 * Anything it cannot fix is returned as it was, and checkNode rejects it.
 */
function normalizeNode(schema: JsonSchema, value: unknown, name: string, dropped: string[]): unknown {
  switch (schema.type) {
    case 'object': {
      if (!isPlainObject(value)) return value;
      const props = schema.properties ?? {};
      const out: Record<string, unknown> = {};
      for (const key of Object.keys(value)) {
        if (!hasOwn(props, key)) {
          dropped.push(sanitizeText(key, 40));
          continue;
        }
        if (value[key] === null && !(schema.required ?? []).includes(key)) continue;
        out[key] = normalizeNode(props[key], value[key], key, dropped);
      }
      return out;
    }
    case 'array':
      return Array.isArray(value) && schema.items ? value.map((v) => normalizeNode(schema.items as JsonSchema, v, name, dropped)) : value;
    case 'integer':
    case 'number':
      return typeof value === 'string' ? coerceNumber(value, schema) : value;
    case 'boolean': {
      if (typeof value !== 'string') return value;
      const v = value.trim().toLowerCase();
      return v === 'true' ? true : v === 'false' ? false : value;
    }
    case 'string': {
      if (typeof value !== 'string' || !schema.enum) return value;
      const v = value.trim().toLowerCase();
      const hit = schema.enum.find((e) => typeof e === 'string' && e.toLowerCase() === v);
      if (hit !== undefined) return hit;
      const mapped = hasOwn(ENUM_SYNONYMS, name) ? ENUM_SYNONYMS[name][v] : undefined;
      return mapped !== undefined && schema.enum.includes(mapped) ? mapped : value;
    }
    default:
      return value;
  }
}

function validatePlan(input: Record<string, unknown>, registry: HandleRegistry): ValidateResult {
  const steps = input.steps as Array<{ tool: string; args: Record<string, unknown> }>;
  // The schema enum already limits step tools; this guards direct callers of validateToolArgs too.
  const resolved: Array<{ tool: string; args: Record<string, unknown> }> = [];
  const notes: string[] = [];
  for (let i = 0; i < steps.length; i++) {
    const step = steps[i];
    if (!(PLAN_STEP_TOOL_NAMES as readonly string[]).includes(step.tool)) {
      return bad(`步骤 ${i + 1}：计划只能添加、选择文件或暂停/继续。`);
    }
    const result = validateToolArgs(step.tool as ToolName, step.args, registry);
    if (!result.ok) return bad(`Step ${i + 1}: ${result.error.message}`);
    resolved.push({ tool: step.tool, args: result.args });
    for (const n of result.notes ?? []) if (!notes.includes(n)) notes.push(n);
  }
  return notes.length > 0 ? { ok: true, args: { reason: input.reason, steps: resolved }, notes } : { ok: true, args: { reason: input.reason, steps: resolved } };
}

/** Checks that need more than one field. Runs after handles are resolved. */
function crossFieldError(name: ToolName, args: Record<string, unknown>): string | null {
  switch (name) {
    case 'search_torrents': {
      const min = args.min_resolution as number | undefined;
      const max = args.max_resolution as number | undefined;
      if (min !== undefined && max !== undefined && min > max) {
        return 'min_resolution 大于 max_resolution。';
      }
      return null;
    }
    case 'propose_add': {
      const first = args.first_indices as number[] | undefined;
      const all = args.file_indices as number[] | undefined;
      if (first && all && !first.every((i) => all.includes(i))) {
        return 'first_indices 必须是 file_indices 的子集。';
      }
      return null;
    }
    case 'propose_change': {
      const action = args.action as string;
      const files = args.file_indices as number[] | undefined;
      if ((action === 'select_files' || action === 'remove_files') && (!files || files.length === 0)) {
        return `${action} 需要 file_indices：带 transfer_id 从 list_transfers 获取的文件编号。`;
      }
      if (action !== 'select_files' && action !== 'remove_files' && files !== undefined) {
        return 'file_indices 只能与 select_files 或 remove_files 一起使用。';
      }
      if (action !== 'delete' && args.delete_files !== undefined) return 'delete_files 只能与 delete 一起使用。';
      return null;
    }
    case 'open_screen': {
      const screen = args.screen as string;
      if (screen === 'transfer' && args.transfer_id === undefined) return 'screen 为 transfer 时需要 transfer_id，例如 t1。';
      if (screen !== 'transfer' && args.transfer_id !== undefined) return 'transfer_id 只能与 screen transfer 一起使用。';
      if (screen !== 'transfers' && args.filter !== undefined) return 'filter 只能与 screen transfers 一起使用。';
      if (screen !== 'search' && args.query !== undefined) return 'query 只能与 screen search 一起使用。';
      if (screen !== 'settings' && args.section !== undefined) return 'section 只能与 screen settings 一起使用。';
      return null;
    }
    case 'propose_select_files': {
      const include = (args.include as number[] | undefined) ?? [];
      const skip = (args.skip as number[] | undefined) ?? [];
      if (include.length === 0 && skip.length === 0) return '至少给出一个要包含或跳过的文件。';
      if (include.some((i) => skip.includes(i))) return '同一个文件不能既包含又跳过。';
      return null;
    }
    default:
      return null;
  }
}

function unknownHandleMessage(field: string, kind: HandleKind): string {
  if (kind === 'result') return `${field} 不是本次对话中的搜索结果。请重新搜索。`;
  return `${field} 不是本次对话中的下载。请检查 list_transfers。`;
}

/**
 * Check one value against a schema node. Returns an error message or null.
 * `name` is the field name used in messages. It comes from our schemas, never from the model.
 */
function checkNode(schema: JsonSchema, value: unknown, name: string): string | null {
  if (schema.enum && !schema.enum.some((e) => e === value)) {
    return `${name} 必须是以下之一：${schema.enum.map((e) => String(e)).join(', ')}。`;
  }
  switch (schema.type) {
    case undefined:
      return null;
    case 'object': {
      if (!isPlainObject(value)) return `${name} 必须是对象。`;
      const props = schema.properties ?? {};
      for (const key of Object.keys(value)) {
        if (!hasOwn(props, key)) return `未知字段 "${sanitizeText(key, 40)}"。`;
      }
      for (const req of schema.required ?? []) {
        if (!hasOwn(value, req)) return `缺少字段 "${req}"。`;
      }
      for (const key of Object.keys(props)) {
        if (!hasOwn(value, key)) continue;
        const err = checkNode(props[key], value[key], key);
        if (err) return err;
      }
      return null;
    }
    case 'array': {
      if (!Array.isArray(value)) return `${name} 必须是列表。`;
      if (schema.minItems !== undefined && value.length < schema.minItems) {
        return `${name} 至少需要 ${schema.minItems} 项。`;
      }
      if (schema.maxItems !== undefined && value.length > schema.maxItems) {
        return `${name} 最多允许 ${schema.maxItems} 项。`;
      }
      if (schema.uniqueItems && new Set(value).size !== value.length) {
        return `${name} 列出了同一个值两次。`;
      }
      if (schema.items) {
        for (const item of value) {
          const err = checkNode(schema.items, item, name);
          if (err) return err;
        }
      }
      return null;
    }
    case 'string': {
      if (typeof value !== 'string') return `${name} 必须是文本。`;
      const length = Array.from(value).length;
      if (schema.minLength !== undefined && length < schema.minLength) return `${name} 太短了。`;
      if (schema.maxLength !== undefined && length > schema.maxLength) {
        return `${name} 太长了（最多 ${schema.maxLength} 个字符）。`;
      }
      if (schema.pattern !== undefined && !new RegExp(schema.pattern).test(value)) {
        if (hasOwn(HANDLE_FIELD_KIND, name)) {
          return `${name} 必须是本次对话中的 id，例如 ${name === 'result_id' ? 'r1' : 't1'}。`;
        }
        return `${name} 格式不正确。`;
      }
      return null;
    }
    case 'integer': {
      if (typeof value !== 'number' || !Number.isInteger(value)) return `${name} 必须是整数。`;
      return rangeError(schema, value, name);
    }
    case 'number': {
      if (typeof value !== 'number' || !Number.isFinite(value)) return `${name} 必须是数字。`;
      return rangeError(schema, value, name);
    }
    case 'boolean':
      return typeof value === 'boolean' ? null : `${name} 必须是 true 或 false。`;
  }
}

function rangeError(schema: JsonSchema, value: number, name: string): string | null {
  if (schema.minimum !== undefined && value < schema.minimum) return `${name} 小于 ${schema.minimum}。`;
  if (schema.maximum !== undefined && value > schema.maximum) return `${name} 大于 ${schema.maximum}。`;
  return null;
}

function bad(message: string): ValidateResult {
  return { ok: false, error: { code: 'bad_args', message } };
}

function isExposedToolName(name: string): name is ExposedToolName {
  return (READ_TOOL_NAMES as readonly string[]).includes(name) || (PROPOSAL_TOOL_NAMES as readonly string[]).includes(name);
}

function isToolName(name: string): name is ToolName {
  return hasOwn(PARAMETERS, name);
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function hasOwn(obj: object, key: string): boolean {
  return Object.prototype.hasOwnProperty.call(obj, key);
}
