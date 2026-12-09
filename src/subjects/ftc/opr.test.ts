import { describe, expect, it } from 'vitest'
import { rng } from '../../engine/rng.ts'
import { opr, roundRobinOpr, type AllianceScore } from './opr.ts'

describe('OPR', () => {
  it('recovers exact OPRs from noise-free scores, and the round-robin shortcut agrees', () => {
    const r = rng('opr')
    for (let k = 0; k < 200; k++) {
      const truth = new Map(['A', 'B', 'C', 'D'].map((t) => [t, r.int(5, 60)]))
      const pairs = [['A', 'B'], ['C', 'D'], ['A', 'C'], ['B', 'D'], ['A', 'D'], ['B', 'C']]
      const rows: AllianceScore[] = pairs.map((p) => ({ teams: p, score: p.reduce((s, t) => s + truth.get(t)!, 0) }))
      const fit = opr(rows)
      for (const [t, v] of truth) {
        expect(fit.get(t)).toBeCloseTo(v, 6)
        expect(roundRobinOpr(rows, t)).toBeCloseTo(v, 9)
      }
    }
  })

  it('fits the best compromise when scores are noisy', () => {
    const rows: AllianceScore[] = [
      { teams: ['A', 'B'], score: 62 }, { teams: ['C', 'D'], score: 38 },
      { teams: ['A', 'C'], score: 55 }, { teams: ['B', 'D'], score: 47 },
      { teams: ['A', 'D'], score: 51 }, { teams: ['B', 'C'], score: 48 },
    ]
    const fit = opr(rows)
    // Least squares on a round robin is exactly the shortcut.
    for (const t of ['A', 'B', 'C', 'D']) expect(fit.get(t)).toBeCloseTo(roundRobinOpr(rows, t), 6)
  })
})
