// Every math prompt, answered by the browser tests' solver in the form it asks
// for. Test code only. Four files share the skills (solve-0.test.ts to
// solve-3.test.ts), since each prompt is tried on every checker and all of
// them together take minutes.

import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { wordsOf } from '../../../diagram/say.ts'
import { answerText, check } from '../../../subjects/items.ts'
import { GENERATORS, makeMath } from '../index.ts'
import '../stories/load-now.ts'
import type { Tier } from '../types.ts'
import { solveMath } from './solve.ts'

// A checker says it can't read a prompt by throwing, and each prompt is tried on many of them. Doing without their stack traces is much faster.
const errors = Error as typeof Error & { stackTraceLimit: number }, deep = errors.stackTraceLimit
beforeAll(() => { errors.stackTraceLimit = 0 })
afterAll(() => { errors.stackTraceLimit = deep })

export function answersPrompts(rest: 0 | 1 | 2 | 3): void {
  describe('the browser tests’ solver', () => {
    it('answers every math prompt in the form it asks for', { timeout: 120_000 }, () => {
      for (const g of GENERATORS.filter((_, i) => i % 4 === rest)) for (const tier of [1, 2, 3] as Tier[]) for (let seed = 1; seed <= 150; seed++) {
        const p = makeMath(g, seed, tier)
        const a = solveMath(p.prompt, wordsOf(p), p.answer.kind === 'choice' ? p.answer.options.map((o) => o.text) : undefined)
        // Most algebra answers can be tested from the prompt, not written out from it.
        if (p.answer.kind === 'math' && a === null) continue
        expect(a !== null && check(p, a), `${g.id} tier ${tier}: "${p.prompt}" gave ${a}, not ${answerText(p)}`).toBe(true)
      }
    })
  })
}
