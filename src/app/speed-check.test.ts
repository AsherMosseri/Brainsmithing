import { describe, expect, it } from 'vitest'
import { fold } from '../engine/fold.ts'
import { createSchedulers } from '../engine/fsrs.ts'
import { GRAPH } from '../subjects/mental/catalog.ts'
import { syntheticHistory, QUICK_N } from './speed-check.ts'

describe('speed check history', () => {
  it('is n attempts, oldest first, unique ids, ending before now', () => {
    const now = Date.UTC(2026, 11, 8, 15)
    const h = syntheticHistory(QUICK_N, now)
    expect(h).toHaveLength(QUICK_N)
    expect(new Set(h.map((e) => e.id)).size).toBe(QUICK_N)
    expect(h.every((e, i) => i === 0 || e.t > h[i - 1].t)).toBe(true)
    expect(h.at(-1)!.t).toBeLessThan(now)
  })
  it('folds into real state, and quickly on this machine', async () => {
    const sch = await createSchedulers()
    const h = syntheticHistory(QUICK_N)
    const t0 = performance.now()
    const d = fold(sch, h, undefined, GRAPH)
    const ms = performance.now() - t0
    expect(d.subjects.mm.n).toBe(QUICK_N)
    console.log(`fold of ${QUICK_N} attempts: ${ms.toFixed(0)} ms`)
    expect(ms).toBeLessThan(1000)
  })
})
