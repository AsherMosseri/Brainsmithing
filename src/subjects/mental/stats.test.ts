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
const at = (t: number, skill: string, ok: boolean, g: 1 | 2 | 3 | null, tier = 1, more: { blk?: string; ms?: number } = {}): Stored =>
  ({ k: 'at', skill, gen: `${skill}@${byId.get(skill)!.v}`, seed: n, tier, prompt: 'x', ans: '1', resp: ok ? '1' : '2', ok, ms: 2500 + n * 10, b: -1, g, vis: true, t, ...more, id: `waaaaa_${String(n++).padStart(6, '0')}` }) as Stored
const passed = (t: number, skill: string): Stored => ({ k: 'mk', skill, mark: 'passed', t, id: `waaaaa_${String(n++).padStart(6, '0')}` }) as Stored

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

  it('counts a review right only when its first attempt was, and leaves out the lesson pass', () => {
    // The lesson's gate pass on day 0 is Good but not a review. On day 2 the
    // review is missed and its twin is right (Hard): not right the first time.
    const evs = [
      at(T0, 'mm.a1', true, 3, 2, { blk: 'lesson' }), passed(T0 + 1000, 'mm.a1'),
      at(T0 + 2 * DAY, 'mm.a1', false, null, 1, { blk: 'review' }), at(T0 + 2 * DAY + 60_000, 'mm.a1', true, 2, 1, { blk: 'review' }),
    ]
    const st = mentalStats(fold(sch, evs, undefined, GRAPH), sch, new Date(T0 + 2 * DAY + 3_600_000))
    expect(st.reviewSuccess).toEqual({ right: 0, of: 1 })
  })

  it('takes the middle of an even count of times the way the engine does', () => {
    // 2.0 s and 4.0 s: the engine's median (on log time) is about 2.8 s, not the upper 4 s.
    const evs = [at(T0, 'mm.a2', true, null, 1, { ms: 2000 }), at(T0 + 60_000, 'mm.a2', true, null, 1, { ms: 4000 })]
    const st = mentalStats(fold(sch, evs, undefined, GRAPH), sch, new Date(T0 + DAY))
    expect(st.tricks.find((t) => t.id === 'mm.a2')!.medianS).toBe(2.8)
    expect(st.strandMedianS.A).toBe(2.8)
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

