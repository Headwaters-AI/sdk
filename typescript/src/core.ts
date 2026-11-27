/**
 * The transport: one request to the Headwaters API, with its retries, waits and
 * error mapping. Uses `fetch` and web streams only, so it runs on Node 18 and
 * later and on edge runtimes.
 */
import {
  HwAPIError,
  MAX_WARM_UP_WAIT_S,
  errorFromBody,
  heldError,
  parseRetryAfter,
  rateLimitWait,
  streamErrorOf,
} from './errors.js'
import {VERSION} from './version.js'

export const DEFAULT_BASE_URL = 'https://api.headwaters.ai/v1'
/** Ten minutes: a model call that runs long is held open by the server for up to five. */
export const DEFAULT_TIMEOUT_MS = 600_000
export const DEFAULT_MAX_RETRIES = 2

export type Fetch = (input: string, init?: RequestInit) => Promise<Response>

export interface ClientOptions {
  /** Your API key. Default: the HEADWATERS_API_KEY environment variable, where there is one. */
  apiKey?: string
  /**
   * Default: the HEADWATERS_BASE_URL environment variable, or https://api.headwaters.ai/v1.
   * A base URL with or without the trailing /v1 is taken.
   */
  baseURL?: string
  /** Milliseconds before a request is given up on. Default 600000 (ten minutes). */
  timeout?: number
  /**
   * How many times to retry a network error or a 5xx. Default 2. A request that
   * is not idempotent (POST, PATCH) is retried only when the server says it is
   * safe to: a 503 that names a wait in `Retry-After`, sent before any work.
   */
  maxRetries?: number
  /** A `fetch` to use instead of the global one. */
  fetch?: Fetch
  /** Headers sent with every request. */
  defaultHeaders?: Record<string, string>
  /**
   * The writer's session for state writes, sent as `X-Headwaters-Session`. Claims taken
   * in a session can be released together with `states.releaseSession`.
   */
  session?: string
}

export interface RequestOptions {
  /** Aborts the request. */
  signal?: AbortSignal
  /** Overrides the client's timeout for this request, in milliseconds. */
  timeout?: number
  /** Overrides the client's maxRetries for this request. */
  maxRetries?: number
  /** Extra headers for this request. */
  headers?: Record<string, string>
}

export type Query = Record<string, string | number | boolean | Array<string | number> | null | undefined>

export interface Req {
  method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
  path: string
  query?: Query
  body?: unknown
  form?: FormData
  /** Read a 200 body for a refusal the server sent after holding the request open. */
  checkHeld?: boolean
  options?: RequestOptions
}

/** Encode one path segment, refusing one that would change the path it sits in. */
export function seg(value: string): string {
  if (typeof value !== 'string' || value === '' || value === '.' || value === '..') {
    throw new TypeError(`"${String(value)}" is not an id or alias.`)
  }
  return encodeURIComponent(value)
}

function readEnv(name: 'HEADWATERS_API_KEY' | 'HEADWATERS_BASE_URL'): string | undefined {
  const env = (globalThis as {process?: {env?: Record<string, string | undefined>}}).process?.env
  const v = env?.[name]?.trim()
  return v || undefined
}

const sleep = (ms: number, signal?: AbortSignal): Promise<void> =>
  new Promise((resolve, reject) => {
    if (signal?.aborted) return reject(signal.reason ?? new Error('aborted'))
    const t = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort)
      resolve()
    }, ms)
    const onAbort = () => {
      clearTimeout(t)
      reject(signal?.reason ?? new Error('aborted'))
    }
    signal?.addEventListener('abort', onAbort, {once: true})
  })

const IDEMPOTENT = new Set(['GET', 'PUT', 'DELETE'])

export class Core {
  readonly baseURL: string
  readonly timeout: number
  readonly maxRetries: number
  readonly session?: string
  /** Kept in a private field: never enumerable, never in JSON, never in an error. */
  readonly #apiKey: string
  readonly #fetch: Fetch
  readonly #defaultHeaders: Record<string, string>
  /** The API root, without /v1: routes are written in full (/v1/states, /auth/me). */
  readonly #root: string
  /** Waits sat out, for tests: (seconds, why). */
  onWait?: (seconds: number, why: 'rate_limit' | 'warm_up' | 'retry') => void

