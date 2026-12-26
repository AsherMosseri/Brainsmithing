// Words in the day's plan, and a year of made-up days: the load of reviews,
// the session's length, and every other subject's pace beside them.

import { beforeAll, describe, expect, it } from 'vitest'
import { studyDay } from '../../engine/day.ts'
import { empty, fold, type Derived } from '../../engine/fold.ts'
import { createSchedulers, type Schedulers } from '../../engine/fsrs.ts'
import { rng } from '../../engine/rng.ts'
import type { Stored } from '../../sync/events.ts'
import { GRAPH } from '../graph.ts'
import { knowing, knowingEnglish, simulateMath, type MathDay } from '../math/sim-learner.ts'
import { ORDER } from '../mental/catalog.ts'
import { planDay, type DayInput, type Length } from '../mental/plan.ts'
import { isVocab } from './catalog.ts'

let sch: Schedulers
beforeAll(async () => { sch = await createSchedulers() })
const NOW = new Date(2027, 0, 11, 17), TODAY = studyDay(NOW)
/** Mental math all placed, and these words met on that many days ago. */
const state = (words: Record<string, number>): Derived => {
  const d = empty()
  for (const id of ORDER) { d.marks[id] = { placed: TODAY - 5 }; d.skills[id] = { v: 2, n: 5, attempts: 5, times: [], lastT: NOW.getTime() - 86_400_000, last3: [] } }
  d.days[TODAY - 1] = { rv: 20, ms: 600_000 }
  for (const [id, ago] of Object.entries(words)) d.marks[id] = { started: TODAY - ago }
  return d
}
const plan = (d: Derived, x: Partial<DayInput> = {}) => planDay({ d, now: NOW, len: 10, light: false, paused: false, words: true, ...x }, rng('p'))
const some = (n: number, ago = 3) => Object.fromEntries(Array.from({ length: n }, (_, i) => [`vo.w${i}`, ago]))

describe('words in a day’s plan', () => {
  it('end the session with a new word, and open the review with the due ones', () => {
    const p = plan(state(some(3)))
    expect(p.blocks.at(-1)).toMatchObject({ kind: 'close', subject: 'vo', defer: 'word' })
    expect(p.blocks.find((b) => b.kind === 'review')!.slots.slice(0, 3).every((x) => isVocab(x.tech))).toBe(true)
    expect(p.line).toMatch(/3 words to review.*, then a new word\./)
  })
  it('add no new word on Pause or in wind-down, after bedtime, in catch-up, twice a day, or on top of a pile', () => {
    const closes = (d: Derived, x: Partial<DayInput> = {}) => plan(d, x).blocks.some((b) => b.kind === 'close')
    expect(closes(state({}))).toBe(true)
    expect(closes(state({}), { paused: true })).toBe(false)
    expect(closes(state({}), { light: true })).toBe(false)
    expect(closes(state({}), { words: false })).toBe(false)
    expect(closes(state(some(1, 0)))).toBe(false)
    expect(closes(state(some(9)))).toBe(false)
    expect(closes(state(some(9)), { len: 20 })).toBe(true)
    const away = state(some(1))
    for (const id of ORDER) away.skills[id].lastT = NOW.getTime() - 9 * 86_400_000
    expect(plan(away).mode).toBe('catchup')
    expect(closes(away)).toBe(false)
  })
  it('are in light review and catch-up, and nowhere with the switch off', () => {
    expect(plan(state(some(4)), { light: true })).toMatchObject({ planned: 4, line: 'Light review: 4 words, then done for today.' })
    expect(plan(state(some(4)), { light: true, words: false }).blocks).toEqual([])
    expect(JSON.stringify(plan(state(some(4)), { words: false }))).not.toContain('vo.')
  })
  it('take a third of the review at most while others are waiting for it', () => {
    const d = state(some(20))
    for (const id of ORDER) { d.marks[id] = { placed: TODAY - 40, passed: TODAY - 40 }; d.cards[id] = { id, group: 'core', dueDay: TODAY - 1, lastDay: TODAY - 10 } as Derived['cards'][string] }
    const p = plan(d, { len: 20 }), slots = p.blocks.find((b) => b.kind === 'review')!.slots
    expect(slots.filter((x) => isVocab(x.tech)).length).toBeLessThanOrEqual(8)
    expect(slots.filter((x) => isVocab(x.tech)).length).toBeGreaterThanOrEqual(5)
    expect(slots.some((x) => !isVocab(x.tech))).toBe(true)
  })
})

