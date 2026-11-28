import {Headwaters} from '../../src/index.js'

export interface Sent {
  method: string
  url: URL
  path: string
  query: Record<string, string | string[]>
  headers: Record<string, string>
  body: unknown
  rawBody: unknown
  /** The headers as fetch puts them on the wire: one value per name, whatever its case. */
  wire: Headers
  init: RequestInit
}

type Reply = Response | ((sent: Sent) => Response | Promise<Response>)

export const KEY = 'hw_test_secret_key_0123456789'

export function json(data: unknown, init: {status?: number; headers?: Record<string, string>} = {}): Response {
  return new Response(JSON.stringify(data), {
    status: init.status ?? 200,
    headers: {'content-type': 'application/json', ...(init.headers ?? {})},
  })
}

export function sse(chunks: string[], headers: Record<string, string> = {}): Response {
  const enc = new TextEncoder()
  const body = new ReadableStream<Uint8Array>({
    start(c) {
      for (const ch of chunks) c.enqueue(enc.encode(ch))
      c.close()
    },
  })
  return new Response(body, {status: 200, headers: {'content-type': 'text/event-stream', ...headers}})
}

/** A client whose fetch records what is sent and answers from `replies` in order (the last repeats). */
export function mock(replies: Reply[] = [json({})], opts: Record<string, unknown> = {}) {
  const sent: Sent[] = []
  let i = 0
  const fetch = async (input: string, init: RequestInit = {}) => {
    const url = new URL(input)
    const query: Record<string, string | string[]> = {}
    for (const k of new Set(url.searchParams.keys())) {
      const all = url.searchParams.getAll(k)
      query[k] = all.length > 1 ? all : all[0]
    }
    const raw = init.body
    let body: unknown = raw
    if (typeof raw === 'string') {
      try {
        body = JSON.parse(raw)
      } catch {
        body = raw
      }
    }
    const s: Sent = {
      method: init.method ?? 'GET',
      url,
      path: url.pathname,
      query,
      headers: Object.fromEntries(Object.entries((init.headers ?? {}) as Record<string, string>)),
      body,
      rawBody: raw,
      wire: new Headers(init.headers),
      init,
    }
    sent.push(s)
    const r = replies[Math.min(i++, replies.length - 1)]
    return typeof r === 'function' ? r(s) : r.clone()
  }
  const hw = new Headwaters({apiKey: KEY, fetch, maxRetries: 2, ...opts})
  return {hw, sent, last: () => sent[sent.length - 1]}
}

/**
 * A stream body that stays open after `chunks` until it is cancelled or `end()` is called:
 * a generation still running. `cancelled()` says whether the reader closed it. Reply with
 * `() => s.response` so the mock does not clone it (a clone tees the body, and a cancel of
 * one half never reaches the source).
 */
export function openSSE(chunks: string[]) {
  const enc = new TextEncoder()
  let cancelled = false
  let ctl: ReadableStreamDefaultController<Uint8Array> | undefined
  const body = new ReadableStream<Uint8Array>({
    start(c) {
      ctl = c
      for (const ch of chunks) c.enqueue(enc.encode(ch))
    },
    cancel() {
      cancelled = true
    },
  })
  return {
    response: new Response(body, {status: 200, headers: {'content-type': 'text/event-stream'}}),
    cancelled: () => cancelled,
    push: (ch: string) => ctl?.enqueue(enc.encode(ch)),
    end: () => ctl?.close(),
  }
}
