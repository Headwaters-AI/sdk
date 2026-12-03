import {Core, PagePromise, RequestOptions} from '../core.js'
import {HwAPIError, RefineSpent} from '../errors.js'
import {asFace} from '../model.js'
import {Budget, Loop, rank, refine, refineTree, stripOptions, named} from '../refine.js'
import type {
  PremiseEdit,
  PremiseInput,
  ProofFormat,
  StateCreateParams,
  StateImportParams,
  StateItem,
  StateItemsPage,
  StateListPage,
  StateListParams,
  StateUpdateParams,
  StateObject,
  StateProof,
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
  /** Who writes, as a claim names it. */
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
}

export type RefineResult = RefineSpent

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

export class Premises {
  constructor(private readonly core: Core) {}

  /**
   * Add a premise, or several in order (one request each, as `hwai state:add --jsonl`
   * sends them). Refused with a 409 when the key exists. Free.
   */
  add(stateId: string, premise: PremiseInput, options?: RequestOptions): Promise<StateReply>
  add(stateId: string, premises: PremiseInput[], options?: RequestOptions): Promise<StateReply[]>
  async add(stateId: string, premise: PremiseInput | PremiseInput[], options?: RequestOptions): Promise<StateReply | StateReply[]> {
    const path = this.core.statePath(stateId, '/premises')
    if (!Array.isArray(premise)) return this.core.request<StateReply>({method: 'POST', path, body: compact(premise), options})
    const out: StateReply[] = []
    for (const p of premise) out.push(await this.core.request<StateReply>({method: 'POST', path, body: compact(p), options}))
    return out
  }

  /** Change one premise: a new value, a status, a test's run, a note. Refused with a 404 when it does not exist. */
  async edit(stateId: string, edit: PremiseEdit, options?: RequestOptions): Promise<StateReply> {
    return this.core.request({method: 'PATCH', path: this.core.statePath(stateId, '/premises'), body: compact(edit), options})
  }

  /** Remove a premise and its edges (its history keeps them). Nothing cascades. */
  async delete(stateId: string, key: string, params: {as?: string} = {}, options?: RequestOptions): Promise<StateReply> {
    return this.core.request({method: 'DELETE', path: this.core.statePath(stateId, '/premises'), query: {key, as: params.as}, options})
  }

  /** One premise, its branch and its messages. */
  get(
    stateId: string,
    key: string,
    params: {depth?: number; up?: boolean; query?: string; all?: boolean; format?: ProofFormat} = {},
    options?: RequestOptions,
  ): Promise<StateProof> {
    return this.core.request({method: 'GET', path: this.core.statePath(stateId, '/premise'), query: {key, ...params}, options})
  }
}

/** States: the proof in progress an agent builds, kept on the server. */
export class States {
  readonly premises: Premises

  constructor(private readonly core: Core) {
    this.premises = new Premises(core)
  }

  /**
   * Open a state. With `goal`, its goal premise is added once it is made, and the
   * reply to that write is on `goal` in the result.
   */
  async create(params: StateCreateParams = {}, options?: RequestOptions): Promise<StateObject & {goal?: StateReply}> {
    const {goal, ...body} = params
    const state = await this.core.request<StateObject>({method: 'POST', path: '/v1/states', body: compact(body), options})
    if (!state || typeof state.id !== 'string') throw new HwAPIError(502, 'The server returned no state id.', {body: state})
    if (goal === undefined) return state
    const g = typeof goal === 'string' ? {key: 'goal', value: goal} : goal
    const reply = await this.premises.add(state.id, {...g, role: 'goal'}, options)
    return {...state, goal: reply}
  }