  constructor(opts: ClientOptions = {}) {
    const key = opts.apiKey?.trim() || readEnv('HEADWATERS_API_KEY')
    if (!key) {
      throw new HwAPIError(0, 'No API key: pass apiKey, or set the HEADWATERS_API_KEY environment variable.')
    }
    this.#apiKey = key
    this.baseURL = (opts.baseURL ?? readEnv('HEADWATERS_BASE_URL') ?? DEFAULT_BASE_URL).replace(/\/+$/, '')
    this.#root = this.baseURL.replace(/\/v1$/, '')
    this.timeout = opts.timeout ?? DEFAULT_TIMEOUT_MS
    this.maxRetries = opts.maxRetries ?? DEFAULT_MAX_RETRIES
    this.session = opts.session?.trim() || undefined
    const f = opts.fetch ?? (globalThis.fetch as Fetch | undefined)
    if (!f) throw new Error('No fetch: pass one as the fetch option.')
    this.#fetch = opts.fetch ?? ((input, init) => globalThis.fetch(input, init))
    this.#defaultHeaders = {...(opts.defaultHeaders ?? {})}
  }

  /** The key, redacted: what is shown wherever the client is printed. */
  get apiKeyHint(): string {
    return `${this.#apiKey.slice(0, 3)}...redacted`
  }

  toJSON(): Record<string, unknown> {
    return {baseURL: this.baseURL, timeout: this.timeout, maxRetries: this.maxRetries, apiKey: '[redacted]'}
  }

  [Symbol.for('nodejs.util.inspect.custom')](): string {
    return `Headwaters ${JSON.stringify(this.toJSON())}`
  }

  url(path: string, query?: Query): string {
    const full = `${this.#root}${path}`
    const parsed = new URL(full)
    const sent = full.slice(parsed.origin.length).split(/[?#]/)[0]
    if (parsed.pathname !== sent) throw new TypeError(`Refusing to send a request whose path would be rewritten: ${sent}`)
    if (!query) return full
    const qs = new URLSearchParams()
    for (const [k, v] of Object.entries(query)) {
      if (v === undefined || v === null) continue
      if (Array.isArray(v)) for (const x of v) qs.append(k, String(x))
      else qs.append(k, String(v))
    }
    const s = qs.toString()
    return s ? `${full}${full.includes('?') ? '&' : '?'}${s}` : full
  }

  private headers(req: Req): Record<string, string> {
    const h: Record<string, string> = {
      Accept: 'application/json',
      ...this.#defaultHeaders,
      ...(req.options?.headers ?? {}),
      Authorization: `Bearer ${this.#apiKey}`,
    }
    if (req.body !== undefined && !req.form) h['Content-Type'] = 'application/json'
    if (this.session && req.path.startsWith('/v1/states')) h['X-Headwaters-Session'] = this.session
    return h
  }

  /**
   * Send a request and give back the Response once it is ok, after the waits and
   * retries. A refusal is thrown as an HwAPIError.
   */
  async send(req: Req, accept?: string): Promise<Response> {
    const maxRetries = req.options?.maxRetries ?? this.maxRetries
    const timeout = req.options?.timeout ?? this.timeout
    const idempotent = IDEMPOTENT.has(req.method)
    const url = this.url(req.path, req.query)
    const where = {method: req.method, path: req.path}
    let retries = 0
    let rateWaited = false
    let warmWaited = 0

    for (;;) {
      const headers = this.headers(req)
      if (accept) headers.Accept = accept
      const ctl = new AbortController()
      const user = req.options?.signal
      const onAbort = () => ctl.abort(user?.reason)
      if (user?.aborted) ctl.abort(user.reason)
      user?.addEventListener('abort', onAbort, {once: true})
      const timer = setTimeout(() => ctl.abort(new HwAPIError(0, `Timed out after ${timeout}ms (${req.method} ${req.path}).`, {request: where})), timeout)
      let resp: Response
      try {
        resp = await this.#fetch(url, {
          method: req.method,
          headers,
          body: req.form ?? (req.body !== undefined ? JSON.stringify(req.body) : undefined),
          signal: ctl.signal,
        })
      } catch (err) {
        clearTimeout(timer)
        user?.removeEventListener('abort', onAbort)
        if (user?.aborted) throw err
        if (ctl.signal.reason instanceof HwAPIError) throw ctl.signal.reason
        if (idempotent && retries < maxRetries) {
          const ms = backoff(retries++)
          this.onWait?.(ms / 1000, 'retry')
          await sleep(ms, user)
          continue
        }
        const cause = (err as {cause?: {code?: string; message?: string}})?.cause
        const why = cause?.code ?? cause?.message ?? (err instanceof Error ? err.message : String(err))
        throw new HwAPIError(0, `Could not reach ${new URL(this.baseURL).origin} (${why}) for ${req.method} ${req.path}.`, {request: where})
      }
      // The timer stays on while the body is read; it is cleared by the reader.
      const done = () => {
        clearTimeout(timer)
        user?.removeEventListener('abort', onAbort)
      }

      if (resp.ok) {
        ;(resp as Response & {_done?: () => void})._done = done
        return resp
      }

      const retryAfter = parseRetryAfter(resp.headers.get('retry-after'))
      const text = await resp.text().catch(() => '')
      done()

      // The per-minute rate limit refuses before any work, so waiting the server's
      // number out and asking once more is safe for any method.
      if (resp.status === 429 && !rateWaited) {
        const wait = rateLimitWait(retryAfter, text)
        if (wait !== undefined) {
          rateWaited = true
          this.onWait?.(wait, 'rate_limit')
          await sleep(wait * 1000, user)
          continue
        }
      }
      // A 503 that names a wait is refused before any work too (a model warming up).
      if (resp.status === 503 && retryAfter !== undefined && warmWaited + retryAfter <= MAX_WARM_UP_WAIT_S && retries < maxRetries) {
        const body = parseJSON(text)
        const retryable = (body as {retryable?: unknown} | undefined)?.retryable
        if (retryable !== false) {
          retries++
          warmWaited += retryAfter
          this.onWait?.(retryAfter, 'warm_up')
          await sleep(retryAfter * 1000, user)
          continue
        }
      }
      if (resp.status >= 500 && idempotent && retries < maxRetries) {
        const ms = retryAfter !== undefined ? Math.min(retryAfter, MAX_WARM_UP_WAIT_S) * 1000 : backoff(retries)
        retries++
        this.onWait?.(ms / 1000, 'retry')
        await sleep(ms, user)
        continue
      }
      throw this.refusal(resp, text, retryAfter, where)
    }
  }

