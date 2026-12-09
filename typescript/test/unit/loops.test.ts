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

describe('the state loops name the state as each call\'s causal state', () => {
  it('states.rank reads the premises, asks a decision that names the premise, then writes each p naming the decision the server wrote', async () => {
    const {hw, sent} = mock([
      json({object: 'list', data: [
        {type: 'premise', key: 'the menu', op: 'or', candidates: ['a', 'b'], children: ['a', 'b']},
        {type: 'premise', key: 'a', value: 'pasta', children: []}, {type: 'premise', key: 'b', value: 'curry', children: []}]}),
      json({answers: [{name: 'rank', type: 'choice', choice: 'a', probabilities: [{value: 'a', probability: 0.7}, {value: 'b', probability: 0.3}]}],
        usage: {input_tokens: 10, output_tokens: 2}, causal_state: {id: 'fs_1', premises: 3, log_items: 0, log_dropped: 0, written: ['dec_1']}}),
      json({object: 'state.reply', text: 'ok'}),
      json({object: 'state.reply', text: 'ok'}),
    ])
    const r = await hw.states.rank('fs_1', 'the menu', {face: 'home-cook'})
    expect(sent.map((x) => `${x.method} ${x.path}`)).toEqual(['GET /v1/states/fs_1/items', 'POST /v1/decisions',
      'PATCH /v1/states/fs_1/items/a', 'PATCH /v1/states/fs_1/items/b'])
    expect(sent[0].query).toEqual({format: 'json', all: 'true'})
    expect(sent[1].body).toEqual({model: '@home-cook:maestro-1/jev-latest', causal_state: {id: 'fs_1', keys: ['the menu']}, depends_on: ['the menu'],
      questions: [{type: 'choice', name: 'rank', instructions: 'Which candidate for "the menu", if it works, settles it on its own and is most likely to work?',
        choices: [{value: 'a', description: 'pasta'}, {value: 'b', description: 'curry'}]}]})
    expect(sent[2].body).toEqual({p: 0.7, decision: 'dec_1'})
    expect(sent[3].body).toEqual({p: 0.3, decision: 'dec_1'})
    expect(r.result[0]).toBe('Ranked: "a" (p 0.7), "b" (p 0.3).')
    expect(r.calls).toBe(1)
  })

  it('states.choices names the premise as the causal state, records no choices item itself, and writes the candidates as one batch', async () => {
    const {hw, sent} = mock([
      json({object: 'list', data: [{type: 'premise', key: 'the menu', role: null, origin: 'agent', op: null, children: [], on: []}]}),
      json({choices: [{name: 'pasta', description: 'Pasta primavera.'}], usage: {input_tokens: 5, output_tokens: 5}, causal_state: {written: ['cho_1', 'cho_1']}}),
      json({object: 'list', data: [{type: 'premise', key: 'the menu', role: null, origin: 'agent', op: null, children: [], on: []}]}),
      json({object: 'list', data: [], matches: []}),
      json({object: 'state.reply', text: 'ok', items: [{type: 'premise', key: 'pasta'}]}),
      json({object: 'state.reply', text: 'ok'}),
    ], {})
    const r = await hw.states.choices('fs_1', 'the menu', {face: '@cook', question: 'What to cook?', author: 'ada'})
    expect(sent.map((x) => `${x.method} ${x.path}`)).toEqual(['GET /v1/states/fs_1/items', 'POST /v1/choices', 'GET /v1/states/fs_1/items',
      'GET /v1/states/fs_1/items', 'POST /v1/states/fs_1/items', 'PATCH /v1/states/fs_1/items/the%20menu'])
    expect(sent[0].query).toEqual({format: 'json', all: 'true'})
    expect(sent[1].body).toMatchObject({model: '@cook:maestro-1', causal_state: {id: 'fs_1', keys: ['the menu']}})
    expect(sent[1].body).not.toHaveProperty('state')
    expect((sent[1].body as {instructions: string}).instructions).toMatch(/^What to cook\?\n/)
    expect(sent[3].query).toEqual({query: 'pasta: Pasta primavera.', format: 'json'})
    expect(sent[4].body).toEqual({items: [{type: 'premise', key: 'pasta', value: 'Pasta primavera.', or: 'the menu', status: 'assumed', author: 'ada'}]})
    expect(sent[5].body).toEqual({refinement: 'complete', refined_by: 'choices', author: 'ada'})
    expect(r.result.at(-1)).toBe('Wrote 1 candidate(s) under "the menu": "pasta".')
  })

  it('the parts the caller chose are sent in place of the keys of each call', async () => {
    const {hw, sent} = mock([
      json({object: 'list', data: [{type: 'premise', key: 'the menu', op: 'or', candidates: ['a', 'b'], children: ['a', 'b']},
        {type: 'premise', key: 'a', children: []}, {type: 'premise', key: 'b', children: []}]}),
      json({answers: [{name: 'rank', type: 'choice', probabilities: [{value: 'a', probability: 0.5}, {value: 'b', probability: 0.5}]}]}),
      json(({})),
    ])
    await hw.states.rank('fs_1', 'the menu', {face: '@cook', parts: {graph: true, log: true}})
    expect(sent[1].body).toMatchObject({causal_state: {id: 'fs_1', graph: true, log: true}, depends_on: ['the menu']})
  })

  it('a proposal whose key is a premise elsewhere is not written: a premise has one parent', async () => {
    const {hw, sent} = mock([
      json({object: 'list', data: [{type: 'premise', key: 'the menu', origin: 'agent', role: null, op: null, children: [], on: []},
        {type: 'premise', key: 'pasta', origin: 'agent', role: null, op: null, children: [], on: []}]}),
      json({choices: [{name: 'pasta', description: 'Pasta.'}], usage: {input_tokens: 1, output_tokens: 1}}),
      json({object: 'list', data: [{type: 'premise', key: 'the menu', children: []}, {type: 'premise', key: 'pasta', children: []}]}),
      json({object: 'list', data: [], matches: []}),
    ])
    const r = await hw.states.choices('fs_1', 'the menu', {face: '@cook', question: 'q'})
    expect(sent.filter((s) => s.method === 'POST' && s.path.endsWith('/items'))).toHaveLength(0)
    expect(r.steps.join('\n')).toMatch(/"pasta" is "pasta", a premise elsewhere in the state; a premise has one parent/)
  })

  it('an option that is the same condition as a premise elsewhere, by a gated decision, is not written', async () => {
    const {hw, sent} = mock([
      json({object: 'list', data: [{type: 'premise', key: 'the menu', op: null, children: [], on: []},
        {type: 'premise', key: 'noodles', value: 'Pasta of any kind.', children: [], on: []}]}),
      json({choices: [{name: 'pasta', description: 'Pasta.'}]}),
      json({object: 'list', data: [{type: 'premise', key: 'the menu', children: []}, {type: 'premise', key: 'noodles', value: 'Pasta of any kind.', children: []}]}),
      json({object: 'list', data: [], matches: [{key: 'noodles', score: 0.9}]}),
      json({id: 'fs_1', input: {text: 'the menu, noodles'}}),
      json({answers: [{name: 'q0', type: 'predicate', probability: 0.8}]}),
      json({object: 'state.reply', items: [{type: 'decision', id: 'dec_1'}]}),
    ])
    const r = await hw.states.choices('fs_1', 'the menu', {face: '@cook', question: 'q'})
    expect(sent[4]).toMatchObject({method: 'GET', path: '/v1/states/fs_1'})
    expect(sent[4].query).toEqual({format: 'input', keys: ['the menu', 'noodles']})
    expect(sent[5].body).toEqual({model: '@cook:maestro-1/clef', input: 'the menu, noodles',
      questions: [{type: 'predicate', name: 'q0', instructions: 'Is "pasta: Pasta." the same condition as "noodles: Pasta of any kind."?'}]})
    expect((sent[6].body as {items: Array<Record<string, unknown>>}).items[0]).toMatchObject({type: 'decision', gate: true, depends_on: ['the menu', 'noodles']})
    expect(sent).toHaveLength(7)
    expect(r.steps.join('\n')).toMatch(/"pasta" is "noodles", a premise elsewhere in the state \(the same condition, p 0.8\)/)
  })
})

