import { describe, expect, it } from 'vitest'
import { say as sayIt } from '../../../diagram/say.ts'
import { answerText, check } from '../../../subjects/items.ts'
import type { Tier } from '../../mental/types.ts'
import { GENERATORS, makeMath } from '../index.ts'
import { solveMath } from './solve.ts'

describe('the browser tests’ solver', () => {
  it('answers every math prompt in the form it asks for', { timeout: 60_000 }, () => {
    for (const g of GENERATORS) for (const tier of [1, 2, 3] as Tier[]) for (let seed = 1; seed <= 150; seed++) {
      const p = makeMath(g, seed, tier)
      const a = solveMath(p.prompt, p.diagram ? sayIt(p.diagram) : '')
      expect(a !== null && check(p, a), `${g.id} tier ${tier}: "${p.prompt}" gave ${a}, not ${answerText(p)}`).toBe(true)
    }
  })
})
