import { beforeAll, describe, expect, it } from 'vitest'
import { dayStart } from '../../engine/day.ts'
import { fold, type Derived } from '../../engine/fold.ts'
import { createSchedulers, type Schedulers } from '../../engine/fsrs.ts'
import { byId } from '../../gen/mental/index.ts'
import type { Stored } from '../../sync/events.ts'
import { GRAPH, ORDER } from './catalog.ts'
import { factFluency, mentalStats } from './stats.ts'

let sch: Schedulers
beforeAll(async () => { sch = await createSchedulers() })

const DAY = 86_400_000
const T0 = new Date(2026, 11, 7, 18).getTime()
let n = 0
const at = (t: number, skill: string, ok: boolean, g: 1 | 2 | 3 | null, tier = 1, more: { blk?: string; ms?: number; tw?: string } = {}): Stored =>
  ({ k: 'at', skill, gen: `${skill}@${byId.get(skill)!.v}`, seed: n, tier, prompt: 'x', ans: '1', resp: ok ? '1' : '2', ok, ms: 2500 + n * 10, b: -1, g, vis: true, t, ...more, id: `waaaaa_${String(n++).padStart(6, '0')}` }) as Stored
/** Noon on the first study day all these cards are due. */
const dueAt = (d: Derived, ...ids: string[]) => dayStart(Math.max(...ids.map((id) => d.cards[id].dueDay))).getTime() + 8 * 3_600_000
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
    const d0 = fold(sch, [at(T0, 'mm.a1', true, 3), at(T0 + 60_000, 'mm.a1', true, null), at(T0 + 120_000, 'mm.a2', true, 3)], undefined, GRAPH)
    // Day 0's answers made the cards (not reviews); a later day reviews both once both are due.
    const t = dueAt(d0, 'mm.a1', 'mm.a2')
    const d = fold(sch, [at(t, 'mm.a1', false, 1, 1, { blk: 'review' }), at(t + 60_000, 'mm.a2', true, 3, 1, { blk: 'review' })], d0, GRAPH)
    const now = new Date(t + 3_600_000)
    const st = mentalStats(d, sch, now)
    expect(st.reviewSuccess).toEqual({ right: 1, of: 2 })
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
    const d0 = fold(sch, [at(T0, 'mm.a1', true, 3, 2, { blk: 'lesson' }), passed(T0 + 1000, 'mm.a1')], undefined, GRAPH)
    const t = dueAt(d0, 'mm.a1')
    const evs = [at(t, 'mm.a1', false, null, 1, { blk: 'review' }), at(t + 60_000, 'mm.a1', true, 2, 1, { blk: 'review', tw: 'x' })]
    const st = mentalStats(fold(sch, evs, d0, GRAPH), sch, new Date(t + 3_600_000))
    expect(st.reviewSuccess).toEqual({ right: 0, of: 1 })
  })

  it("counts every review in 30 days, not just a card's last 3", () => {
    const evs = [at(T0, 'mm.a1', true, 3, 1, { blk: 'lesson' }), passed(T0 + 1000, 'mm.a1')]
    let t = T0
    // Miss it each day it comes due, 4 times (an Again brings it back the next
    // day, so all 4 fall inside 30 days): hist keeps 3, firsts keeps all 4.
    let d = fold(sch, evs, undefined, GRAPH)
    for (let i = 0; i < 4; i++) {
      t = dueAt(d, 'mm.a1')
      d = fold(sch, [at(t, 'mm.a1', false, 1, 1, { blk: 'review' })], d, GRAPH)
    }
    expect(d.hist['mm.a1']).toHaveLength(3)
    const days = d.firsts['mm.a1'].map((f) => f.day)
    expect(days).toHaveLength(4)
    expect(days.at(-1)! - days[0]).toBeLessThan(30)
    expect(mentalStats(d, sch, new Date(t + 60_000)).reviewSuccess).toEqual({ right: 0, of: 4 })
  })

  it('marks a passed trick back Good on a later day, but not from a retry', () => {
    const d0 = fold(sch, [at(T0, 'mm.a1', true, 3, 1, { blk: 'lesson' }), passed(T0 + 1000, 'mm.a1')], undefined, GRAPH)
    const t = dueAt(d0, 'mm.a1')
    const d = fold(sch, [at(t, 'mm.a1', false, 1, 1, { blk: 'review' }), at(t + 60_000, 'mm.a1', true, 3, 1, { blk: 'retry' })], d0, GRAPH)
    expect(d.marks['mm.a1'].backGood).toBeUndefined()
    const later = fold(sch, [at(dueAt(d, 'mm.a1'), 'mm.a1', true, 3, 1, { blk: 'review' })], d, GRAPH)
    expect(later.marks['mm.a1'].backGood).toBeDefined()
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

describe('times-table fluency', () => {
  const facts = (ms: number, count = 5) => fold(sch, Array.from({ length: count }, (_, i) => at(T0 + i * 60_000, 'mm.b1', true, null, 1, { ms })), undefined, GRAPH)
  const copied = (d: Derived, w: string, inp: 'pad' | 'kbd', ms: number, count = 3): Derived =>
    ({ ...d, copy: { ...d.copy, [w]: { ...d.copy[w], [inp]: Array.from({ length: count }, () => ms) } } })

  it('is this device’s time to copy a number plus a second', () => {
    expect(factFluency(copied(facts(2400), 'waaaaa', 'pad', 1400), 'waaaaa', 'pad')).toEqual({ medianS: 2.4, copyS: 1.4, barS: 2.4, fluent: true, mixed: false })
    expect(factFluency(copied(facts(3100), 'waaaaa', 'pad', 1400), 'waaaaa', 'pad')).toMatchObject({ medianS: 3.1, barS: 2.4, fluent: false })
    // The same answers against a slower device's own baseline.
    expect(factFluency(copied(facts(3100), 'waaaaa', 'pad', 2200), 'waaaaa', 'pad')).toMatchObject({ barS: 3.2, fluent: true })
  })

  it('says nothing without a baseline here, or with too few answers', () => {
    expect(factFluency(facts(2400), 'waaaaa', 'pad')).toBeNull()
    expect(factFluency(copied(facts(2400), 'waaaaa', 'pad', 1400, 2), 'waaaaa', 'pad')).toBeNull()
    expect(factFluency(copied(facts(2400), 'wbbbbb', 'pad', 1400), 'waaaaa', 'pad')).toBeNull()
    expect(factFluency(copied(facts(2400), 'waaaaa', 'pad', 1400), 'waaaaa', null)).toBeNull()
    expect(factFluency(copied(facts(2400, 4), 'waaaaa', 'pad', 1400), 'waaaaa', 'pad')).toBeNull()
  })

  it('says so when answers from another device or input may be mixed in', () => {
    const one = copied(facts(2400), 'waaaaa', 'pad', 1400)
    expect(factFluency(copied(one, 'wbbbbb', 'pad', 1000), 'waaaaa', 'pad')!.mixed).toBe(true)
    expect(factFluency(copied(one, 'waaaaa', 'kbd', 900), 'waaaaa', 'pad')!.mixed).toBe(true)
  })
})
