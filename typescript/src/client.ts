import {ClientOptions, Core} from './core.js'
import {Account, Keys, Models} from './resources/account.js'
import {Chat, Messages, Responses} from './resources/chat.js'
import {Compile} from './resources/compile.js'
import {Faces} from './resources/faces.js'
import {Maestro} from './resources/maestro.js'
import {States} from './resources/states.js'

/**
 * The Headwaters API.
 *
 * ```ts
 * const hw = new Headwaters({apiKey: process.env.HEADWATERS_API_KEY})
 * const s = await hw.states.create({goal: "Find why churn jumped in October"})
 * ```
 */
export class Headwaters {
  readonly states: States
  readonly maestro: Maestro
  readonly chat: Chat
  readonly responses: Responses
  readonly messages: Messages
  readonly faces: Faces
  readonly compile: Compile
  readonly models: Models
  readonly account: Account
  readonly keys: Keys
  /** The transport, for a route this package has no method for yet. */
  readonly core: Core

  constructor(options: ClientOptions = {}) {
    const core = new Core(options)
    // not enumerable, so printing or serialising the client never walks into it
    Object.defineProperty(this, 'core', {value: core, enumerable: false})
    this.core = core
    this.states = new States(core)
    this.maestro = new Maestro(core)
    this.chat = new Chat(core)
    this.responses = new Responses(core)
    this.messages = new Messages(core)
    this.faces = new Faces(core)
    this.compile = new Compile(core)
    this.models = new Models(core)
    this.account = new Account(core)
    this.keys = new Keys(core)
  }

  get baseURL(): string {
    return this.core.baseURL
  }

  toJSON(): Record<string, unknown> {
    return this.core.toJSON()
  }

  [Symbol.for('nodejs.util.inspect.custom')](): string {
    return `Headwaters ${JSON.stringify(this.core.toJSON())}`
  }
}
