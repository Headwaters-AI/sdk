import {Core, RequestOptions, seg} from '../core.js'
import {CompileStopped, CompileWaitTimeout} from '../errors.js'
import type {
  CompileDocument,
  CompileDocumentCreateParams,
  CompileDocumentEditParams,
  CompileDocumentMakeResult,
  CompileMakeParams,
  CompileStatus,
  CompileThread,
  CompileThreadCreateParams,
  CompileThreadEditParams,
  CompileThreadFull,
  CompileThreadListItem,
  CompileThreadMakeResult,
  CompileThreadMessage,
  JSONObject,
} from '../types.js'

const STATUSES = new Set(['not_compiled', 'transcribing', 'queued', 'compiling', 'compiled', 'paused', 'failed'])

/** A status the API publishes, or `compiling` for one this package does not know yet. */
export function compileStatusOf(status: unknown): string | null {
  if (status === null || status === undefined || status === '') return null
  const s = String(status)
  return STATUSES.has(s) ? s : 'compiling'
}

function msUntil(iso: unknown, now: number): number {
  if (typeof iso !== 'string') return 0
  const t = Date.parse(iso)
  return Number.isNaN(t) ? 0 : Math.max(0, t - now)
}

export interface CompileProgress {
  status: string | null
  /** 0 to 1. It is 1 only when compiled, and 0 while queued. */
  progress: number | null
  /** The server is still working on it, including an automatic retry. */
  finishing: boolean | null
  /** Why a compile stopped, when it did. */
  stall_reason: string | null
  /** The scheduled start, or once started when it started; null when it starts at once. */
  starts_at: string | null
  rush: boolean | null
}

export interface WaitOptions {
  /** Called when the progress changes. */
  onProgress?: (p: CompileProgress) => void
  /** The first wait between reads. Default 3000 ms; it grows to maxIntervalMs. */
  intervalMs?: number
  /** Default 15000 ms. */
  maxIntervalMs?: number
  /** Default 600000 (ten minutes), counted from the start: a wait for a scheduled start is added. */
  timeoutMs?: number
  /** The scheduled start make answered, so the first wait is counted right. */
  startsAt?: string | null
  signal?: AbortSignal
}

const sleep = (ms: number, signal?: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    if (signal?.aborted) return reject(signal.reason)
    const t = setTimeout(resolve, ms)
    signal?.addEventListener('abort', () => {
      clearTimeout(t)
      reject(signal.reason)
    }, {once: true})
  })

/**
 * Read a compile's status until it is compiled, with a growing wait between
 * reads. Throws CompileStopped when it fails with no retries left or is paused,
 * and CompileWaitTimeout when the wait runs out (the compile goes on).
 */
async function waitFor(read: () => Promise<CompileStatus>, opts: WaitOptions): Promise<CompileStatus> {
  let interval = opts.intervalMs ?? 3000
  const maxInterval = opts.maxIntervalMs ?? 15_000
  const timeout = opts.timeoutMs ?? 600_000
  const start = Date.now()
  let deadline = start + timeout + msUntil(opts.startsAt, start)
  let last = ''
  let lastStatus: string | null = null
  for (;;) {
    const data = await read()
    const d = data as unknown as Record<string, unknown>
    const p: CompileProgress = {
      status: compileStatusOf(d.status),
      progress: typeof d.progress === 'number' ? d.progress : null,
      finishing: typeof d.finishing === 'boolean' ? d.finishing : null,
      stall_reason: typeof d.stall_reason === 'string' ? d.stall_reason : null,
      starts_at: typeof d.starts_at === 'string' ? d.starts_at : null,
      rush: typeof d.rush === 'boolean' ? d.rush : null,
    }
    lastStatus = p.status
    if (p.status === 'queued') {
      const now = Date.now()
      const wait = msUntil(p.starts_at, now)
      if (wait > 0) deadline = Math.max(deadline, now + wait + timeout)
    }
    const line = JSON.stringify([p.status, p.progress, p.finishing, p.stall_reason])
    if (line !== last) {
      last = line
      opts.onProgress?.(p)
    }
    if (p.status === 'compiled') return data
    // while `finishing` the server is still retrying on its own, so a failure is waited through
    if (p.status === 'failed' && p.finishing !== true) {
      throw new CompileStopped('failed', `Compile failed: ${p.stall_reason ?? (d.error_code as string | undefined) ?? 'no reason given'}. It is out of automatic retries.`, d)
    }
    if (p.status === 'paused') throw new CompileStopped('paused', 'Compile is paused, and nothing moves until it is resumed: call make again.', d)
    if (Date.now() + interval > deadline) throw new CompileWaitTimeout(Math.round(timeout / 1000), lastStatus)
    await sleep(interval, opts.signal)
    interval = Math.min(Math.round(interval * 1.5), maxInterval)
  }
}

/** Documents: one voice, compiled into its face. */
export class Documents {
  constructor(private readonly core: Core) {}

  /** Add a document to a face. It compiles when you call make. */
  async create(body: CompileDocumentCreateParams, options?: RequestOptions): Promise<CompileDocument> {
    return this.core.request({method: 'POST', path: '/v1/compile/documents', body, options})
  }

  async list(params: {alias?: string} = {}, options?: RequestOptions): Promise<CompileDocument[]> {
    return this.core.request({method: 'GET', path: '/v1/compile/documents', query: params, options})
  }

