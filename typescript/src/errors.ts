/**
 * Errors, and how a refusal from the Headwaters API becomes one.
 *
 * Lifted from the CLI's (hwai) client, where each case below was met in the wild:
 * the error shapes, the refusals that arrive under a 200, the stream errors and
 * the guidance attached to refusals that hinge on the account.
 */

/** What a state loop did and spent: the lines it reports, each step, its billed calls and tokens. */
export interface RefineSpent {
  /** What it did, in lines. */
  result: string[]
  /** Each step, in order. */
  steps: string[]
  /** How many billed calls it made. */
  calls: number
  usage: {input_tokens: number; output_tokens: number}
  /** With recursive: the premises refined, those awaiting the human, and those the depth limit left. */
  tree?: {refined: string[]; awaits: string[]; beyond: string[]}
}

export interface HwAPIErrorOptions {
  /** A machine-readable code, when the server named one (`insufficient_credit_for_rush`). */
  code?: string
  /** The server's structured detail, when it sent one. */
  details?: Record<string, unknown>
  /** Seconds from a `Retry-After` header, when the server sent one as a number. */
  retryAfter?: number
  /** The server's `retryable`: false means the same request will fail again. */
  retryable?: boolean
  /** On a refused connected-subscription request: whether the paid route could take it. */
  fallbackAvailable?: boolean
  /** What to do about it, when the refusal is one that hinges on the account. */
  hint?: string
  /** The parsed body of the refusal, as the server sent it. */
  body?: unknown
  /** The request that was refused: its method and path, never its headers. */
  request?: {method: string; path: string}
}

/**
 * A refusal from the Headwaters API, or a failure to reach it.
 *
 * `status` is the HTTP status (0 when the API could not be reached), `code` the
 * server's error code when it named one, and `message` the server's sentence.
 * `hint` says what to do, for the refusals that hinge on the account.
 */
export class HwAPIError extends Error {
  readonly status: number
  readonly code?: string
  readonly details?: Record<string, unknown>
  readonly retryAfter?: number
  readonly retryable?: boolean
  readonly fallbackAvailable?: boolean
  readonly hint?: string
  readonly body?: unknown
  readonly request?: {method: string; path: string}
  /**
   * On a refusal part way through `states.refine`, `choices` or `rank`: what the loop had
   * done and spent until then (its steps, billed calls and tokens). What it wrote stays in
   * the state.
   */
  spent?: RefineSpent

  constructor(status: number, message: string, opts: HwAPIErrorOptions = {}) {
    super(message)
    this.name = 'HwAPIError'
    this.status = status
    this.code = opts.code
    this.details = opts.details
    this.retryAfter = opts.retryAfter
    this.retryable = opts.retryable ?? (typeof opts.details?.retryable === 'boolean' ? opts.details.retryable : undefined)
    this.fallbackAvailable = opts.fallbackAvailable
    this.hint = opts.hint
    this.body = opts.body
    this.request = opts.request
  }

  /** The CLI's name for `status`, kept so code written against it reads the same. */
  get statusCode(): number {
    return this.status
  }

  override toString(): string {
    const where = this.request ? ` (${this.request.method} ${this.request.path})` : ''
    return `HwAPIError ${this.status}${this.code ? ` ${this.code}` : ''}${where}: ${this.message}${this.hint ? `\n${this.hint}` : ''}`
  }
}

/** Waiting for a compile ran out while it was still queued or running. The compile goes on. */
export class CompileWaitTimeout extends Error {
  constructor(readonly seconds: number, readonly lastStatus: string | null) {
    super(`Stopped waiting after ${seconds}s: the compile is ${lastStatus === 'queued' ? 'still queued' : 'still running'} and goes on without this wait.`)
    this.name = 'CompileWaitTimeout'
  }
}

/** A compile ended without compiling: it failed with no retries left, or it was paused. */
export class CompileStopped extends Error {
  constructor(readonly status: 'failed' | 'paused', message: string, readonly last: Record<string, unknown>) {
    super(message)
    this.name = 'CompileStopped'
  }
}

/**
 * What to do about a refusal that can come from almost any route, or undefined.
 *
 * These hinge on the account, which no single call owns: allowances are spent by
 * compiling and chat alike, credit by everything. The server's message is kept
 * as it is; this only adds what acts on it.
 */
export function refusalHint(status: number, code: string | undefined, message: string): string | undefined {
  if (status === 429 && /allowance/i.test(message)) {
    return 'To continue on credits until it resets, turn on api_fallback in your account preferences (hwai account:preferences api_fallback true).'
  }
  if (status === 429 && /rate limit/i.test(message)) {
    return 'Wait that long before asking again: a request sent sooner is refused too. Limits per plan: https://api.headwaters.ai/v1/rates'
  }
  if (status === 402 && /card/i.test(message)) return 'Add a card in the dashboard, or with: hwai account:card-add'
  if (status === 401) return 'Check the API key: it may be revoked, expired or mistyped.'
  if (status === 402 && code === 'insufficient_credit_for_rush') {
    return 'Add credit, or call make again without rush to start at the scheduled time.'
  }
  if (status === 402) return 'Add credit in the dashboard, or with: hwai account:topup --amount <usd>'
  if (status === 422 && code === 'oauth_only_unavailable') {
    return 'Your connected subscription cannot serve this request. Leave out oauth_only to run it on credits instead.'
  }
  if (status === 422 && code === 'empty_composite') {
    return 'Nothing is left once the formula is applied, so there is no face to answer. Use a formula whose result is not empty, such as a union (|).'
  }
  if ((status === 502 || status === 503) && code === 'oauth_incomplete') {
    return 'Your connected subscription stopped its reply partway, twice in a row. Nothing was charged; try again.'
  }
  return undefined
}