  private refusal(resp: Response, text: string, retryAfter: number | undefined, request: {method: string; path: string}): HwAPIError {
    const type = resp.headers.get('content-type') ?? ''
    const body = parseJSON(text)
    if (!type.includes('json') || body === undefined) {
      return new HwAPIError(
        resp.status,
        `${new URL(this.baseURL).origin} did not answer like the Headwaters API (HTTP ${resp.status}${type ? `, ${type.split(';')[0]}` : ''}). Check baseURL.`,
        {retryAfter, request, body: text.slice(0, 500) || undefined},
      )
    }
    return errorFromBody(resp.status, body, {statusText: resp.statusText, retryAfter, request})
  }

  /** A JSON request: the parsed body, or undefined for an empty one. */
  async request<T>(req: Req): Promise<T> {
    const resp = await this.send(req)
    const done = (resp as Response & {_done?: () => void})._done
    let text: string
    try {
      text = await resp.text()
    } finally {
      done?.()
    }
    if (!text.trim()) return undefined as T
    const data = parseJSON(text)
    if (data === undefined) {
      throw new HwAPIError(502, `${req.method} ${req.path} answered 200 with a body that is not JSON.`, {
        request: {method: req.method, path: req.path},
        body: text.slice(0, 500),
      })
    }
    if (req.checkHeld || resp.headers.get('x-headwaters-held') === '1') {
      const held = heldError(data)
      if (held) throw new HwAPIError(held.status, held.message, {...held, request: {method: req.method, path: req.path}})
    }
    return data as T
  }

  /** A request whose answer is server-sent events. */
  async stream<T>(req: Req): Promise<Stream<T>> {
    const resp = await this.send(req, 'text/event-stream')
    const done = (resp as Response & {_done?: () => void})._done
    // the timeout covers the wait for the answer to begin; the stream itself is the caller's to end
    done?.()
    return new Stream<T>(resp, req)
  }

  /** A path under /v1/states/{id}. */
  statePath(id: string, route = ''): string {
    return `/v1/states/${seg(id)}${route}`
  }
}

function backoff(n: number): number {
  const base = Math.min(500 * 2 ** n, 8000)
  return Math.round(base * (0.75 + Math.random() * 0.5))
}

function parseJSON(text: string): unknown {
  try {
    return JSON.parse(text)
  } catch {
    return undefined
  }
}

/** One server-sent event. */
export interface ServerSentEvent {
  event?: string
  data: string
  id?: string
}

/**
 * Read server-sent events from a byte stream. Comment lines (`: keep-alive`,
 * which the server sends while a face takes long) are skipped, an event split
 * across chunks is put back together, and an error event is thrown as an
 * HwAPIError. A bare JSON body under a 200, with no event fields at all, is a
 * refusal too, and is thrown.
 */
