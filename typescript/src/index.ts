export {Headwaters} from './client.js'
export {Headwaters as default} from './client.js'
export {Core, PagePromise, Stream, readEvents, seg, DEFAULT_BASE_URL, DEFAULT_MAX_RETRIES, DEFAULT_TIMEOUT_MS, VERSION} from './core.js'
export type {ClientOptions, RequestOptions, Fetch, ServerSentEvent, Query} from './core.js'
export {
  HwAPIError,
  CompileStopped,
  CompileWaitTimeout,
  MAX_RATE_LIMIT_WAIT_S,
  MAX_WARM_UP_WAIT_S,
  errorFromBody,
  heldError,
  parseRetryAfter,
  rateLimitWait,
  readableDetail,
  refusalHint,
  streamErrorOf,
} from './errors.js'
export type {HwAPIErrorOptions} from './errors.js'
export {CHOICES_DECODER, DEFAULT_MAESTRO, MAESTROS, asFace, composite, maestroModel, model, parseModel} from './model.js'
export type {FaceRef, Maestro as MaestroName, ModelParts, ParsedModel} from './model.js'
export {compileStatusOf} from './resources/compile.js'
export type {CompileProgress, WaitOptions} from './resources/compile.js'
export type {ChoicesParams, DecideParams} from './resources/maestro.js'
export type {LoopBudget, LoopResult, RefineResult} from './resources/states.js'
export type {LoopSpent, RefineSpent} from './errors.js'
export {DEFAULT_MAX_CALLS, rankQuestion} from './loop.js'
export type {JwtOnly} from './resources/faces.js'
export type * from './types.js'
export {MAX_KEYS, MAX_QUERY_CHARS, NO_PARTS, checkCausalState, checkKey, keyProblem, parseCausalStateHeader} from './causal.js'
export type {CausalParts, CausalState, CausalStateReport} from './causal.js'
export type {components, operations, paths} from './generated/openapi.js'
