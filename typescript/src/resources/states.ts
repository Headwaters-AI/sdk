import {Core, PagePromise, RequestOptions, seg} from '../core.js'
import {HwAPIError, RefineSpent} from '../errors.js'
import {asFace} from '../model.js'
import {Budget, Loop, isFact, rank, refine, refineTree, stripOptions, named} from '../refine.js'
import {MAX_KEYS, MAX_QUERY_CHARS, checkKey} from '../causal.js'
import type {CausalParts} from '../causal.js'
import type {
  HistoryItem,
  ItemInput,
  ItemsQuery,
  PremiseEdit,
  StateCreateParams,
  StateForkParams,
  StateHistoryPage,
  StateItems,
  StateListPage,
  StateListParams,
  StateUpdateParams,
  StateObject,
  StateParts,
  StatePartsQuery,
  StateReply,
} from '../types.js'

/** Drop undefined fields: the state routes refuse fields they do not take, and unset is not null. */
function compact<T extends Record<string, unknown>>(body: T): T {
  return Object.fromEntries(Object.entries(body).filter(([, v]) => v !== undefined)) as T
}

/**
 * A bound on what a loop may spend, checked before each model call. When it is reached
 * the loop stops with an HwAPIError whose code is `budget_exceeded`, and, like any refusal
 * part way, whose `spent` says what was done and spent until then.
 */
export interface LoopBudget extends Budget {
  /** The most model calls (requests to /v1/choices and /v1/decisions that name a model). Default 200; Infinity for no limit. */
  maxCalls?: number
  /** The most tokens, input and output together. Default: no limit. */
  maxTokens?: number
}

export interface RefineOptions extends LoopBudget {
  /** The face that refines it: `@alias`, `@owner~alias`, or a composite. */
  face: string
  /** Who writes, as a task names it. */
  author?: string
  /** @deprecated The older name of `author`. */
  as?: string
  /** Go on down the tree, breadth first. */
  recursive?: boolean
  /** With recursive: how many levels below the premise. Default 3; Infinity for no limit (maxCalls still holds). */
  depth?: number
  /** One line per step, as it happens. */
  onStep?: (line: string) => void
  /** The decision model the loop asks. Default jev-latest. */
  decisionModel?: string
  /** The decision model that judges conditions. Default clef. */
  conditionModel?: string
  /**
   * The parts of the state each model call reads (graph, log, query, keys, synopsis). Default:
   * the premises the call is about and what relates to them.
   */
  parts?: CausalParts
}

export type RefineResult = RefineSpent

/**
 * A premise write checked before it is sent: its key (and a new key), and `kind` beside the
 * older `role` or `origin`, which the server refuses.
 */
function checkPremise(item: Record<string, unknown>): void {
  if (item.type !== undefined && item.type !== 'premise') return
  if (item.type === undefined && item.content !== undefined && item.key === undefined) return
  checkKey(item.key)
  checkKey(item.to)
  if (item.kind !== undefined && (item.role !== undefined || item.origin !== undefined)) {
    throw new TypeError('kind replaces role and origin: send kind alone (goal, condition, fact or test).')
  }
}

/** A log item id (msg_..., dec_..., cho_..., opt_..., a tool result's): what a `context` entry references. */
const LOG_ID = /^[a-z]{2,4}_[A-Za-z0-9_-]+$/

/** `author`, or `as`, its older name: one name, or a TypeError when both are given and differ. */
export function authorOf(p: {author?: string; as?: string}): string | undefined {
  if (p.author !== undefined && p.as !== undefined && p.author !== p.as) {
    throw new TypeError('author and as both name who writes: send author alone (as is its older name).')
  }
  return p.author ?? p.as
}

/**
 * An item as it is sent, under the current names (#2404): `author` for `as`, `authority` for
 * `human` in `await` and `origin`, `kind` for a lone `role`, and `context` typed: an id as
 * `{id}`, free text as `{type: 'note', text}`.
 */
