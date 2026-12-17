/**
 * Each method's request: its method, path, query and body. What is SENT is the
 * contract here, and the reply is only what lets the method finish.
 */
import {describe, expect, it} from 'vitest'
import {Headwaters} from '../../src/index.js'
import {json, mock, KEY, sse} from './helpers.js'

const reply = {object: 'state.reply', text: 'ok', result: 'ok'}

type Case = {
  name: string
  call: (hw: Headwaters) => Promise<unknown>
  method: string
  path: string
  query?: Record<string, string | string[]>
  body?: unknown
  replies?: Response[]
}

const S = 'fs_abc'

const cases: Case[] = [
  // ---- states
  {name: 'states.create', call: (hw) => hw.states.create(), method: 'POST', path: '/v1/states', body: {}, replies: [json({id: S})]},
  {name: 'states.update', call: (hw) => hw.states.update(S, {name: 'Lease', description: null}), method: 'PATCH', path: `/v1/states/${S}`, body: {name: 'Lease', description: null}},
  {name: 'states.update skips what is not given', call: (hw) => hw.states.update(S, {name: ''}), method: 'PATCH', path: `/v1/states/${S}`, body: {name: ''}},
  {name: 'states.list', call: (hw) => hw.states.list().then((p) => p), method: 'GET', path: '/v1/states', query: {}, replies: [json({data: [], has_more: false})]},
  {name: 'states.list search', call: (hw) => hw.states.list({q: 'dinner friday', limit: 20}).then((p) => p), method: 'GET', path: '/v1/states', query: {q: 'dinner friday', limit: '20'}, replies: [json({data: [], has_more: false})]},
  {name: 'states.get', call: (hw) => hw.states.get(S), method: 'GET', path: `/v1/states/${S}`},
  {name: 'states.delete', call: (hw) => hw.states.delete(S), method: 'DELETE', path: `/v1/states/${S}`, body: undefined},
  {name: 'states.synopsis', call: (hw) => hw.states.synopsis(S, {since: 'itm_1'}), method: 'GET', path: `/v1/states/${S}/synopsis`, query: {since: 'itm_1'}},
  {name: 'states.history', call: (hw) => hw.states.history(S).then((p) => p), method: 'GET', path: `/v1/states/${S}/history`, query: {order: 'asc', limit: '100'}, replies: [json({data: [], has_more: false})]},
  {name: 'states.history desc', call: (hw) => hw.states.history(S, {order: 'desc', limit: 5}).then((p) => p), method: 'GET', path: `/v1/states/${S}/history`, query: {order: 'desc', limit: '5'}, replies: [json({data: [], has_more: false})]},
  {name: 'states.fork', call: (hw) => hw.states.fork(S, {at: 'itm_9', name: 'copy'}), method: 'POST', path: `/v1/states/${S}/fork`, body: {at: 'itm_9', name: 'copy'}},
  {name: 'states.task', call: (hw) => hw.states.task(S, {key: 'goal', author: 'ada', ttl_seconds: 60}), method: 'POST', path: `/v1/states/${S}/task`, body: {key: 'goal', author: 'ada', ttl_seconds: 60}, replies: [json(reply)]},
  {name: 'states.task, agent (the older name) is sent as author', call: (hw) => hw.states.task(S, {key: 'goal', agent: 'ada'}), method: 'POST', path: `/v1/states/${S}/task`, body: {key: 'goal', author: 'ada'}, replies: [json(reply)]},
  {name: 'states.task, with a prompt, models, cookbooks and rules', call: (hw) => hw.states.task(S, {key: 'goal', author: 'ada', prompt: 'plan it', models: ['@o~f:maestro-1/d', 'd'], cookbooks: ['c'], rules: 'be brief'}), method: 'POST', path: `/v1/states/${S}/task`, body: {key: 'goal', author: 'ada', prompt: 'plan it', models: ['@o~f:maestro-1/d', 'd'], cookbooks: ['c'], rules: 'be brief'}, replies: [json(reply)]},
  {name: 'states.release', call: (hw) => hw.states.release(S, {key: 'goal', author: 'ada'}), method: 'POST', path: `/v1/states/${S}/release`, body: {key: 'goal', author: 'ada'}, replies: [json(reply)]},
  {name: 'states.release', call: (hw) => hw.states.release(S, {key: 'goal'}), method: 'POST', path: `/v1/states/${S}/release`, body: {key: 'goal'}, replies: [json(reply)]},
  {name: 'states.releaseAll', call: (hw) => hw.states.releaseAll(S, {author: 'ada'}), method: 'POST', path: `/v1/states/${S}/release-all`, body: {author: 'ada'}, replies: [json(reply)]},
  {name: 'states.releaseAll, the header names the agent', call: (hw) => hw.states.releaseAll(S), method: 'POST', path: `/v1/states/${S}/release-all`, body: {}, replies: [json(reply)]},
  {name: 'items.add a premise', call: (hw) => hw.states.items.add(S, {key: 'renewals broke', value: 'after the move', or: 'goal', on: undefined}), method: 'POST', path: `/v1/states/${S}/items`, body: {key: 'renewals broke', value: 'after the move', or: 'goal'}, replies: [json(reply)]},
  {
    name: 'items.add a weighted premise',
    call: (hw) => hw.states.items.add(S, {type: 'premise', key: 'fish', value: 'grilled', or: 'the menu', p: 0.6, decision: 'dec_1', why: 'they like fish', on: ['budget', {key: 'opt_2', p: 0.4}], touches: ['kitchen']}),
    method: 'POST',
    path: `/v1/states/${S}/items`,
    body: {type: 'premise', key: 'fish', value: 'grilled', or: 'the menu', p: 0.6, decision: 'dec_1', why: 'they like fish', on: ['budget', {key: 'opt_2', p: 0.4}], touches: ['kitchen']},
    replies: [json(reply)],
  },
  {name: 'items.add a message', call: (hw) => hw.states.items.add(S, {type: 'message', role: 'assistant', content: 'check the processor', about: 'goal'}), method: 'POST', path: `/v1/states/${S}/items`, body: {type: 'message', role: 'assistant', content: 'check the processor', about: 'goal'}, replies: [json(reply)]},
  {
    name: 'items.add a batch: a decision and a choices record',
    call: (hw) => hw.states.items.add(S, [
      {type: 'decision', question: 'Which first?', options: ['logs', 'ask'], chosen: 'logs', p: {logs: 0.8, ask: 0.2}, depends_on: ['goal']},
      {type: 'choices', question: 'What to check?', options: [{name: 'logs', description: 'read the logs'}, 'ask support'], about: 'goal'},
    ]),
    method: 'POST',
    path: `/v1/states/${S}/items`,
    body: {items: [
      {type: 'decision', question: 'Which first?', options: ['logs', 'ask'], chosen: 'logs', p: {logs: 0.8, ask: 0.2}, depends_on: ['goal']},
      {type: 'choices', question: 'What to check?', options: [{name: 'logs', description: 'read the logs'}, 'ask support'], about: 'goal'},
    ]},
    replies: [json(reply)],
  },
  {name: 'items.edit, the key in the path', call: (hw) => hw.states.items.edit(S, 'a/b c', {status: 'verified', evidence: 'logs'}), method: 'PATCH', path: `/v1/states/${S}/items/a%2Fb%20c`, body: {status: 'verified', evidence: 'logs'}, replies: [json(reply)]},
  {name: 'items.add sends ttl_seconds', call: (hw) => hw.states.items.add(S, {key: 'the oven is off', value: 'Checked by hand', kind: 'test', status: 'verified', ttl_seconds: 3600}), method: 'POST', path: `/v1/states/${S}/items`,
    body: {key: 'the oven is off', value: 'Checked by hand', kind: 'test', status: 'verified', ttl_seconds: 3600}, replies: [json(reply)]},
  {name: 'items.edit sends ttl_seconds null', call: (hw) => hw.states.items.edit(S, 'the oven is off', {ttl_seconds: null}), method: 'PATCH', path: `/v1/states/${S}/items/the%20oven%20is%20off`, body: {ttl_seconds: null}, replies: [json(reply)]},
  {name: 'items.edit role, origin (human sent as authority), touches', call: (hw) => hw.states.items.edit(S, 'goal', {role: null, origin: 'human', touches: null, p: 0.5}), method: 'PATCH', path: `/v1/states/${S}/items/goal`, body: {role: null, origin: 'authority', touches: null, p: 0.5}, replies: [json(reply)]},
  {name: 'items.edit: as and await human are sent as author and authority; a note; context typed', call: (hw) => hw.states.items.edit(S, 'goal', {await: 'human', as: 'ada', note: 'a remark', context: ['msg_h1', 'free text', {id: 'dec_1'}]}), method: 'PATCH', path: `/v1/states/${S}/items/goal`,
    body: {await: 'authority', author: 'ada', note: 'a remark', context: [{id: 'msg_h1'}, {type: 'note', text: 'free text'}, {id: 'dec_1'}]}, replies: [json(reply)]},
  {name: 'items.add: a lone role is sent as kind, as as author', call: (hw) => hw.states.items.add(S, {key: 't', value: 'x', role: 'test', as: 'ada'}), method: 'POST', path: `/v1/states/${S}/items`, body: {key: 't', value: 'x', kind: 'test', author: 'ada'}, replies: [json(reply)]},
  {name: 'items.delete', call: (hw) => hw.states.items.delete(S, 'old key', {author: 'ada'}), method: 'DELETE', path: `/v1/states/${S}/items/old%20key`, query: {as: 'ada'}, body: undefined, replies: [json(reply)]},
  {name: 'items.get', call: (hw) => hw.states.items.get(S), method: 'GET', path: `/v1/states/${S}/items`, query: {}},
  {name: 'items.get a branch as json', call: (hw) => hw.states.items.get(S, {key: 'goal', depth: 2, format: 'json', all: true}), method: 'GET', path: `/v1/states/${S}/items`, query: {key: 'goal', depth: '2', format: 'json', all: 'true'}},
  {name: 'items.get a search', call: (hw) => hw.states.items.get(S, {query: 'renewals', up: true, key: 'goal'}), method: 'GET', path: `/v1/states/${S}/items`, query: {query: 'renewals', up: 'true', key: 'goal'}},
  {name: 'items.context', call: (hw) => hw.states.items.context(S, {key: 'goal', depth: 1}), method: 'GET', path: `/v1/states/${S}/items`, query: {key: 'goal', depth: '1', format: 'context'}, replies: [json({text: 't'})]},
  {name: 'items.text', call: (hw) => hw.states.items.text(S, {key: 'goal', up: true}), method: 'GET', path: `/v1/states/${S}/items`, query: {key: 'goal', up: 'true', format: 'text'}, replies: [json({text: 't'})]},

  // ---- maestro
  {name: 'maestro.choices stateless', call: (hw) => hw.maestro.choices({face: 'alice', state: 'A dinner for six', maxChoices: 3, fast: true}), method: 'POST', path: '/v1/choices', body: {model: '@alice:maestro-1-fast/choices', state: 'A dinner for six', max_choices: 3}},
  {name: 'maestro.choices full model', call: (hw) => hw.maestro.choices({face: '@alice:maestro-1/choices', state: 'x'}), method: 'POST', path: '/v1/choices', body: {model: '@alice:maestro-1/choices', state: 'x'}},
  {
    name: 'maestro.decide stateless',
    call: (hw) => hw.maestro.decide({face: '@alice', decoder: 'clef', input: 'A grant due in an hour', questions: [{type: 'predicate', name: 'signs', instructions: 'Does the speaker sign?'}]}),
    method: 'POST',
    path: '/v1/decisions',
    body: {model: '@alice:maestro-1/clef', input: 'A grant due in an hour', questions: [{type: 'predicate', name: 'signs', instructions: 'Does the speaker sign?'}]},
  },

  // ---- chat
  {
    name: 'chat.completions.create passes Headwaters-only fields',
    call: (hw) => hw.chat.completions.create({model: '@seed~editor:maestro-1/chat', messages: [{role: 'user', content: 'hi'}], profile_placement: 'suffix'}),
    method: 'POST',
    path: '/v1/chat/completions',
    body: {model: '@seed~editor:maestro-1/chat', messages: [{role: 'user', content: 'hi'}], profile_placement: 'suffix'},
    replies: [json({id: 'c', object: 'chat.completion', model: 'm', choices: []})],
  },
  {name: 'responses.create', call: (hw) => hw.responses.create({model: '@a:maestro-1/m', input: 'hi'}), method: 'POST', path: '/v1/responses', body: {model: '@a:maestro-1/m', input: 'hi'}, replies: [json({object: 'response', output: []})]},
  {name: 'messages.create', call: (hw) => hw.messages.create({model: '@a:maestro-1/m', max_tokens: 10, messages: [{role: 'user', content: 'hi'}]}), method: 'POST', path: '/v1/messages', body: {model: '@a:maestro-1/m', max_tokens: 10, messages: [{role: 'user', content: 'hi'}]}, replies: [json({type: 'message', content: []})]},

  // ---- faces
  {name: 'faces.list', call: (hw) => hw.faces.list({for: 'pricing a SaaS plan', include: ['tags', 'stats'], limit: 5}).then((p) => p), method: 'GET', path: '/v1/faces', query: {for: 'pricing a SaaS plan', include: ['tags', 'stats'], limit: '5'}, replies: [json({data: []})]},
  {name: 'faces.get', call: (hw) => hw.faces.get('editor', {owner: 'seed'}), method: 'GET', path: '/v1/faces/editor', query: {owner: 'seed'}},
  {name: 'faces.create', call: (hw) => hw.faces.create({name: 'Ada', alias: 'ada'}), method: 'POST', path: '/v1/faces', body: {name: 'Ada', alias: 'ada'}},
  {name: 'faces.edit', call: (hw) => hw.faces.edit('ada', {description: 'x'}), method: 'PATCH', path: '/v1/faces/ada', body: {description: 'x'}},
  {name: 'faces.delete', call: (hw) => hw.faces.delete('ada'), method: 'DELETE', path: '/v1/faces/ada', body: undefined},
  {name: 'faces.share', call: (hw) => hw.faces.share('ada', ['bob']), method: 'PATCH', path: '/v1/faces/ada/share', body: {shared_with: ['bob']}},
  {name: 'faces.publish', call: (hw) => hw.faces.publish('ada', false), method: 'PATCH', path: '/v1/faces/ada/publish', body: {published: false}},
  {name: 'faces.lock', call: (hw) => hw.faces.lock('ada'), method: 'PATCH', path: '/v1/faces/ada/lock', body: {read_only: true}},
  {name: 'faces.neighbors', call: (hw) => hw.faces.neighbors('ada', {k: 3, scope: 'published'}), method: 'GET', path: '/v1/faces/ada/neighbors', query: {k: '3', scope: 'published'}},
  {name: 'faces.stats', call: (hw) => hw.faces.stats(), method: 'GET', path: '/v1/faces/stats'},
  {name: 'faces.diff', call: (hw) => hw.faces.diff(['ada', 'bob']), method: 'GET', path: '/v1/faces/diff', query: {faces: 'ada,bob'}},

  // ---- compile
  {name: 'documents.create', call: (hw) => hw.compile.documents.create({alias: 'ada', content: 'text', label: 'one'}), method: 'POST', path: '/v1/compile/documents', body: {alias: 'ada', content: 'text', label: 'one'}},
  {name: 'documents.list', call: (hw) => hw.compile.documents.list({alias: 'ada'}), method: 'GET', path: '/v1/compile/documents', query: {alias: 'ada'}, replies: [json([])]},
  {name: 'documents.get', call: (hw) => hw.compile.documents.get('doc_1'), method: 'GET', path: '/v1/compile/documents/doc_1', query: {}},
  {name: 'documents.status', call: (hw) => hw.compile.documents.status('doc_1'), method: 'GET', path: '/v1/compile/documents/doc_1', query: {status_only: 'true'}},
  {name: 'documents.statuses', call: (hw) => hw.compile.documents.statuses({alias: 'ada'}), method: 'GET', path: '/v1/compile/documents/status', query: {alias: 'ada'}, replies: [json([])]},
  {name: 'documents.edit', call: (hw) => hw.compile.documents.edit('doc_1', {label: 'two'}), method: 'PATCH', path: '/v1/compile/documents/doc_1', body: {label: 'two'}},
  {name: 'documents.delete', call: (hw) => hw.compile.documents.delete('doc_1'), method: 'DELETE', path: '/v1/compile/documents/doc_1'},
  {name: 'documents.make', call: (hw) => hw.compile.documents.make('doc_1'), method: 'POST', path: '/v1/compile/documents/doc_1/make', body: {}},
  {name: 'documents.make rush', call: (hw) => hw.compile.documents.make('doc_1', {rush: true}), method: 'POST', path: '/v1/compile/documents/doc_1/make', body: {rush: true}},
  {name: 'documents.pause', call: (hw) => hw.compile.documents.pause('doc_1'), method: 'POST', path: '/v1/compile/documents/doc_1/pause', body: undefined},
  {name: 'documents.reset', call: (hw) => hw.compile.documents.reset('doc_1'), method: 'POST', path: '/v1/compile/documents/doc_1/reset', body: undefined},
  {name: 'threads.create', call: (hw) => hw.compile.threads.create({alias: 'ada', label: 'interview'}), method: 'POST', path: '/v1/compile/threads', body: {alias: 'ada', label: 'interview'}},
  {name: 'threads.list', call: (hw) => hw.compile.threads.list({alias: 'ada', include_uploads: true}), method: 'GET', path: '/v1/compile/threads', query: {alias: 'ada', include_uploads: 'true'}, replies: [json([])]},
  {name: 'threads.status', call: (hw) => hw.compile.threads.status('th_1'), method: 'GET', path: '/v1/compile/threads/th_1', query: {status_only: 'true'}},
  {name: 'threads.message', call: (hw) => hw.compile.threads.message('th_1', 'hello'), method: 'POST', path: '/v1/compile/threads/th_1/messages', body: {message: 'hello'}},
  {name: 'threads.setMessages', call: (hw) => hw.compile.threads.setMessages('th_1', [{role: 'user', content: 'hi'} as never]), method: 'PATCH', path: '/v1/compile/threads/th_1/messages', body: {messages: [{role: 'user', content: 'hi'}]}},
  {name: 'threads.make', call: (hw) => hw.compile.threads.make('th_1', {rush: false}), method: 'POST', path: '/v1/compile/threads/th_1/make', body: {rush: false}},
  {name: 'threads.pause', call: (hw) => hw.compile.threads.pause('th_1'), method: 'POST', path: '/v1/compile/threads/th_1/pause'},
  {name: 'threads.reset', call: (hw) => hw.compile.threads.reset('th_1'), method: 'POST', path: '/v1/compile/threads/th_1/reset'},
  {name: 'threads.edit', call: (hw) => hw.compile.threads.edit('th_1', {label: 'x'}), method: 'PATCH', path: '/v1/compile/threads/th_1', body: {label: 'x'}},
  {name: 'threads.delete', call: (hw) => hw.compile.threads.delete('th_1'), method: 'DELETE', path: '/v1/compile/threads/th_1'},

  // ---- models, account, keys
  {name: 'models.list', call: (hw) => hw.models.list({kind: 'decision'}), method: 'GET', path: '/v1/models', query: {kind: 'decision'}},
  {name: 'account.me', call: (hw) => hw.account.me(), method: 'GET', path: '/auth/me'},
  {name: 'account.state', call: (hw) => hw.account.state(), method: 'GET', path: '/v1/account/state'},
  {name: 'account.balance', call: (hw) => hw.account.balance(), method: 'GET', path: '/v1/billing/balance'},
  {name: 'account.usage by face', call: (hw) => hw.account.usage({group_by: 'face', face_id: 'f_1'}), method: 'GET', path: '/v1/billing/usage', query: {group_by: 'face', face_id: 'f_1'}},
  {name: 'account.usage', call: (hw) => hw.account.usage({group_by: 'date', from_date: '2026-11-01'}), method: 'GET', path: '/v1/billing/usage', query: {group_by: 'date', from_date: '2026-11-01'}},
  {name: 'keys.list', call: (hw) => hw.keys.list(), method: 'GET', path: '/v1/auth/api-keys', replies: [json([])]},
  {name: 'keys.create', call: (hw) => hw.keys.create({name: 'ci', budget_usd: 5}), method: 'POST', path: '/v1/auth/api-keys', body: {name: 'ci', budget_usd: 5}},
  {name: 'keys.edit', call: (hw) => hw.keys.edit('key_1', {name: 'ci2'}), method: 'PATCH', path: '/v1/auth/api-keys/key_1', body: {name: 'ci2'}},
  {name: 'keys.revoke', call: (hw) => hw.keys.revoke('key_1'), method: 'DELETE', path: '/v1/auth/api-keys/key_1'},
]

