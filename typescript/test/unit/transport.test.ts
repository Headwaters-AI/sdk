import {createServer} from 'node:http'
import type {AddressInfo} from 'node:net'
import {inspect} from 'node:util'
import {afterEach, describe, expect, it, vi} from 'vitest'
import {Headwaters, HwAPIError, MAX_RATE_LIMIT_WAIT_S, heldError, streamErrorOf} from '../../src/index.js'
import {KEY, json, mock, openSSE, sse} from './helpers.js'

afterEach(() => {
  vi.useRealTimers()
})

async function refusal(p: Promise<unknown>): Promise<HwAPIError> {
  try {
    await p
  } catch (err) {
    expect(err).toBeInstanceOf(HwAPIError)
    return err as HwAPIError
  }
  throw new Error('expected a refusal')
}

describe('error mapping', () => {
  it('{detail: "..."} gives the sentence and the status', async () => {
    const {hw} = mock([json({detail: 'no such face'}, {status: 404})])
    const e = await refusal(hw.faces.get('nope'))
    expect(e.status).toBe(404)
    expect(e.statusCode).toBe(404)
    expect(e.message).toBe('no such face')
    expect(e.request).toEqual({method: 'GET', path: '/v1/faces/nope'})
  })

  it('{detail: {error, message}} keeps the code and the details', async () => {
    const {hw} = mock([json({detail: {error: 'insufficient_credit_for_rush', message: 'A rush costs $0.40 more.'}}, {status: 402})])
    const e = await refusal(hw.compile.documents.make('d', {rush: true}))
    expect(e.code).toBe('insufficient_credit_for_rush')
    expect(e.message).toBe('A rush costs $0.40 more.')
    expect(e.details).toEqual({error: 'insufficient_credit_for_rush', message: 'A rush costs $0.40 more.'})
    expect(e.hint).toMatch(/without rush/)
  })

  it('{error: "<code>", detail} and {detail, error_code}', async () => {
    let {hw} = mock([json({error: 'oauth_incomplete', detail: 'stopped partway'}, {status: 502})])
    let e = await refusal(hw.chat.completions.create({model: 'm', messages: []}))
    expect(e.code).toBe('oauth_incomplete')
    expect(e.message).toBe('stopped partway')
    expect(e.hint).toMatch(/Nothing was charged/)
    ;({hw} = mock([json({detail: 'not here', error_code: 'oauth_only_unavailable'}, {status: 422})]))
    e = await refusal(hw.chat.completions.create({model: 'm', messages: []}))
    expect(e.code).toBe('oauth_only_unavailable')
  })

  it('a nested {detail: {error: {message, code}}} is unwrapped', async () => {
    const {hw} = mock([json({detail: {error: {message: 'bad param', code: 'invalid_value'}}}, {status: 400})])
    const e = await refusal(hw.chat.completions.create({model: 'm', messages: []}))
    expect(e.message).toBe('bad param')
    expect(e.code).toBe('invalid_value')
  })

  it('a validation 422 lists each field', async () => {
    const {hw} = mock([json({detail: [{loc: ['body', 'alias'], msg: 'Field required', type: 'missing'}]}, {status: 422})])
    const e = await refusal(hw.faces.create({name: 'x'} as never))
    expect(e.message).toBe('body → alias: Field required')
  })

  it("a state refusal, {object: 'state.reply', error, text}, is thrown with its body", async () => {
    const body = {object: 'state.reply', error: 'the key "a" exists', text: 'the key "a" exists'}
    const {hw} = mock([json(body, {status: 409})])
    const e = await refusal(hw.states.items.add('fs_1', {key: 'a', value: 1}))
    expect(e.status).toBe(409)
    expect(e.message).toBe('the key "a" exists')
    expect(e.body).toEqual(body)
  })

  it('an answer that is not JSON says the server is not the API', async () => {
    const {hw} = mock([new Response('<html>bad gateway</html>', {status: 502, headers: {'content-type': 'text/html'}})], {maxRetries: 0})
    const e = await refusal(hw.models.list())
    expect(e.status).toBe(502)
    expect(e.message).toMatch(/did not answer like the Headwaters API/)
  })

  it('402 and 401 carry a hint', async () => {
    let {hw} = mock([json({detail: 'Not enough credit'}, {status: 402})])
    expect((await refusal(hw.models.list())).hint).toMatch(/Add credit/)
    ;({hw} = mock([json({detail: 'Invalid API key'}, {status: 401})]))
    expect((await refusal(hw.models.list())).hint).toMatch(/API key/)
  })

  it('a network failure is status 0, names the route, and is not retried for a POST', async () => {
    const calls: string[] = []
    const hw = new Headwaters({apiKey: KEY, fetch: async (u, init) => {
      calls.push(`${init?.method} ${u}`)
      throw Object.assign(new TypeError('fetch failed'), {cause: {code: 'ECONNREFUSED'}})
    }})
    const e = await refusal(hw.states.create())
    expect(e.status).toBe(0)
    expect(e.message).toMatch(/ECONNREFUSED/)
    expect(e.message).toMatch(/POST \/v1\/states/)
    expect(calls).toHaveLength(1)
  })
})

