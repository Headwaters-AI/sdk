/**
 * Types. Where the API's schema types a body, the type here is the generated
 * one (src/generated/openapi.ts, from https://api.headwaters.ai/openapi.json).
 * Where the schema leaves a body open, the type is written by hand from what
 * the route takes, and keeps an index signature so a field added later passes
 * through.
 */
import type {components, operations} from './generated/openapi.js'
import type {CausalState, CausalStateReport} from './causal.js'

type Schemas = components['schemas']
type QueryOf<Op extends keyof operations> = operations[Op] extends {parameters: {query?: infer Q}} ? NonNullable<Q> : never

// ---- generated ------------------------------------------------------------------------------

export type Face = Schemas['FaceObject']
export type FaceList = Schemas['FaceListResponse']
export type FaceCreateParams = Schemas['CreateFaceRequest']
export type FaceEditParams = Schemas['UpdateFaceRequest']
export type FaceListParams = QueryOf<'list_faces_v1_faces_get'>
export type FaceGetParams = QueryOf<'get_face_v1_faces__face_id__get'>
export type FaceNeighborsParams = QueryOf<'get_face_neighbors_v1_faces__face_id__neighbors_get'>
export type FaceUploadParams = QueryOf<'upload_face_source_file_v1_faces__face_id__upload_post'>
export type FaceShareResult = Schemas['ShareFaceResponse']
export type FacePublishResult = Schemas['PublishFaceResponse']
export type FaceLockResult = Schemas['LockFaceResponse']
export type FaceStats = Record<string, Schemas['ModelStatsEntry']>
export type UploadResult = Schemas['UploadDocumentResult'] | Schemas['UploadThreadResult']

export type CompileDocument = Schemas['CompileDocumentResponse']
export type CompileDocumentCreateParams = Schemas['CompileDocumentSubmitRequest']
export type CompileDocumentEditParams = Schemas['CompileDocumentEditRequest']
export type CompileDocumentMakeResult = Schemas['CompileDocumentPrepareResponse']
export type CompileStatus = Schemas['CompileStatusResponse']
export type CompileThread = Schemas['CompileThreadResponse']
export type CompileThreadFull = Schemas['CompileThreadGetResponse']
export type CompileThreadListItem = Schemas['CompileThreadListItem']
export type CompileThreadCreateParams = Schemas['CompileThreadStartRequest']
export type CompileThreadEditParams = Schemas['UpdateThreadRequest']
export type CompileThreadMakeResult = Schemas['CompileThreadMakeResponse']
export type CompileThreadMessage = Schemas['ThreadMessageInput']
export type CompileMakeParams = Schemas['CompileMakeRequest']

export type ModelList = Schemas['SupportedModelListResponse']
export type ModelListParams = QueryOf<'list_supported_models_v1_models_get'>

export type Me = Schemas['StandardResponse_MeResponse_']
export type AccountState = Schemas['AccountStateResponse']
export type Balance = Schemas['BalanceResponse']
export type Usage = Schemas['UsageQueryResponse']
export type UsageParams = QueryOf<'get_usage_query_v1_billing_usage_get'>

export type ApiKey = Schemas['APIKeyListResponse']
export type ApiKeyCreateParams = Schemas['CreateAPIKeyRequest']
export type ApiKeyCreated = Schemas['CreateAPIKeyResponse']
export type ApiKeyEditParams = Schemas['UpdateAPIKeyRequest']

/**
 * The decisions request: `input` (the situation, as text) and `questions`. The route reads
 * no state: to decide over one, send its text as `input` (`maestro.decide` with `stateId` does
 * this, and writes the decisions back as items).
 */
export type DecisionsRequest = Schemas['OpenAIDecisionsRequest'] & {
  /** A state and the parts of it the model reads; what is decided is written into its log. */
  causal_state?: CausalState
  [field: string]: unknown
}
/** The decisions answer, with what `maestro.decide` adds when it writes back to a state. */
export type DecisionsResponse = Schemas['OpenAIDecisionsResponse'] & {
  /** With a causal state: the ids (`dec_...`) of the decisions the server wrote, in question order. */
  decision_items?: string[]
  /** With a causal state: what the model read from it, and what the call wrote into its log. */
  causal_state?: CausalStateReport
  /** With `rank`: the candidates' weights as written, and the decision item that set them. */
  weigh?: {premise: string; kind: 'or'; written: boolean; decision?: string; weights: Record<string, number>}
  [field: string]: unknown
}
export type DecisionQuestion = Schemas['OpenAIDecisionQuestion']

