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
import {type CausalStateReport, parseCausalStateHeader} from './causal.js'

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
  /**
   * Milliseconds before a request is given up on: one deadline over every attempt, every wait
   * between them and the reading of the answer. Default 600000 (ten minutes); Infinity for none.
   */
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
   * The agent writing to states, sent as `X-Headwaters-Agent` on every request. It is the
   * author of what is written to a state: state writes, and what a model call that names a
   * `causal_state` writes into its log. A claim records it, and `states.releaseAll` releases
   * every claim it holds.
   */
  agent?: string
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

const LOOPBACK = new Set(['localhost', '127.0.0.1', '[::1]'])

/**
 * The base URL, checked when the client is made rather than at its first request: it must
 * have a scheme, and be https, since the key goes in every request; plain http is taken
 * only for this machine (localhost, 127.0.0.1, ::1). The default port is dropped
 * (`https://api.headwaters.ai:443/v1` is `https://api.headwaters.ai/v1`), as is a
 * trailing slash.
 */
export function checkBaseURL(raw: string): string {
  let u: URL
  try {
    u = new URL(raw.trim())
  } catch {
    throw new TypeError(`baseURL "${raw}" is not a URL: it needs its scheme, as in https://api.headwaters.ai/v1.`)
  }
  if (u.protocol !== 'https:' && !(u.protocol === 'http:' && LOOPBACK.has(u.hostname))) {
    throw new TypeError(`baseURL "${raw}" must be https: the API key is sent with every request (plain http is taken only for localhost).`)
  }
  if (u.username || u.password || u.search || u.hash) {
    throw new TypeError(`baseURL "${raw}" must be a scheme, host and path only.`)
  }
  return `${u.origin}${u.pathname}`.replace(/\/+$/, '')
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
/** The longest delay setTimeout keeps: past it, it fires at once. */
const MAX_TIMER_MS = 2 ** 31 - 1

export class Core {
  readonly baseURL: string
  readonly timeout: number
  readonly maxRetries: number
  readonly agent?: string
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
    this.baseURL = checkBaseURL(opts.baseURL ?? readEnv('HEADWATERS_BASE_URL') ?? DEFAULT_BASE_URL)
    this.#root = this.baseURL.replace(/\/v1$/, '')
    this.timeout = opts.timeout ?? DEFAULT_TIMEOUT_MS
    this.maxRetries = opts.maxRetries ?? DEFAULT_MAX_RETRIES
    this.agent = opts.agent?.trim() || undefined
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

  private headers(req: Req, accept?: string): Record<string, string> {
    // header names are case-insensitive on the wire: each one is set once, whatever its case
    const h: Record<string, string> = {Accept: 'application/json'}
    for (const [k, v] of Object.entries(this.#defaultHeaders)) putHeader(h, k, v)
    for (const [k, v] of Object.entries(req.options?.headers ?? {})) putHeader(h, k, v)
    putHeader(h, 'Authorization', `Bearer ${this.#apiKey}`)
    if (accept) putHeader(h, 'Accept', accept)
    if (req.body !== undefined && !req.form) putHeader(h, 'Content-Type', 'application/json')
    // the author of what a call writes: state writes, and what an inference call that names a
    // causal state writes into its log
    if (this.agent) putHeader(h, 'X-Headwaters-Agent', this.agent)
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
    // one deadline for every attempt, every wait between them and the reading of the answer
    const deadline = Date.now() + timeout
    const timedOut = (why = '') => new HwAPIError(0, `Timed out after ${timeout}ms (${req.method} ${req.path})${why}.`, {request: where})
    const user = req.options?.signal
    const pause = async (ms: number, why: 'rate_limit' | 'warm_up' | 'retry') => {
      if (Date.now() + ms > deadline) throw timedOut(`: a wait of ${ms / 1000}s before asking again would pass it`)
      this.onWait?.(ms / 1000, why)
      await sleep(ms, user)
    }

    for (;;) {
      const left = deadline - Date.now()
      if (left <= 0) throw timedOut()
      const headers = this.headers(req, accept)
      const ctl = new AbortController()
      const onAbort = () => ctl.abort(user?.reason)
      if (user?.aborted) ctl.abort(user.reason)
      user?.addEventListener('abort', onAbort, {once: true})
      // setTimeout fires at once for a delay past 2^31-1 ms (or Infinity): that is no limit, not none
      const timer = left <= MAX_TIMER_MS ? setTimeout(() => ctl.abort(timedOut()), left) : undefined
      let resp: Response
      try {
        resp = await this.#fetch(url, {
          method: req.method,
          headers,
          body: req.form ?? (req.body !== undefined ? JSON.stringify(req.body) : undefined),
          signal: ctl.signal,
          // a redirect would carry the body and headers to wherever it points, or turn a POST into a GET
          redirect: 'error',
        })
      } catch (err) {
        clearTimeout(timer)
        user?.removeEventListener('abort', onAbort)
        if (user?.aborted) throw err
        if (ctl.signal.reason instanceof HwAPIError) throw ctl.signal.reason
        if (isRedirectError(err)) {
          throw new HwAPIError(0, `${req.method} ${req.path} was answered with a redirect, which is not followed. Check baseURL.`, {request: where})
        }
        if (idempotent && retries < maxRetries) {
          await pause(backoff(retries++), 'retry')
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
        const r = resp as Held
        r._done = done
        r._ctl = ctl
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
          await pause(wait * 1000, 'rate_limit')
          continue
        }
      }
      // A 503 that names a wait. A GET, PUT or DELETE is sent again unless the body says
      // `retryable: false`. A POST or PATCH may already have charged or written when a handler
      // fails part way, so it is sent again only when the server marks the refusal as made
      // before any work (`retryable: true`: a model warming up, the account check).
      if (resp.status === 503 && retryAfter !== undefined && warmWaited + retryAfter <= MAX_WARM_UP_WAIT_S && retries < maxRetries) {
        const body = parseJSON(text)
        const retryable = (body as {retryable?: unknown} | undefined)?.retryable
        if (idempotent ? retryable !== false : retryable === true) {
          retries++
          warmWaited += retryAfter
          await pause(retryAfter * 1000, 'warm_up')
          continue
        }
      }
      if (resp.status >= 500 && idempotent && retries < maxRetries) {
        const ms = retryAfter !== undefined ? Math.min(retryAfter, MAX_WARM_UP_WAIT_S) * 1000 : backoff(retries)
        retries++
        await pause(ms, 'retry')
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
    const done = (resp as Held)._done
    let text: string
    try {
      text = await resp.text()
    } finally {
      done?.()
    }
    const held = req.checkHeld || resp.headers.get('x-headwaters-held') === '1'
    if (!text.trim()) {
      // a request the server held open sends spaces until its answer: one that ends with nothing
      // after them never got its answer, which is not the same as an empty one
      if (held) {
        throw new HwAPIError(502, `${req.method} ${req.path} answered 200 with no body: the server held it open and sent no answer. Retry.`, {
          request: {method: req.method, path: req.path},
        })
      }
      return undefined as T
    }
    const data = parseJSON(text)
    if (data === undefined) {
      throw new HwAPIError(502, `${req.method} ${req.path} answered 200 with a body that is not JSON.`, {
        request: {method: req.method, path: req.path},
        body: text.slice(0, 500),
      })
    }
    if (held) {
      const refused = heldError(data)
      if (refused) throw new HwAPIError(refused.status, refused.message, {...refused, request: {method: req.method, path: req.path}})
    }
    // the chat formats carry what was read from a causal state in a header only: give it on the body too
    const read = parseCausalStateHeader(resp.headers.get('headwaters-causal-state'))
    if (read && data && typeof data === 'object' && !Array.isArray(data) && !('causal_state' in data)) {
      (data as Record<string, unknown>).causal_state = read
    }
    return data as T
  }

  /** A request whose answer is server-sent events. */
  async stream<T>(req: Req): Promise<Stream<T>> {
    const resp = await this.send(req, 'text/event-stream') as Held
    // the timeout covers the wait for the answer to begin; while the stream is read it is the
    // longest silence allowed between two chunks (keep-alives count), and the caller's signal
    // or Stream.abort() ends it at any time
    resp._done?.()
    const timeout = req.options?.timeout ?? this.timeout
    return new Stream<T>(resp, req, {ctl: resp._ctl ?? new AbortController(), signal: req.options?.signal, idleMs: timeout})
  }

  /** A path under /v1/states/{id}. */
  statePath(id: string, route = ''): string {
    return `/v1/states/${seg(id)}${route}`
  }
}

/** What send() leaves on an ok Response for its reader: the cleanup, and the request's controller. */
type Held = Response & {_done?: () => void; _ctl?: AbortController}

/** Set a header, replacing one of the same name in any case. */
function putHeader(h: Record<string, string>, name: string, value: string): void {
  const lower = name.toLowerCase()
  for (const k of Object.keys(h)) if (k.toLowerCase() === lower) delete h[k]
  h[name] = value
}

function isRedirectError(err: unknown): boolean {
  const e = err as {message?: string; cause?: {message?: string}} | undefined
  return /redirect/i.test(`${e?.message ?? ''} ${e?.cause?.message ?? ''}`)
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
export async function* readEvents(
  body: ReadableStream<Uint8Array>,
  opts: {
    /** Aborting it cancels the read and closes the connection; the read then throws its reason. */
    signal?: AbortSignal
    /** Called on each chunk of bytes, keep-alives included. */
    onChunk?: () => void
  } = {},
): AsyncGenerator<ServerSentEvent> {
  const {signal, onChunk} = opts
  if (signal?.aborted) throw signal.reason
  const reader = body.getReader()
  const onAbort = () => {
    reader.cancel(signal?.reason).catch(() => undefined)
  }
  signal?.addEventListener('abort', onAbort, {once: true})
  let finished = false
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
      if (signal?.aborted) throw signal.reason
      if (done) break
      onChunk?.()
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
    finished = true
  } finally {
    signal?.removeEventListener('abort', onAbort)
    // a read that stops early (a break out of for await, an error, an abort) closes the connection
    // (not awaited: a body teed by Response.clone() settles its cancel only when both halves do)
    if (!finished) reader.cancel().catch(() => undefined)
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
  /** The request's own controller: aborting it ends the fetch and the read. */
  readonly #ctl: AbortController
  readonly #signal?: AbortSignal
  readonly #idleMs?: number
  #timer?: ReturnType<typeof setTimeout>
  #used = false
  #stopped = false
  readonly #onAbort = () => this.#ctl.abort(this.#signal?.reason)

  /**
   * `link.ctl` is the controller the request was sent with; `link.signal` the caller's, which
   * aborts the stream at any time; `link.idleMs` the longest silence allowed between two chunks.
   */
  /** What the server read from a causal state named on the request (the `Headwaters-Causal-State`
   * header), or undefined when none was named. What the stream produces is written to the
   * state's log when it ends; a stream stopped part way writes nothing. */
  get causalState(): CausalStateReport | undefined {
    return parseCausalStateHeader(this.headers.get('headwaters-causal-state'))
  }

  constructor(resp: Response, readonly req: Req, link: {ctl?: AbortController; signal?: AbortSignal; idleMs?: number} = {}) {
    this.#resp = resp
    this.headers = resp.headers
    this.#ctl = link.ctl ?? new AbortController()
    this.#signal = link.signal
    this.#idleMs = link.idleMs
    if (link.signal?.aborted) this.#ctl.abort(link.signal.reason)
    else link.signal?.addEventListener('abort', this.#onAbort, {once: true})
  }

  #arm(): void {
    const ms = this.#idleMs
    if (ms === undefined || ms <= 0 || ms > MAX_TIMER_MS) return
    clearTimeout(this.#timer)
    this.#timer = setTimeout(() => {
      this.#ctl.abort(new HwAPIError(0, `The stream sent nothing for ${ms}ms (${this.req.method} ${this.req.path}).`, {
        request: {method: this.req.method, path: this.req.path},
      }))
    }, ms)
  }

  #cleanup(): void {
    clearTimeout(this.#timer)
    this.#signal?.removeEventListener('abort', this.#onAbort)
  }

  /** Each event, unparsed, with its `event` name: for the formats that name them. */
  async *events(): AsyncGenerator<ServerSentEvent> {
    if (this.#used) throw new Error('A stream can be read once.')
    this.#used = true
    if (!this.#resp.body) throw new HwAPIError(502, 'The server sent no stream.')
    this.#arm()
    try {
      yield* readEvents(this.#resp.body, {signal: this.#ctl.signal, onChunk: () => this.#arm()})
    } catch (err) {
      // stopped by abort(): the caller asked for it, so the read ends quietly
      if (this.#stopped) return
      throw err
    } finally {
      this.#cleanup()
    }
  }

  async *[Symbol.asyncIterator](): AsyncGenerator<T> {
    for await (const ev of this.events()) {
      if (ev.data === '[DONE]') return
      const parsed = parseJSON(ev.data)
      if (parsed === undefined) continue
      yield parsed as T
    }
  }

  /**
   * Stop reading, and close the connection. A `for await` over the stream then ends
   * without an error; to have it throw instead, abort the `signal` passed with the request.
   */
  async abort(): Promise<void> {
    this.#stopped = true
    if (!this.#ctl.signal.aborted) {
      const reason = new Error('The stream was aborted.')
      reason.name = 'AbortError'
      this.#ctl.abort(reason)
    }
    // never read: nothing holds the body, so it is cancelled here (a read in progress is
    // cancelled by the abort above)
    if (!this.#used) {
      this.#used = true
      this.#resp.body?.cancel().catch(() => undefined)
    }
    this.#cleanup()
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