describe('the 200 that carries a refusal', () => {
  it('a held chat whose body is the refusal is thrown with its real status', async () => {
    const held = {detail: 'the face did not finish', error: {message: 'timed out', type: 'timeout', code: '504', status: 504}}
    const {hw} = mock([json(held, {headers: {'x-headwaters-held': '1'}})])
    const e = await refusal(hw.chat.completions.create({model: 'm', messages: [{role: 'user', content: 'hi'}]}))
    expect(e.status).toBe(504)
    expect(e.message).toBe('the face did not finish')
    expect(e.code).toBe('timeout')
  })

  it('a held decision refusal is thrown even without the header', async () => {
    const {hw} = mock([json({detail: 'decision model failed', error: {message: 'x', status: 503, code: 'model_error'}})])
    const e = await refusal(hw.maestro.decide({face: '@a', input: 'x', questions: []}))
    expect(e.status).toBe(503)
    expect(e.code).toBe('model_error')
  })

  it('a held request that ends with only keep-alive spaces is an error, not an empty answer', async () => {
    const spaces = () => new Response('   \n  ', {status: 200, headers: {'content-type': 'application/json', 'x-headwaters-held': '1'}})
    let {hw} = mock([spaces])
    const e = await refusal(hw.chat.completions.create({model: 'm', messages: [{role: 'user', content: 'hi'}]}))
    expect(e.status).toBe(502)
    expect(e.message).toMatch(/no body/)
    // the checkHeld routes, with or without the header
    ;({hw} = mock([() => new Response('  ', {status: 200, headers: {'content-type': 'application/json'}})]))
    expect((await refusal(hw.maestro.decide({face: '@a', input: 'x', questions: []}))).status).toBe(502)
    expect((await refusal(hw.maestro.choices({face: '@a', state: 'x'}))).status).toBe(502)
  })

  it('an empty 200 on a route that is not held is still an empty answer', async () => {
    const {hw} = mock([() => new Response('', {status: 200})])
    await expect(hw.states.items.delete('s1', 'a')).resolves.toBeUndefined()
  })

  it('an answer in any format is never read as a refusal', () => {
    expect(heldError({object: 'chat.completion', choices: [], error: {message: 'x'}})).toBeUndefined()
    expect(heldError({object: 'response', output: [], error: {message: 'x'}})).toBeUndefined()
    expect(heldError({type: 'message', content: [], error: {message: 'x'}})).toBeUndefined()
    expect(heldError({answers: [], error: {message: 'x'}})).toBeUndefined()
    expect(heldError({object: 'state.reply', text: 'x', error: {message: 'x'}})).toBeUndefined()
  })

  it('a stream that is one bare JSON refusal under a 200 is thrown', async () => {
    const {hw} = mock([sse(['{"error": {"message": "model is overloaded", "type": "overloaded_error"}}'])])
    const stream = await hw.chat.completions.create({model: 'm', messages: [], stream: true})
    const e = await refusal((async () => {
      for await (const _ of stream) void _
    })())
    expect(e.status).toBe(503)
    expect(e.message).toBe('model is overloaded')
  })
})