// ---- states (the schema leaves these bodies open) ---------------------------------------------

/** `verified`, `refuted` or `open`; the older words are still taken. */
export type PremiseStatus = 'verified' | 'refuted' | 'open' | 'stated' | 'assumed' | 'unresolved' | 'invalidated' | 'chosen' | 'pruned' | 'retracted'

/** What a premise is: what is wanted, what must hold (the default), a fact (stated by an authority), or a check whose result settles it. */
export type PremiseKind = 'goal' | 'condition' | 'fact' | 'test'

/**
 * What a premise needs: a group `{and: [...]}` (all of them) or `{or: [...]}` (any one), whose
 * operands are premise keys, `{key, p}` or groups, to any depth; or the same as text, such as
 * `"a" & ("b" | "c")`.
 */
export type PremiseNeeds = string | {and: NeedsOperand[]} | {or: NeedsOperand[]}
export type NeedsOperand = string | {key: string; p?: number; decision?: string; why?: string} | {and: NeedsOperand[]} | {or: NeedsOperand[]}

/** A log item a premise was written from, by reference: nothing is copied. A read fills in its `type`. */
export interface ContextRef {
  /** The id of an item of the log: a message, a tool result, an option, a set of choices or a decision. */
  id: string
  type?: 'message' | 'said' | 'tool_result' | 'option' | 'choices' | 'decision'
  /** As a read returns it; not needed on a write. */
  why_id?: string
}

/** Free text a premise was written from: a paraphrase or a remark. */
export interface ContextNote {
  type: 'note'
  text: string
}

/**
 * What a premise was written from: `{id}` for an item of the log, `{type: 'note', text}` for free
 * text. A plain string (the older form) is sent typed: an id as `{id}`, anything else as a note.
 */
export type PremiseContext = ContextRef | ContextNote | string

/**
 * An input a premise reads: a premise key, or a decision, choices or option id of the
 * state; plain, or weighted.
 */
export type PremiseOn = string | {key: string; /** The input's weight, 0 to 1. */ p?: number; /** The decision item that set `p`. */ decision?: string; /** Why the edge holds. */ why?: string}

/** A premise to add: a node of a tree. One with no parent (`and` / `or`) is a root of its own. */
export interface PremiseItemInput {
  type?: 'premise'
  /** Its key: plain text, 1 to 120 characters, unique in the state. */
  key: string
  /** Its value: any JSON. */
  value: unknown
  /** What it means, in plain words. */
  description?: string
  /** What it is: goal, condition (the default), fact or test. Not with `role` or `origin`. */
  kind?: PremiseKind
  /** What it needs: a group of premise keys, or the same as text. */
  needs?: PremiseNeeds
  /** A test only: the keys of the premises it checks. */
  reads?: string[]
  /** What it was written from: log items by reference, and notes. */
  context?: PremiseContext[]
  /** Free text it was written from, kept in its `context` as `{type: 'note', text}`. */
  note?: string
  /** @deprecated The older name of `kind` (goal or test); sent as `kind` when it comes alone. */
  role?: 'goal' | 'test'
  status?: PremiseStatus
  /** @deprecated Use `kind` (fact for an authority's word). Who set it: authority, agent, tool or web (`human` is sent as authority). */
  origin?: 'authority' | 'human' | 'agent' | 'tool' | 'web'
  /** Its parent's key, as a sub-goal (AND). A premise has one parent. */
  and?: string
  /** Its parent's key, as a candidate (OR). A premise has one parent. */
  or?: string
  /** The inputs it reads (support, not a parent): keys, each plain or weighted. */
  on?: PremiseOn[]
  /** What it waits on: authority, environment, a test's key, or none (`human` is sent as authority). */
  await?: string
  /** An authority's words, stored once as a message and linked, or the id (`msg_...`) of one already in the log. */
  said?: string
  /** Who writes: a write into a branch another is tasked on is refused (409). */
  author?: string
  /** @deprecated The older name of `author`; sent as `author`. */
  as?: string
  /**
   * The weight of the edge from its parent, 0 to 1: under an `and` parent its importance,
   * under an `or` parent its probability (the reply's `warnings` says when an `or` parent's
   * children's `p` do not sum to 1).
   */
  p?: number
  /** The decision item that set `p`. */
  decision?: string
  /** Why the edge holds. */
  why?: string
  /** The resources working on it touches (a repo, a file): two that share one are not worked in parallel. */
  touches?: string[] | null
  /**
   * How long a verification of it holds, in seconds (1 to 31622400, 366 days). Once that long has
   * passed since it was last verified, it reads as `expired` and counts as not verified until it
   * is verified again. null (the default): it never expires.
   */
  ttl_seconds?: number | null
  [field: string]: unknown
}