/**
 * The sentence inside a refusal's `detail`, which is sometimes another service's
 * JSON body as a string. Printed whole, the one useful sentence sits escaped in a blob.
 */
export function readableDetail(detail: unknown): string | undefined {
  if (typeof detail !== 'string' || !detail.trim()) return undefined
  try {
    const inner = JSON.parse(detail) as unknown
    if (inner && typeof inner === 'object') {
      const o = inner as Record<string, unknown>
      const said = o.detail ?? o.message ?? (o.error as Record<string, unknown> | undefined)?.message
      if (typeof said === 'string' && said.trim()) return said
    }
  } catch {
    // not JSON: the string is the sentence
  }
  return detail
}

/** `Retry-After` as seconds. Only the delta-seconds form is read: the API sends that. */
export function parseRetryAfter(raw: string | null | undefined): number | undefined {
  if (!raw || !/^\s*\d+\s*$/.test(raw)) return undefined
  return Number(raw.trim())
}

/** The longest rate-limit wait sat out before asking again: the limit is per minute. */
export const MAX_RATE_LIMIT_WAIT_S = 60

/** The longest wait, summed, for a 503 that names one (a model warming up). */
export const MAX_WARM_UP_WAIT_S = 300

/**
 * Seconds to wait before the one retry of a rate-limited request, or undefined
 * to give the 429 back as it is: no `Retry-After`, a wait past a minute, or a
 * used allowance, which is a different refusal that shares the status.
 */
export function rateLimitWait(retryAfter: number | undefined, body: string): number | undefined {
  if (retryAfter === undefined || retryAfter > MAX_RATE_LIMIT_WAIT_S) return undefined
  if (/allowance/i.test(body)) return undefined
  return retryAfter
}

/**
 * A refusal's body as an HwAPIError. Every shape the API sends is read:
 * `{detail: "..."}`, `{detail: {error, message}}`, `{error: "<code>", detail}`,
 * `{detail, error_code}`, a nested `{detail: {error: {message, code}}}`, and the
 * states' `{object: "state.reply", error, text}`.
 */
export function errorFromBody(
  status: number,
  body: unknown,
  opts: {statusText?: string; retryAfter?: number; request?: {method: string; path: string}} = {},
): HwAPIError {
  let msg = opts.statusText || `HTTP ${status}`
  let code: string | undefined
  let fallbackAvailable: boolean | undefined
  let details: Record<string, unknown> | undefined

  if (body && typeof body === 'object' && !Array.isArray(body)) {
    const b = body as Record<string, unknown>
    if (b.error === 'oauth_rejected') {
      code = 'oauth_rejected'
      fallbackAvailable = b.fallback_available as boolean | undefined
      msg = String(b.detail ?? 'The request was rejected')
    } else if (b.object === 'state.reply' && typeof b.text === 'string') {
      msg = typeof b.error === 'string' ? b.error : b.text
    } else {
      if (typeof b.error === 'string' && b.detail !== undefined) code = b.error
      else if (typeof b.error_code === 'string') code = b.error_code
      let raw = b.detail ?? b.error ?? b.message ?? msg
      if (typeof raw === 'object' && raw !== null) {
        const inner = (raw as Record<string, unknown>).error
        if (typeof inner === 'object' && inner !== null && 'message' in inner) raw = inner
      }
      if (Array.isArray(raw)) {
        // a validation failure: [{loc, msg, type}]
        msg = raw
          .map((e) => {
            const o = (e ?? {}) as {loc?: unknown[]; msg?: unknown}
            const loc = Array.isArray(o.loc) ? o.loc.join(' → ') : ''
            return loc ? `${loc}: ${String(o.msg ?? '')}` : String(o.msg ?? JSON.stringify(e))
          })
          .join('; ')
      } else if (typeof raw === 'object' && raw !== null) {
        const obj = raw as Record<string, unknown>
        details = obj
        if (typeof obj.error === 'string') code = obj.error
        else if (typeof obj.code === 'string') code = obj.code
        else if (typeof obj.error_code === 'string') code = obj.error_code
        msg = 'message' in obj ? String(obj.message) : (readableDetail(obj.detail) ?? JSON.stringify(obj))
      } else {
        msg = String(raw)
      }
    }
  } else if (typeof body === 'string' && body.trim()) {
    msg = body.trim().slice(0, 500)
  }

  return new HwAPIError(status, msg, {
    code,
    details,
    fallbackAvailable,
    retryAfter: opts.retryAfter,
    hint: refusalHint(status, code, msg),
    body,
    request: opts.request,
  })
}