export function current(item: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {...item}
  if (out.as !== undefined) {
    out.author = authorOf(out as {author?: string; as?: string})
    delete out.as
  }
  // a message's `role` is user or assistant: only a premise's is the older name of `kind`
  const premise = out.type === 'premise' || (out.type === undefined && !(out.content !== undefined && out.key === undefined))
  if (!premise) return out
  if (out.await === 'human') out.await = 'authority'
  if (out.origin === 'human') out.origin = 'authority'
  if (out.role !== undefined && out.role !== null && out.origin === undefined && out.kind === undefined) {
    out.kind = out.role
    delete out.role
  }
  if (Array.isArray(out.context)) {
    out.context = out.context.map((c) => (typeof c !== 'string' ? c : LOG_ID.test(c.trim()) ? {id: c.trim()} : {type: 'note', text: c}))
  }
  return out
}

/** Who holds a task: `author`, or `agent`, its older name; a TypeError when both differ. */
function holder(author?: string, agent?: string): string | undefined {
  if (author !== undefined && agent !== undefined && author !== agent) {
    throw new TypeError('author and agent both name who holds the task: send author alone (agent is its older name).')
  }
  return author ?? agent
}

/** The query of a parts read, only what is set: the server refuses a parameter it does not take. */
const PARTS = ['graph', 'log', 'query', 'keys', 'synopsis', 'at', 'format', 'route', 'after', 'limit', 'order']

function partsQuery(parts: StatePartsQuery): Record<string, string | number | boolean | string[]> {
  const extra = Object.keys(parts).filter((k) => !PARTS.includes(k))
  if (extra.length) throw new TypeError(`states.get takes the parts ${PARTS.join(', ')}; not ${extra.join(', ')} (request options go third).`)
  if (parts.keys !== undefined) {
    if (parts.keys.length > MAX_KEYS) throw new TypeError(`keys takes at most ${MAX_KEYS} keys.`)
    for (const k of parts.keys) checkKey(k)
  }
  if (parts.query !== undefined && (!parts.query.trim() || parts.query.length > MAX_QUERY_CHARS)) {
    throw new TypeError(`query is text of 1 to ${MAX_QUERY_CHARS} characters.`)
  }
  return Object.fromEntries(Object.entries(parts).filter(([, v]) => v !== undefined && v !== false)) as Record<string, string | number | boolean | string[]>
}

/** Run a loop; a refusal part way is thrown with what was done and spent until then. */
async function spending(L: Loop, steps: string[], run: () => Promise<string[]>, tree?: RefineSpent['tree']): Promise<RefineResult> {
  const spent = (result: string[]): RefineResult =>
    ({result, steps: [...steps], calls: L.calls, usage: {...L.usage}, ...(tree ? {tree: {refined: [...tree.refined], awaits: [...tree.awaits], beyond: [...tree.beyond]}} : {})})
  let result: string[]
  try {
    result = await run()
  } catch (err) {
    if (err instanceof HwAPIError) err.spent = spent([])
    throw err
  }
  return spent(result)
}

/** The items of a state: its trees of premises, and the messages, decisions and choices written to it. */
export class Items {
  constructor(private readonly core: Core) {}

  /**
   * Add one item, or several in one write (at most 20, in order, all or none: a later one may
   * name an earlier one). An item is a `premise` (a key that exists is a 409), a `message`,
   * a `decision` or a `choices` record; with no `type`, one with `content` and no `key` is a
   * message, anything else a premise. Free.
   */
  async add(stateId: string, item: ItemInput | ItemInput[], options?: RequestOptions): Promise<StateReply> {
    for (const i of Array.isArray(item) ? item : [item]) checkPremise(i as Record<string, unknown>)
    const body = Array.isArray(item) ? {items: item.map((i) => compact(current(i as Record<string, unknown>)))} : compact(current(item as Record<string, unknown>))
    return this.core.request({method: 'POST', path: this.core.statePath(stateId, '/items'), body, options})
  }

  /**
   * Change one premise: a new value, a status, a test's run, its parent and the edge's weight
   * (`p`, `decision`, `why`), its kind or `touches`, or a `note` (free text it was changed from,
   * kept in its context). Only premises are edited; a 404 when there is none with the key.
   */
  async edit(stateId: string, key: string, edit: PremiseEdit, options?: RequestOptions): Promise<StateReply> {
    checkKey(key)
    checkKey(edit.key)
    checkPremise({type: 'premise', ...edit, key: undefined})
    return this.core.request({method: 'PATCH', path: this.core.statePath(stateId, `/items/${seg(key)}`), body: compact(current(edit)), options})
  }

