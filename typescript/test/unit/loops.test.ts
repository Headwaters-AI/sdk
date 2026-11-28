import {afterEach, describe, expect, it, vi} from 'vitest'
import {CompileStopped, CompileWaitTimeout, DEFAULT_MAX_CALLS, Headwaters, HwAPIError} from '../../src/index.js'
import {KEY, json, mock} from './helpers.js'

afterEach(() => {
  vi.useRealTimers()
})

describe('compile waitUntilDone', () => {
  it('reads the cheap status route until compiled, reporting each change', async () => {
    vi.useFakeTimers()
    const {hw, sent} = mock([
      json({id: 'd', status: 'queued', progress: 0}),
      json({id: 'd', status: 'compiling', progress: 0.5}),
      json({id: 'd', status: 'compiling', progress: 0.5}),
      json({id: 'd', status: 'compiled', progress: 1}),
    ])
    const seen: unknown[] = []
    const p = hw.compile.documents.waitUntilDone('d', {intervalMs: 1000, onProgress: (x) => seen.push([x.status, x.progress])})
    await vi.advanceTimersByTimeAsync(30_000)
    const done = await p
    expect(done.status).toBe('compiled')
    expect(sent.every((s) => s.path === '/v1/compile/documents/d' && s.query.status_only === 'true')).toBe(true)
    expect(seen).toEqual([['queued', 0], ['compiling', 0.5], ['compiled', 1]])
  })

  it('waits through a failure the server is still retrying, and stops on one it is not', async () => {
    vi.useFakeTimers()
    const {hw} = mock([
      json({id: 't', status: 'failed', finishing: true}),
      json({id: 't', status: 'failed', finishing: false, stall_reason: 'source too short'}),
    ])
    const p = hw.compile.threads.waitUntilDone('t', {intervalMs: 10}).catch((e) => e)
    await vi.advanceTimersByTimeAsync(1000)
    const e = await p
    expect(e).toBeInstanceOf(CompileStopped)
    expect(e.status).toBe('failed')
    expect(e.message).toMatch(/source too short/)
  })

  it('a paused compile stops the wait, and a wait that runs out says the compile goes on', async () => {
    vi.useFakeTimers()
    let {hw} = mock([json({id: 'd', status: 'paused'})])
    expect(await hw.compile.documents.waitUntilDone('d').catch((e) => e)).toBeInstanceOf(CompileStopped)
    ;({hw} = mock([json({id: 'd', status: 'compiling', progress: 0.1})]))
    const p = hw.compile.documents.waitUntilDone('d', {intervalMs: 1000, timeoutMs: 3000}).catch((e) => e)
    await vi.advanceTimersByTimeAsync(10_000)
    const e = await p
    expect(e).toBeInstanceOf(CompileWaitTimeout)
    expect(e.message).toMatch(/goes on/)
  })
})