describe('429 and 5xx', () => {
  it('a 429 with Retry-After is waited out once, then asked again', async () => {
    vi.useFakeTimers()
    const {hw, sent} = mock([
      json({detail: 'Rate limit: 60 a minute'}, {status: 429, headers: {'retry-after': '7'}}),
      json({id: 'fs_1'}),
    ])
    const waits: number[] = []
    hw.core.onWait = (s, why) => why === 'rate_limit' && waits.push(s)
    const p = hw.states.create()
    await vi.advanceTimersByTimeAsync(6_900)
    expect(sent).toHaveLength(1)
    await vi.advanceTimersByTimeAsync(200)
    await expect(p).resolves.toEqual({id: 'fs_1'})
    expect(sent).toHaveLength(2)
    expect(waits).toEqual([7])
  })

  it('a second 429 is given back, with its hint', async () => {
    vi.useFakeTimers()
    const r429 = json({detail: 'Rate limit: 60 a minute'}, {status: 429, headers: {'retry-after': '1'}})
    const {hw, sent} = mock([r429, r429, json({})])
    const p = refusal(hw.models.list())
    await vi.advanceTimersByTimeAsync(1_100)
    const e = await p
    expect(sent).toHaveLength(2)
    expect(e.status).toBe(429)
    expect(e.retryAfter).toBe(1)
    expect(e.hint).toMatch(/Wait that long/)
  })

  it('a 429 for a used allowance, or a wait past the cap, is not waited', async () => {
    let {hw, sent} = mock([json({detail: 'Your plan allowance is used'}, {status: 429, headers: {'retry-after': '5'}})])
    let e = await refusal(hw.models.list())
    expect(sent).toHaveLength(1)
    expect(e.hint).toMatch(/api_fallback/)
    ;({hw, sent} = mock([json({detail: 'Rate limit'}, {status: 429, headers: {'retry-after': String(MAX_RATE_LIMIT_WAIT_S + 1)}})]))
    e = await refusal(hw.models.list())
    expect(sent).toHaveLength(1)
  })

  it('a GET 503 is retried up to maxRetries', async () => {
    vi.useFakeTimers()
    const {hw, sent} = mock([json({detail: 'down'}, {status: 503}), json({detail: 'down'}, {status: 503}), json({data: []})])
    const p = hw.models.list()
    await vi.advanceTimersByTimeAsync(20_000)
    await expect(p).resolves.toEqual({data: []})
    expect(sent).toHaveLength(3)
  })

  it('maxRetries 0 gives the first 503 back', async () => {
    const {hw, sent} = mock([json({detail: 'down'}, {status: 503})], {maxRetries: 0})
    await refusal(hw.models.list())
    expect(sent).toHaveLength(1)
  })

  it('a POST 500 or 503 without Retry-After is never retried: it may have done work', async () => {
    const {hw, sent} = mock([json({detail: 'down'}, {status: 503}), json({})])
    await refusal(hw.maestro.choices({face: '@a', state: 'x'}))
    expect(sent).toHaveLength(1)
  })

  it('a POST 503 marked retryable was refused before any work, and is sent again after its wait', async () => {
    vi.useFakeTimers()
    const {hw, sent} = mock([json({detail: 'warming up', retryable: true}, {status: 503, headers: {'retry-after': '3'}}), json({choices: []})])
    const p = hw.maestro.choices({face: '@a', state: 'x'})
    await vi.advanceTimersByTimeAsync(3_100)
    await expect(p).resolves.toEqual({choices: []})
    expect(sent).toHaveLength(2)
  })

  it('a POST or PATCH 503 that names a wait but is not marked retryable is not sent again: it may have charged or written', async () => {
    let {hw, sent} = mock([json({detail: 'busy'}, {status: 503, headers: {'retry-after': '2'}}), json({choices: []})])
    expect((await refusal(hw.maestro.choices({face: '@a', state: 'x'}))).status).toBe(503)
    expect(sent).toHaveLength(1)
    ;({hw, sent} = mock([json({detail: 'busy'}, {status: 503, headers: {'retry-after': '2'}}), json({})]))
    expect((await refusal(hw.states.items.edit('s1', 'a', {value: 1}))).status).toBe(503)
    expect(sent).toHaveLength(1)
  })

  it('a GET 503 that names a wait is sent again, marked or not', async () => {
    vi.useFakeTimers()
    const {hw, sent} = mock([json({detail: 'busy'}, {status: 503, headers: {'retry-after': '2'}}), json({data: []})])
    const p = hw.models.list()
    await vi.advanceTimersByTimeAsync(2_100)
    await expect(p).resolves.toEqual({data: []})
    expect(sent).toHaveLength(2)
  })

  it('a 503 that says retryable false is not waited', async () => {
    const {hw, sent} = mock([json({detail: 'no', retryable: false}, {status: 503, headers: {'retry-after': '3'}})])
    await refusal(hw.maestro.choices({face: '@a', state: 'x'}))
    expect(sent).toHaveLength(1)
  })

  it('timeout is one deadline: a wait that would pass it is not sat out', async () => {
    const {hw, sent} = mock([json({detail: 'warming up', retryable: true}, {status: 503, headers: {'retry-after': '3'}}), json({choices: []})], {timeout: 2000})
    const e = await refusal(hw.maestro.choices({face: '@a', state: 'x'}))
    expect(e.message).toMatch(/Timed out after 2000ms .*a wait of 3s before asking again would pass it/)
    expect(sent).toHaveLength(1)
  })

  it('timeout covers the attempts and the waits together', async () => {
    let n = 0
    const hw = new Headwaters({apiKey: KEY, timeout: 400, maxRetries: 10, fetch: async () => {
      n++
      await new Promise((r) => setTimeout(r, 150))
      return json({detail: 'down'}, {status: 502})
    }})
    const started = Date.now()
    const e = await refusal(hw.models.list())
    expect(e.message).toMatch(/Timed out after 400ms/)
    expect(Date.now() - started).toBeLessThan(1000)
    expect(n).toBeLessThan(4)
  })

  it('a timeout of Infinity, or past what setTimeout holds, is no limit', async () => {
    for (const timeout of [Infinity, 2 ** 31]) {
      const hw = new Headwaters({apiKey: KEY, timeout, fetch: async () => {
        await new Promise((r) => setTimeout(r, 5))
        return json({data: []})
      }})
      await expect(hw.models.list()).resolves.toBeDefined()
    }
  })

  it('timeout aborts a request that does not answer', async () => {
    const hw = new Headwaters({apiKey: KEY, timeout: 50, maxRetries: 0, fetch: (_u, init) => new Promise((_r, reject) => {
      init?.signal?.addEventListener('abort', () => reject(init.signal?.reason))
    })})
    const e = await refusal(hw.models.list())
    expect(e.message).toMatch(/Timed out after 50ms/)
  })
})

