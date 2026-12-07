/**
 * Types. Where the API's schema types a body, the type here is the generated
 * one (src/generated/openapi.ts, from https://api.headwaters.ai/openapi.json).
 * Where the schema leaves a body open, the type is written by hand from what
 * the route takes, and keeps an index signature so a field added later passes
 * through.
 */
import type {components, operations} from './generated/openapi.js'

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
  [field: string]: unknown
}
/** The decisions answer, with what `maestro.decide` adds when it writes back to a state. */
export type DecisionsResponse = Schemas['OpenAIDecisionsResponse'] & {
  /** With `stateId`: the ids (`dec_...`) of the decision items written back, in question order. */
  decision_items?: string[]
  /** With `rank`: the candidates' weights as written, and the decision item that set them. */
  weigh?: {premise: string; kind: 'or'; written: boolean; decision?: string; weights: Record<string, number>}
  [field: string]: unknown
}
export type DecisionQuestion = Schemas['OpenAIDecisionQuestion']

// ---- states (the schema leaves these bodies open) ---------------------------------------------

export type PremiseStatus = 'stated' | 'verified' | 'assumed' | 'unresolved' | 'invalidated' | 'chosen' | 'pruned' | 'retracted'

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
  /** goal or test. Left out: a fact. */
  role?: 'goal' | 'test'
  status?: PremiseStatus
  /** Who set it: human, agent, tool or web. */
  origin?: 'human' | 'agent' | 'tool' | 'web'
  /** Its parent's key, as a sub-goal (AND). A premise has one parent. */
  and?: string
  /** Its parent's key, as a candidate (OR). A premise has one parent. */
  or?: string
  /** The inputs it reads (support, not a parent): keys, each plain or weighted. */
  on?: PremiseOn[]
  /** What it waits on: human, environment, a test's key, or none. */
  await?: string
  /** The human's words, stored once as a message and linked. */
  said?: string
  /** Who writes: a write into a branch another has claimed is refused (409). */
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
  [field: string]: unknown
}

/** A message: the human's words (`user`) or the agent's note (`assistant`), linked to premises by `about`. */
export interface MessageItemInput {
  type: 'message'
  /** Default user. */
  role?: 'user' | 'assistant'
  content: string | Array<{type: 'input_text' | 'output_text' | 'text'; text: string}>
  /** The premise keys it is about; it is shown with them. */
  about?: string | string[]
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
  as?: string
  [field: string]: unknown
}

/** One item to add: POST /v1/states/{id}/items. */
export type ItemInput = PremiseItemInput | MessageItemInput | DecisionItemInput | ChoicesItemInput

/** A partial update of one premise: PATCH /v1/states/{id}/items/{key}. Only premises are edited. */
export interface PremiseEdit {
  value?: unknown
  /** A new key: its edges, claims and messages follow. */
  to?: string
  status?: PremiseStatus
  description?: string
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
  said?: string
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
  /** goal or test; null makes it a fact. */
  role?: 'goal' | 'test' | null
  /** Who set it; null clears it. */
  origin?: 'human' | 'agent' | 'tool' | 'web' | null
  /** The resources working on it touches; null clears it. */
  touches?: string[] | null
  [field: string]: unknown
}

/** A premise, as GET /items shows it. */
export interface PremiseItem {
  type: 'premise'
  key: string
  /** Its number in the outline, e.g. "1.2". */
  number?: string | null
  value?: unknown
  description?: string | null
  role?: 'goal' | 'test' | null
  origin?: string | null
  status?: string
  /** proved, open or refuted. */
  truth?: string
  /** Its parent's key, and how it sits under it. */
  parent?: string | null
  kind?: 'and' | 'or' | null
  /** The operator its children share. */
  op?: 'and' | 'or' | null
  children?: string[]
  on?: string[]
  p?: number | null
  await?: string | null
  refinement?: string | null
  refined_by?: string | null
  claimed_by?: string | null
  tested?: string[] | string | null
  /** With op or: its candidates, and the one to try next. */
  candidates?: string[] | null
  next_to_try?: string | null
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
  [field: string]: unknown
}

/** An item of the state, as GET /items shows it. */
export type StateItem = PremiseItem | MessageItem | DecisionItem | ChoicesItem

/** A status a write moved, beyond the item itself. */
export interface StatusChange {
  kind: 'premise' | 'decision'
  /** With kind premise: its key. */
  key?: string
  /** With kind decision: its id. */
  id?: string
  from: string
  to: string
  /** The input whose change moved it; null when the change is the writer's own. */
  because: string | null
  [field: string]: unknown
}

/** What a state write answers. `text` is the result and the trees' last lines. */
export interface StateReply {
  object: 'state.reply'
  result?: string
  text: string
  summary?: string[]
  /** On an add: each item written, as GET shows it, in order. */
  items?: StateItem[]
  /** On an edit: the premise as it is now. */
  item?: PremiseItem
  claim?: Record<string, unknown>
  released?: unknown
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
  [field: string]: unknown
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
   * A goal to start from: a premise with role goal, added once the state is made.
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
  /** Written back to a state: the choices item's id (`cho_...`). */
  choices_item?: string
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
  [field: string]: unknown
}

export interface ChatCompletion {
  id: string
  object: 'chat.completion'
  model: string
  choices: Array<{index: number; message: ChatMessage; finish_reason: string | null; [field: string]: unknown}>
  usage?: Record<string, unknown>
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
  [field: string]: unknown
}

export interface MessagesParams {
  model: string
  messages: Array<{role: 'user' | 'assistant'; content: unknown}>
  max_tokens: number
  stream?: boolean
  [field: string]: unknown
}

/** A JSON object whose fields this package does not fix. */
export type JSONObject = Record<string, unknown>
