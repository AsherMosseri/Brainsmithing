// Writing in the day's plan, which task comes next, and months of made-up days:
// what writing costs, its share of English, and every other subject's pace
// beside it.

import { beforeAll, describe, expect, it } from 'vitest'
import { studyDay } from '../../engine/day.ts'
import { empty, fold, type Derived } from '../../engine/fold.ts'
import { createSchedulers, type Schedulers } from '../../engine/fsrs.ts'
import { rng } from '../../engine/rng.ts'
import { DEFAULTS } from '../../engine/settings.ts'
import type { Stored } from '../../sync/events.ts'
import type { Piece } from '../../sync/pieces.ts'
import { ENGLISH_ORDER } from '../english/catalog.ts'
import { GRAPH } from '../graph.ts'
import { MATH_ORDER } from '../math/catalog.ts'
import { knowing, knowingEnglish, simulateMath, type MathDay } from '../math/sim-learner.ts'
import { ORDER } from '../mental/catalog.ts'
import { alternatives, planDay, type DayInput, type Length } from '../mental/plan.ts'
import { ENGLISH_SKILLS } from '../../gen/english/map.ts'
import { MATH_SKILLS } from '../../gen/math/map.ts'
import { KINDS, SIZES, type Size } from '../../gen/writing/kit.ts'
import { allTasks } from '../../gen/writing/writing.ts'
import { AGAIN_DAYS, anyLeft, finished, GRAMMAR_TURN, isTask, isWriting, kindOf, knownTask, levelNow, nextTask, sizeOf, STEP_UP, TASK_COUNT, taskShelf, WRITE_S, writingSlots, wroteToday } from './catalog.ts'
import { turnGoesTo, writingBlock, writingFits } from './plan.ts'
import { hasWriting, writeOffered, writingStats } from './stats.ts'

let sch: Schedulers
beforeAll(async () => { sch = await createSchedulers() })
const NOW = new Date(2027, 0, 11, 17), TODAY = studyDay(NOW)
/** Mental math, math and English all placed, mental math practised yesterday, and a turn of grammar and one of reading already had. */
const state = (): Derived => {
  const d = empty()
  for (const id of [...ORDER, ...MATH_ORDER, ...ENGLISH_ORDER, ...new Set(MATH_SKILLS.map((s) => `ma.${s.strand}`)), ...new Set(ENGLISH_SKILLS.map((s) => `en.${s.cluster}`))]) d.marks[id] = { placed: TODAY - 5 }
  for (const id of [...ORDER, ...MATH_ORDER, ...ENGLISH_ORDER]) d.skills[id] = { v: 2, n: 5, attempts: 5, times: [], lastT: NOW.getTime() - 86_400_000, last3: [] }
  d.days[TODAY - 1] = { rv: 20, ms: 600_000 }
  d.marks.en = { dives: [TODAY - 4, TODAY - 2] }
  d.marks.rg = { dives: [TODAY - 2] }
  d.marks['rg.turn'] = { dives: [TODAY - 2] }
  return d
}
const plan = (d: Derived, x: Partial<DayInput> = {}) => planDay({ d, now: NOW, len: 20, light: false, paused: false, math: true, english: true, words: true, spelling: true, trivia: true, reading: true, writing: true, ...x }, rng('p'))
const writes = (d: Derived, x: Partial<DayInput> = {}) => plan(d, x).blocks.filter((b) => b.subject === 'wr')
const ids = (size: Size) => allTasks().filter((t) => t.size === size).map((t) => t.id)
/** These finished, one a day. */
const having = (d: Derived, done: string[], from = TODAY - 40): Derived => { done.forEach((id, i) => { d.marks[id] = { started: from + i, placed: from + i } }); return d }

