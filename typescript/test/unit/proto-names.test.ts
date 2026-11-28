import {describe, expect, it} from 'vitest'
import {Headwaters} from '../../src/index.js'
import {Loop, clearWinner} from '../../src/refine.js'
import {KEY, json} from './helpers.js'

// Option and candidate names come from the face and the server, so any string can be one.
describe('names that a plain object would mishandle', () => {
  it('a choice keeps the p of an option named __proto__', async () => {
    const fetch = async () => json({answers: [{name: 'question', type: 'choice', probabilities: [
      {value: '__proto__', probability: 0.8}, {value: 'constructor', probability: 0.15}, {value: 'other', probability: 0.05}]}],
    usage: {input_tokens: 1, output_tokens: 1}})
    const hw = new Headwaters({apiKey: KEY, fetch, maxRetries: 0})
    const L = new Loop(hw.core, 'fs_1', '@cook')
    const probs = await L.choice('question', 'Which?', [['__proto__', ''], ['constructor', ''], ['other', '']], ['k'])
    expect(probs.get('__proto__')).toBe(0.8)
    expect(probs.get('constructor')).toBe(0.15)
    expect(probs.size).toBe(3)
  })

  it('a clear winner can be named __proto__', () => {
    expect(clearWinner(new Map([['__proto__', 0.9], ['toString', 0.1]]))).toBe('__proto__')
    expect(clearWinner(new Map())).toBeUndefined()
  })
})
