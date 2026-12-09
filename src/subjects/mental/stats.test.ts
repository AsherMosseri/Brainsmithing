import { beforeAll, describe, expect, it } from 'vitest'
import { fold } from '../../engine/fold.ts'
import { createSchedulers, type Schedulers } from '../../engine/fsrs.ts'
import { byId } from '../../gen/mental/index.ts'
import type { Stored } from '../../sync/events.ts'
import { GRAPH, ORDER } from './catalog.ts'
import { mentalStats } from './stats.ts'

let sch: Schedulers
beforeAll(async () => { sch = await createSchedulers() })

const DAY = 86_400_000
const T0 = new Date(2026, 11, 7, 18).getTime()
let n = 0
const at = (t: number, skill: string, ok: boolean, g: 1 | 2 | 3 | null, tier = 1): Stored =>
  ({ k: 'at', skill, gen: `${skill}@${byId.get(skill)!.v}`, seed: n, tier, prompt: 'x', ans: '1', resp: ok ? '1' : '2', ok, ms: 2500 + n * 10, b: -1, g, vis: true, t, id: `waaaaa_${String(n++).padStart(6, '0')}` }) as Stored

describe('mental-math stats', () => {
  it('is empty before any work', () => {
    const st = mentalStats(fold(sch, [], undefined, GRAPH), sch, new Date(T0))
    expect(st.pref).toBeNull()
    expect(st.tricks).toHaveLength(ORDER.length)
    expect(st.counts.new).toBe(ORDER.length)
    expect(st.reviewSuccess).toEqual({ right: 0, of: 0 })
    expect(st.retention).toBeNull()
    expect(st.forecast).toHaveLength(30)
    expect(st.forecast.every((m) => m === 0)).toBe(true)
  })

  it('counts first reviews of the day, medians and the forecast', () => {
    const evs = [
      at(T0, 'mm.a1', true, 3), at(T0 + 60_000, 'mm.a1', true, null), at(T0 + 120_000, 'mm.a2', true, 3),
      at(T0 + 3 * DAY, 'mm.a1', false, 1), at(T0 + 3 * DAY + 60_000, 'mm.a2', true, 3),
    ]
    const now = new Date(T0 + 3 * DAY + 3_600_000)
    const st = mentalStats(fold(sch, evs, undefined, GRAPH), sch, now)
    expect(st.reviewSuccess).toEqual({ right: 3, of: 4 })
    expect(st.pref).not.toBeNull()
    const a1 = st.tricks.find((t) => t.id === 'mm.a1')!
    expect(a1.pref).toBeGreaterThan(0)
    expect(a1.medianS).toBeGreaterThan(2)
    expect(st.retention).not.toBeNull()
    expect(st.forecast.reduce((a, b) => a + b, 0)).toBeGreaterThan(0)
  })

  it('names the hardest tier handled, and medians by strand', () => {
    // mm.a4: tier 2 handled (5 tries, 1 wrong); tier 3 tried but 2 of 5 wrong.
    const evs = [
      ...[true, true, false, true, true].map((ok, i) => at(T0 + i * 60_000, 'mm.a4', ok, null, 2)),
      ...[true, false, true, false, true].map((ok, i) => at(T0 + (10 + i) * 60_000, 'mm.a4', ok, null, 3)),
      ...[true, true, true, true].map((ok, i) => at(T0 + (20 + i) * 60_000, 'mm.a7', ok, null, 1)),
    ]
    const st = mentalStats(fold(sch, evs, undefined, GRAPH), sch, new Date(T0 + DAY))
    expect(st.tricks.find((t) => t.id === 'mm.a4')!.handles).toBe('2-digit sums with a carry')
    expect(st.tricks.find((t) => t.id === 'mm.a7')!.handles).toBeNull() // only 4 tries
    expect(st.strandMedianS.A).toBeGreaterThan(2)
    expect(Object.keys(st.strandMedianS)).toEqual(['A'])
  })
})