/** A message: a user's words (`user`) or an agent's note (`assistant`), linked to premises by `about`. */
export interface MessageItemInput {
  type: 'message'
  /** Default user. */
  role?: 'user' | 'assistant'
  content: string | Array<{type: 'input_text' | 'output_text' | 'text'; text: string}>
  /** The premise keys it is about; it is shown with them. */
  about?: string | string[]
  author?: string
  /** @deprecated The older name of `author`. */
  as?: string
  [field: string]: unknown
}

/** A decision the client made, written back. It gets a `dec_...` id. */
export interface DecisionItemInput {
  type: 'decision'
  /** What was decided. */
  question: string
  /** The options it chose among. */
  options: string[]
  /** The option chosen: one of `options`. Stored as sent, never taken from `p`. */
  chosen?: string
  /** Each option's probability. */
  p?: Record<string, number>
  /** What it rests on: premise keys, decision, choices and option ids. When one is invalidated, it is too. */
  depends_on?: string[]
  why?: string
  /** What decided it, e.g. the model string sent to /v1/decisions. */
  model?: string
  /** The client's own bookkeeping, such as a yes or no check it asks of itself: it stays in the log, and a model that reads the log is never shown it. */
  gate?: boolean
  author?: string
  /** @deprecated The older name of `author`. */
  as?: string
  [field: string]: unknown
}

/** Options the client was given, written back. It gets a `cho_...` id, and each option an `opt_...` id. */
export interface ChoicesItemInput {
  type: 'choices'
  question?: string
  options: Array<string | {name: string; description?: string}>
  /** The premise keys the options are for. */
  about?: string | string[]
  depends_on?: string[]
  /** What proposed them, e.g. the model string sent to /v1/choices. */
  model?: string
  author?: string
  /** @deprecated The older name of `author`. */
  as?: string
  [field: string]: unknown
}

/** One item to add: POST /v1/states/{id}/items. */
export type ItemInput = PremiseItemInput | MessageItemInput | DecisionItemInput | ChoicesItemInput

/** A partial update of one premise: PATCH /v1/states/{id}/items/{key}. Only premises are edited. */
export interface PremiseEdit {
  value?: unknown
  /** A new key: its edges, tasks and messages follow. */
  to?: string
  /** A new key, as `to` says it. */
  key?: string
  /** What it is: goal, condition, fact or test. Not with `role` or `origin`. */
  kind?: PremiseKind
  /** What it needs: a group of premise keys, or the same as text. */
  needs?: PremiseNeeds
  /** Replaces the premises a test checks. */
  reads?: string[]
  /** What it was changed from: log items by reference, and notes. */
  context?: PremiseContext[]
  /** Free text it was changed from, kept in its `context` as `{type: 'note', text}`. */
  note?: string
  /** Whether its refinement is complete: true, false, or null to clear it. */
  complete?: boolean | null
  status?: PremiseStatus
  description?: string
  /** What it waits on: authority, environment, a test's key, or none (`human` is sent as authority). */
  await?: string
  /** A test's run: the candidate it ran on. */
  tested?: string
  /** A test's run: what it showed, a message linked to the test. */
  evidence?: string
  /** Replaces its inputs. */
  on?: PremiseOn[]
  /** Whether its children are enough: an AND premise marked incomplete is never proved. */
  refinement?: 'complete' | 'incomplete' | null
  /** Which path set the refinement; without it, it was set by hand. */
  refined_by?: 'refine' | 'choices'
  /** An authority's words behind this change, or the id (`msg_...`) of one already in the log. */
  said?: string
  /** Who writes. */
  author?: string
  /** @deprecated The older name of `author`; sent as `author`. */
  as?: string
  /** Switches every child of this premise to that operator at once. */
  op?: 'and' | 'or'
  /** A parent's key: moves it there, off the parent it had, as a sub-goal. */
  and?: string
  /** A parent's key: moves it there, off the parent it had, as a candidate. */
  or?: string
  /** A new weight for the edge from its parent. */
  p?: number
  /** The decision item that set `p`. */
  decision?: string
  /** Why the edge holds. */
  why?: string
  /** @deprecated The older name of `kind`: goal or test; null makes it a fact. */
  role?: 'goal' | 'test' | null
  /** @deprecated Use `kind`. Who set it; null clears it (`human` is sent as authority). */
  origin?: 'authority' | 'human' | 'agent' | 'tool' | 'web' | null
  /** The resources working on it touches; null clears it. */
  touches?: string[] | null
  /** How long a verification of it holds, in seconds (1 to 31622400); null clears it (never expires). */
  ttl_seconds?: number | null
  [field: string]: unknown
}

