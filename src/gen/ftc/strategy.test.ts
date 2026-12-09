import { describe, expect, it } from 'vitest'
import { rng } from '../../engine/rng.ts'
import { plain } from '../dec.ts'
import { opr, type AllianceScore } from '../../subjects/ftc/opr.ts'
import { STRATEGY, TOSS_UP } from './strategy.ts'
import type { FtcProblem } from './rules.ts'

const value = (p: FtcProblem) => (p.answer.kind === 'num' ? Number(plain(p.answer.value)) : p.answer.value)

function independent(p: FtcProblem): number | boolean {
  const x = p.params as Record<string, number> & Record<string, unknown>
  switch (p.gen) {
    case 'ftc.s1':
      if (p.tier === 1) return x.a + x.b
      if (p.tier === 2) return x.a + x.b - x.c - x.d
      return x.a + x.b - x.c - x.d > TOSS_UP
    case 'ftc.s2': return Math.round(opr(x.rows as unknown as AllianceScore[]).get(x.who as unknown as string)! * 10) / 10
    case 'ftc.s5': {
      const pts = (r: { leave: boolean; autoPark: boolean; park: boolean }) => (r.leave ? 3 : 0) + (r.autoPark ? 5 : 0) + (r.park ? 5 : 0)
      return Math.max(0, 16 - pts(x.ours as never) - pts(x.partner as never))
    }
    case 'ftc.s6': {
      // Walk the clock cycle by cycle.
      let t = x.t, n = 0
      while (t - x.cycle >= x.park) { t -= x.cycle; n++ }
      return p.tier === 3 ? (x.done + n >= 4) : n
    }
    case 'ftc.s7': {
      if (p.tier === 1) return x.cycle + x.park <= x.t
      const ev = 2 * x.q
      if (p.tier === 2) return ev
      return (x.have < 16 && x.have + 5 >= 16) || ev <= 5
    }
  }
  throw new Error(p.gen)
}

describe('FTC strategy generators', () => {
  for (const g of STRATEGY) {
    it(`${g.id}: answers survive an independent check`, () => {
      for (const tier of [1, 2, 3] as const) for (let s = 0; s < 2000; s++) {
        const p = g.gen(rng(`${g.id}@${g.v}:${tier}:${s}`), tier)
        expect(value(p)).toEqual(independent(p))
        expect([p.prompt, ...p.steps].join('\n')).not.toMatch(/undefined|NaN|null|\[object/)
      }
    })
  }
})
