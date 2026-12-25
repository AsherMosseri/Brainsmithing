// Spelling and the fact in the day's plan, and months of made-up days: what
// they cost, and every other subject's pace beside them.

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
import { FACT_COUNT, FACT_S, isTrivia } from '../trivia/catalog.ts'
import { isSpelling, SPELLING_COUNT, TURN_EVERY } from './catalog.ts'

let sch: Schedulers
beforeAll(async () => { sch = await createSchedulers() })
const NOW = new Date(2027, 0, 11, 17), TODAY = studyDay(NOW)
/** Mental math all placed and practised yesterday, and these spelling words missed, due that many days ago. */
const state = (missed: Record<string, number> = {}): Derived => {
  const d = empty()
  for (const id of ORDER) { d.marks[id] = { placed: TODAY - 5 }; d.skills[id] = { v: 2, n: 5, attempts: 5, times: [], lastT: NOW.getTime() - 86_400_000, last3: [] } }
  d.days[TODAY - 1] = { rv: 20, ms: 600_000 }
  for (const [id, ago] of Object.entries(missed)) { d.marks[id] = { started: TODAY - ago - 1 }; d.cards[id] = { id, group: 'vocab', dueDay: TODAY - ago, lastDay: TODAY - ago - 1 } as Derived['cards'][string] }
  return d
}
const plan = (d: Derived, x: Partial<DayInput> = {}) => planDay({ d, now: NOW, len: 20, light: false, paused: false, words: true, spelling: true, trivia: true, ...x }, rng('p'))
const some = (n: number, ago = 1) => Object.fromEntries(Array.from({ length: n }, (_, i) => [`sp.w${i}`, ago]))
const kinds = (d: Derived, x: Partial<DayInput> = {}) => plan(d, x).blocks.map((b) => `${b.subject ?? 'mm'} ${b.kind}`)