  /** The document in full, its content included. */
  async get(id: string, options?: RequestOptions): Promise<CompileDocument> {
    return this.core.request({method: 'GET', path: `/v1/compile/documents/${seg(id)}`, options})
  }

  /** Its compile status alone: the cheap read for polling. */
  async status(id: string, options?: RequestOptions): Promise<CompileStatus> {
    return this.core.request({method: 'GET', path: `/v1/compile/documents/${seg(id)}`, query: {status_only: true}, options})
  }

  /** Every document's compile status (one face's, with alias). */
  async statuses(params: {alias?: string} = {}, options?: RequestOptions): Promise<CompileStatus[]> {
    return this.core.request({method: 'GET', path: '/v1/compile/documents/status', query: params, options})
  }

  async edit(id: string, body: CompileDocumentEditParams, options?: RequestOptions): Promise<CompileDocument> {
    return this.core.request({method: 'PATCH', path: `/v1/compile/documents/${seg(id)}`, body, options})
  }

  async delete(id: string, options?: RequestOptions): Promise<JSONObject> {
    return this.core.request({method: 'DELETE', path: `/v1/compile/documents/${seg(id)}`, options})
  }

  /** Compile it, at the scheduled time, or now with `rush` at the rush rate. Billed. */
  async make(id: string, params: CompileMakeParams = {}, options?: RequestOptions): Promise<CompileDocumentMakeResult> {
    return this.core.request({method: 'POST', path: `/v1/compile/documents/${seg(id)}/make`, body: params, options})
  }

  /** Ask a running compile to pause. It stops shortly after; make resumes it. */
  async pause(id: string, options?: RequestOptions): Promise<JSONObject> {
    return this.core.request({method: 'POST', path: `/v1/compile/documents/${seg(id)}/pause`, options})
  }

  /** Undo what compiling it added, so it can be compiled again from the start. */
  async reset(id: string, options?: RequestOptions): Promise<JSONObject> {
    return this.core.request({method: 'POST', path: `/v1/compile/documents/${seg(id)}/reset`, options})
  }

  /** Wait until it is compiled, reading its status with a growing wait. */
  async waitUntilDone(id: string, opts: WaitOptions = {}): Promise<CompileStatus> {
    return waitFor(() => this.status(id, {signal: opts.signal}), opts)
  }
}

/** Threads: a conversation with the face's person, compiled into the face. */
export class Threads {
  constructor(private readonly core: Core) {}

  async create(body: CompileThreadCreateParams, options?: RequestOptions): Promise<CompileThread> {
    return this.core.request({method: 'POST', path: '/v1/compile/threads', body, options})
  }

  async list(params: {alias?: string; include_uploads?: boolean} = {}, options?: RequestOptions): Promise<CompileThreadListItem[]> {
    return this.core.request({method: 'GET', path: '/v1/compile/threads', query: params, options})
  }

  async get(id: string, options?: RequestOptions): Promise<CompileThreadFull> {
    return this.core.request({method: 'GET', path: `/v1/compile/threads/${seg(id)}`, options})
  }

  async status(id: string, options?: RequestOptions): Promise<CompileStatus> {
    return this.core.request({method: 'GET', path: `/v1/compile/threads/${seg(id)}`, query: {status_only: true}, options})
  }

  async statuses(params: {alias?: string; include_uploads?: boolean} = {}, options?: RequestOptions): Promise<CompileStatus[]> {
    return this.core.request({method: 'GET', path: '/v1/compile/threads/status', query: params, options})
  }

  async edit(id: string, body: CompileThreadEditParams, options?: RequestOptions): Promise<CompileThreadListItem> {
    return this.core.request({method: 'PATCH', path: `/v1/compile/threads/${seg(id)}`, body, options})
  }

  async delete(id: string, options?: RequestOptions): Promise<JSONObject> {
    return this.core.request({method: 'DELETE', path: `/v1/compile/threads/${seg(id)}`, options})
  }

  /** Send the next message of an interview. Billed. */
  async message(id: string, message: string, extra: {interviewer_billing_source?: string | null} = {}, options?: RequestOptions): Promise<CompileThread> {
    return this.core.request({method: 'POST', path: `/v1/compile/threads/${seg(id)}/messages`, body: {message, ...extra}, options})
  }

  /** Replace the thread's messages. */
  async setMessages(id: string, messages: CompileThreadMessage[], options?: RequestOptions): Promise<CompileThreadFull> {
    return this.core.request({method: 'PATCH', path: `/v1/compile/threads/${seg(id)}/messages`, body: {messages}, options})
  }

  async make(id: string, params: CompileMakeParams = {}, options?: RequestOptions): Promise<CompileThreadMakeResult> {
    return this.core.request({method: 'POST', path: `/v1/compile/threads/${seg(id)}/make`, body: params, options})
  }

  async pause(id: string, options?: RequestOptions): Promise<JSONObject> {
    return this.core.request({method: 'POST', path: `/v1/compile/threads/${seg(id)}/pause`, options})
  }

  async reset(id: string, options?: RequestOptions): Promise<JSONObject> {
    return this.core.request({method: 'POST', path: `/v1/compile/threads/${seg(id)}/reset`, options})
  }

  async waitUntilDone(id: string, opts: WaitOptions = {}): Promise<CompileStatus> {
    return waitFor(() => this.status(id, {signal: opts.signal}), opts)
  }
}

export class Compile {
  readonly documents: Documents
  readonly threads: Threads
  constructor(core: Core) {
    this.documents = new Documents(core)
    this.threads = new Threads(core)
  }
}
