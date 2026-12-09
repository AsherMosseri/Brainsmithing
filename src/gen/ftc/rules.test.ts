import { describe, expect, it } from 'vitest'
import { rng } from '../../engine/rng.ts'
import { plain } from '../dec.ts'
import { BIOBUZZ as G } from '../../subjects/ftc/biobuzz.ts'
import { recount, recountPin } from '../../subjects/ftc/check.ts'
import type { Color, Element, MatchState } from '../../subjects/ftc/scoring.ts'
import { RULES, type FtcProblem } from './rules.ts'

const SEEDS = 3000
const value = (p: FtcProblem) => (p.answer.kind === 'num' ? Number(plain(p.answer.value)) : p.answer.value)

/** Each item's answer, worked out again without the scoring engine's helpers. */
function independent(p: FtcProblem): number | boolean {
  const x = p.params as Record<string, unknown>
  const open = G.timing.nectarOpens
  switch (p.gen) {
    case 'ftc.r1':
      if (x.kind === 'flower') return (x.t as number) <= open
      if (x.kind === 'human') return (x.t as number) <= open || (x.entered as number) < (x.tips as number)
      return x.phase === 'teleop'
    case 'ftc.r3': {
      const m = x.m as MatchState, c = x.color as Color
      if (p.tier > 1) return recount(m, c)
      const a = m[c]
      return a.robots.reduce((s, rb) => s + (rb.leave ? G.points.leave : 0) + (rb.autoPark ? G.points.autoPark : 0), 0) + a.autoTips * G.points.tip
    }
    case 'ftc.r4': {
      const fl = x.flowers as Element[][]
      const empty = { robots: [{ leave: false, autoPark: false, park: false }, { leave: false, autoPark: false, park: false }] as const, autoTips: 0, teleTips: 0, cell: 0, garden: 0, minor: 0, major: 0 }
      return recount({ red: empty, blue: empty, flowers: fl }, x.ask as Color)
    }
    case 'ftc.r5': return (x.cell as number) * 2 + (x.garden as number) + (x.parks as number) * 5
    case 'ftc.r6': {
      const m = x.m as MatchState, c = x.c as Color, o: Color = c === 'red' ? 'blue' : 'red'
      const me = recount(m, c), them = recount(m, o), a = m[c]
      const lp = a.robots.reduce((s, rb) => s + (rb.leave ? 3 : 0) + (rb.autoPark ? 5 : 0) + (rb.park ? 5 : 0), 0)
      const tips = a.autoTips + a.teleTips
      return (me > them ? 3 : me === them ? 1 : 0) + (lp >= 16 ? 1 : 0) + (tips >= 4 ? 1 : 0) + (tips >= 7 ? 1 : 0)
    }
    case 'ftc.r7': {
      if (p.answer.kind === 'yesno') {
        const { npA, npB, tipsA, tipsB } = x as Record<string, number>
        return npA === npB ? tipsA > tipsB : npA > npB
      }
      const rps = x.rps as number[], sur = x.sur as number
      const kept = rps.filter((_, i) => i !== sur)
      return Math.round((kept.reduce((a, b) => a + b, 0) / kept.length) * 100) / 100
    }
    case 'ftc.r8': {
      // Enter one at a time until the next would be a foul.
      const { t, tips, entered } = x as Record<string, number>
      let n = 0
      while (entered + n < 5 && (t <= open || entered + n < tips)) n++
      return n
    }
    case 'ftc.r9': {
      const majors = recountPin(x.len as number)
      return p.tier === 1 ? majors : majors * 20 + ((x.minors as number | undefined) ?? 0) * 5
    }
  }
  throw new Error(`no check for ${p.gen}`)
}

describe('FTC rules-and-scoring generators', () => {
  for (const g of RULES) {
    it(`${g.id}: every answer survives an independent re-count (${SEEDS} seeds per tier)`, () => {
      for (const tier of [1, 2, 3] as const) {
        for (let seed = 0; seed < SEEDS; seed++) {
          const p = g.gen(rng(`${g.id}@${g.v}:${tier}:${seed}`), tier)
          expect(p.gen).toBe(g.id)
          expect(value(p)).toEqual(independent(p))
          const text = [p.prompt, ...p.steps].join('\n')
          expect(text).not.toMatch(/undefined|NaN|null|\[object/)
          expect(p.steps.length).toBeGreaterThan(0)
          if (p.answer.kind === 'num') expect(Number(plain(p.answer.value))).toBeGreaterThanOrEqual(0)
        }
      }
    })
  }

  it('varies its items: no generator repeats one prompt for most seeds', () => {
    for (const g of RULES) for (const tier of [1, 2, 3] as const) {
      const prompts = new Set(Array.from({ length: 200 }, (_, s) => g.gen(rng(`${g.id}:${tier}:${s}`), tier).prompt))
      expect(prompts.size, `${g.id} tier ${tier}`).toBeGreaterThan(20)
    }
  })
})
