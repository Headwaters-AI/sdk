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
export type FaceImportParams = Schemas['ImportRequest']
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
 * The decisions request. The route also takes `state_id` (a state's id),
 * `depends_on` and `weigh`, and needs no `input` in a state, which the published
 * schema does not say yet; they are added here.
 */
export type DecisionsRequest = Omit<Schemas['OpenAIDecisionsRequest'], 'input'> & {
  input?: Schemas['OpenAIDecisionsRequest']['input']
  /** The state the decision reads and is recorded in. */
  state_id?: string
  depends_on?: string[]
  weigh?: {premise: string; kind?: 'or'; as?: string}
  [field: string]: unknown
}
/** The decisions answer, with the fields the route sends that the published schema leaves out. */
export type DecisionsResponse = Schemas['OpenAIDecisionsResponse'] & {
  /** Each question's decision id (`dec_...`), to name in a depends_on. */
  decision_ids?: Record<string, string>
  decisions_reopened?: unknown[]
  weigh?: {premise?: string; kind?: string; edges?: Array<{id: string; p: number}>; written?: boolean; reason?: string; side_node?: string; decision?: string}
  [field: string]: unknown
}
export type DecisionQuestion = Schemas['OpenAIDecisionQuestion']

// ---- states (the schema leaves these bodies open) ---------------------------------------------

export type PremiseStatus = 'stated' | 'verified' | 'assumed' | 'unresolved' | 'invalidated' | 'chosen' | 'pruned' | 'retracted'

/**
 * An input a premise reads: a premise key, or a decision or choices option id of the
 * state; plain, or weighted.
 */
export type PremiseOn = string | {key: string; /** The input's weight, 0 to 1. */ p?: number; /** The decision id that set `p`. */ decision?: string; /** Why the edge holds. */ why?: string}

/** One premise to add: POST /v1/states/{id}/premises. */
export interface PremiseInput {
  /** Its key: plain text, 1 to 120 characters. */
  key: string
  /** Its value: any JSON. */
  value?: unknown
  /** What it is, in a line. */
  description?: string
  /** goal or test. None: a fact, a leaf. */
  role?: 'goal' | 'test'
  status?: PremiseStatus
  /** Who it comes from: human, agent, tool or web. */
  origin?: 'human' | 'agent' | 'tool' | 'web'
  /** The parent it is a sub-goal of (AND). */
  and?: string
  /** The parent it is a candidate for (OR). */
  or?: string
  /** The inputs it reads (support, not refinement): keys, each plain or weighted. */
  on?: PremiseOn[]
  /** What it waits on: human, environment, a test's key, or none. */
  await?: string
  /** The human's words it comes from, as they said them. */
  said?: string
  /** Who writes: a write into a branch another has claimed is refused (409). */
  as?: string
  /**
   * The weight of the edge from its parent, 0 to 1: under an `and` parent its importance,
   * under an `or` parent its probability (the reply's `warnings` says when an `or`
   * parent's children's `p` do not sum to 1).
   */
  p?: number
  /** The decision id that set `p`. */
  decision?: string
  /** Why the edge holds. */
  why?: string
  /** The resources working on it touches (a repo, a file): two that share one are not worked in parallel. */
  touches?: string[] | null
  [field: string]: unknown
}

/** A partial update of one premise: PATCH /v1/states/{id}/premises. */
export interface PremiseEdit {
  key: string
  value?: unknown
  /** A new key: references follow. */
  to?: string
  status?: PremiseStatus
  description?: string
  await?: string
  /** A test's run: the candidate it ran on. */
  tested?: string
  /** A test's run: what it found. */
  evidence?: string
  /** A message linked to it. */
  note?: string
  /** Replaces its inputs. */
  on?: PremiseOn[]
  refinement?: 'complete' | 'incomplete' | null
  /** Which path set the refinement; without it, it was set by hand. */
  refined_by?: 'refine' | 'choices'
  said?: string
  as?: string
  /** Switches every child of this premise to that operator at once. */
  op?: 'and' | 'or'
  /** A parent's key: moves it there, as a sub-goal. */
  and?: string
  /** A parent's key: moves it there, as a candidate. */
  or?: string
  /** A new weight for the edge from its parent. */
  p?: number
  /** The decision id that set `p`. */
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

/** A status a premise write moved, beyond the premise itself. */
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

/** What a state write answers. `text` is the result and the proof's last line. */
export interface StateReply {
  object: 'state.reply'
  result?: string
  text: string
  summary?: string[]
  premise?: Record<string, unknown>
  claim?: Record<string, unknown>
  released?: unknown
  /** On a premise add or edit: every status the write moved (an invalidation spreads along the edges). */
  status_changes?: StatusChange[]
  /** On a premise add or edit: what holds but looks wrong, such as an `or` parent's children's `p` not summing to 1. Never a refusal. */
  warnings?: string[]
  /** On a premise add or edit: each earlier decision made while a value it changes held another. Nothing is decided again. */
  decisions_made_under_old_values?: Array<Record<string, unknown>>
  [field: string]: unknown
}

/** A state's proof as text, ProbLog or dot. With format json, the raw fields instead. */
export interface StateProof {
  object?: 'state.proof'
  format?: string
  text?: string
  premises?: Array<Record<string, unknown>>
  matches?: Array<{key: string; score: number}>
  [field: string]: unknown
}

export type ProofFormat = 'text' | 'json' | 'problog' | 'dot'

export interface StateObject {
  id: string
  object?: string
  /** Up to 128 characters; null when unset. */
  name?: string | null
  /** Up to 1024 characters; null when unset. */
  description?: string | null
  [field: string]: unknown
}

export interface StateItem {
  id: string
  type?: string
  [field: string]: unknown
}

export interface StateItemsPage {
  object?: 'list'
  data: StateItem[]
  first_id?: string | null
  last_id?: string | null
  has_more?: boolean
  premises?: Record<string, unknown>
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
   * A string is its value, under the key "goal"; an object names the key.
   */
  goal?: string | {key: string; value?: unknown; said?: string; description?: string}
  /** A face the state is for (`@face`); without it the state takes any face. */
  model?: string
  /**
   * With several faces in one state: each face's history also shows the causes behind the
   * other faces' replies and decisions, labelled by face. false: each face reads only what
   * the others said and decided. Default true.
   */
  causes_visible?: boolean
  [field: string]: unknown
}

// ---- choices ----------------------------------------------------------------------------------

export interface ChoiceOption {
  /** With a state and a question: its id (`opt_...`), to name in a depends_on. */
  id?: string
  name: string
  description: string
  premise?: string
  [field: string]: unknown
}

export interface ChoicesResponse {
  object?: string
  model?: string
  choices?: ChoiceOption[]
  choices_item?: string
  into?: {premise?: string; kind?: string; side_node?: string}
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
