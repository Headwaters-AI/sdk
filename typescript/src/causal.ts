/**
 * `causal_state` on the inference routes (chat, responses, messages, choices, decisions): a call
 * names a state and the parts of it a virtual model reads (the graph, the log, a query, a set of
 * keys, the synopsis). The id alone is refused: say which parts, any mix. The server writes what
 * the call produced into that state's log and reports what it read in the response's
 * `causal_state` (and, on a stream, in the `Headwaters-Causal-State` header).
 *
 * The checks here are the server's own, made before any request so a refusal costs nothing.
 */

/** A state and the parts of it a virtual model reads, beside the call's own input. */
export interface CausalState {
  /** The state's id (`fs_...`). */
  id: string
  /** Every premise in force. */
  graph?: boolean
  /** The log, newest first, as much as fits. */
  log?: boolean
  /** The 5 premises closest to this text by meaning, and what relates to them. 1 to 2,000 characters. */
  query?: string
  /** These premises and what relates to them. At most 40. */
  keys?: string[]
  /** Each goal, the facts, and what can be worked on now. */
  synopsis?: boolean
}

/** The parts of a state a call reads, without its id. */
export type CausalParts = Omit<CausalState, 'id'>

/** What a response says about a call that named a causal state. */
export interface CausalStateReport {
  id?: string
  /** The premises the model read. */
  premises?: number
  /** The log entries the model read. */
  log_items?: number
  /** The log entries left out to fit. */
  log_dropped?: number
  tokens?: number
  /** The ids of what the call wrote into the state's log, in order (a decision per answered question). */
  written?: string[]
  [field: string]: unknown
}

/** The server's words for a `causal_state` that names no part. */
export const NO_PARTS = 'Say which parts of the causal state to send: graph, log, query, keys or synopsis (any mix).'
export const MAX_KEYS = 40
export const MAX_QUERY_CHARS = 2000
const FIELDS = ['id', 'graph', 'log', 'query', 'keys', 'synopsis']

/**
 * Why a premise key is refused, in the server's words, or undefined when it is fine. A key of
 * only dots is a path segment that fetch folds out of a URL even percent-encoded (`..` would
 * address the state itself); `[[` and `]]` are the marks a key is written in where it is named in text.
 */
export function keyProblem(key: unknown): string | undefined {
  if (typeof key !== 'string') return undefined
  const k = key.trim()
  if (k.replace(/\./g, '') === '' || k.includes('[[') || k.includes(']]')) {
    return `a premise \`key\` is plain text of 1 to 120 characters on one line, with no control characters, not only dots, and without [[ or ]] (got ${JSON.stringify(key)})`
  }
  return undefined
}

/** Throw a TypeError, before any request, for a premise key the server would refuse. */
export function checkKey(key: unknown): void {
  const why = keyProblem(key)
  if (why) throw new TypeError(why)
}

/**
 * Throw a TypeError, before any request, for a `causal_state` the server would refuse: an id
 * with no part, a field it does not take, a query out of bounds, too many keys or a bad key.
 */
export function checkCausalState(cs: unknown): asserts cs is CausalState {
  if (!cs || typeof cs !== 'object' || Array.isArray(cs)) {
    throw new TypeError('causal_state is an object: {id, graph, log, query, keys, synopsis}; id and at least one part are required.')
  }
  const c = cs as Record<string, unknown>
  const extra = Object.keys(c).filter((k) => !FIELDS.includes(k))
  if (extra.length) throw new TypeError(`causal_state takes ${FIELDS.join(', ')}; not ${extra.join(', ')}.`)
  if (typeof c.id !== 'string' || !c.id.trim()) throw new TypeError('causal_state.id is the id of a state: text.')
  for (const k of ['graph', 'log', 'synopsis']) {
    if (c[k] !== undefined && typeof c[k] !== 'boolean') throw new TypeError(`causal_state.${k} is true or false.`)
  }
  if (c.query !== undefined && (typeof c.query !== 'string' || !c.query.trim() || c.query.length > MAX_QUERY_CHARS)) {
    throw new TypeError(`causal_state.query is text of 1 to ${MAX_QUERY_CHARS} characters.`)
  }
  if (c.keys !== undefined) {
    if (!Array.isArray(c.keys) || c.keys.some((k) => typeof k !== 'string' || !k.trim())) {
      throw new TypeError('causal_state.keys is a list of premise keys (text).')
    }
    if (c.keys.length > MAX_KEYS) throw new TypeError(`causal_state.keys takes at most ${MAX_KEYS} keys.`)
    for (const k of c.keys) checkKey(k)
  }
  const keys = c.keys as string[] | undefined
  if (!c.graph && !c.log && c.query === undefined && !keys?.length && !c.synopsis) throw new TypeError(NO_PARTS)
}

/**
 * The counts of the `Headwaters-Causal-State` response header (`premises=..; log_items=..;
 * log_dropped=..`): a streamed reply has no body to carry them. Undefined when there is none.
 */
export function parseCausalStateHeader(value: string | null | undefined): CausalStateReport | undefined {
  if (!value) return undefined
  const out: CausalStateReport = {}
  for (const part of value.split(';')) {
    const [k, n] = part.split('=').map((x) => x.trim())
    const v = Number(n)
    if ((k === 'premises' || k === 'log_items' || k === 'log_dropped') && Number.isFinite(v)) out[k] = v
  }
  return Object.keys(out).length ? out : undefined
}