describe('what each method sends', () => {
  for (const c of cases) {
    it(c.name, async () => {
      const {hw, sent} = mock(c.replies ?? [json({})])
      await c.call(hw)
      expect(sent).toHaveLength(1)
      const s = sent[0]
      expect(s.method).toBe(c.method)
      expect(s.url.origin).toBe('https://api.headwaters.ai')
      expect(s.path).toBe(c.path)
      if (c.query) expect(s.query).toEqual(c.query)
      if ('body' in c) expect(s.body).toEqual(c.body)
      expect(s.headers.Authorization).toBe(`Bearer ${KEY}`)
      if (s.body !== undefined) expect(s.headers['Content-Type']).toBe('application/json')
    })
  }
})

describe('requests that take more than one call', () => {
  it('states.create with a goal adds the goal premise, as state:add does', async () => {
    const {hw, sent} = mock([json({id: S, object: 'state'}), json(reply)])
    const s = await hw.states.create({goal: 'Find why churn jumped in October'})
    expect(s.id).toBe(S)
    expect(s.goal?.text).toBe('ok')
    expect(sent.map((x) => `${x.method} ${x.path}`)).toEqual(['POST /v1/states', `POST /v1/states/${S}/items`])
    expect(sent[0].body).toEqual({})
    expect(sent[1].body).toEqual({type: 'premise', key: 'goal', value: 'Find why churn jumped in October', kind: 'goal'})
  })

  it('states.create closes the state when its goal is refused, so no state is left without an id', async () => {
    const {hw, sent} = mock([json({id: S, object: 'state'}), json({detail: 'no'}, {status: 422}), json({id: S, deleted: true})])
    await expect(hw.states.create({goal: 'g'})).rejects.toThrow()
    expect(sent.map((x) => `${x.method} ${x.path}`)).toEqual(['POST /v1/states', `POST /v1/states/${S}/items`, `DELETE /v1/states/${S}`])
  })

  it('maestro.choices with a causal state names it, writes nothing itself, and reads the option ids the server wrote', async () => {
    const out = JSON.stringify({options: [{id: 'opt_1', name: 'logs'}]})
    const {hw, sent} = mock([
      json({choices: [{name: 'logs', description: 'read the logs'}], causal_state: {id: S, premises: 1, log_items: 0, log_dropped: 0, written: ['cho_1', 'cho_1']}}),
      json({id: S, log: {data: [{type: 'function_call_output', call_id: 'cho_1', output: out}, {type: 'function_call', call_id: 'cho_1'}]}}),
    ])
    const r = await hw.maestro.choices({face: '@seed~product-manager', causalState: {id: S, graph: true, log: true}, question: 'What to check first?'})
    expect(sent[0].body).toEqual({model: '@seed~product-manager:maestro-1', causal_state: {id: S, graph: true, log: true}, instructions: 'What to check first?'})
    expect(sent[1]).toMatchObject({method: 'GET', path: `/v1/states/${S}`})
    expect(sent[1].query).toEqual({log: 'true', order: 'desc', limit: '20'})
    expect(sent).toHaveLength(2)
    expect(r.choices_item).toBe('cho_1')
    expect(r.choices?.[0].id).toBe('opt_1')
    expect(r.causal_state?.premises).toBe(1)
  })

  it('maestro.choices keeps the paid answer when the id read fails', async () => {
    const {hw} = mock([json({choices: [{name: 'x', description: 'y'}], causal_state: {written: ['cho_1']}}), json({detail: 'gone'}, {status: 404})])
    const r = await hw.maestro.choices({face: '@a', stateId: S, premise: 'goal'})
    expect(r.choices?.[0].name).toBe('x')
    expect(r.choices_item).toBe('cho_1')
  })

  it('maestro.choices with stateId and premise reads that premise; stateId alone names no part and is refused before any request', async () => {
    const {hw, sent} = mock([json({choices: []})])
    await hw.maestro.choices({face: '@a', stateId: S, premise: 'goal', state: 'my own text'})
    expect(sent[0].body).toEqual({model: '@a:maestro-1', state: 'my own text', causal_state: {id: S, keys: ['goal']}})
    await expect(hw.maestro.choices({face: '@a', stateId: S})).rejects.toThrow('Say which parts of the causal state to send: graph, log, query, keys or synopsis (any mix).')
    await expect(hw.maestro.choices({face: '@a', causalState: {id: S}})).rejects.toThrow(/^Say which parts of the causal state to send: graph, log, query, keys or synopsis \(any mix\)\.$/)
    await expect(hw.maestro.choices({face: '@a'})).rejects.toThrow(/Describe the state/)
    expect(sent).toHaveLength(1)
  })

  it('maestro.decide with a causal state sends it beside depends_on and takes the decision ids from written, in question order', async () => {
    const {hw, sent} = mock([
      json({model: 'm', answers: [
        {name: 'pick', type: 'choice', choice: 'logs', probabilities: [{value: 'logs', probability: 0.8}, {value: 'ask', probability: 0.2}]},
        {name: 'q2', type: 'refusal'},
        {name: 'q3', type: 'predicate', probability: 0.7}],
      causal_state: {id: S, premises: 1, log_items: 0, log_dropped: 0, written: ['dec_1', 'dec_3']}, usage: {}}),
    ])
    const r = await hw.maestro.decide({face: '@seed~senior-software-engineer', causalState: {id: S, keys: ['goal']}, dependsOn: ['goal'],
      questions: [{type: 'predicate', name: 'q2', instructions: 'a?'}, {type: 'predicate', name: 'q3', instructions: 'b?'}] as never,
      options: [{name: 'logs', description: 'read the logs'}, {value: 'ask', description: 'ask support'}]})
    expect(sent).toHaveLength(1)
    expect(sent[0].body).toEqual({
      model: '@seed~senior-software-engineer:maestro-1/jev-latest',
      questions: [{type: 'predicate', name: 'q2', instructions: 'a?'}, {type: 'predicate', name: 'q3', instructions: 'b?'},
        {type: 'choice', name: 'pick', instructions: 'Which of these would you pick?', choices: [{value: 'logs', description: 'read the logs'}, {value: 'ask', description: 'ask support'}]}],
      causal_state: {id: S, keys: ['goal']},
      depends_on: ['goal'],
    })
    expect(r.decision_items).toEqual(['dec_3', 'dec_1'])
  })

  it('maestro.decide refuses, before any request, an option with no name or value, no input out of a state, and dependsOn without one', async () => {
    const {hw, sent} = mock([json({})])
    await expect(hw.maestro.decide({face: '@a', input: 'x', options: [{name: 'a', description: ''}, {description: 'b'} as never]})).rejects.toThrow(/options\[1\] has no name/)
    await expect(hw.maestro.decide({face: '@a', questions: [{type: 'predicate', name: 'q', instructions: 'x?'}] as never})).rejects.toThrow(/Describe the state/)
    await expect(hw.maestro.decide({face: '@a', input: 'x', dependsOn: ['g'], questions: [{type: 'predicate', name: 'q', instructions: 'x?'}] as never})).rejects.toThrow(/dependsOn needs a causal state/)
    expect(sent).toHaveLength(0)
  })

  it('maestro.decide rank reads the premises, asks a decision that names the premise, and writes each p naming the decision the server wrote', async () => {
    const {hw, sent} = mock([
      json({data: [{type: 'premise', key: 'menu', op: 'or', candidates: ['a', 'b'], children: ['a', 'b']}, {type: 'premise', key: 'a', value: 'A', children: []}, {type: 'premise', key: 'b', value: 'B', children: []}]}),
      json({answers: [{name: 'rank', type: 'choice', choice: 'b', probabilities: [{value: 'a', probability: 0.4}, {value: 'b', probability: 0.6}]}],
        causal_state: {written: ['dec_7']}}),
      json(reply), json(reply),
    ])
    const r = await hw.maestro.decide({face: '@alice', stateId: S, rank: 'menu'})
    expect(sent[0].query).toEqual({format: 'json', all: 'true'})
    expect(sent[1].body).toEqual({model: '@alice:maestro-1/jev-latest', causal_state: {id: S, keys: ['menu']}, depends_on: ['menu'],
      questions: [{type: 'choice', name: 'rank', instructions: 'Which candidate for "menu" should be tried first?', choices: [{value: 'a', description: 'A'}, {value: 'b', description: 'B'}]}]})
    expect(sent.slice(2).map((x) => [x.method, x.path, x.body])).toEqual([
      ['PATCH', `/v1/states/${S}/items/a`, {p: 0.4, decision: 'dec_7'}], ['PATCH', `/v1/states/${S}/items/b`, {p: 0.6, decision: 'dec_7'}]])
    expect(r.weigh).toEqual({premise: 'menu', kind: 'or', written: true, decision: 'dec_7', weights: {a: 0.4, b: 0.6}})
  })

  it('maestro.systemone sends the state and the questions keyed by id, with a causal state', async () => {
    const {hw, sent} = mock([json({answers: {}})])
    await hw.maestro.systemone({face: '@a', questions: {go: {type: 'noul', instructions: 'Go?'}}, causalState: {id: S, synopsis: true}, dependsOn: ['goal']})
    expect(sent[0].path).toBe('/v1/systemone')
    expect(sent[0].body).toEqual({model: '@a:maestro-1/jev-latest', questions: {go: {type: 'noul', instructions: 'Go?'}}, causal_state: {id: S, synopsis: true}, depends_on: ['goal']})
  })

  it('a causal state the server would refuse is refused on every route before any request', async () => {
    const {hw, sent} = mock([json({})])
    const msg = 'Say which parts of the causal state to send: graph, log, query, keys or synopsis (any mix).'
    const m = [{role: 'user' as const, content: 'hi'}]
    await expect(hw.chat.completions.create({model: '@a:maestro-1/m', messages: m, causal_state: {id: S}})).rejects.toThrow(msg)
    await expect(hw.responses.create({model: '@a', input: 'x', causal_state: {id: S, keys: []}})).rejects.toThrow(msg)
    await expect(hw.messages.create({model: '@a', messages: m, max_tokens: 5, causal_state: {id: S, graph: false}})).rejects.toThrow(msg)
    await expect(hw.maestro.decide({face: '@a', input: 'x', causalState: {id: S}, questions: []})).rejects.toThrow(msg)
    await expect(hw.chat.completions.create({model: 'm', messages: m, causal_state: {id: S, keys: Array.from({length: 41}, (_, i) => `k${i}`)}})).rejects.toThrow(/at most 40/)
    await expect(hw.chat.completions.create({model: 'm', messages: m, causal_state: {id: S, query: ''}})).rejects.toThrow(/query is text/)
    await expect(hw.chat.completions.create({model: 'm', messages: m, causal_state: {id: S, graph: true, depth: 2} as never})).rejects.toThrow(/not depth/)
    await expect(hw.chat.completions.create({model: 'm', messages: m, causal_state: {id: S, keys: ['..']}})).rejects.toThrow(/not only dots/)
    expect(sent).toHaveLength(0)
    await hw.chat.completions.create({model: '@a:maestro-1/m', messages: m, causal_state: {id: S, log: true}})
    expect(sent[0].body).toMatchObject({causal_state: {id: S, log: true}})
  })

  it('a chat answer carries what it read from the causal state, from the header, on its body', async () => {
    const {hw} = mock([json({id: 'c', object: 'chat.completion', choices: []}, {headers: {'headwaters-causal-state': 'premises=4; log_items=0; log_dropped=0'}})])
    const r = await hw.chat.completions.create({model: '@a:maestro-1/m', messages: [{role: 'user', content: 'hi'}], causal_state: {id: S, graph: true}})
    expect(r.causal_state).toEqual({premises: 4, log_items: 0, log_dropped: 0})
  })

  it('a stream says what it read from the causal state, from the header', async () => {
    const {hw} = mock([sse(['data: [DONE]\n\n'], {'headwaters-causal-state': 'premises=3; log_items=2; log_dropped=1'})])
    const st = await hw.chat.completions.create({model: '@a:maestro-1/m', messages: [{role: 'user', content: 'hi'}], stream: true, causal_state: {id: S, graph: true}})
    expect(st.causalState).toEqual({premises: 3, log_items: 2, log_dropped: 1})
  })

  it('a premise key of only dots or with [[ or ]] is refused before any request', async () => {
    const {hw, sent} = mock([json(reply)])
    const bad = /not only dots, and without \[\[ or \]\]/
    await expect(hw.states.items.add(S, {key: '...', value: 1})).rejects.toThrow(bad)
    await expect(hw.states.items.add(S, [{key: 'ok', value: 1}, {key: 'a [[b]]', value: 1}])).rejects.toThrow(bad)
    await expect(hw.states.items.edit(S, '..', {value: 1})).rejects.toThrow(bad)
    await expect(hw.states.items.edit(S, 'a', {to: 'x]]'})).rejects.toThrow(bad)
    await expect(hw.states.items.edit(S, 'a', {key: '.'})).rejects.toThrow(bad)
    await expect(hw.states.items.delete(S, '[[a')).rejects.toThrow(bad)
    await expect(hw.states.get(S, {keys: ['a', '..']})).rejects.toThrow(bad)
    await expect(hw.maestro.choices({face: '@a', stateId: S, premise: '..'})).rejects.toThrow(bad)
    await expect(hw.states.refine(S, '[[x]]', {face: '@a'})).rejects.toThrow(bad)
    await expect(hw.states.items.add(S, {key: 'a', value: 1, kind: 'fact', role: 'goal'})).rejects.toThrow(/kind replaces role and origin/)
    expect(sent).toHaveLength(0)
    // a message has no key to check
    await hw.states.items.add(S, {type: 'message', content: '[[a]]'})
    expect(sent).toHaveLength(1)
  })

  it('states.get reads the parts asked for, each key a pair of its own, and nothing that is not set', async () => {
    const {hw, sent} = mock([json({id: S, graph: {premises: []}}), json({id: S, input: {text: 'the text'}})])
    await hw.states.get(S, {graph: true, keys: ['a', 'b/c'], log: false, at: 'ci_4'})
    expect(sent[0].path).toBe(`/v1/states/${S}`)
    expect(sent[0].query).toEqual({graph: 'true', keys: ['a', 'b/c'], at: 'ci_4'})
    expect(await hw.states.input(S, {keys: ['a']})).toBe('the text')
    expect(sent[1].query).toEqual({keys: 'a', format: 'input'})
  })

  it('premise writes take kind, needs, reads, context and complete; a decision takes gate', async () => {
    const {hw, sent} = mock([json(reply)])
    await hw.states.items.add(S, [{key: 't', value: 'v', kind: 'test', reads: ['a'], context: ['msg_1', {text: 'why'}]},
      {key: 'g', value: 'v', kind: 'goal', needs: {and: ['a', {or: ['b', {key: 'c', p: 0.4}]}]}},
      {type: 'decision', question: 'q', options: ['x'], gate: true}])
    await hw.states.items.edit(S, 'g', {complete: null, key: 'g2', needs: '"a" & "b"', status: 'refuted'})
    expect((sent[0].body as {items: unknown[]}).items).toHaveLength(3)
    expect(sent[1].body).toEqual({complete: null, key: 'g2', needs: '"a" & "b"', status: 'refuted'})
  })

  it('states.history pages with after = last_id until has_more is false', async () => {
    const {hw, sent} = mock([
      json({data: [{id: 'i1'}, {id: 'i2'}], has_more: true, last_id: 'i2'}),
      json({data: [{id: 'i3'}], has_more: false, last_id: 'i3'}),
    ])
    const ids: string[] = []
    for await (const it of hw.states.history(S)) ids.push(it.id)
    expect(ids).toEqual(['i1', 'i2', 'i3'])
    expect(sent[1].query).toEqual({order: 'asc', limit: '100', after: 'i2'})
  })

  it('faces.list pages with the cursor until has_more is false, and stops on a repeated cursor', async () => {
    const {hw, sent} = mock([
      json({data: [{alias: 'a'}], has_more: true, next_cursor: 'c1'}),
      json({data: [{alias: 'b'}], has_more: true, next_cursor: 'c2'}),
      json({data: [{alias: 'c'}], has_more: true, next_cursor: 'c2'}),
    ])
    const all = await hw.faces.list({limit: 1}).all()
    expect(all.map((f) => f.alias)).toEqual(['a', 'b', 'c'])
    expect(sent.map((s) => s.query.cursor)).toEqual([undefined, 'c1', 'c2'])
  })

  it('faces.upload sends multipart form data with the file', async () => {
    const {hw, last} = mock([json({})])
    await hw.faces.upload('ada', new Blob(['hello'], {type: 'text/plain'}), {type: 'document', filename: 'a.txt'})
    const s = last()
    expect(s.method).toBe('POST')
    expect(s.path).toBe('/v1/faces/ada/upload')
    expect(s.query).toEqual({type: 'document'})
    expect(s.rawBody).toBeInstanceOf(FormData)
    const f = (s.rawBody as FormData).get('file') as File
    expect(f.name).toBe('a.txt')
    expect(await f.text()).toBe('hello')
    expect(s.headers['Content-Type']).toBeUndefined()
  })

  it('a path segment is encoded, and a dot segment is refused before sending', async () => {
    const {hw, sent} = mock([json({})])
    await hw.faces.get('a b/c')
    expect(sent[0].url.pathname).toBe('/v1/faces/a%20b%2Fc')
    await expect(hw.faces.get('..')).rejects.toThrow(/not an id/)
    expect(sent).toHaveLength(1)
  })

  it('baseURL with or without /v1 reaches the same routes', async () => {
    for (const baseURL of ['https://api.headwaters.ai/v1', 'https://api.headwaters.ai', 'https://api.headwaters.ai/v1/']) {
      const {hw, last} = mock([json({})], {baseURL})
      await hw.account.me()
      expect(last().url.toString()).toBe('https://api.headwaters.ai/auth/me')
    }
  })

  it('the agent goes on every request as X-Headwaters-Agent: it authors what an inference call writes too', async () => {
    const {hw, sent} = mock([json(reply), json({choices: []}), json({data: []})], {agent: 'ada-9'})
    await hw.states.items.add(S, {key: 'a', value: 1})
    await hw.maestro.choices({face: '@a', causalState: {id: S, graph: true}})
    await hw.models.list()
    expect(sent.map((x) => x.headers['X-Headwaters-Agent'])).toEqual(['ada-9', 'ada-9', 'ada-9'])
    expect(sent[0].headers['X-Headwaters-Session']).toBeUndefined()
    const {hw: none, sent: s2} = mock([json({data: []})])
    await none.models.list()
    expect(s2[0].headers['X-Headwaters-Agent']).toBeUndefined()
  })

  it('releaseAll defaults to the client agent', async () => {
    const {hw, sent} = mock([json(reply)], {agent: 'ada-9'})
    await hw.states.releaseAll(S)
    expect(sent[0].body).toEqual({author: 'ada-9'})
  })

  it('defaultHeaders go on every request, and cannot replace the key', async () => {
    const {hw, last} = mock([json({})], {defaultHeaders: {'X-Trace': 't1', Authorization: 'Bearer other'}})
    await hw.models.list()
    expect(last().headers['X-Trace']).toBe('t1')
    expect(last().headers.Authorization).toBe(`Bearer ${KEY}`)
  })

  it('header names are merged whatever their case: each is sent once, the key and the JSON type win', async () => {
    const {hw, sent} = mock([json({})], {defaultHeaders: {authorization: 'Bearer other', 'content-type': 'text/plain', accept: 'text/html', 'x-trace': 'd'}})
    await hw.states.items.add('s1', {key: 'a', value: 1}, {headers: {'X-TRACE': 'r', AUTHORIZATION: 'Bearer third'}})
    const w = sent[0].wire
    // a Headers built from what was sent joins two values of one name with a comma: one value each here
    expect(w.get('authorization')).toBe(`Bearer ${KEY}`)
    expect(w.get('content-type')).toBe('application/json')
    expect(w.get('accept')).toBe('text/html')
    expect(w.get('x-trace')).toBe('r')
    const names = Object.keys(sent[0].headers).map((k) => k.toLowerCase())
    expect(names.length).toBe(new Set(names).size)
  })

  it('a stream asks for event-stream even over a default accept header', async () => {
    const {hw, sent} = mock([sse(['data: [DONE]\n\n'])], {defaultHeaders: {accept: 'application/json'}})
    const stream = await hw.chat.completions.create({model: 'm', messages: [], stream: true})
    for await (const c of stream) void c
    expect(sent[0].wire.get('accept')).toBe('text/event-stream')
  })
})