type FakePremise = {
  key: string; number: null; value: string; role: string | null; origin: string; status: string; truth: string
  op: string | null; children: string[]; on: string[]; refinement: string | null; await: string | null
}

/**
 * A state server in memory (the items API) whose decision model answers every question, and
 * whose face proposes `fan` new options to every question. Each model call reports 100 input
 * and 10 output tokens.
 */
function alwaysAnd(opts: {fan?: number; premises?: FakePremise[]; messages?: Array<Record<string, unknown>>; probability?: unknown; onModelCall?: (n: number) => Response | void; pick?: string} = {}) {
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
    if (method === 'GET' && url.pathname === '/v1/states/fs_1') {
      return json({id: 'fs_1', input: {text: `the state at ${url.searchParams.getAll('keys').join(', ') || 'its graph'}`}})
    }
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
        // the json read keeps the older shape: a `kind` of goal or test reads back as its `role`
        P.set(String(it.key), premise(String(it.key), {value: String(it.value), role: (it.role as string) ?? (['goal', 'test'].includes(String(it.kind)) ? String(it.kind) : null)}))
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
      return json({choices, question: 'Which?', usage, ...(body.causal_state ? {causal_state: {id: 'fs_1', premises: 1, log_items: 0, log_dropped: 0, written: ['cho_x', 'cho_x']}} : {})})
    }
    if (url.pathname === '/v1/decisions') {
      const answers = (body.questions as Array<{type: string; name: string}>).map((q) => q.type === 'predicate'
        ? {name: q.name, type: 'predicate', probability: 'probability' in opts ? opts.probability : 0.9}
        : {name: q.name, type: 'choice', probabilities: (q as unknown as {choices?: Array<{value: string}>}).choices?.map((c, i) => ({value: c.value,
          probability: c.value === (opts.pick ?? 'split it into conditions') || (opts.pick === undefined && i === 0 && q.name !== 'kind') ? 0.91 : 0.03})) ?? []})
      return json({answers, usage, ...(body.causal_state ? {causal_state: {id: 'fs_1', premises: 1, log_items: 0, log_dropped: 0, written: answers.map(() => `dec_${++d}`)}} : {})})
    }
    if (method === 'PATCH' && itemKey) {
      const p = P.get(decodeURIComponent(itemKey[1]))
      if (p && typeof body.refinement === 'string') p.refinement = body.refinement
      if (p && typeof body.await === 'string') p.await = body.await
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
  const ask = {face: '@cook', question: 'Which menus?', rank: true}

  it('maxCalls and maxTokens are the caller\'s to set, and are checked before each call is sent', async () => {
    let f = alwaysAnd()
    let e = await thrown(f.hw.states.choices('fs_1', 'the dinner is planned', {...ask, maxCalls: 1}))
    expect(e.code).toBe('budget_exceeded')
    expect(f.model()).toHaveLength(1)
    expect(e.spent?.calls).toBe(1)

    f = alwaysAnd()
    e = await thrown(f.hw.states.choices('fs_1', 'the dinner is planned', {...ask, maxTokens: 100}))
    expect(e.code).toBe('budget_exceeded')
    // 110 tokens a call: the first reaches 110, so a second is never sent
    expect(f.model()).toHaveLength(1)
    expect(e.spent?.usage).toEqual({input_tokens: 100, output_tokens: 10})

    f = alwaysAnd()
    e = await thrown(f.hw.states.choices('fs_1', 'the dinner is planned', {face: '@cook', maxCalls: 0}))
    expect(f.model()).toHaveLength(0)
    expect(e.spent?.calls).toBe(0)

    await expect(alwaysAnd().hw.states.choices('fs_1', 'k', {face: '@cook', maxCalls: -1})).rejects.toThrow(TypeError)
  })

  it('with no limit set, choices and its ranking are two calls, well under the default', async () => {
    const f = alwaysAnd()
    const r = await f.hw.states.choices('fs_1', 'the dinner is planned', ask)
    expect(f.model()).toHaveLength(2)
    expect(r.calls).toBe(2)
    expect(DEFAULT_MAX_CALLS).toBe(200)
  })

  it('a refusal from the server part way carries what was spent too', async () => {
    const f = alwaysAnd({onModelCall: (n) => {
      if (n === 2) return json({detail: 'Not enough credit'}, {status: 402})
    }})
    const e = await thrown(f.hw.states.choices('fs_1', 'the dinner is planned', ask))
    expect(e.status).toBe(402)
    expect(e.spent?.calls).toBe(1)
    expect(e.spent?.usage.input_tokens).toBe(100)
  })

  it('the request options go on every request the loop sends: a signal stops it', async () => {
    const ctl = new AbortController()
    const f = alwaysAnd({onModelCall: (n) => {
      if (n === 1) ctl.abort(new Error('enough'))
    }})
    await expect(f.hw.states.choices('fs_1', 'the dinner is planned', ask, {signal: ctl.signal})).rejects.toThrow('enough')
    expect(f.model()).toHaveLength(1)
  })
})