  /**
   * Remove a premise and its edges (the history keeps them). Nothing cascades. `author`: who
   * deletes, needed inside a branch they hold a task on (the route's query names it `as`).
   */
  async delete(stateId: string, key: string, params: {author?: string; /** @deprecated The older name of `author`. */ as?: string} = {}, options?: RequestOptions): Promise<StateReply> {
    checkKey(key)
    return this.core.request({method: 'DELETE', path: this.core.statePath(stateId, `/items/${seg(key)}`), query: {as: authorOf(params)}, options})
  }

  /**
   * Read the trees: as text by default (the outline, then what would prove it), or json
   * (`data`: every item with its fields), problog or dot. `key` reads one branch (`depth`
   * levels), or with `up` the path from its root down to it; `query` ranks premises by
   * meaning; `all` includes pruned ones. Format context is the state as a model reads it:
   * what to send it as the situation.
   */
  async get(stateId: string, params: ItemsQuery = {}, options?: RequestOptions): Promise<StateItems> {
    return this.core.request({method: 'GET', path: this.core.statePath(stateId, '/items'), query: params as Record<string, never>, options})
  }

  /** The state as text, the outline a person reads (`get` with format text): whole, or one branch. */
  async text(stateId: string, params: Omit<ItemsQuery, 'format'> = {}, options?: RequestOptions): Promise<string> {
    return String((await this.get(stateId, {...params, format: 'text'}, options)).text ?? '')
  }

  /**
   * The state as a model reads it (`get` with format context): each premise with its kind,
   * status and what it says, then the messages about them. What to send a model as the
   * situation: whole, or one branch.
   */
  async context(stateId: string, params: Omit<ItemsQuery, 'format'> = {}, options?: RequestOptions): Promise<string> {
    return String((await this.get(stateId, {...params, format: 'context'}, options)).text ?? '')
  }
}

/** States: the proof in progress an agent builds, kept on the server. */
export class States {
  readonly items: Items

  constructor(private readonly core: Core) {
    this.items = new Items(core)
  }

  /**
   * Open a state: a `name` and `description` to find it by. Its items are written with
   * `items.add`. With `goal`, a goal premise is added once it is made (a string is its value,
   * under the key "goal"), and the reply to that write is on `goal` in the result.
   */
  async create(params: StateCreateParams = {}, options?: RequestOptions): Promise<StateObject & {goal?: StateReply}> {
    const {goal, ...body} = params
    const state = await this.core.request<StateObject>({method: 'POST', path: '/v1/states', body: compact(body), options})
    if (!state || typeof state.id !== 'string') throw new HwAPIError(502, 'The server returned no state id.', {body: state})
    if (goal === undefined) return state
    const g = typeof goal === 'string' ? {key: 'goal', value: goal} : goal
    let reply: StateReply
    try {
      reply = await this.items.add(state.id, {type: 'premise', ...g, value: g.value ?? g.key, kind: 'goal'}, options)
    } catch (err) {
      // the state was made, but not with its goal: close it rather than leave one the caller has no id for
      await this.delete(state.id, options).catch(() => undefined)
      throw err
    }
    return {...state, goal: reply}
  }

  /**
   * The state's record, and the parts asked for (any mix): `graph` (every premise in force),
   * `log` (a page of it: `after`, `limit`, `order`), `query` (the 5 premises closest to the
   * text), `keys` (those premises and what relates to them), `synopsis`; `at` reads them as
   * they stood after a log entry. With `format: 'input'`, `input.text` is the exact text a
   * model would read for those parts (`input` returns it).
   */
  async get(stateId: string, parts: StatePartsQuery = {}, options?: RequestOptions): Promise<StateParts> {
    return this.core.request({method: 'GET', path: this.core.statePath(stateId), query: partsQuery(parts), options})
  }

  /**
   * The exact text a model reads for these parts of the state (`get` with format input),
   * without calling one: what a call naming them as its causal state would be shown.
   */
  async input(stateId: string, parts: Omit<StatePartsQuery, 'format' | 'log' | 'after' | 'limit' | 'order'> & {log?: boolean} = {}, options?: RequestOptions): Promise<string> {
    const got = await this.get(stateId, {...parts, format: 'input'}, options)
    return String(got.input?.text ?? '')
  }

  /**
   * Set, change or clear the state's name and description. Only what is given changes;
   * `null` or `""` clears one. Free.
   */
  async update(stateId: string, params: StateUpdateParams, options?: RequestOptions): Promise<StateObject> {
    return this.core.request({method: 'PATCH', path: this.core.statePath(stateId), body: compact(params), options})
  }