describe('spelling and a fact in a day’s plan', () => {
  it('come after everything else, and change nothing in what comes before them', () => {
    for (const len of [10, 20, 30] as const) {
      const without = plan(state(), { len, spelling: false, trivia: false }), withThem = plan(state(), { len })
      expect(withThem.blocks.filter((b) => b.subject !== 'sp' && b.subject !== 'tr'), `${len}`).toEqual(without.blocks)
      expect(withThem.blocks.at(-1)).toMatchObject({ kind: 'close', subject: 'tr', defer: 'fact' })
      expect(withThem.blocks.at(-2)).toMatchObject({ kind: 'close', subject: 'vo' })
      expect(withThem.line).toMatch(/then a new word and a quick fact\./)
    }
    expect(FACT_S).toBeLessThanOrEqual(15)
  })
  it('try new spelling words every few days, and only in time left over', () => {
    expect(kinds(state(), { len: 30 })).toContain('sp dive')
    const lately = state()
    lately.marks.sp = { dives: [TODAY - TURN_EVERY + 1] }
    expect(kinds(lately, { len: 30 })).not.toContain('sp dive')
    lately.marks.sp = { dives: [TODAY - TURN_EVERY] }
    expect(kinds(lately, { len: 30 })).toContain('sp dive')
    // Not on top of a pile of missed ones, and not in a session that math already fills.
    expect(kinds(state(some(5)), { len: 30 })).not.toContain('sp dive')
    const full = plan(state(), { len: 10, math: true, english: true, ftc: true })
    if (full.blocks.some((b) => b.subject === 'sp')) expect(full.minutes).toBeLessThanOrEqual(10)
  })
  it('add nothing new on Pause or in wind-down, after bedtime, in catch-up, or with their switches off', () => {
    const none = (d: Derived, x: Partial<DayInput>) => expect(kinds(d, x).filter((k) => /^(sp|tr) /.test(k)), JSON.stringify(x)).toEqual([])
    none(state(), { paused: true })
    none(state(), { light: true })
    none(state(), { spelling: false, trivia: false })
    const away = state({})
    away.marks['vo.w0'] = { started: TODAY - 9 }
    for (const id of ORDER) away.skills[id].lastT = NOW.getTime() - 9 * 86_400_000
    expect(plan(away).mode).toBe('catchup')
    none(away, {})
  })
  it('one fact a day, and none once they have all come up', () => {
    const d = state()
    d.skills['tr.facts'] = { v: 0, n: 1, attempts: 1, times: [], lastT: NOW.getTime() - 3_600_000, last3: [] }
    expect(kinds(d)).not.toContain('tr close')
    d.skills['tr.facts'].lastT -= 86_400_000
    expect(kinds(d)).toContain('tr close')
    for (let i = 0; i < FACT_COUNT; i++) d.marks[`tr.f${i}`] = { placed: TODAY - 1 }
    expect(kinds(d)).not.toContain('tr close')
    // A missed one still gets its second asking.
    d.marks['tr.f0'] = { started: TODAY - 3 }
    expect(kinds(d)).toContain('tr close')
    d.marks['tr.f0'] = { started: TODAY - 2 }
    expect(kinds(d)).not.toContain('tr close')
  })
  it('missed words join the review: a couple ahead of the rest, the others in the room that’s left', () => {
    const d = state(some(6))
    const r = plan(d).blocks.find((b) => b.kind === 'review')!.slots
    expect(r.every((x) => isSpelling(x.tech))).toBe(true)
    expect(r).toHaveLength(6)
    for (const id of ORDER) { d.marks[id] = { placed: TODAY - 40, passed: TODAY - 40 }; d.cards[id] = { id, group: 'core', dueDay: TODAY - 9, lastDay: TODAY - 20 } as Derived['cards'][string] }
    for (const [len, n] of [[10, 1], [20, 2]] as const) expect(plan(d, { len }).blocks.find((b) => b.kind === 'review')!.slots.filter((x) => isSpelling(x.tech)), `${len}`).toHaveLength(n)
    expect(plan(d, { len: 30 }).blocks.find((b) => b.kind === 'review')!.slots.filter((x) => isSpelling(x.tech)).length).toBeGreaterThanOrEqual(3)
    expect(plan(state(some(2)), { light: true }).line).toBe('Light review: 2 spelling words, then done for today.')
    expect(JSON.stringify(plan(state(some(2)), { spelling: false }))).not.toContain('sp.')
  })
  it('never start a catch-up, or keep one going, for spelling alone', () => {
    const d = state(some(3))
    for (const id of ORDER) d.skills[id].lastT = NOW.getTime() - 9 * 86_400_000
    expect(plan(d).mode).toBe('normal')
    // Spelling done from the games list isn't a day of study.
    d.marks['vo.w0'] = { started: TODAY - 9 }
    d.skills['sp.words'] = { v: 0, n: 1, attempts: 1, times: [], lastT: NOW.getTime() - 3_600_000, last3: [] }
    expect(plan(d).mode).toBe('catchup')
  })
})