describe('refine was removed (backend#2477)', () => {
  it('states.refine does not exist: refining a goal is the caller\'s own job', () => {
    const f = alwaysAnd()
    expect((f.hw.states as unknown as Record<string, unknown>).refine).toBeUndefined()
  })
})

describe('premise keys are only ever premises', () => {
  for (const key of ['constructor', 'toString', '__proto__', 'hasOwnProperty']) {
    it(`"${key}" that is not in the state is a 404, with no billed call`, async () => {
      for (const run of [
        (hw: Headwaters) => hw.states.choices('fs_1', key, {face: '@cook'}),
        (hw: Headwaters) => hw.states.rank('fs_1', key, {face: '@cook'}),
      ]) {
        const f = alwaysAnd()
        const e = await thrown(run(f.hw))
        expect(e.status).toBe(404)
        expect(f.model()).toHaveLength(0)
        expect(e.spent?.calls).toBe(0)
      }
    })
  }

  it('a premise named "constructor" takes candidates like any other', async () => {
    const f = alwaysAnd({fan: 1, premises: [{key: 'constructor', number: null, value: 'the builder', role: 'goal', origin: 'agent',
      status: 'open', truth: 'unknown', op: null, children: [], on: [], refinement: null, await: null}]})
    const r = await f.hw.states.choices('fs_1', 'constructor', {face: '@cook', question: 'Which?'})
    expect(r.calls).toBeGreaterThan(0)
    expect(f.P.get('constructor')?.children.length).toBeGreaterThan(0)
  })
})

describe('the names a loop writes (#2404)', () => {
  it('a fact (stated by an authority, under either name) has no alternatives: refused in the new words, nothing billed', async () => {
    for (const origin of ['human', 'authority']) {
      const f = alwaysAnd({premises: [{key: 'the team', role: null, origin} as FakePremise]})
      const e = await thrown(f.hw.states.choices('fs_1', 'the team', {face: '@cook'}))
      expect(e.message).toBe('"the team" is a fact, stated by an authority: it has no alternatives')
      expect(f.model()).toHaveLength(0)
    }
  })
})