describe('a year with words in it', () => {
  const years = new Map<string, { days: MathDay[]; events: Stored[] }>()
  const year = async (len: Length, words: boolean, seed = '') => {
    const key = `${len} ${words} ${seed}`
    const kept = years.get(key)
    if (kept) return kept
    const made = await simulateMath({ sch, days: 365, seed: seed || 'year', len, words, ftc: true, english: true, knows: knowing(`k${seed}`, 0.35), knowsEnglish: knowingEnglish(`e${seed}`, 0.35) })
    // Only the usual learner's years are kept for the next test: each is big.
    if (!seed) years.set(key, made)
    return made
  }
  const median = (xs: number[]) => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)]
  const minutes = (days: MathDay[]) => days.map((x) => x.ms / 60_000)
  const p95 = (xs: number[]) => [...xs].sort((a, b) => a - b)[Math.floor(xs.length * 0.95)]
  const typed = (days: MathDay[]) => days.reduce((s, x) => s + x.typed.length, 0) / days.length

  it('keeps to the session’s length and clears the words due', { timeout: 120_000 }, async () => {
    for (const len of [10, 20, 30] as const) {
      const { days } = await year(len, true), last = days.at(-1)!, at = `${len} minutes`
      expect(median(minutes(days)), at).toBeLessThan(len)
      expect(p95(minutes(days)), at).toBeLessThan(len * 1.25)
      // A new word nearly every day where there's room, and about five a week in ten minutes.
      expect(last.met, at).toBeGreaterThan(len === 10 ? 230 : 355)
      expect(typed(days.slice(-90)), at).toBeLessThan(len === 10 ? 5.5 : 8)
      if (len > 10) expect(Math.max(...days.map((x) => x.leftWords)), at).toBeLessThanOrEqual(6)
      expect(last.parts, at).toBeGreaterThan(40)
      // One new word a day at most, and never the same sentence twice in a day.
      for (const x of days) expect(new Set(x.typed.map((t) => t.key)).size, `${at} day ${x.day}`).toBe(x.typed.length)
      // Words stay together at the start of the review.
      for (const x of days) for (const b of x.plan.blocks) if (b.kind === 'review') { const vo = b.slots.map((sl) => isVocab(sl.tech)); expect(vo.lastIndexOf(true), `${at} day ${x.day}`).toBe(vo.filter(Boolean).length - 1) }
    }
  })

  it('leaves the other subjects their pace', { timeout: 600_000 }, async () => {
    // Eleven made-up learners taken together: the most left over on any day of a year is one's luck more than the words' doing.
    // Five weren't enough: with either three strands of mental math or five, one set of five in three goes over the 1.5 below by luck.
    // Over 29 learners the words leave 1.4 more, and the two more strands change that by less than a tenth.
    // These eleven come close to three of the limits: 1.47 of 1.5 here, 13.0 of 13, and one trick of one, so a small change elsewhere may tip them.
    const measure = ({ days }: { days: MathDay[] }) => ({
      math: days.reduce((s, x) => s + x.startedMath.length, 0), english: days.reduce((s, x) => s + x.startedEnglish.length, 0),
      dives: days.filter((x) => x.ran.some((k) => k.kind === 'dive' && !k.subject)).length, others: Math.max(...days.map((x) => x.left - x.leftWords)), usual: days.reduce((s, x) => s + x.left - x.leftWords, 0) / days.length, words: Math.max(...days.map((x) => x.leftWords)), mental: days.at(-1)!.freshMental,
    })
    const together = async (words: boolean) => {
      // One learner at a time, keeping only what's counted: eleven whole years at once don't fit in memory.
      const each: ReturnType<typeof measure>[] = []
      for (const seed of ['', 'a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j']) each.push(measure(await year(10, words, seed)))
      const mean = (k: keyof (typeof each)[number]) => each.reduce((s, x) => s + x[k], 0) / each.length
      return { math: mean('math'), english: mean('english'), dives: mean('dives'), others: mean('others'), usual: mean('usual'), words: mean('words'), mental: mean('mental') }
    }
    const a = await together(false), b = await together(true)
    expect(b.math).toBeGreaterThan(a.math * 0.9)
    expect(b.english).toBeGreaterThan(a.english * 0.8)
    expect(b.dives).toBeGreaterThan(a.dives * 0.95)
    expect(b.mental).toBeLessThanOrEqual(a.mental + 1)
    // Other reviews left for another day: one or two more on a usual day, and 13 on the worst day of a year.
    expect(b.usual).toBeLessThanOrEqual(a.usual + 1.5)
    expect(b.others).toBeLessThanOrEqual(13)
    // Ten minutes is where words pile up on a missed week, and even there no further than two weeks' worth.
    expect(b.words).toBeLessThanOrEqual(14)
  })

  it('folds every other subject to the same state with the word answers in the log or taken out of it', { timeout: 60_000 }, async () => {
    const { events } = await year(10, true)
    const mine = (e: Stored) => ((e.k === 'rv' || e.k === 'at' || e.k === 'mk') && isVocab(`${e.skill}.`))
    const others = events.filter((e) => !mine(e))
    expect(events.length - others.length).toBeGreaterThan(1000)
    const a = fold(sch, events, undefined, GRAPH), b = fold(sch, others, undefined, GRAPH)
    const without = <T>(x: Record<string, T>) => Object.fromEntries(Object.entries(x).filter(([k]) => k !== 'vo' && !isVocab(k)))
    for (const k of ['subjects', 'skills', 'cards', 'marks', 'credit', 'lastAgain', 'hist', 'firsts', 'items', 'checks', 'settings'] as const) expect(without<unknown>(a[k]), k).toEqual(without<unknown>(b[k]))
  })
})
