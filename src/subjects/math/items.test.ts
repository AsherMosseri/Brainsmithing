import { describe, expect, it } from 'vitest'
import { empty } from '../../engine/fold.ts'
import { rng } from '../../engine/rng.ts'
import { frac } from '../../gen/frac.ts'
import { makeMath, mathById } from '../../gen/math/index.ts'
import type { Problem } from '../../gen/math/types.ts'
import { NOT_LEARNED } from '../../sync/events.ts'
import { answerText, check, formToFix, serve } from '../items.ts'
import { MATH_ORDER } from './catalog.ts'
import '../../gen/math/stories/load-now.ts'
import { askedKeys, slipOf, typedValue } from './items.ts'

describe('math items', () => {
  it('rebuild from the seed, tier and generator version in the log', () => {
    const r = rng('serve')
    for (const tech of MATH_ORDER) {
      const x = serve({ tech, role: 'practice' }, empty(), 0.8, r)
      expect(x.gen).toBe(`${tech}@${mathById.get(tech)!.v}`)
      expect(makeMath(mathById.get(tech)!, x.seed, x.tier)).toEqual(x.problem)
      expect(check(x.problem, answerText(x.problem))).toBe(true)
    }
  })

  it('never ask the same thing twice in a session, at a fixed tier or a matched one', { timeout: 30_000 }, () => {
    const r = rng('repeat')
    for (const tech of MATH_ORDER) {
      for (const tier of [undefined, 1, 2, 3] as const) {
        const asked = new Set<string>()
        for (let i = 0; i < 15; i++) {
          const { problem } = serve({ tech, role: 'practice', ...(tier ? { tier } : {}) }, empty(), 0.8, r, asked)
          // A story's frame too: the same story with other numbers would still be the same story.
          for (const k of askedKeys(problem)) {
            expect(asked.has(k), `${tech} tier ${tier}: ${problem.prompt}`).toBe(false)
            asked.add(k)
          }
        }
      }
    }
  })

  it('are harder when the target is lower', () => {
    const mean = (pt: number) => { const r = rng('pt'); return Array.from({ length: 60 }, () => serve({ tech: 'ma.s2.07', role: 'practice' }, empty(), pt, r).problem.b).reduce((a, b) => a + b, 0) / 60 }
    expect(mean(0.6)).toBeGreaterThan(mean(0.92))
  })

  it('read a typed answer in any form', () => {
    expect(typedValue('3/4')).toEqual(frac(3, 4))
    expect(typedValue('2 3/4')).toEqual(frac(11, 4))
    expect(typedValue('−0.5')).toEqual(frac(-1, 2))
    expect(typedValue('')).toBeNull()
  })

  it('name a common mistake when the answer matches one, and nothing for a right or unknown answer', () => {
    let named = 0
    for (const tech of MATH_ORDER) {
      const g = mathById.get(tech)!
      for (let seed = 1; seed <= 40; seed++) {
        const p: Problem = makeMath(g, seed, 2)
        expect(slipOf(p, answerText(p))).toBeNull()
        expect(formToFix(p, NOT_LEARNED), tech).toBeNull()
        for (const x of p.answer.kind === 'yesno' ? [] : g.slips?.(p) ?? []) {
          const neg = x.value.p < 0n ? '-' : '', top = x.value.p < 0n ? -x.value.p : x.value.p
          const note = slipOf(p, `${neg}${top}/${x.value.q}`)
          if (note) named++
        }
        expect(slipOf(p, '987654321')).toBeNull()
      }
    }
    expect(named).toBeGreaterThan(200)
  })
})
