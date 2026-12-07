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

describe('the state loops read the state and write back items', () => {
  it('states.rank asks a stateless decision over the branch, writes it back, then each p naming it', async () => {
    const {hw, sent} = mock([
      json({object: 'list', data: [
        {type: 'premise', key: 'the menu', op: 'or', candidates: ['a', 'b'], children: ['a', 'b']},
        {type: 'premise', key: 'a', value: 'pasta'}, {type: 'premise', key: 'b', value: 'curry'}]}),
      json({text: '1 the dinner\n1.1 the menu'}),
      json({text: '1.1 the menu\n1.1.1 a\n1.1.2 b'}),
      json({answers: [{name: 'rank', type: 'choice', choice: 'a', probabilities: [{value: 'a', probability: 0.7}, {value: 'b', probability: 0.3}]}], usage: {input_tokens: 10, output_tokens: 2}}),
      json({object: 'state.reply', text: 'ok', items: [{type: 'decision', id: 'dec_1'}]}),
      json({object: 'state.reply', text: 'ok'}),
      json({object: 'state.reply', text: 'ok'}),
    ])
    const r = await hw.states.rank('fs_1', 'the menu', {face: 'home-cook'})
    expect(sent[0].path).toBe('/v1/states/fs_1/items')
    expect(sent[0].query).toEqual({key: 'the menu', depth: '1', format: 'json'})
    expect(sent[1].query).toEqual({format: 'context', key: 'the menu', up: 'true'})
    expect(sent[3].path).toBe('/v1/decisions')
    expect(sent[3].body).toMatchObject({model: '@home-cook:maestro-1/jev-latest', input: '1 the dinner\n1.1 the menu\n\n1.1 the menu\n1.1.1 a\n1.1.2 b'})
    expect(sent[3].body).not.toHaveProperty('state_id')
    expect(sent[4].body).toEqual({items: [{type: 'decision', question: 'Which candidate for "the menu" should be tried first?', options: ['a', 'b'],
      chosen: 'a', p: {a: 0.7, b: 0.3}, model: '@home-cook:maestro-1/jev-latest', depends_on: ['the menu']}]})
    expect(sent[5]).toMatchObject({method: 'PATCH', path: '/v1/states/fs_1/items/a', body: {p: 0.7, decision: 'dec_1'}})
    expect(sent[6]).toMatchObject({method: 'PATCH', path: '/v1/states/fs_1/items/b', body: {p: 0.3, decision: 'dec_1'}})
    expect(r.result[0]).toBe('Ranked: "a" (p 0.7), "b" (p 0.3).')
    expect(r.calls).toBe(1)
  })

  it('states.choices reads the items as json with all, shows the face the path down to the premise, and writes the candidates as one batch', async () => {
    const {hw, sent} = mock([
      json({object: 'list', data: [{type: 'premise', key: 'the menu', role: null, origin: 'agent', op: null, children: [], on: []}]}),
      json({text: '1 the menu'}),
      json({choices: [{name: 'pasta', description: 'Pasta primavera.'}], usage: {input_tokens: 5, output_tokens: 5}}),
      json({object: 'list', data: [{type: 'premise', key: 'the menu', role: null, origin: 'agent', op: null, children: [], on: []}]}),
      json({object: 'state.reply', text: 'ok', items: [{type: 'premise', key: 'pasta'}]}),
      json({object: 'state.reply', text: 'ok'}),
    ], {})
    const r = await hw.states.choices('fs_1', 'the menu', {face: '@cook', question: 'What to cook?', as: 'ada'})
    expect(sent[0].query).toEqual({format: 'json', all: 'true'})
    expect(sent[1].query).toEqual({format: 'context', key: 'the menu', up: 'true'})
    expect(sent[2].body).toMatchObject({model: '@cook:maestro-1', state: '1 the menu'})
    expect((sent[2].body as {instructions: string}).instructions).toMatch(/^What to cook\?\n/)
    expect(sent[4].body).toEqual({items: [{type: 'premise', key: 'pasta', value: 'Pasta primavera.', or: 'the menu', status: 'assumed', as: 'ada'}]})
    expect(sent[5]).toMatchObject({method: 'PATCH', path: '/v1/states/fs_1/items/the%20menu', body: {refinement: 'complete', refined_by: 'choices', as: 'ada'}})
    expect(r.result.at(-1)).toBe('Wrote 1 candidate(s) under "the menu": "pasta".')
  })

  it('a proposal whose key is a premise elsewhere is not written: a premise has one parent', async () => {
    const {hw, sent} = mock([
      json({object: 'list', data: [{type: 'premise', key: 'the menu', origin: 'agent', role: null, op: null, children: [], on: []},
        {type: 'premise', key: 'pasta', origin: 'agent', role: null, op: null, children: [], on: []}]}),
      json({text: '1 the menu'}),
      json({choices: [{name: 'pasta', description: 'Pasta.'}], usage: {input_tokens: 1, output_tokens: 1}}),
      json({object: 'list', data: [{type: 'premise', key: 'the menu', children: []}, {type: 'premise', key: 'pasta', children: []}]}),
    ])
    const r = await hw.states.choices('fs_1', 'the menu', {face: '@cook', question: 'q'})
    expect(sent.filter((s) => s.method === 'POST' && s.path.endsWith('/items'))).toHaveLength(0)
    expect(r.steps.join('\n')).toMatch(/"pasta" already exists elsewhere/)
  })
})