describe('the state loops send what the CLI sends', () => {
  it('states.rank weighs the premise on /v1/decisions', async () => {
    const {hw, sent} = mock([json({weigh: {written: true, edges: [{id: 'a', p: 0.7}, {id: 'b', p: 0.3}]}, usage: {input_tokens: 10, output_tokens: 2}})])
    const r = await hw.states.rank('fs_1', 'the menu', {face: 'home-cook'})
    expect(sent[0].method).toBe('POST')
    expect(sent[0].path).toBe('/v1/decisions')
    expect(sent[0].body).toEqual({model: '@home-cook:maestro-1/jev-latest', conversation: 'fs_1', weigh: {premise: 'the menu', kind: 'or'}})
    expect(r.result[0]).toBe('Ranked: "a" (p 0.7), "b" (p 0.3).')
    expect(r.calls).toBe(1)
  })

  it('states.choices reads the proof as json with all, then asks the face with the premise', async () => {
    const {hw, sent} = mock([
      json({premises: [{key: 'the menu', role: null, origin: 'agent', op: null, children: [], on: []}]}),
      json({choices: [{name: 'pasta', description: 'Pasta primavera.'}], usage: {input_tokens: 5, output_tokens: 5}}),
      json({premises: [{key: 'the menu', role: null, origin: 'agent', op: null, children: [], on: []}]}),
      json({matches: []}),
      json({new: ['pasta'], matched: []}),
      json({object: 'state.reply', text: 'ok'}),
    ])
    const r = await hw.states.choices('fs_1', 'the menu', {face: '@cook', question: 'What to cook?'})
    expect(sent[0].path).toBe('/v1/states/fs_1/proof')
    expect(sent[0].query).toEqual({format: 'json', all: 'true'})
    expect(sent[1].body).toMatchObject({model: '@cook:maestro-1', state_id: 'fs_1', premise: 'the menu'})
    expect((sent[1].body as {instructions: string}).instructions).toMatch(/^What to cook\?\n/)
    expect(sent[4].body).toEqual({state_id: 'fs_1', into: 'the menu', kind: 'or', options: [{name: 'pasta', description: 'Pasta primavera.'}]})
    expect(sent[5].method).toBe('PATCH')
    expect(sent[5].body).toEqual({key: 'the menu', refinement: 'complete', refined_by: 'choices'})
    expect(r.result.at(-1)).toBe('Wrote 1 candidate(s) under "the menu": "pasta".')
  })
})

type FakePremise = {
  key: string; number: null; value: string; role: string | null; origin: string; status: string; truth: string
  op: string | null; children: string[]; on: string[]; refinement: string | null; await: string | null; messages: unknown[]
}

/**
 * A state server in memory whose decision model always says "needs AND" and passes every
 * condition, and whose face proposes `fan` new conditions to every question: a tree that
 * never ends. Each model call reports 100 input and 10 output tokens.
 */
function alwaysAnd(opts: {fan?: number; premises?: FakePremise[]; probability?: unknown; onModelCall?: (n: number) => Response | void} = {}) {
  const fan = opts.fan ?? 8
  const P = new Map<string, FakePremise>()
  const premise = (key: string, more: Partial<FakePremise> = {}): FakePremise => ({
    key, number: null, value: key, role: null, origin: 'agent', status: 'open', truth: 'unknown',
    op: null, children: [], on: [], refinement: null, await: null, messages: [], ...more,
  })
  for (const p of opts.premises ?? [premise('the dinner is planned', {role: 'goal'})]) P.set(p.key, premise(p.key, p))
  const sent: Array<{method: string; path: string; body: Record<string, unknown>; query: URLSearchParams}> = []
  let n = 0
  let modelCalls = 0
  const usage = {input_tokens: 100, output_tokens: 10}
  const fetch = async (input: string, init: RequestInit = {}) => {
    if (init.signal?.aborted) throw init.signal.reason
    const url = new URL(input)
    const method = init.method ?? 'GET'
    const body = typeof init.body === 'string' ? JSON.parse(init.body) as Record<string, unknown> : {}
    sent.push({method, path: url.pathname, body, query: url.searchParams})
    if (body.model !== undefined) {
      const r = opts.onModelCall?.(++modelCalls)
      if (r) return r
    }
    if (method === 'GET' && url.pathname.endsWith('/proof')) {
      if (url.searchParams.has('query')) return json({matches: []})
      return json({premises: [...P.values()]})
    }
    if (method === 'GET' && url.pathname.endsWith('/premise')) return json({matches: []})
    if (url.pathname === '/v1/choices') {
      if (body.into !== undefined) {
        const into = P.get(String(body.into)) as FakePremise
        into.op = String(body.kind)
        const made: string[] = []
        for (const o of body.options as Array<{name: string; description: string}>) {
          P.set(o.name, premise(o.name, {value: o.description}))
          into.children.push(o.name)
          made.push(o.name)
        }
        return json({new: made, matched: []})
      }
      const choices = Array.from({length: fan}, () => {
        n++
        return {name: `condition ${n}`, description: `It holds only if: condition ${n} is true.`}
      })
      return json({choices, question: 'Which?', usage})
    }
    if (url.pathname === '/v1/decisions') {
      const answers = (body.questions as Array<{type: string; name: string}>).map((q) => q.type === 'predicate'
        ? {name: q.name, type: 'predicate', probability: 'probability' in opts ? opts.probability : 0.9}
        : {name: q.name, type: 'choice', probabilities: [
          {value: 'split it into conditions', probability: 0.91}, {value: 'pin it to one meaning', probability: 0.03},
          {value: 'one test settles it', probability: 0.03}, {value: 'ask the human', probability: 0.03}]})
      return json({answers, usage})
    }
    if (method === 'PATCH') {
      const p = P.get(String(body.key))
      if (p && typeof body.refinement === 'string') p.refinement = body.refinement
      return json({object: 'state.reply', text: 'ok'})
    }
    if (method === 'DELETE') {
      P.delete(url.searchParams.get('key') ?? '')
      return json({object: 'state.reply', text: 'ok'})
    }
    return json({object: 'state.reply', text: 'ok'})
  }
  const hw = new Headwaters({apiKey: KEY, fetch, maxRetries: 0})
  const model = () => sent.filter((s) => s.body.model !== undefined)
  return {hw, sent, model, P}
}