/** A premise, as GET /items with format json shows it (the older shape that route keeps for now). */
export interface PremiseItem {
  type: 'premise'
  key: string
  value?: unknown
  description?: string | null
  role?: 'goal' | 'test' | null
  origin?: string | null
  /** Its status; `expired` for a verification whose TTL has passed (open until verified again). */
  status?: string
  /** proved, open or refuted. */
  truth?: string
  /** Its parent's key. */
  parent?: string | null
  /** What it is (goal, condition, fact or test), when it was written with `kind`. */
  kind?: string | null
  /** The operator its children share. */
  op?: 'and' | 'or' | null
  children?: string[]
  on?: string[]
  p?: number | null
  await?: string | null
  refinement?: string | null
  refined_by?: string | null
  tasked_to?: string | null
  tested?: string[] | string | null
  /** With op or: its candidates, and the one to try next. */
  candidates?: string[] | null
  next_to_try?: string | null
  /** With a TTL: how long a verification of it holds, in seconds. */
  ttl_seconds?: number | null
  /** With a TTL, while verified: when it was last verified (set by the server only). */
  verified_at?: string | null
  /** With a TTL, while verified: when that verification stops holding; after it, the status reads `expired`. */
  verified_until?: string | null
  [field: string]: unknown
}

export interface MessageItem {
  type: 'message'
  id: string
  role: 'user' | 'assistant'
  content: Array<{type: string; text: string}>
  about?: string[]
  author?: string
  agent?: string | null
  created_at?: string
  [field: string]: unknown
}

export interface DecisionItem {
  type: 'decision'
  id: string
  question?: string
  options?: string[]
  chosen?: string | null
  p?: Record<string, number> | null
  depends_on?: string[] | null
  why?: string | null
  model?: string | null
  /** decided, or invalidated when something it depends on is. */
  status?: string
  because?: string
  /** Who wrote it. */
  author?: string | null
  [field: string]: unknown
}

export interface ChoicesItem {
  type: 'choices'
  id: string
  question?: string | null
  options?: Array<{id: string; name: string; description?: string | null}>
  about?: string[]
  depends_on?: string[] | null
  model?: string | null
  /** Who wrote it. */
  author?: string | null
  [field: string]: unknown
}

/** An item of the state, as GET /items shows it. */
export type StateItem = PremiseItem | MessageItem | DecisionItem | ChoicesItem

/** A status a write moved, beyond the item itself. */
export interface StatusChange {
  type: 'premise' | 'decision'
  /** With type premise: its key. */
  key?: string
  /** With type decision: its id. */
  id?: string
  from: string
  to: string
  /** The input whose change moved it; null when the change is the writer's own. */
  because: string | null
  [field: string]: unknown
}

/** A premise written, as it reads now. */
export interface PremiseReading {
  type: 'premise'
  key: string
  value?: unknown
  kind?: PremiseKind
  /** verified, refuted or open; expired for a verification whose TTL has passed. */
  status?: 'verified' | 'refuted' | 'open' | 'expired'
  needs?: PremiseNeeds
  /** A test only: what it checks. */
  reads?: string[]
  complete?: boolean | null
  /** Its value before, when the write changed it. */
  was?: unknown
  /** What the write reopened. */
  reopened?: string[]
  /** With a TTL: how long a verification of it holds, in seconds. */
  ttl_seconds?: number | null
  /** With a TTL, while verified: when it was last verified (set by the server only). */
  verified_at?: string | null
  /** With a TTL, while verified: when that verification stops holding; after it, the status reads `expired`. */
  verified_until?: string | null
  /** What this write references, as a read returns it. */
  context?: Array<ContextRef | ContextNote>
  [field: string]: unknown
}