  /**
   * Your open states, newest first. Await it for one page, or iterate it with `for await`
   * for every state. With `q`, only states with every word in the name or description,
   * names first. A key limited to some faces is refused.
   */
  list(params: StateListParams = {}, options?: RequestOptions): PagePromise<StateListPage, StateObject> {
    return new PagePromise<StateListPage, StateObject>(
      (after) => this.core.request({method: 'GET', path: '/v1/states', query: {...params, ...(after ? {after} : {})}, options}),
      (page) => page?.data ?? [],
      (page) => (page?.has_more && page.last_id ? page.last_id : undefined),
    )
  }

  /** Close the state: nothing more joins it. Its items go when it expires. */
  async delete(stateId: string, options?: RequestOptions): Promise<{id: string; object: 'state.deleted'; deleted: boolean}> {
    return this.core.request({method: 'DELETE', path: this.core.statePath(stateId), options})
  }

  /**
   * A copy of the state, up to and including the history item `at` (default everything),
   * with its own name and description (default the original's).
   */
  async fork(stateId: string, params: StateForkParams = {}, options?: RequestOptions): Promise<StateObject & Record<string, unknown>> {
    return this.core.request({method: 'POST', path: this.core.statePath(stateId, '/fork'), body: compact(params as Record<string, unknown>), options})
  }

  /** What changed, in a few lines, since `since` (an item id) or from the start. */
  async synopsis(stateId: string, params: {since?: string} = {}, options?: RequestOptions): Promise<Record<string, unknown>> {
    return this.core.request({method: 'GET', path: this.core.statePath(stateId, '/synopsis'), query: params, options})
  }

  /**
   * Every write to the state, in order: read only. Await it for one page, or iterate it with
   * `for await` for every item. Default order asc (oldest first), 100 a page.
   */
  history(
    stateId: string,
    params: {order?: 'asc' | 'desc'; limit?: number; after?: string} = {},
    options?: RequestOptions,
  ): PagePromise<StateHistoryPage, HistoryItem> {
    const query = {order: 'asc', limit: 100, ...params}
    return new PagePromise<StateHistoryPage, HistoryItem>(
      (after) => this.core.request({method: 'GET', path: this.core.statePath(stateId, '/history'), query: after ? {...query, after} : query, options}),
      (page) => page?.data ?? [],
      (page) => (page?.has_more && page.last_id ? page.last_id : undefined),
    )
  }

  /**
   * Task the branch of `key` to `author` for `ttl_seconds` (default 30 minutes). Tasking again
   * renews it. `prompt` is the task's text (at most 20000 characters); `models` and `cookbooks`
   * are lists of at most 20 strings (a model is a virtual-model string, or any part of one, such
   * as `@owner~face` or a decoder name); `rules` is text of at most 4000 characters.
   */
  async task(stateId: string, params: {key: string; author?: string; /** @deprecated The older name of `author`. */ agent?: string; ttl_seconds?: number; prompt?: string; models?: string[]; cookbooks?: string[]; rules?: string}, options?: RequestOptions): Promise<StateReply> {
    const {agent, ...rest} = params
    return this.core.request({method: 'POST', path: this.core.statePath(stateId, '/task'), body: compact({...rest, author: holder(params.author, agent)}), options})
  }

  /** Release the tasks on `key` (only `author`'s, when given). */
  async release(stateId: string, params: {key: string; author?: string; /** @deprecated The older name of `author`. */ agent?: string}, options?: RequestOptions): Promise<StateReply> {
    const {agent, ...rest} = params
    return this.core.request({method: 'POST', path: this.core.statePath(stateId, '/release'), body: compact({...rest, author: holder(params.author, agent)}), options})
  }

  /**
   * Release every task `author` holds in the state (default: the client's `agent`). POST
   * .../release-all.
   */
  async releaseAll(stateId: string, params: {author?: string; /** @deprecated The older name of `author`. */ agent?: string} = {}, options?: RequestOptions): Promise<StateReply> {
    const author = holder(params.author, params.agent) ?? this.core.agent
    return this.core.request({method: 'POST', path: this.core.statePath(stateId, '/release-all'), body: author ? {author} : {}, options})
  }