async function thrown(p: Promise<unknown>): Promise<HwAPIError> {
  try {
    await p
  } catch (err) {
    expect(err).toBeInstanceOf(HwAPIError)
    return err as HwAPIError
  }
  throw new Error('expected a refusal')
}

describe('what a state loop may spend', () => {
  it('a recursive refine with no limit on depth stops at the default of 200 model calls, and says what it spent', async () => {
    const {hw, model} = alwaysAnd()
    const e = await thrown(hw.states.refine('fs_1', 'the dinner is planned', {face: '@cook', recursive: true, depth: Infinity}))
    expect(e.code).toBe('budget_exceeded')
    expect(model()).toHaveLength(DEFAULT_MAX_CALLS)
    expect(e.spent?.calls).toBe(DEFAULT_MAX_CALLS)
    expect(e.spent?.usage).toEqual({input_tokens: 100 * DEFAULT_MAX_CALLS, output_tokens: 10 * DEFAULT_MAX_CALLS})
    expect(e.spent?.tree?.refined[0]).toBe('the dinner is planned')
    expect(e.spent?.steps.length).toBeGreaterThan(0)
  })

  it('maxCalls and maxTokens are the caller\'s to set, and are checked before each call is sent', async () => {
    let f = alwaysAnd()
    let e = await thrown(f.hw.states.refine('fs_1', 'the dinner is planned', {face: '@cook', recursive: true, maxCalls: 7}))
    expect(f.model()).toHaveLength(7)
    expect(e.spent?.calls).toBe(7)

    f = alwaysAnd()
    e = await thrown(f.hw.states.refine('fs_1', 'the dinner is planned', {face: '@cook', maxTokens: 500}))
    expect(e.code).toBe('budget_exceeded')
    // 110 tokens a call: the fifth reaches 550, so a sixth is never sent
    expect(f.model()).toHaveLength(5)
    expect(e.spent?.usage).toEqual({input_tokens: 500, output_tokens: 50})

    f = alwaysAnd()
    e = await thrown(f.hw.states.choices('fs_1', 'the dinner is planned', {face: '@cook', maxCalls: 0}))
    expect(f.model()).toHaveLength(0)
    expect(e.spent?.calls).toBe(0)

    await expect(alwaysAnd().hw.states.refine('fs_1', 'k', {face: '@cook', maxCalls: -1})).rejects.toThrow(TypeError)
  })

  it('a refusal from the server part way carries what was spent too', async () => {
    const f = alwaysAnd({onModelCall: (n) => {
      if (n === 4) return json({detail: 'Not enough credit'}, {status: 402})
    }})
    const e = await thrown(f.hw.states.refine('fs_1', 'the dinner is planned', {face: '@cook'}))
    expect(e.status).toBe(402)
    expect(e.spent?.calls).toBe(3)
    expect(e.spent?.usage.input_tokens).toBe(300)
  })

  it('the request options go on every request the loop sends: a signal stops it', async () => {
    const ctl = new AbortController()
    const f = alwaysAnd({onModelCall: (n) => {
      if (n === 3) ctl.abort(new Error('enough'))
    }})
    await expect(f.hw.states.refine('fs_1', 'the dinner is planned', {face: '@cook', recursive: true}, {signal: ctl.signal})).rejects.toThrow('enough')
    expect(f.model()).toHaveLength(3)
  })

  it('what a new sub-goal needs is decided once, not again when the tree refines it', async () => {
    const f = alwaysAnd({fan: 2})
    await thrown(f.hw.states.refine('fs_1', 'the dinner is planned', {face: '@cook', recursive: true, maxCalls: 150}))
    const asked = new Map<string, number>()
    for (const s of f.model()) {
      for (const q of (s.body.questions as Array<{name: string; instructions: string}> | undefined) ?? []) {
        if (q.name === 'kind') asked.set(q.instructions, (asked.get(q.instructions) ?? 0) + 1)
      }
    }
    expect(asked.size).toBeGreaterThan(3)
    for (const [, times] of asked) expect(times).toBe(1)
  })
})