/** What a state write answers. `text` is the result and the trees' last lines. */
export interface StateReply {
  object: 'state.reply'
  result?: string
  text: string
  summary?: string[]
  /** On an add: each item written, in order: a premise as its `reading`, a record (message, decision, choices) with its id and `author`. */
  items?: Array<PremiseReading | MessageItem | DecisionItem | ChoicesItem>
  task?: Record<string, unknown>
  /** On release: the tasks released. */
  released?: string[]
  /** On add when one premise was written, and on edit: the premise as it reads now. */
  reading?: PremiseReading
  /** On add: the reading of each premise written, in order. */
  readings?: PremiseReading[]
  /** What the write reopened: premise keys that fell from proved to open, then decision ids. */
  reopened?: string[]
  /** On an add or edit: every status the write moved (an invalidation spreads along the edges). */
  status_changes?: StatusChange[]
  /** On an add or edit: what holds but looks wrong, such as an `or` parent's children's `p` not summing to 1. Never a refusal. */
  warnings?: string[]
  [field: string]: unknown
}

/** text: the outline, for a person. context: each premise with what it says, for a model. */
export type ItemsFormat = 'text' | 'context' | 'json' | 'problog' | 'dot'

/** What to read: the whole state, one branch (`key` with `depth`, or `up` for the path from its root), or a search. */
export interface ItemsQuery {
  /** text (default), context, json, problog or dot. */
  format?: ItemsFormat
  /** One premise and its branch. */
  key?: string
  /** With key: how many levels below it. Default all. */
  depth?: number
  /** With key: the path from its root down to it, instead of its branch. */
  up?: boolean
  /** The premises that best match it, by meaning (within the branch, with key). */
  query?: string
  /** Pruned alternatives too. */
  all?: boolean
}

/**
 * The state's trees. As text (or context, problog, dot): `text`. As json: `data`, every item with its
 * fields, and `summary`; with `query`, `matches` too.
 */
export interface StateItems {
  object: 'state.items' | 'list'
  format?: string
  text?: string
  data?: StateItem[]
  summary?: string[]
  matches?: Array<{key: string; score: number}>
  [field: string]: unknown
}

export interface StateObject {
  id: string
  object?: string
  /** Up to 128 characters; null when unset. */
  name?: string | null
  /** Up to 1024 characters; null when unset. */
  description?: string | null
  status?: string
  created_at?: string
  last_used_at?: string
  expires_at?: string
  [field: string]: unknown
}

/** The parts of a state to read (GET /v1/states/{id}): any mix. Send none for the record and its graph. */
export interface StatePartsQuery {
  /** Every premise in force, each with its context. */
  graph?: boolean
  /** The log, a page at a time (`after`, `limit`, `order`). */
  log?: boolean
  /** The 5 premises closest to this text by meaning, and what relates to them. */
  query?: string
  /** These premises (at most 40), and what relates to them. */
  keys?: string[]
  /** Each goal, the facts, and what can be worked on now. */
  synopsis?: boolean
  /** A log entry's id: read the parts as they stood after it. */
  at?: string
  /** json (the default), or input: the exact text a virtual model would read for these parts. */
  format?: 'json' | 'input'
  /** With format input: text (choices, decisions) or chat (the messages a chat call receives). */
  route?: 'text' | 'chat'
  /** With log: the page after this entry. */
  after?: string
  limit?: number
  order?: 'asc' | 'desc'
}

/** A state read by its parts: the record, and each part asked for. */
export interface StateParts extends StateObject {
  graph?: {premises?: Array<Record<string, unknown>>; not_shown?: number; matches?: Array<{key: string; score: number}>; [field: string]: unknown}
  log?: {data?: Array<Record<string, unknown>>; first_id?: string | null; last_id?: string | null; has_more?: boolean; [field: string]: unknown}
  synopsis?: Record<string, unknown>
  /** With format input: what a model would read. */
  input?: {text?: string; messages?: unknown; frame?: unknown; log_dropped?: number | null; [field: string]: unknown}
  summary?: string
}