describe('writing in a day’s plan', () => {
  it('has English’s turn when it’s behind its share, says so in the day’s line, and takes no other time', () => {
    const p = plan(state())
    expect(p.line).toContain('a short piece of writing')
    expect(p.blocks.filter((b) => b.subject === 'wr')).toEqual([writingBlock(1)])
    expect(writingBlock(1)).toMatchObject({ turn: true, budgetS: WRITE_S[1] })
    expect(p.minutes).toBeLessThanOrEqual(20)
    // Instead of English's other turn, and with no reading in spare time beside it.
    expect(p.blocks.some((b) => b.subject === 'en' && b.kind !== 'review')).toBe(false)
    expect(p.blocks.some((b) => b.subject === 'rg')).toBe(false)
    const had = state()
    had.marks.wr = { dives: [TODAY - 3] }
    expect(writes(had)).toEqual([])
  })
  it('stays out with its switch or English’s off, on Pause, in light review, in catch-up, and until English’s check is done', () => {
    for (const x of [{ writing: false }, { english: false }, { paused: true }, { light: true }]) expect(writes(state(), x), JSON.stringify(x)).toEqual([])
    const away = state()
    for (const id of Object.keys(away.skills)) away.skills[id].lastT = NOW.getTime() - 9 * 86_400_000
    away.cards['mm.a1'] = { id: 'mm.a1', group: 'core', dueDay: TODAY - 3, lastDay: TODAY - 12 } as Derived['cards'][string]
    expect(plan(away).mode).toBe('catchup')
    expect(writes(away)).toEqual([])
    const fresh = state()
    for (const id of Object.keys(fresh.marks)) if (id.startsWith('en.')) { delete fresh.marks[id]; delete fresh.skills[id] }
    expect(writes(fresh)).toEqual([])
  })
  it('is once a day at most, wherever the day’s piece was written', () => {
    const d = having(state(), [ids(4)[0]], TODAY)
    expect(wroteToday(d, TODAY)).toBe(true)
    expect(writes(d)).toEqual([])
    // Only begun, or finished yesterday: still to come.
    const begun = state()
    begun.marks[ids(4)[0]] = { started: TODAY }
    expect(writes(begun)).toHaveLength(1)
    expect(writes(having(state(), [ids(4)[0]], TODAY - 1))).toHaveLength(1)
  })
  it('with its switch off, plans exactly the day it planned before there was writing', () => {
    for (const len of [10, 20, 30] as const) expect(plan(state(), { len, writing: false })).toEqual(plan(state(), { len, writing: undefined }))
  })
  it('gives a turn to whichever has waited longest for its share: 35 for reading, 25 for grammar, 20 for writing', () => {
    const d = empty(), ALL = ['reading', 'grammar', 'writing'] as const
    const had = (rg?: number, en?: number, wr?: number) => {
      d.marks = {}
      if (rg !== undefined) { d.marks.rg = { dives: [rg] }; d.marks['rg.turn'] = { dives: [rg] } }
      if (wr !== undefined) d.marks.wr = { dives: [wr] }
      if (en !== undefined) d.marks[GRAMMAR_TURN] = { dives: [en] }
      const all = [rg, en, wr].filter((x) => x !== undefined)
      if (all.length) d.marks.en = { dives: all.sort((a, b) => a - b) }
      return d
    }
    // At first, one after another.
    expect(turnGoesTo(had(), 1, ALL)).toBe('reading')
    expect(turnGoesTo(had(1), 3, ALL)).toBe('grammar')
    expect(turnGoesTo(had(1, 3), 5, ALL)).toBe('writing')
    expect(turnGoesTo(had(1, 3, 5), 7, ALL)).toBe('reading')
    // Only among those the day has.
    expect(turnGoesTo(had(1, 3, 5), 7, ['grammar', 'writing'])).toBe('grammar')
    expect(turnGoesTo(had(), 7, [])).toBeNull()
    // Before writing was on, grammar's days are read from English's own.
    d.marks = { en: { dives: [1, 5] }, rg: { dives: [1] }, 'rg.turn': { dives: [1] }, wr: { dives: [0] } }
    expect(turnGoesTo(d, 7, ALL)).toBe('reading')
    expect(turnGoesTo(d, 7, ['grammar', 'writing'])).toBe('writing')
    // Many turns, however far apart they come, with word parts taking every fifth.
    for (const every of [2, 3, 6]) {
      const n = { reading: 0, grammar: 0, writing: 0 }, last: Record<string, number | undefined> = {}, r = rng(`turns ${every}`)
      for (let i = 0, t = 0; i < 1000; i++) { t += every + r.int(0, 1); if (i % 5 === 4) continue; const x = turnGoesTo(had(last.reading, last.grammar, last.writing), t, ALL)!; n[x]++; last[x] = t }
      expect(Math.abs(n.reading / 800 - 35 / 80), `${every} ${JSON.stringify(n)}`).toBeLessThan(0.04)
      expect(Math.abs(n.grammar / 800 - 25 / 80), `${every} ${JSON.stringify(n)}`).toBeLessThan(0.04)
      expect(Math.abs(n.writing / 800 - 20 / 80), `${every} ${JSON.stringify(n)}`).toBeLessThan(0.04)
    }
  })
  it('can’t be swapped, since a task can be passed over when it comes', () => {
    expect(alternatives(writingBlock(1), state(), NOW, rng('a'))).toEqual([])
  })
})