describe('a decision with no p', () => {
  const rewritten = (): FakePremise[] => [
    {key: 'the dinner is planned', number: null, value: 'A dinner for eight', role: 'goal', origin: 'agent', status: 'open', truth: 'unknown',
      op: 'and', children: ['the guests'], on: [], refinement: 'incomplete', await: null, messages: []},
    {key: 'the guests', number: null, value: 'Six, one vegan', role: null, origin: 'agent', status: 'open', truth: 'unknown',
      op: null, children: [], on: [], refinement: null, await: null, messages: []},
  ]

  for (const probability of [null, undefined, 'high', 1.5]) {
    it(`is no answer (${String(probability)}): the recheck cuts nothing, and no DELETE is sent`, async () => {
      const f = alwaysAnd({premises: rewritten(), probability})
      const e = await thrown(f.hw.states.refine('fs_1', 'the dinner is planned', {face: '@cook'}))
      expect(e.status).toBe(503)
      expect(f.sent.filter((s) => s.method === 'DELETE')).toHaveLength(0)
      expect(f.P.has('the guests')).toBe(true)
      expect(e.spent?.calls).toBe(1)
    })
  }

  it('a p of 0 is an answer, and the sub-goal it no longer needs is cut', async () => {
    const f = alwaysAnd({premises: rewritten(), probability: 0})
    await f.hw.states.refine('fs_1', 'the dinner is planned', {face: '@cook'}).catch(() => undefined)
    expect(f.sent.filter((s) => s.method === 'DELETE')).toHaveLength(1)
  })
})

describe('premise keys are only ever premises', () => {
  for (const key of ['constructor', 'toString', '__proto__', 'hasOwnProperty']) {
    it(`"${key}" that is not in the state is a 404, with no billed call`, async () => {
      for (const run of [
        (hw: Headwaters) => hw.states.refine('fs_1', key, {face: '@cook'}),
        (hw: Headwaters) => hw.states.refine('fs_1', key, {face: '@cook', recursive: true}),
        (hw: Headwaters) => hw.states.choices('fs_1', key, {face: '@cook'}),
      ]) {
        const f = alwaysAnd()
        const e = await thrown(run(f.hw))
        expect(e.status).toBe(404)
        expect(f.model()).toHaveLength(0)
        expect(e.spent?.calls).toBe(0)
      }
    })
  }

  it('a premise named "constructor" is refined like any other', async () => {
    const f = alwaysAnd({fan: 1, premises: [{key: 'constructor', number: null, value: 'the builder', role: 'goal', origin: 'agent',
      status: 'open', truth: 'unknown', op: null, children: [], on: [], refinement: null, await: null, messages: []}]})
    const r = await f.hw.states.refine('fs_1', 'constructor', {face: '@cook'})
    expect(r.calls).toBeGreaterThan(0)
    expect(f.P.get('constructor')?.children.length).toBeGreaterThan(0)
  })
})