describe('months with spelling and facts', () => {
  const DAYS = 240
  const years = new Map<string, Promise<{ days: MathDay[]; events: Stored[] }>>()
  const run = (len: Length, on: boolean, seed = '') => {
    const key = `${len} ${on} ${seed}`
    if (!years.has(key)) years.set(key, simulateMath({ sch, days: DAYS, seed: seed || 'year', len, words: true, spelling: on, trivia: on, ftc: true, english: true, knows: knowing(`k${seed}`, 0.35), knowsEnglish: knowingEnglish(`e${seed}`, 0.35) }))
    return years.get(key)!
  }
  const median = (xs: number[]) => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)]
  const p95 = (xs: number[]) => [...xs].sort((a, b) => a - b)[Math.floor(xs.length * 0.95)]
  const sum = (days: MathDay[], f: (x: MathDay) => number) => days.reduce((a, x) => a + f(x), 0)

  it('keep to the session’s length, clear the missed words, and give a fact a day', { timeout: 180_000 }, async () => {
    for (const len of [10, 20, 30] as const) {
      const { days } = await run(len, true), at = `${len} minutes`, minutes = days.map((x) => x.ms / 60_000), tries = days.flatMap((x) => x.spelled.filter((y) => y.role === 'try'))
      expect(median(minutes), at).toBeLessThan(len)
      expect(p95(minutes), at).toBeLessThan(len * 1.25)
      // Most words tried in eight months where there's room for it; a few dozen in ten minutes. None is tried twice.
      if (len === 10) expect(tries.length, at).toBeGreaterThan(15)
      else expect(tries.length, at).toBeGreaterThan(SPELLING_COUNT * 0.7)
      expect(new Set(tries.map((x) => x.word)).size, at).toBe(tries.length)
      expect(Math.max(...days.map((x) => x.leftSpelling)), at).toBeLessThanOrEqual(6)
      // Its share: about ten minutes a week at the very most.
      expect(sum(days, (x) => x.spellMs) / 60_000 / (DAYS / 7), at).toBeLessThan(12)
      // A fact on every day but the first, and a missed one twice at most, the second time three days on or later.
      const facts = days.flatMap((x) => (x.fact ? [{ ...x.fact, day: x.day }] : []))
      expect(facts.length, at).toBeGreaterThanOrEqual(DAYS - 2)
      for (const id of new Set(facts.map((x) => x.id))) {
        const times = facts.filter((x) => x.id === id)
        expect(times.length, id).toBeLessThanOrEqual(times[0].ok ? 1 : 2)
        if (times[1]) expect(times[1].day - times[0].day, id).toBeGreaterThanOrEqual(3)
      }
    }
  })
  it('leave the other subjects their pace, even in ten minutes', { timeout: 120_000 }, async () => {
    // Three made-up learners taken together: one's luck moves these by more than spelling does.
    const seeds = ['', 'a', 'b'], all = async (on: boolean) => Promise.all(seeds.map(async (seed) => (await run(10, on, seed)).days)), off = await all(false), on = await all(true)
    const each = (runs: MathDay[][], f: (days: MathDay[]) => number) => runs.reduce((a, days) => a + f(days), 0) / runs.length, compare = (f: (days: MathDay[]) => number) => [each(on, f), each(off, f)]
    const [math, math0] = compare((x) => x.at(-1)!.freshMath), [english, english0] = compare((x) => x.at(-1)!.freshEnglish), [mental, mental0] = compare((x) => x.at(-1)!.freshMental), [met, met0] = compare((x) => x.at(-1)!.met)
    const others = (y: MathDay) => y.left - y.leftSpelling, [left, left0] = compare((x) => sum(x, others) / DAYS), [ms, ms0] = compare((x) => median(x.map((y) => y.ms)))
    expect(math).toBeLessThanOrEqual(math0 + 6)
    expect(english).toBeLessThanOrEqual(english0 + 2)
    expect(mental).toBeLessThanOrEqual(mental0 + 2)
    // With every subject on, ten minutes leaves the others a few more reviews for the next day, and a few words of a year's fewer met. Over 24 learners that's 1.7 a day and 9 words in 197; three of them can be some way off that.
    expect(met).toBeGreaterThanOrEqual(met0 * 0.85)
    expect(left).toBeLessThanOrEqual(left0 + 4)
    // But they don't pile up: the last two months leave about as many as the second and third did.
    const per = (a: number, b: number) => each(on, (days) => sum(days.slice(a, b), others) / (b - a))
    expect(per(DAYS - 60, DAYS)).toBeLessThanOrEqual(per(30, 90) + 3)
    expect(ms).toBeLessThan(ms0 + 60_000)
  })
  it('fold to the same state for every other subject as a log without them', { timeout: 60_000 }, async () => {
    const { events } = await run(20, true), mine = (id: string) => isSpelling(id) || isTrivia(id) || id === 'sp' || id === 'tr'
    const others = events.filter((e) => !((e.k === 'rv' || e.k === 'at' || e.k === 'mk') && mine(e.skill)))
    expect(others.length).toBeLessThan(events.length - 500)
    const a = fold(sch, events, undefined, GRAPH), b = fold(sch, others, undefined, GRAPH)
    const drop = <T>(x: Record<string, T>) => Object.fromEntries(Object.entries(x).filter(([k]) => !mine(k) && !mine(k.split('@')[0])))
    for (const k of ['subjects', 'skills', 'cards', 'marks', 'credit', 'lastAgain', 'hist', 'firsts', 'items', 'settings', 'checks'] as const) expect(drop(a[k] as Record<string, unknown>), k).toEqual(b[k])
    expect(a.lastEnd).toEqual(b.lastEnd)
  })
})
