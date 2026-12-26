import { describe, expect, it } from 'vitest'
import { empty } from '../../engine/fold.ts'
import { rng } from '../../engine/rng.ts'
import { byId, makeItem } from '../../gen/mental/index.ts'
import { DECOY_SKILL, SUBJECT } from './catalog.ts'
import { serveMental as serve } from './items.ts'
import '../../gen/mental/load-now.ts'

/** The tiers served for a slot over 60 draws, at a subject ability. */
function tiers(theta: number, decoy: boolean): Set<number> {
  const d = empty()
  d.subjects[SUBJECT] = { v: theta, n: 50 }
  d.skills['mm.a7'] = { v: 0, n: 20, attempts: 20, times: [], lastT: 0, last3: [] }
  const r = rng(`tiers:${theta}`)
  return new Set(Array.from({ length: 60 }, () => serve({ tech: 'mm.a7', role: decoy ? 'decoy' : 'practice', ...(decoy ? { decoy } : {}) }, d, 0.8, r).tier))
}

describe('serving items', () => {
  it('gives a decoy the tier the trick’s own items get, so its size doesn’t give it away', () => {
    expect(tiers(-1, false)).toEqual(new Set([1]))
    expect(tiers(-1, true)).toEqual(new Set([1]))
    expect(tiers(3, false)).toEqual(new Set([3]))
    expect(tiers(3, true)).toEqual(new Set([3]))
  })

  it('logs a decoy under the decoy skill, rebuildable from its seed and tier', () => {
    const d = empty()
    d.subjects[SUBJECT] = { v: 3, n: 50 }
    const s = serve({ tech: 'mm.a8', role: 'decoy', decoy: true }, d, 0.8, rng('rebuild'))
    expect(s.skill).toBe(DECOY_SKILL)
    expect(s.problem.decoy).toBe(true)
    expect(makeItem(byId.get('mm.a8')!, s.seed, s.tier, true)).toEqual(s.problem)
  })
})