describe('model strings', () => {
  it('maestro.model and composite', () => {
    const hw = new Headwaters({apiKey: KEY, fetch: async () => json({})})
    expect(hw.maestro.model({owner: 'seed', face: 'editor', decoder: 'chat'})).toBe('@seed~editor:maestro-1/chat')
    expect(hw.maestro.model({face: '@alice', maestro: 'maestro-1-fast'})).toBe('@alice:maestro-1-fast')
    expect(hw.maestro.composite(['@a', 'b'])).toBe('(@a | @b)')
    expect(hw.maestro.composite(['@a', '@b'], '&')).toBe('(@a & @b)')
    expect(() => hw.maestro.composite(['@a'])).toThrow()
  })
})

describe('the base URL is checked when the client is made', () => {
  const make = (baseURL: string) => new Headwaters({apiKey: KEY, baseURL, fetch: async () => json({})})

  it('an explicit :443 is the same API', async () => {
    const {hw, last} = mock([json({})], {baseURL: 'https://api.headwaters.ai:443/v1'})
    await hw.account.me()
    expect(last().url.toString()).toBe('https://api.headwaters.ai/auth/me')
    expect(hw.core.baseURL).toBe('https://api.headwaters.ai/v1')
  })

  it('plain http is refused, except for this machine', () => {
    expect(() => make('http://api.headwaters.ai/v1')).toThrow(/must be https/)
    expect(() => make('http://10.0.0.5:8000')).toThrow(/must be https/)
    expect(() => make('ftp://api.headwaters.ai')).toThrow(/must be https/)
    for (const ok of ['http://localhost:8000/v1', 'http://127.0.0.1:8000', 'http://[::1]:8000/v1']) expect(() => make(ok)).not.toThrow()
  })

  it('a URL without a scheme is refused at once, not at the first request', () => {
    expect(() => make('api.headwaters.ai/v1')).toThrow(/needs its scheme/)
    expect(() => make('')).toThrow(TypeError)
  })

  it('a query, a fragment or credentials in it are refused', () => {
    for (const bad of ['https://api.headwaters.ai/v1?x=1', 'https://api.headwaters.ai/v1#a', 'https://u:p@api.headwaters.ai']) {
      expect(() => make(bad)).toThrow(/scheme, host and path only/)
    }
  })
})