export async function* readEvents(body: ReadableStream<Uint8Array>): AsyncGenerator<ServerSentEvent> {
  const reader = body.getReader()
  const dec = new TextDecoder()
  let buf = ''
  let sawField = false
  let bare = ''
  let data: string[] = []
  let event: string | undefined
  let id: string | undefined

  const flush = (): ServerSentEvent | undefined => {
    if (data.length === 0) {
      event = undefined
      return undefined
    }
    const ev: ServerSentEvent = {data: data.join('\n'), ...(event ? {event} : {}), ...(id ? {id} : {})}
    data = []
    event = undefined
    const err = streamErrorOf(ev.data)
    if (err) throw err
    return ev
  }
  const line = (raw: string): ServerSentEvent | undefined => {
    const l = raw.replace(/\r$/, '')
    if (l === '') return flush()
    if (l.startsWith(':')) return undefined
    const at = l.indexOf(':')
    const field = at === -1 ? l : l.slice(0, at)
    let value = at === -1 ? '' : l.slice(at + 1)
    if (value.startsWith(' ')) value = value.slice(1)
    if (field === 'data' || field === 'event' || field === 'id' || field === 'retry') sawField = true
    else if (!sawField) {
      bare += l + '\n'
      return undefined
    }
    if (field === 'data') data.push(value)
    else if (field === 'event') event = value
    else if (field === 'id') id = value
    return undefined
  }

  try {
    for (;;) {
      const {done, value} = await reader.read()
      if (done) break
      buf += dec.decode(value, {stream: true})
      const lines = buf.split('\n')
      buf = lines.pop() ?? ''
      for (const raw of lines) {
        const ev = line(raw)
        if (ev) yield ev
      }
    }
    buf += dec.decode()
    if (buf) {
      const ev = line(buf)
      if (ev) yield ev
    }
    const last = flush()
    if (last) yield last
    if (!sawField && bare.trim()) {
      throw streamErrorOf(bare.trim()) ?? new HwAPIError(502, `The server sent a stream with no events in it: ${bare.trim().slice(0, 200)}`)
    }
  } finally {
    reader.releaseLock()
  }
}

/**
 * A streamed answer: iterate it with `for await`. Each item is one event's data,
 * parsed as JSON; `[DONE]` ends it. `headers` are the response's headers.
 */
export class Stream<T> implements AsyncIterable<T> {
  readonly headers: Headers
  readonly #resp: Response
  #used = false

  constructor(resp: Response, readonly req: Req) {
    this.#resp = resp
    this.headers = resp.headers
  }

  /** Each event, unparsed, with its `event` name: for the formats that name them. */
  async *events(): AsyncGenerator<ServerSentEvent> {
    if (this.#used) throw new Error('A stream can be read once.')
    this.#used = true
    if (!this.#resp.body) throw new HwAPIError(502, 'The server sent no stream.')
    yield* readEvents(this.#resp.body)
  }

  async *[Symbol.asyncIterator](): AsyncGenerator<T> {
    for await (const ev of this.events()) {
      if (ev.data === '[DONE]') return
      const parsed = parseJSON(ev.data)
      if (parsed === undefined) continue
      yield parsed as T
    }
  }

  /** Stop reading, and close the connection. */
  async abort(): Promise<void> {
    await this.#resp.body?.cancel().catch(() => undefined)
  }
}

/**
 * A list that pages: await it for the first page, or iterate it with
 * `for await` for every item on every page.
 */
export class PagePromise<P, T> implements PromiseLike<P>, AsyncIterable<T> {
  #first?: Promise<P>

  constructor(
    private readonly fetchPage: (cursor?: string) => Promise<P>,
    private readonly itemsOf: (page: P) => T[],
    private readonly nextOf: (page: P) => string | undefined,
    private readonly maxPages = 1000,
  ) {}

  private first(): Promise<P> {
    this.#first ??= this.fetchPage(undefined)
    return this.#first
  }

  then<A = P, B = never>(onfulfilled?: ((value: P) => A | PromiseLike<A>) | null, onrejected?: ((reason: unknown) => B | PromiseLike<B>) | null): Promise<A | B> {
    return this.first().then(onfulfilled, onrejected)
  }

  async *[Symbol.asyncIterator](): AsyncGenerator<T> {
    let page = await this.first()
    const seen = new Set<string>()
    for (let n = 1; ; n++) {
      for (const item of this.itemsOf(page)) yield item
      const next = this.nextOf(page)
      // a cursor that repeats, or a server that never stops claiming more, must not spin forever
      if (!next || seen.has(next) || n >= this.maxPages) return
      seen.add(next)
      page = await this.fetchPage(next)
    }
  }

  /** Every item on every page, as one array. */
  async all(): Promise<T[]> {
    const out: T[] = []
    for await (const x of this) out.push(x)
    return out
  }
}

export {VERSION}
