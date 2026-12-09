import {Core, RequestOptions, Stream} from '../core.js'
import {checkCausalState} from '../causal.js'
import type {
  ChatCompletion,
  ChatCompletionChunk,
  ChatCompletionParams,
  JSONObject,
  MessagesParams,
  ResponsesParams,
} from '../types.js'

/**
 * One create method that streams when the body says `stream: true`. Every field
 * of the body is sent as it is, the Headwaters-only ones included. A `causal_state` is
 * checked first: one the server would refuse (no part named, too many keys) is refused
 * here, before any request.
 */
function create<T, C>(core: Core, path: string) {
  async function go(body: {stream: true; [k: string]: unknown}, options?: RequestOptions): Promise<Stream<C>>
  async function go(body: {stream?: false | undefined; [k: string]: unknown}, options?: RequestOptions): Promise<T>
  async function go(body: {stream?: boolean; [k: string]: unknown}, options?: RequestOptions): Promise<T | Stream<C>>
  async function go(body: {stream?: boolean; [k: string]: unknown}, options?: RequestOptions): Promise<T | Stream<C>> {
    if (body.causal_state !== undefined) checkCausalState(body.causal_state)
    if (body.stream) return core.stream<C>({method: 'POST', path, body, options})
    return core.request<T>({method: 'POST', path, body, checkHeld: true, options})
  }
  return go
}

export class Completions {
  constructor(private readonly core: Core) {}

  /**
   * POST /v1/chat/completions, in the Chat Completions format. `model` names a
   * face's model (`@owner~face:maestro-1/<model>`). With `stream: true`, an async
   * iterator of chunks.
   */
  create(body: ChatCompletionParams & {stream: true}, options?: RequestOptions): Promise<Stream<ChatCompletionChunk>>
  create(body: ChatCompletionParams & {stream?: false}, options?: RequestOptions): Promise<ChatCompletion>
  create(body: ChatCompletionParams, options?: RequestOptions): Promise<ChatCompletion | Stream<ChatCompletionChunk>>
  async create(body: ChatCompletionParams, options?: RequestOptions): Promise<ChatCompletion | Stream<ChatCompletionChunk>> {
    return create<ChatCompletion, ChatCompletionChunk>(this.core, '/v1/chat/completions')(body, options)
  }
}

export class Chat {
  readonly completions: Completions
  constructor(core: Core) {
    this.completions = new Completions(core)
  }
}

/** POST /v1/responses, in the Responses format. */
export class Responses {
  constructor(private readonly core: Core) {}

  create(body: ResponsesParams & {stream: true}, options?: RequestOptions): Promise<Stream<JSONObject>>
  create(body: ResponsesParams & {stream?: false}, options?: RequestOptions): Promise<JSONObject>
  create(body: ResponsesParams, options?: RequestOptions): Promise<JSONObject | Stream<JSONObject>>
  async create(body: ResponsesParams, options?: RequestOptions): Promise<JSONObject | Stream<JSONObject>> {
    return create<JSONObject, JSONObject>(this.core, '/v1/responses')(body, options)
  }
}

/** POST /v1/messages, in the Messages format. */
export class Messages {
  constructor(private readonly core: Core) {}

  create(body: MessagesParams & {stream: true}, options?: RequestOptions): Promise<Stream<JSONObject>>
  create(body: MessagesParams & {stream?: false}, options?: RequestOptions): Promise<JSONObject>
  create(body: MessagesParams, options?: RequestOptions): Promise<JSONObject | Stream<JSONObject>>
  async create(body: MessagesParams, options?: RequestOptions): Promise<JSONObject | Stream<JSONObject>> {
    return create<JSONObject, JSONObject>(this.core, '/v1/messages')(body, options)
  }
}