describe('streaming', () => {
  const chunk = (content: string) => JSON.stringify({id: 'c', object: 'chat.completion.chunk', model: 'm', choices: [{index: 0, delta: {content}, finish_reason: null}]})

  it('reads chunks split mid-event and mid-line, skips keep-alives, and stops at [DONE]', async () => {
    const one = `data: ${chunk('Hel')}\n\n`
    const two = `data: ${chunk('lo')}\n\n`
    const {hw, last} = mock([sse([': keep-alive\n\n', one.slice(0, 17), one.slice(17) + two.slice(0, 5), two.slice(5), 'data: [DONE]\n\n', `data: ${chunk('never')}\n\n`])])
    const stream = await hw.chat.completions.create({model: 'm', messages: [{role: 'user', content: 'hi'}], stream: true})
    let text = ''
    for await (const c of stream) text += c.choices[0]?.delta.content ?? ''
    expect(text).toBe('Hello')
    expect(last().body).toEqual({model: 'm', messages: [{role: 'user', content: 'hi'}], stream: true})
    expect(last().headers.Accept).toBe('text/event-stream')
  })

  it('a multi-byte character split across chunks is put back together', async () => {
    const bytes = new TextEncoder().encode(`data: ${chunk('café ✓')}\n\n`)
    const body = new ReadableStream<Uint8Array>({start(c) {
      c.enqueue(bytes.slice(0, bytes.length - 6))
      c.enqueue(bytes.slice(bytes.length - 6))
      c.close()
    }})
    const {hw} = mock([new Response(body, {headers: {'content-type': 'text/event-stream'}})])
    const stream = await hw.chat.completions.create({model: 'm', messages: [], stream: true})
    let text = ''
    for await (const c of stream) text += c.choices[0]?.delta.content ?? ''
    expect(text).toBe('café ✓')
  })

  it('an error event after the 200 is thrown, in each format', async () => {
    expect(streamErrorOf('{"error": {"message": "late", "code": 503}}')?.status).toBe(503)
    expect(streamErrorOf('{"type": "error", "code": "429", "message": "slow down"}')?.status).toBe(429)
    const m = streamErrorOf('{"type": "error", "error": {"type": "overloaded_error", "message": "busy"}}')
    expect(m?.status).toBe(503)
    expect(m?.code).toBe('overloaded_error')
    expect(streamErrorOf('{"choices": [], "error": null}')).toBeUndefined()

    const {hw} = mock([sse([`data: ${chunk('a')}\n\n`, 'event: error\ndata: {"type": "error", "error": {"type": "rate_limit_error", "message": "too many"}}\n\n'])])
    const stream = await hw.messages.create({model: 'm', max_tokens: 5, messages: [], stream: true})
    const got: unknown[] = []
    const e = await refusal((async () => {
      for await (const c of stream) got.push(c)
    })())
    expect(got).toHaveLength(1)
    expect(e.status).toBe(429)
  })

  it('named events are kept for formats that send them', async () => {
    const {hw} = mock([sse(['event: message_start\ndata: {"type":"message_start"}\n\n', 'event: message_stop\ndata: {"type":"message_stop"}\n\n'])])
    const stream = await hw.messages.create({model: 'm', max_tokens: 5, messages: [], stream: true})
    const names: Array<string | undefined> = []
    for await (const ev of stream.events()) names.push(ev.event)
    expect(names).toEqual(['message_start', 'message_stop'])
  })

  it('a refusal before the stream starts is thrown by create', async () => {
    const {hw} = mock([json({detail: 'Not enough credit'}, {status: 402})])
    const e = await refusal(hw.chat.completions.create({model: 'm', messages: [], stream: true}))
    expect(e.status).toBe(402)
  })
})