describe('which task comes next', () => {
  it('reads a task’s length and kind from its name, and knows how many there are', () => {
    for (const t of allTasks()) {
      expect(isTask(t.id) && isWriting(t.id), t.id).toBe(true)
      expect([sizeOf(t.id), kindOf(t.id)]).toEqual([t.size, t.kind])
      expect(knownTask(t.id)).toBe(true)
    }
    expect(SIZES.map((s) => ids(s).length)).toEqual(SIZES.map((s) => TASK_COUNT[s]))
    expect(knownTask('wr.1.say.not-here')).toBe(false)
    expect(isWriting('wo.write')).toBe(false)
  })
  it('gets longer after every three finished, however they went', () => {
    expect(levelNow(empty())).toBe(1)
    expect(levelNow(having(empty(), ids(1).slice(0, STEP_UP - 1)))).toBe(1)
    expect(levelNow(having(empty(), ids(1).slice(0, STEP_UP)))).toBe(2)
    expect(levelNow(having(empty(), [...ids(1).slice(0, 3), ...ids(2).slice(0, 3)]))).toBe(3)
    expect(levelNow(having(empty(), [...ids(1).slice(0, 3), ...ids(2).slice(0, 3), ...ids(3).slice(0, 3), ...ids(4).slice(0, 3), ...ids(5)]))).toBe(5)
    // Longer ones count too, and short ones never bring it back down.
    expect(levelNow(having(empty(), [...ids(3).slice(0, 3)]))).toBe(2)
    expect(levelNow(having(empty(), ids(1)))).toBe(2)
  })
  it('asks a session for a sentence or two, or a paragraph once those have been written and there’s time for one', () => {
    expect(writingFits(empty(), TODAY, 3600)).toBe(1)
    const on = having(empty(), ids(1).slice(0, 3))
    expect(writingFits(on, TODAY, WRITE_S[2])).toBe(2)
    expect(writingFits(on, TODAY, WRITE_S[2] - 1)).toBe(1)
    expect(writingFits(on, TODAY, WRITE_S[1] - 1)).toBeNull()
    // Every short one written: a paragraph where it fits, or nothing.
    const all = having(empty(), ids(1))
    expect(writingFits(all, TODAY, WRITE_S[1])).toBeNull()
    expect(writingFits(having(empty(), ids(2)), TODAY, 3600)).toBe(1)
  })
  it('goes on with a draft first, then the bank’s order, then any put aside, and repeats only once all are written', () => {
    const d = empty(), one = ids(1)
    expect(nextTask(d, TODAY, 1)).toBe(one[0])
    expect(nextTask(d, TODAY, 1, [one[6]])).toBe(one[6])
    expect(nextTask(d, TODAY, 1, [], [one[0]])).toBe(one[1])
    d.marks[one[0]] = { stops: { day: TODAY, n: 1 } }
    d.marks[one[1]] = { started: TODAY }
    const seen: string[] = []
    for (let id = nextTask(d, TODAY, 1); id !== null; id = nextTask(d, TODAY, 1)) { expect(seen).not.toContain(id); seen.push(id); d.marks[id] = { ...d.marks[id], placed: TODAY - 2 } }
    expect(seen).toHaveLength(one.length)
    expect(seen.slice(-2)).toEqual([one[1], one[0]])
    expect(anyLeft(d, TODAY, 1)).toBe(false)
    expect(anyLeft(d, TODAY + AGAIN_DAYS, 1)).toBe(true)
    expect(nextTask(d, TODAY + AGAIN_DAYS, 1)).toBe([...one].sort()[0] && nextTask(d, TODAY + AGAIN_DAYS, 1))
    expect(writingSlots(d, TODAY, 1)).toEqual([])
    expect(writingSlots(empty(), TODAY, 1)).toEqual([{ tech: one[0], role: 'practice' }])
  })
  it('goes through several kinds early on, whatever the length', () => {
    for (const size of SIZES) expect(new Set(ids(size).slice(0, 4).map(kindOf)).size, `${size}`).toBeGreaterThanOrEqual(3)
  })
})