  /**
   * Refine a premise with a face, as `hwai state:refine` does: a decision judges
   * what it needs (AND conditions, OR meanings, one test, or an authority), and the
   * loop writes one tier of children (`recursive` goes on down). Each model call names the
   * state as its causal state (the premises it is about and what relates to them, or `parts`),
   * and the server writes what it proposed and decided into the state's log. The yes or no
   * judges are asked with the text a model reads for their keys and recorded with `gate: true`,
   * so a model that reads the log is never shown them. Billed per call, and
   * bounded by `maxCalls` (default 200) and `maxTokens`. A refusal part way leaves what
   * was written in the state, and is thrown as an HwAPIError whose `spent` says what was
   * done and spent until then. `options` (`signal`, `timeout`, `maxRetries`, `headers`)
   * go on every request the loop sends.
   */
  async refine(stateId: string, key: string, opts: RefineOptions, options?: RequestOptions): Promise<RefineResult> {
    checkKey(key)
    const steps: string[] = []
    const log = (l: string) => {
      steps.push(l)
      opts.onStep?.(l)
    }
    const L = new Loop(this.core, stateId, asFace(opts.face), authorOf(opts), log, opts.decisionModel, opts.conditionModel, opts, options, opts.parts)
    if (opts.recursive) {
      const tree = {refined: [] as string[], awaits: [] as string[], beyond: [] as string[]}
      return spending(L, steps, async () => {
        await refineTree(L, key, opts.depth ?? 3, log, tree)
        return []
      }, tree)
    }
    return spending(L, steps, () => refine(L, key))
  }

  /**
   * A face proposes candidates for an OR premise, written under it, as
   * `hwai state:choices` does. With `rank`, a decision then weighs them. Billed per call,
   * bounded and reported as `refine` is.
   */
  async choices(
    stateId: string,
    key: string,
    opts: {face: string; question?: string; max?: number; rank?: boolean; author?: string; /** @deprecated The older name of `author`. */ as?: string; onStep?: (line: string) => void; parts?: CausalParts} & LoopBudget,
    options?: RequestOptions,
  ): Promise<RefineResult> {
    const steps: string[] = []
    const log = (l: string) => {
      steps.push(l)
      opts.onStep?.(l)
    }
    checkKey(key)
    const L = new Loop(this.core, stateId, asFace(opts.face), authorOf(opts), log, undefined, undefined, opts, options, opts.parts)
    return spending(L, steps, async () => {
      const n = (await L.premises()).get(key)
      if (!n) throw new HwAPIError(404, `no premise "${key}" in this state`)
      if (n.role === 'test') throw new HwAPIError(422, `"${key}" is a test: a test has no alternatives; it is settled by its status`)
      if (isFact(n)) throw new HwAPIError(422, `"${key}" is a fact, stated by an authority: it has no alternatives`)
      if (n.op === 'and') throw new HwAPIError(422, `"${key}" is an AND premise: a premise has one operator, so it takes no OR child`)
      const out: string[] = []
      let q = opts.question
      if (!q) {
        q = await L.ownQuestion(key)
        out.push(`The face asked: ${q}`)
      }
      const proposed = stripOptions(await L.propose(key, named(q), opts.max))
      const w = await L.write(key, 'or', proposed)
      if (w.new.length || w.matched.length) await L.edit(key, {refinement: 'complete', refined_by: 'choices'})
      out.push(`Wrote ${w.new.length} candidate(s) under "${key}"${w.new.length ? ': ' + w.new.map((k) => `"${k}"`).join(', ') : ''}.` +
        (w.matched.length ? ` ${w.matched.length} matched one already there: ${w.matched.map((k) => `"${k}"`).join(', ')}.` : ''))
      if (opts.rank) out.push(...(await rank(L, key)))
      return out
    })
  }

  /**
   * Rank an OR premise's candidates: a decision that names the premise as its causal state
   * (the server writes it into the log), then each candidate's p on its edge, naming it. The p says which to
   * try first; it never prunes. Billed, bounded and reported as `refine` is.
   */
  async rank(stateId: string, key: string, opts: {face: string; author?: string; /** @deprecated The older name of `author`. */ as?: string; parts?: CausalParts} & LoopBudget, options?: RequestOptions): Promise<RefineResult> {
    checkKey(key)
    const L = new Loop(this.core, stateId, asFace(opts.face), authorOf(opts), undefined, undefined, undefined, opts, options, opts.parts)
    return spending(L, [], () => rank(L, key))
  }
}