describe('redirects', () => {
  it('are not followed, and a redirect refusal is not retried', async () => {
    let calls = 0
    const seen: RequestInit[] = []
    const hw = new Headwaters({apiKey: KEY, maxRetries: 2, fetch: async (_u, init) => {
      calls++
      seen.push(init ?? {})
      throw new TypeError('fetch failed', {cause: new Error('unexpected redirect')})
    }})
    const e = await refusal(hw.models.list())
    expect(e.message).toMatch(/redirect, which is not followed/)
    expect(calls).toBe(1)
    expect(seen[0].redirect).toBe('error')
  })
})

describe('stopping a stream', () => {
  const chunk = (content: string) => `data: ${JSON.stringify({id: 'c', object: 'chat.completion.chunk', model: 'm', choices: [{index: 0, delta: {content}, finish_reason: null}]})}\n\n`

  it('aborting the signal after the first chunk ends the read with its reason and closes the body', async () => {
    const s = openSSE([chunk('a')])
    const {hw} = mock([() => s.response])
    const ctl = new AbortController()
    const stream = await hw.chat.completions.create({model: 'm', messages: [], stream: true}, {signal: ctl.signal})
    const got: string[] = []
    const why = new Error('stop')
    await expect((async () => {
      for await (const c of stream) {
        got.push(c.choices[0]?.delta.content ?? '')
        ctl.abort(why)
      }
    })()).rejects.toBe(why)
    expect(got).toEqual(['a'])
    expect(s.cancelled()).toBe(true)
  })

  it('aborting the signal while the stream is silent ends a read that is waiting', async () => {
    const s = openSSE([chunk('a')])
    const {hw} = mock([() => s.response])
    const ctl = new AbortController()
    const stream = await hw.chat.completions.create({model: 'm', messages: [], stream: true}, {signal: ctl.signal})
    const it = stream[Symbol.asyncIterator]()
    await it.next()
    const pending = it.next()
    setTimeout(() => ctl.abort(new Error('later')), 10)
    await expect(pending).rejects.toThrow('later')
    expect(s.cancelled()).toBe(true)
  })

  it('Stream.abort() cancels a read in progress, and the loop ends without an error', async () => {
    const s = openSSE([chunk('a'), chunk('b')])
    const {hw} = mock([() => s.response])
    const stream = await hw.chat.completions.create({model: 'm', messages: [], stream: true})
    const got: string[] = []
    for await (const c of stream) {
      got.push(c.choices[0]?.delta.content ?? '')
      await stream.abort()
    }
    expect(got).toEqual(['a'])
    expect(s.cancelled()).toBe(true)
  })

  it('Stream.abort() from elsewhere ends a read that is waiting on a silent stream', async () => {
    const s = openSSE([chunk('a')])
    const {hw} = mock([() => s.response])
    const stream = await hw.chat.completions.create({model: 'm', messages: [], stream: true})
    const got: string[] = []
    setTimeout(() => void stream.abort(), 10)
    for await (const c of stream) got.push(c.choices[0]?.delta.content ?? '')
    expect(got).toEqual(['a'])
    expect(s.cancelled()).toBe(true)
  })

  it('Stream.abort() before any read closes the body', async () => {
    const s = openSSE([chunk('a')])
    const {hw} = mock([() => s.response])
    const stream = await hw.chat.completions.create({model: 'm', messages: [], stream: true})
    await stream.abort()
    expect(s.cancelled()).toBe(true)
  })

  it('a break out of for await closes the connection', async () => {
    const s = openSSE([chunk('a'), chunk('b')])
    const {hw} = mock([() => s.response])
    const stream = await hw.chat.completions.create({model: 'm', messages: [], stream: true})
    for await (const c of stream) {
      void c
      break
    }
    expect(s.cancelled()).toBe(true)
  })

  it('a stream that falls silent for longer than the timeout is ended, and keep-alives count as sound', async () => {
    const s = openSSE([chunk('a')])
    const {hw} = mock([() => s.response])
    const stream = await hw.chat.completions.create({model: 'm', messages: [], stream: true}, {timeout: 60})
    const keep = setInterval(() => s.push(': keep-alive\n\n'), 20)
    setTimeout(() => clearInterval(keep), 150)
    const started = Date.now()
    const e = await refusal((async () => {
      for await (const c of stream) void c
    })())
    expect(e.message).toMatch(/sent nothing for 60ms/)
    expect(Date.now() - started).toBeGreaterThanOrEqual(150)
    expect(s.cancelled()).toBe(true)
  })

  it('over a real connection, a break, Stream.abort() and the signal each close the socket', async () => {
    const closed: string[] = []
    const server = createServer((req, res) => {
      res.writeHead(200, {'content-type': 'text/event-stream'})
      res.write(chunk('a'))
      res.on('close', () => closed.push(req.url ?? ''))
    })
    await new Promise<void>((r) => server.listen(0, '127.0.0.1', r))
    const {port} = server.address() as AddressInfo
    const hw = new Headwaters({apiKey: KEY, baseURL: `http://127.0.0.1:${port}/v1`})
    const until = async (path: string) => {
      for (let i = 0; i < 100 && !closed.some((u) => u.startsWith(path)); i++) await new Promise((r) => setTimeout(r, 10))
      return closed.some((u) => u.startsWith(path))
    }
    try {
      let stream = await hw.chat.completions.create({model: 'm', messages: [], stream: true})
      for await (const c of stream) {
        void c
        break
      }
      expect(await until('/v1/chat/completions')).toBe(true)

      closed.length = 0
      stream = await hw.chat.completions.create({model: 'm', messages: [], stream: true})
      for await (const c of stream) {
        void c
        await stream.abort()
      }
      expect(await until('/v1/chat/completions')).toBe(true)

      closed.length = 0
      const ctl = new AbortController()
      stream = await hw.chat.completions.create({model: 'm', messages: [], stream: true}, {signal: ctl.signal})
      await expect((async () => {
        for await (const c of stream) {
          void c
          ctl.abort(new Error('stop'))
        }
      })()).rejects.toThrow('stop')
      expect(await until('/v1/chat/completions')).toBe(true)
    } finally {
      server.closeAllConnections()
      await new Promise((r) => server.close(r))
    }
  })
})