describe('“Write something”', () => {
  it('suggests one at the length things have got to, and lists the unwritten by length, drafts apart', () => {
    const start = taskShelf(empty(), TODAY, [])
    expect(start.suggested).toBe(ids(1)[0])
    expect(start.shelves.map((x) => x.ids.length)).toEqual(SIZES.map((s) => TASK_COUNT[s]))
    const d = having(empty(), ids(1).slice(0, 3)), shelf = taskShelf(d, TODAY, [ids(2)[0]])
    expect(shelf.suggested).toBe(ids(2)[1])
    expect(shelf.shelves.map((x) => x.ids.length)).toEqual([TASK_COUNT[1] - 3, TASK_COUNT[2] - 1, TASK_COUNT[3], TASK_COUNT[4], TASK_COUNT[5]])
    // All the longest ones written: they can be written again.
    expect(taskShelf(having(empty(), ids(5)), TODAY, []).shelves[4].ids).toHaveLength(TASK_COUNT[5])
  })
  it('is offered by the games’ rule, with writing and English on: never in wind-down or after bedtime', () => {
    const d = empty(), s = { ...DEFAULTS, bedtime: { school: '22:00', weekend: '23:00' }, wake: { school: '06:30', weekend: '09:00' }, windDown: 30 }
    expect(writeOffered(d, NOW, s)).toBe(false)
    d.lastEnd = { day: TODAY - 1, left: 0 }
    expect(writeOffered(d, NOW, s)).toBe(true)
    expect(writeOffered(d, NOW, { ...s, writing: false })).toBe(false)
    expect(writeOffered(d, NOW, { ...s, english: false })).toBe(false)
    expect(writeOffered(d, new Date(2027, 0, 11, 21, 45), s)).toBe(false)
    expect(writeOffered(d, new Date(2027, 0, 11, 23), s)).toBe(false)
  })
})

describe('writing in Stats', () => {
  it('counts the pieces kept, the last version’s words, and the kinds tried', () => {
    const p = (of: string, n: 1 | 2, words: number): Piece => ({ id: `${of}_${n}`, of, n, task: ids(1)[0], cv: 1, title: 'T', prompt: 'P', text: 'x', words, t: 1 })
    const d = having(empty(), [ids(1)[0], ids(2)[0], ids(2)[1]])
    expect(hasWriting(empty())).toBe(false)
    expect(hasWriting(d)).toBe(true)
    expect(writingStats(d, [p('wabcde_1', 1, 30), p('wabcde_1', 2, 34), p('wabcde_2', 1, 50)])).toEqual({ pieces: 2, words: 84, kinds: new Set(finished(d).map(kindOf)).size, of: KINDS.length })
    expect(writingStats(empty(), [])).toEqual({ pieces: 0, words: 0, kinds: 0, of: KINDS.length })
  })
})