type FakePremise = {
  key: string; number: null; value: string; role: string | null; origin: string; status: string; truth: string
  op: string | null; children: string[]; on: string[]; refinement: string | null; await: string | null
}

/**
 * A state server in memory (the items API) whose decision model always says "needs AND" and
 * passes every condition, and whose face proposes `fan` new conditions to every question: a
 * tree that never ends. Each model call reports 100 input and 10 output tokens.
 */
function alwaysAnd(opts: {fan?: number; premises?: FakePremise[]; messages?: Array<Record<string, unknown>>; probability?: unknown; onModelCall?: (n: number) => Response | void} = {}) {
  const fan = opts.fan ?? 8
  const P = new Map<string, FakePremise>()
  const messages: Array<Record<string, unknown>> = [...(opts.messages ?? [])]
  const premise = (key: string, more: Partial<FakePremise> = {}): FakePremise => ({
    key, number: null, value: key, role: null, origin: 'agent', status: 'open', truth: 'unknown',
    op: null, children: [], on: [], refinement: null, await: null, ...more,
  })
  for (const p of opts.premises ?? [premise('the dinner is planned', {role: 'goal'})]) P.set(p.key, premise(p.key, p))
  const sent: Array<{method: string; path: string; body: Record<string, unknown>; query: URLSearchParams}> = []
  let n = 0
  let d = 0
  let modelCalls = 0
  const usage = {input_tokens: 100, output_tokens: 10}
  const isModel = (path: string) => path === '/v1/choices' || path === '/v1/decisions'
  const fetch = async (input: string, init: RequestInit = {}) => {
    if (init.signal?.aborted) throw init.signal.reason
    const url = new URL(input)
    const method = init.method ?? 'GET'
    const body = typeof init.body === 'string' ? JSON.parse(init.body) as Record<string, unknown> : {}
    sent.push({method, path: url.pathname, body, query: url.searchParams})
    if (isModel(url.pathname)) {
      const r = opts.onModelCall?.(++modelCalls)
      if (r) return r
    }
    const itemKey = /\/items\/(.+)$/.exec(url.pathname)
    if (method === 'GET' && url.pathname.endsWith('/items')) {
      if (url.searchParams.has('query')) return json({object: 'list', data: [], matches: []})
      if (url.searchParams.get('format') === 'context') return json({object: 'state.items', format: 'text', text: `the state at ${url.searchParams.get('key') ?? 'its roots'}`})
      return json({object: 'list', data: [...[...P.values()].map((p) => ({type: 'premise', ...p})), ...messages]})
    }
    if (method === 'POST' && url.pathname.endsWith('/items')) {
      const items = (body.items as Array<Record<string, unknown>> | undefined) ?? [body]
      const out = []
      for (const it of items) {
        if (it.type === 'decision') { out.push({type: 'decision', id: `dec_${++d}`}); continue }
        if (it.type === 'message') { messages.push({...it, about: [it.about]}); out.push({type: 'message', id: `msg_${messages.length}`}); continue }
        const parent = (it.and ?? it.or) as string | undefined
        P.set(String(it.key), premise(String(it.key), {value: String(it.value), role: (it.role as string) ?? null}))
        if (parent && P.get(parent)) {
          P.get(parent)!.op = it.and !== undefined ? 'and' : 'or'
          P.get(parent)!.children.push(String(it.key))
        }
        out.push({type: 'premise', key: it.key})
      }
      return json({object: 'state.reply', text: 'ok', items: out})
    }
    if (url.pathname === '/v1/choices') {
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
    if (method === 'PATCH' && itemKey) {
      const p = P.get(decodeURIComponent(itemKey[1]))
      if (p && typeof body.refinement === 'string') p.refinement = body.refinement
      return json({object: 'state.reply', text: 'ok'})
    }
    if (method === 'DELETE' && itemKey) {
      P.delete(decodeURIComponent(itemKey[1]))
      return json({object: 'state.reply', text: 'ok'})
    }
    return json({object: 'state.reply', text: 'ok'})
  }
  const hw = new Headwaters({apiKey: KEY, fetch, maxRetries: 0})
  const model = () => sent.filter((s) => isModel(s.path))
  return {hw, sent, model, P, messages}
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
      op: 'and', children: ['the guests'], on: [], refinement: 'incomplete', await: null},
    {key: 'the guests', number: null, value: 'Six, one vegan', role: null, origin: 'agent', status: 'open', truth: 'unknown',
      op: null, children: [], on: [], refinement: null, await: null},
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
    const del = f.sent.filter((s) => s.method === 'DELETE')
    expect(del).toHaveLength(1)
    expect(del[0].path).toBe('/v1/states/fs_1/items/the%20guests')
  })

  it('a sub-goal with the human\'s words about it (a user message) is never cut', async () => {
    const f = alwaysAnd({premises: rewritten(), probability: 0, messages: [{type: 'message', role: 'user', author: 'human', about: ['the guests'], content: [{type: 'input_text', text: 'six of us'}]}]})
    await f.hw.states.refine('fs_1', 'the dinner is planned', {face: '@cook'}).catch(() => undefined)
    expect(f.sent.filter((s) => s.method === 'DELETE')).toHaveLength(0)
  })

  it('each decision is sent the state as text, never a state id, and written back with what it depends on', async () => {
    const f = alwaysAnd({premises: rewritten(), probability: 0.9})
    await f.hw.states.refine('fs_1', 'the dinner is planned', {face: '@cook', maxCalls: 1}).catch(() => undefined)
    const dec = f.sent.find((s) => s.path === '/v1/decisions')!
    expect(dec.body).not.toHaveProperty('state_id')
    expect(dec.body).not.toHaveProperty('depends_on')
    expect(String(dec.body.input)).toContain('the state at the dinner is planned')
    const back = f.sent.find((s) => s.method === 'POST' && s.path.endsWith('/items'))!
    expect((back.body.items as Array<Record<string, unknown>>)[0]).toMatchObject({type: 'decision', options: ['true', 'false'], chosen: 'true',
      depends_on: ['the dinner is planned', 'the guests'], model: '@cook:maestro-1/jev-latest'})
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
      status: 'open', truth: 'unknown', op: null, children: [], on: [], refinement: null, await: null}]})
    const r = await f.hw.states.refine('fs_1', 'constructor', {face: '@cook'})
    expect(r.calls).toBeGreaterThan(0)
    expect(f.P.get('constructor')?.children.length).toBeGreaterThan(0)
  })
})
