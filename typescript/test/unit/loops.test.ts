import {afterEach, describe, expect, it, vi} from 'vitest'
import {CompileStopped, CompileWaitTimeout} from '../../src/index.js'
import {json, mock} from './helpers.js'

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