  /** The state's record. */
  async get(stateId: string, options?: RequestOptions): Promise<StateObject> {
    return this.core.request({method: 'GET', path: this.core.statePath(stateId), options})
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

  /** The whole proof: text by default, or json, problog or dot. `query` ranks premises by meaning. */
  async proof(stateId: string, params: {format?: ProofFormat; query?: string; all?: boolean} = {}, options?: RequestOptions): Promise<StateProof> {
    return this.core.request({method: 'GET', path: this.core.statePath(stateId, '/proof'), query: params, options})
  }

  /** What changed, in a few lines, since `since` (an item id) or from the start. */
  async synopsis(stateId: string, params: {since?: string} = {}, options?: RequestOptions): Promise<Record<string, unknown>> {
    return this.core.request({method: 'GET', path: this.core.statePath(stateId, '/synopsis'), query: params, options})
  }

  /**
   * The state's items. Await it for one page, or iterate it with `for await` for
   * every item. Default order asc (oldest first), 100 a page.
   */
  items(
    stateId: string,
    params: {order?: 'asc' | 'desc'; limit?: number; after?: string; format?: string; since?: string} = {},
    options?: RequestOptions,
  ): PagePromise<StateItemsPage, StateItem> {
    const query = {order: 'asc', limit: 100, ...params}
    return new PagePromise<StateItemsPage, StateItem>(
      (after) => this.core.request({method: 'GET', path: this.core.statePath(stateId, '/items'), query: after ? {...query, after} : query, options}),
      (page) => page?.data ?? [],
      (page) => (page?.has_more && page.last_id ? page.last_id : undefined),
    )
  }

  /** Add the client's own messages and premise readings, at most 20 in one write. */
  async import(stateId: string, params: StateImportParams, options?: RequestOptions): Promise<Record<string, unknown>> {
    return this.core.request({method: 'POST', path: this.core.statePath(stateId, '/items'), body: compact(params), options})
  }

  /** Compact the state's conversation. A state open to any face names the face in `model`. */
  async compact(stateId: string, params: {model?: string} = {}, options?: RequestOptions): Promise<Record<string, unknown>> {
    return this.core.request({method: 'POST', path: this.core.statePath(stateId, '/compact'), body: compact(params), options})
  }

  /** A note: a message linked to the premise `key`. */
  async note(stateId: string, params: {key: string; text: string; as?: string}, options?: RequestOptions): Promise<StateReply> {
    return this.core.request({method: 'POST', path: this.core.statePath(stateId, '/note'), body: compact(params), options})
  }

  /** `agent` claims the branch of `key` for `ttl_seconds` (default 30 minutes). Claiming again renews it. */
  async claim(stateId: string, params: {key: string; agent: string; ttl_seconds?: number}, options?: RequestOptions): Promise<StateReply> {
    return this.core.request({method: 'POST', path: this.core.statePath(stateId, '/claim'), body: compact(params), options})
  }

  /** Release the claims on `key` (only `agent`'s, when given). */
  async release(stateId: string, params: {key: string; agent?: string}, options?: RequestOptions): Promise<StateReply> {
    return this.core.request({method: 'POST', path: this.core.statePath(stateId, '/release'), body: compact(params), options})
  }

  /** Release every claim taken in `session` (default: the client's session). */
  async releaseSession(stateId: string, session?: string, options?: RequestOptions): Promise<StateReply> {
    const s = session ?? this.core.session
    return this.core.request({method: 'POST', path: this.core.statePath(stateId, '/release-session'), body: s ? {session: s} : {}, options})
  }

  /**
   * Refine a premise with a face, as `hwai state:refine` does: a decision judges
   * what it needs (AND conditions, OR meanings, one test, or the human), and the
   * loop writes one tier of children (`recursive` goes on down). Billed per call, and
   * bounded by `maxCalls` (default 200) and `maxTokens`. A refusal part way leaves what
   * was written in the state, and is thrown as an HwAPIError whose `spent` says what was
   * done and spent until then. `options` (`signal`, `timeout`, `maxRetries`, `headers`)
   * go on every request the loop sends.
   */
  async refine(stateId: string, key: string, opts: RefineOptions, options?: RequestOptions): Promise<RefineResult> {
    const steps: string[] = []
    const log = (l: string) => {
      steps.push(l)
      opts.onStep?.(l)
    }
    const L = new Loop(this.core, stateId, asFace(opts.face), opts.as, log, opts.decisionModel, opts.conditionModel, opts, options)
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
    opts: {face: string; question?: string; max?: number; rank?: boolean; as?: string; onStep?: (line: string) => void} & LoopBudget,
    options?: RequestOptions,
  ): Promise<RefineResult> {
    const steps: string[] = []
    const log = (l: string) => {
      steps.push(l)
      opts.onStep?.(l)
    }
    const L = new Loop(this.core, stateId, asFace(opts.face), opts.as, log, undefined, undefined, opts, options)
    return spending(L, steps, async () => {
      const n = (await L.premises()).get(key)
      if (!n) throw new HwAPIError(404, `no premise "${key}" in this state`)
      if (n.role === 'test') throw new HwAPIError(422, `"${key}" is a test: a test has no alternatives; it is settled by its status`)
      if (n.role === null && n.origin === 'human') throw new HwAPIError(422, `"${key}" is the human's word, an axiom: it has no alternatives`)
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
   * Rank an OR premise's candidates: a decision writes each one's p, which says
   * which to try first, as `hwai state:decide` does. It never prunes. Billed, bounded and
   * reported as `refine` is.
   */
  async rank(stateId: string, key: string, opts: {face: string; as?: string} & LoopBudget, options?: RequestOptions): Promise<RefineResult> {
    const L = new Loop(this.core, stateId, asFace(opts.face), opts.as, undefined, undefined, undefined, opts, options)
    return spending(L, [], () => rank(L, key))
  }
}