/** One write in the state's history. */
export interface HistoryItem {
  id: string
  type?: string
  [field: string]: unknown
}

export interface StateHistoryPage {
  object?: 'list'
  data: HistoryItem[]
  first_id?: string | null
  last_id?: string | null
  has_more?: boolean
  [field: string]: unknown
}

/** A page of states, newest first. */
export interface StateListPage {
  object?: 'list'
  data: StateObject[]
  first_id?: string | null
  last_id?: string | null
  has_more?: boolean
  [field: string]: unknown
}

export interface StateListParams {
  /** Search: every word, in any case, in the name or description; names first. Up to 200 characters and 10 words. */
  q?: string
  /** A page of 1 to 100. Default: the server's. */
  limit?: number
  /** Start after this state: the `last_id` of the page before. Iterating the list does this for you. */
  after?: string
}

/** What `states.update` changes: only what is given. Pass `null` or `""` to clear one. */
export interface StateUpdateParams {
  /** Up to 128 characters. */
  name?: string | null
  /** Up to 1024 characters. */
  description?: string | null
  [field: string]: unknown
}

export interface StateCreateParams {
  /** Up to 128 characters. */
  name?: string
  /** Up to 1024 characters. */
  description?: string
  /**
   * A goal to start from: a premise with kind goal, added once the state is made.
   * A string is its key and value; an object names the key.
   */
  goal?: string | {key: string; value?: unknown; said?: string; description?: string}
  [field: string]: unknown
}

export interface StateForkParams {
  /** The history item to copy up to and including; without it, everything. */
  at?: string
  name?: string | null
  description?: string | null
}

// ---- choices ----------------------------------------------------------------------------------

export interface ChoiceOption {
  /** Written back to a state: its id (`opt_...`), for a premise's `on` or a decision's `depends_on`. */
  id?: string
  name: string
  description: string
  [field: string]: unknown
}

export interface ChoicesResponse {
  object?: string
  model?: string
  choices?: ChoiceOption[]
  /** With a causal state: the id (`cho_...`) of the choices the server wrote into its log. */
  choices_item?: string
  /** With a causal state: what the model read from it, and what the call wrote into its log. */
  causal_state?: CausalStateReport
  question?: string
  alternatives?: string[]
  warnings?: string[]
  usage?: {input_tokens?: number; output_tokens?: number}
  [field: string]: unknown
}

// ---- chat -------------------------------------------------------------------------------------

export interface ChatMessage {
  role: 'system' | 'developer' | 'user' | 'assistant' | 'tool'
  content: string | Array<Record<string, unknown>> | null
  [field: string]: unknown
}

export interface ChatCompletionParams {
  /** A face's model: `@owner~face:maestro-1/<model>`, or a model alone. */
  model: string
  messages: ChatMessage[]
  stream?: boolean
  /**
   * A state and the parts of it the model reads (it needs a face in `model`). What the call
   * produces is written into its log, so send only the new messages.
   */
  causal_state?: CausalState
  [field: string]: unknown
}

export interface ChatCompletion {
  id: string
  object: 'chat.completion'
  model: string
  choices: Array<{index: number; message: ChatMessage; finish_reason: string | null; [field: string]: unknown}>
  usage?: Record<string, unknown>
  /** With a causal state: what the model read from it, and what the call wrote into its log. */
  causal_state?: CausalStateReport
  [field: string]: unknown
}

export interface ChatCompletionChunk {
  id: string
  object: 'chat.completion.chunk'
  model: string
  choices: Array<{index: number; delta: Partial<ChatMessage>; finish_reason: string | null; [field: string]: unknown}>
  usage?: Record<string, unknown> | null
  [field: string]: unknown
}

export interface ResponsesParams {
  model: string
  input: unknown
  stream?: boolean
  /** A state and the parts of it the model reads; what the call produces is written into its log. */
  causal_state?: CausalState
  [field: string]: unknown
}

export interface MessagesParams {
  model: string
  messages: Array<{role: 'user' | 'assistant'; content: unknown}>
  max_tokens: number
  stream?: boolean
  /** A state and the parts of it the model reads; what the call produces is written into its log. */
  causal_state?: CausalState
  [field: string]: unknown
}

/** A JSON object whose fields this package does not fix. */
export type JSONObject = Record<string, unknown>
