import {inspect} from 'node:util'
import {afterEach, describe, expect, it, vi} from 'vitest'
import {Headwaters, HwAPIError, MAX_RATE_LIMIT_WAIT_S, heldError, streamErrorOf} from '../../src/index.js'
import {KEY, json, mock, sse} from './helpers.js'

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
    const e = await refusal(hw.states.premises.add('fs_1', {key: 'a'}))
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

  it('a POST 503 that names a wait was refused before any work, and is retried after it', async () => {
    vi.useFakeTimers()
    const {hw, sent} = mock([json({detail: 'warming up'}, {status: 503, headers: {'retry-after': '3'}}), json({choices: []})])
    const p = hw.maestro.choices({face: '@a', state: 'x'})
    await vi.advanceTimersByTimeAsync(3_100)
    await expect(p).resolves.toEqual({choices: []})
    expect(sent).toHaveLength(2)
  })

  it('a 503 that says retryable false is not waited', async () => {
    const {hw, sent} = mock([json({detail: 'no', retryable: false}, {status: 503, headers: {'retry-after': '3'}})])
    await refusal(hw.maestro.choices({face: '@a', state: 'x'}))
    expect(sent).toHaveLength(1)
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