/** Error types in the Messages format, as the HTTP status each stands for. */
const ERROR_TYPE_STATUS: Record<string, number> = {
  invalid_request_error: 400,
  authentication_error: 401,
  billing_error: 402,
  permission_error: 403,
  not_found_error: 404,
  request_too_large: 413,
  rate_limit_error: 429,
  api_error: 500,
  overloaded_error: 503,
}

/**
 * The refusal in one server-sent event's `data`, or undefined when it is not one.
 *
 * Each endpoint sends a late refusal in its own format:
 *   - Chat Completions: `{"error": {"message", "code": 503}}`, then `[DONE]`
 *   - Responses: `{"type": "error", "code": "503", "message"}`
 *   - Messages: `{"type": "error", "error": {"type": "overloaded_error", "message"}}`
 * A status the payload does not name is taken as 503, the retry signal.
 */
export function streamErrorOf(data: string): HwAPIError | undefined {
  if (!data.includes('error')) return undefined
  let parsed: Record<string, unknown>
  try {
    parsed = JSON.parse(data) as Record<string, unknown>
  } catch {
    return undefined
  }
  if (!parsed || typeof parsed !== 'object') return undefined

  const status = (code: unknown): number => {
    const n = Number(code)
    return Number.isInteger(n) && n >= 400 && n < 600 ? n : 503
  }
  const statusOf = (s: unknown): number | undefined => {
    const n = Number(s)
    return s !== undefined && s !== null && Number.isInteger(n) && n >= 400 && n < 600 ? n : undefined
  }
  const flag = (v: unknown): boolean | undefined => (typeof v === 'boolean' ? v : undefined)
  const named = (code: unknown): string | undefined =>
    typeof code === 'string' && code !== '' && !/^\d+$/.test(code) ? code : undefined
  const make = (st: number, message: string, code: string | undefined, retryable: boolean | undefined) =>
    new HwAPIError(st, message, {code, retryable, hint: refusalHint(st, code, message), body: parsed})

  if (parsed.type === 'error') {
    const inner = parsed.error as Record<string, unknown> | undefined
    if (inner && typeof inner === 'object') {
      const type = typeof inner.type === 'string' ? inner.type : undefined
      return make(
        statusOf(inner.status) ?? ((type && ERROR_TYPE_STATUS[type]) || 503),
        String(inner.message ?? type ?? 'The stream ended with an error.'),
        named(inner.code) ?? type,
        flag(inner.retryable),
      )
    }
    return make(statusOf(parsed.status) ?? status(parsed.code), String(parsed.message ?? 'The stream ended with an error.'), named(parsed.code), flag(parsed.retryable))
  }

  const inner = parsed.error as Record<string, unknown> | undefined
  if (inner && typeof inner === 'object' && !parsed.choices) {
    const byType = typeof inner.type === 'string' ? ERROR_TYPE_STATUS[inner.type] : undefined
    const code = Number(inner.code)
    return make(
      statusOf(inner.status) ?? (Number.isInteger(code) && code >= 400 && code < 600 ? code : byType ?? 503),
      String(inner.message ?? 'The stream ended with an error.'),
      named(inner.code) ?? (typeof inner.type === 'string' ? inner.type : undefined),
      flag(inner.retryable),
    )
  }
  return undefined
}

/**
 * The refusal inside a held response, or undefined when the body is an answer.
 *
 * A model call that runs past about 40 seconds is held open: the server sends
 * 200 at once with `X-Headwaters-Held: 1`, keeps the connection alive with spaces,
 * and writes the JSON when it is done. A refusal after that point arrives as
 * the body, with the real status in `error.status`:
 *   - Chat Completions, Responses, choices and decisions: `{detail, error: {message, type, code, status}}`
 *   - Messages: `{type: "error", detail, error: {type, message, status}}`
 * A body that is an answer in any of these shapes is never read as one.
 */
export function heldError(data: unknown): HwAPIError | undefined {
  if (!data || typeof data !== 'object' || Array.isArray(data)) return undefined
  const d = data as Record<string, unknown>
  if (!d.error || typeof d.error !== 'object') return undefined
  if ('choices' in d || 'output' in d || 'answers' in d || 'cause' in d) return undefined
  if (d.object === 'response' || d.object === 'chat.completion' || d.object === 'state.reply') return undefined
  if (d.type === 'message' || 'content' in d) return undefined
  const e = d.error as Record<string, unknown>
  const n = Number(e.status)
  const status = Number.isInteger(n) && n >= 400 && n < 600 ? n : 502
  const said = readableDetail(d.detail) ?? (typeof e.message === 'string' && e.message.trim() ? e.message : undefined)
  const code = typeof e.code === 'string' && !/^\d+$/.test(e.code) ? e.code : typeof e.type === 'string' ? e.type : undefined
  const message = said ?? 'The request failed after the server held it open.'
  return new HwAPIError(status, message, {
    code,
    retryable: typeof e.retryable === 'boolean' ? e.retryable : undefined,
    hint: refusalHint(status, code, message),
    body: data,
  })
}