describe('the key is never shown', () => {
  it('is not in JSON, inspect, String, or the client object', () => {
    const hw = new Headwaters({apiKey: KEY, fetch: async () => json({})})
    for (const s of [JSON.stringify(hw), inspect(hw, {depth: 10, showHidden: true}), String(hw), JSON.stringify(hw.core), inspect(hw.core, {depth: 10, showHidden: true}), JSON.stringify(Object.entries(hw))]) {
      expect(s).not.toContain(KEY)
      expect(s).not.toContain(KEY.slice(8))
    }
  })

  it('is not in any error: message, toString, JSON or inspect', async () => {
    const errs: HwAPIError[] = []
    let {hw} = mock([json({detail: 'Invalid API key'}, {status: 401})])
    errs.push(await refusal(hw.models.list()))
    ;({hw} = mock([new Response('nope', {status: 500, headers: {'content-type': 'text/plain'}})], {maxRetries: 0}))
    errs.push(await refusal(hw.models.list()))
    hw = new Headwaters({apiKey: KEY, maxRetries: 0, fetch: async () => {
      throw new TypeError('fetch failed')
    }})
    errs.push(await refusal(hw.models.list()))
    for (const e of errs) {
      for (const s of [e.message, e.toString(), JSON.stringify(e), inspect(e, {depth: 10, showHidden: true}), String(e.stack)]) {
        expect(s).not.toContain(KEY)
      }
    }
  })

  it('a missing key is refused at construction, naming the env var, not a value', () => {
    const env = process.env.HEADWATERS_API_KEY
    delete process.env.HEADWATERS_API_KEY
    try {
      expect(() => new Headwaters({fetch: async () => json({})})).toThrow(/HEADWATERS_API_KEY/)
    } finally {
      if (env !== undefined) process.env.HEADWATERS_API_KEY = env
    }
  })

  it('the base URL is read from HEADWATERS_BASE_URL when not passed', async () => {
    const env = process.env.HEADWATERS_BASE_URL
    process.env.HEADWATERS_BASE_URL = 'https://staging.example.test/v1'
    try {
      let url = ''
      const hw = new Headwaters({apiKey: KEY, fetch: async (u) => {
        url = u
        return json({})
      }})
      await hw.models.list()
      expect(url).toBe('https://staging.example.test/v1/models')
    } finally {
      if (env === undefined) delete process.env.HEADWATERS_BASE_URL
      else process.env.HEADWATERS_BASE_URL = env
    }
  })

  it('the key is read from HEADWATERS_API_KEY when not passed', async () => {
    const env = process.env.HEADWATERS_API_KEY
    process.env.HEADWATERS_API_KEY = 'hw_from_env'
    try {
      let auth = ''
      const hw = new Headwaters({fetch: async (_u, init) => {
        auth = (init?.headers as Record<string, string>).Authorization
        return json({})
      }})
      await hw.models.list()
      expect(auth).toBe('Bearer hw_from_env')
    } finally {
      if (env === undefined) delete process.env.HEADWATERS_API_KEY
      else process.env.HEADWATERS_API_KEY = env
    }
  })
})