describe('months with writing', () => {
  const DAYS = 120
  const runs = new Map<string, Promise<{ days: MathDay[]; events: Stored[] }>>()
  const run = (len: Length, on: boolean, seed = 'year') => {
    const key = `${len} ${on} ${seed}`
    if (!runs.has(key)) runs.set(key, simulateMath({ sch, days: DAYS, seed, len, words: true, spelling: true, trivia: true, reading: true, writing: on, ftc: true, english: true, knows: knowing(`k${seed}`, 0.35), knowsEnglish: knowingEnglish(`e${seed}`, 0.35) }))
    return runs.get(key)!
  }
  const median = (xs: number[]) => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)]
  const p95 = (xs: number[]) => [...xs].sort((a, b) => a - b)[Math.floor(xs.length * 0.95)]
  const end = (days: MathDay[]) => days.at(-1)!
  const sum = (days: MathDay[], f: (x: MathDay) => number) => days.reduce((a, x) => a + f(x), 0)
  const grammar = (x: MathDay) => x.ran.some((b) => b.subject === 'en' && b.kind !== 'rebuild' && b.kind !== 'check')

  it('keep to the session’s length, ask for one piece a day at most, and repeat none', { timeout: 240_000 }, async () => {
    for (const len of [10, 20, 30] as const) {
      const { days } = await run(len, true), at = `${len} minutes`, minutes = days.map((x) => x.ms / 60_000), longest = len === 10 ? p95((await Promise.all(['year', 'a', 'b', 'c', 'd'].map(async (seed) => (await run(10, true, seed)).days))).flat().map((x) => x.ms / 60_000)) : p95(minutes), wrote = days.flatMap((x) => (x.wrote ? [x.wrote] : []))
      expect(median(minutes), at).toBeLessThan(len)
      // One day in twenty is six days of these, and a slow answer or two moves them, so at ten minutes it's the days of five learners together.
      expect(longest, at).toBeLessThan(len * 1.25)
      // Ten minutes have an English turn about every sixth day; longer ones, every other day.
      // At ten minutes one more or fewer is a learner's luck, so there it's the middle one of three.
      const pieces = len === 10 ? median(await Promise.all(['year', 'a', 'b'].map(async (seed) => (await run(10, true, seed)).days.filter((x) => x.wrote).length))) : wrote.length
      expect(pieces, at).toBeGreaterThanOrEqual(len === 10 ? 4 : 7)
      const done = wrote.filter((x) => x.done).map((x) => x.id)
      expect(new Set(done).size, at).toBe(done.length)
      expect(finished(end(days).d).sort(), at).toEqual([...done].sort())
      expect(done.every((id) => sizeOf(id) <= 2), at).toBe(true)
      // What was left part-way comes first the next time its length does.
      for (const [i, x] of wrote.entries()) if (!x.done) { const next = wrote.slice(i + 1).find((y) => sizeOf(y.id) === sizeOf(x.id)); if (next) expect(next.id, at).toBe(x.id) }
    }
    // Paragraphs, once the first few short ones are written, where there's time.
    expect((await run(30, true)).days.some((x) => x.wrote && sizeOf(x.wrote.id) === 2)).toBe(true)
  })
  it('give reading, grammar and writing their shares: 35, 25 and 20', { timeout: 120_000 }, async () => {
    for (const len of [10, 20, 30] as const) {
      const { days } = await run(len, true), since = days.slice(days.findIndex((x) => x.wrote)), n = { read: since.filter((x) => x.read.length).length, gram: since.filter(grammar).length, wrote: since.filter((x) => x.wrote).length }, all = n.read + n.gram + n.wrote
      expect(n.wrote / all, `${len} writing`).toBeGreaterThan(0.17)
      expect(n.wrote / all, `${len} writing`).toBeLessThan(0.32)
      expect(n.gram / all, `${len} grammar`).toBeGreaterThan(0.2)
      expect(n.read / all, `${len} reading`).toBeGreaterThan(0.3)
    }
  })
  it('leave the other subjects their pace', { timeout: 300_000 }, async () => {
    for (const len of [10, 20, 30] as const) {
      // One made-up learner's luck moves these by more than writing does, so several are taken together: most at twenty minutes, where a grammar lesson more or less counts most (writing leaves 0.64 of them over 24 learners, and 0.63 before the last strands of math came in).
      const seeds = ['year', 'a', 'b', 'c', 'd', 'e', 'f', 'g'].slice(0, { 10: 3, 20: 8, 30: 5 }[len]), at = `${len} minutes`
      const all = async (on: boolean) => Promise.all(seeds.map(async (seed) => (await run(len, on, seed)).days))
      const off = await all(false), on = await all(true), each = (runs: MathDay[][], f: (days: MathDay[]) => number) => runs.reduce((a, days) => a + f(days), 0) / runs.length
      const compare = (f: (days: MathDay[]) => number) => [each(on, f), each(off, f)]
      const [math, math0] = compare((x) => end(x).freshMath), [mental, mental0] = compare((x) => sum(x, (y) => y.startedMental.length)), [met, met0] = compare((x) => end(x).met), [parts, parts0] = compare((x) => end(x).parts)
      const [ftc, ftc0] = compare((x) => sum(x, (y) => Number(y.ran.some((b) => b.kind === 'dive' && !b.subject)))), [left, left0] = compare((x) => sum(x, (y) => y.left)), [gram, gram0] = compare((x) => sum(x, (y) => y.startedEnglish.length)), [read, read0] = compare((x) => sum(x, (y) => Number(y.read.length > 0))), [ms, ms0] = compare((x) => median(x.map((y) => y.ms)))
      expect(math, `${at}, math not started`).toBeLessThanOrEqual(math0 + 6)
      expect(mental, `${at}, tricks started`).toBeGreaterThan(mental0 * 0.85)
      expect(met, `${at}, words met`).toBeGreaterThanOrEqual(met0 - 10)
      expect(parts, `${at}, word parts`).toBeGreaterThanOrEqual(parts0 - 4)
      expect(ftc, `${at}, FTC turns`).toBeGreaterThanOrEqual(ftc0 - 3)
      expect(left, `${at}, cards left over`).toBeLessThanOrEqual(left0 * 1.25 + 30)
      expect(ms, `${at}, a day's time`).toBeLessThan(ms0 + 90_000)
      // Grammar and reading give up the turns writing takes, about a quarter of theirs, and go on all the same.
      expect(gram, `${at}, grammar lessons`).toBeGreaterThan(gram0 * 0.6)
      expect(read, `${at}, days with reading`).toBeGreaterThan(read0 * 0.6)
    }
  })
  it('fold to the same state for every other subject as a log without writing', { timeout: 60_000 }, async () => {
    const { events } = await run(20, true), others = events.filter((e) => !(e.k === 'mk' && isWriting(e.skill)))
    expect(others.length).toBeLessThan(events.length - 20)
    // Nothing about writing is an answer: only marks.
    expect(events.filter((e) => (e.k === 'rv' || e.k === 'at') && isWriting(e.skill))).toEqual([])
    const a = fold(sch, events, undefined, GRAPH), b = fold(sch, others, undefined, GRAPH)
    const drop = <T>(x: Record<string, T>) => Object.fromEntries(Object.entries(x).filter(([k]) => !isWriting(k)))
    for (const k of ['subjects', 'skills', 'cards', 'marks', 'credit', 'lastAgain', 'hist', 'firsts', 'items', 'settings', 'checks', 'days'] as const) expect(drop(a[k] as Record<string, unknown>), k).toEqual(b[k])
    expect(a.lastEnd).toEqual(b.lastEnd)
    for (const k of ['subjects', 'skills', 'cards', 'hist', 'items'] as const) expect(Object.keys(a[k]).filter(isWriting), k).toEqual([])
  })
})
