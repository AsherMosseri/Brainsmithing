// Reading in the day's plan, how long and how hard a passage comes next, and
// months of made-up days: what reading costs, its share of English, and every
// other subject's pace beside it.

import { beforeAll, describe, expect, it } from 'vitest'
import { studyDay } from '../../engine/day.ts'
import { empty, fold, type Derived } from '../../engine/fold.ts'
import { createSchedulers, type Schedulers } from '../../engine/fsrs.ts'
import { rng } from '../../engine/rng.ts'
import { DEFAULTS } from '../../engine/settings.ts'
import type { Stored } from '../../sync/events.ts'
import { ENGLISH_ORDER } from '../english/catalog.ts'
import { GRAPH } from '../graph.ts'
import { MATH_ORDER } from '../math/catalog.ts'
import { knowing, knowingEnglish, simulateMath, type MathDay } from '../math/sim-learner.ts'
import { ORDER } from '../mental/catalog.ts'
import { alternatives, planDay, type DayInput, type Length } from '../mental/plan.ts'
import { ENGLISH_SKILLS } from '../../gen/english/map.ts'
import { MATH_SKILLS } from '../../gen/math/map.ts'
import { allPassages } from '../../gen/reading/reading.ts'
import { AGAIN_DAYS, anyLeft, bandOf, FIRST_LEVEL, finished, isReading, levelNow, longerShelf, nextPassage, PASSAGE_COUNT, passageSlots, READ_S, readingSlots, resultOf, sizeOf, slowRead, stepped } from './catalog.ts'
import { readingBehind, readingBlock, readingFits, READ_EVERY } from './plan.ts'
import { longerOffered, readingStats } from './stats.ts'

let sch: Schedulers
beforeAll(async () => { sch = await createSchedulers() })
const NOW = new Date(2027, 0, 11, 17), TODAY = studyDay(NOW)
/** Mental math, math and English all placed, and mental math practised yesterday. */
const state = (): Derived => {
  const d = empty()
  for (const id of [...ORDER, ...MATH_ORDER, ...ENGLISH_ORDER, ...new Set(MATH_SKILLS.map((s) => `ma.${s.strand}`)), ...new Set(ENGLISH_SKILLS.map((s) => `en.${s.cluster}`))]) d.marks[id] = { placed: TODAY - 5 }
  for (const id of [...ORDER, ...MATH_ORDER, ...ENGLISH_ORDER]) d.skills[id] = { v: 2, n: 5, attempts: 5, times: [], lastT: NOW.getTime() - 86_400_000, last3: [] }
  d.days[TODAY - 1] = { rv: 20, ms: 600_000 }
  return d
}
/** These passages finished, in this order, each question right or wrong by the string: "110" is two of three. */
const having = (d: Derived, read: [string, string][], from = TODAY - 40): Derived => {
  read.forEach(([id, how], i) => {
    d.marks[id] = { started: from + i, placed: from + i }
    ;[...how].forEach((c, q) => { d.items[`${id}#${q}@1`] = { n: 1, wrong: c === '1' ? 0 : 1, p: 0.5 } })
  })
  return d
}
const plan = (d: Derived, x: Partial<DayInput> = {}) => planDay({ d, now: NOW, len: 20, light: false, paused: false, math: true, english: true, words: true, spelling: true, trivia: true, reading: true, ...x }, rng('p'))
const reads = (d: Derived, x: Partial<DayInput> = {}) => plan(d, x).blocks.filter((b) => b.subject === 'rg')
const ids = (size: string, band?: number) => allPassages().filter((p) => p.size === size && (band === undefined || p.band === band)).map((p) => p.id)

describe('reading in a day’s plan', () => {
  it('takes free time with a medium passage or two short ones, and is listed before the spelling', () => {
    expect(plan(state()).line).toMatch(/reading, some spelling, then a new word and a quick fact\.$/)
    expect(reads(state())).toEqual([readingBlock('m', true)])
    const p = plan(state(), { len: 30 })
    expect(p.blocks.filter((b) => b.subject === 'rg')).toHaveLength(1)
    expect(p.minutes).toBeLessThanOrEqual(30)
    // Nothing else in the plan is any different for it.
    const others = (x: Partial<DayInput>) => plan(state(), x).blocks.filter((b) => b.subject !== 'rg')
    expect(others({ len: 30 })).toEqual(others({ len: 30, reading: false }))
  })
  it('stays out with its switch or English’s off, on Pause, in light review, in catch-up, and until English’s check is done', () => {
    for (const x of [{ reading: false }, { english: false }, { paused: true }, { light: true }]) expect(reads(state(), x), JSON.stringify(x)).toEqual([])
    const away = state()
    for (const id of Object.keys(away.skills)) away.skills[id].lastT = NOW.getTime() - 9 * 86_400_000
    away.cards['mm.a1'] = { id: 'mm.a1', group: 'core', dueDay: TODAY - 3, lastDay: TODAY - 12 } as Derived['cards'][string]
    expect(plan(away).mode).toBe('catchup')
    expect(reads(away)).toEqual([])
    const fresh = state()
    for (const id of Object.keys(fresh.marks)) if (id.startsWith('en.')) { delete fresh.marks[id]; delete fresh.skills[id] }
    expect(reads(fresh)).toEqual([])
  })
  it('comes every other day at most, and in ten minutes only as English’s turn', () => {
    const d = state()
    d.marks.rg = { dives: [TODAY - READ_EVERY + 1] }
    expect(reads(d, { len: 30 })).toEqual([])
    d.marks.rg = { dives: [TODAY - READ_EVERY] }
    expect(reads(d, { len: 30 })).toHaveLength(1)
    for (const b of reads(state(), { len: 10 })) expect(b.turn).toBe(true)
  })
  it('is behind until it has had 35 for grammar’s 25 of English’s turns, leaving out word parts’', () => {
    const d = empty(), at = (read: number[], own: number[], en: number[], vo: number[] = []) => { d.marks.rg = { dives: read }; d.marks['rg.turn'] = { dives: own }; d.marks.en = { dives: en }; d.marks.vo = { dives: vo }; return readingBehind(d) }
    expect(readingBehind(empty())).toBe(true)
    expect(at([1], [1], [1])).toBe(false)
    expect(at([1], [1], [1, 2])).toBe(true)
    expect(at([1, 3], [1, 3], [1, 2, 3])).toBe(false)
    // A word-parts turn isn't grammar's.
    expect(at([1], [1], [1, 2], [2])).toBe(false)
    // Reading in free time counts too.
    expect(at([1, 3], [1], [1, 2])).toBe(false)
  })
  it('can’t be swapped, since a passage can be passed over when it comes', () => {
    expect(alternatives(readingBlock('m', false), state(), NOW, rng('a'))).toEqual([])
  })
  it('doesn’t count as a day of study by itself, or keep a catch-up away', () => {
    const d = state()
    for (const id of Object.keys(d.skills)) d.skills[id].lastT = NOW.getTime() - 9 * 86_400_000
    d.skills['rg.detail'] = { v: 0, n: 1, attempts: 1, times: [], lastT: NOW.getTime() - 3_600_000, last3: [] }
    d.cards['mm.a1'] = { id: 'mm.a1', group: 'core', dueDay: TODAY - 3, lastDay: TODAY - 12 } as Derived['cards'][string]
    expect(plan(d).mode).toBe('catchup')
  })
})

describe('how long and how hard', () => {
  it('moves one dial at a time: length first, then the band, up at 80% and down under 60%', () => {
    expect(levelNow(empty())).toEqual(FIRST_LEVEL)
    const m2 = ids('m', 2), good: [string, string][] = m2.slice(0, 3).map((id) => [id, '11110'])
    expect(levelNow(having(empty(), good.slice(0, 2)))).toEqual({ size: 'm', band: 2 })
    expect(levelNow(having(empty(), good))).toEqual({ size: 'm', band: 3 })
    expect(levelNow(having(empty(), [...good, ...ids('m', 3).slice(0, 3).map((id): [string, string] => [id, '11111'])]))).toEqual({ size: 'l', band: 3 })
    const bad: [string, string][] = m2.slice(0, 2).map((id) => [id, '10010'])
    expect(levelNow(having(empty(), bad))).toEqual({ size: 's', band: 2 })
    expect(levelNow(having(empty(), [...bad, ...ids('s', 2).slice(0, 4).map((id): [string, string] => [id, '10'])]))).toEqual({ size: 's', band: 1 })
    // In between, it stays.
    expect(levelNow(having(empty(), m2.slice(0, 5).map((id): [string, string] => [id, '11100'])))).toEqual({ size: 'm', band: 2 })
    for (const size of ['s', 'm', 'l'] as const) for (const band of [1, 2, 3] as const) for (const way of ['up', 'down'] as const) {
      const to = stepped({ size, band }, way)
      expect(Number(to.size !== size) + Number(to.band !== band), `${size}${band} ${way}`).toBeLessThanOrEqual(1)
    }
  })
  it('doesn’t lengthen after a slow read, and counts only first readings', () => {
    const shorts = ids('s', 2), d = having(empty(), [...ids('m', 2).slice(0, 2).map((id): [string, string] => [id, '00000']), ...shorts.slice(0, 6).map((id): [string, string] => [id, '11'])])
    expect(levelNow(d)).toEqual({ size: 'm', band: 2 })
    d.marks[shorts[2]].setback = TODAY - 30
    expect(levelNow(d)).toEqual({ size: 's', band: 3 })
    expect(slowRead(500, 6 * 60_000)).toBe(false)
    expect(slowRead(500, 10 * 60_000)).toBe(true)
    const again = having(empty(), [[ids('m', 2)[0], '111']])
    again.items[`${ids('m', 2)[0]}#0@1`] = { n: 2, wrong: 1, p: 1 }
    expect(resultOf(again, ids('m', 2)[0])).toEqual({ asked: 2, right: 2 })
  })
  it('picks one left part-way, then the unread in the nearest band, then any passed over, and repeats only once all are read', () => {
    const d = empty(), first = nextPassage(d, TODAY, 'm', 2)!
    expect(bandOf(first)).toBe(2)
    d.marks[first] = { started: TODAY - 3 }
    expect(nextPassage(d, TODAY, 'm', 1)).toBe(first)
    d.marks[first].stops = { day: TODAY - 3, n: 1 }
    const seen = new Set<string>()
    for (let id = nextPassage(d, TODAY, 'm', 2); id !== null; id = nextPassage(d, TODAY, 'm', 2)) {
      expect(seen.has(id), id).toBe(false)
      seen.add(id)
      d.marks[id] = { ...d.marks[id], started: TODAY - 2, placed: TODAY - 2 }
    }
    expect(seen.size).toBe(ids('m').length)
    expect([...seen].at(-1)).toBe(first)
    expect([...seen].slice(0, ids('m', 2).length - 1).every((id) => bandOf(id) === 2)).toBe(true)
    expect(anyLeft(d, TODAY, 'm')).toBe(false)
    expect(readingFits(d, TODAY, 900)).toBe('s')
    expect(anyLeft(d, TODAY + AGAIN_DAYS, 'm')).toBe(true)
    expect(nextPassage(d, TODAY + AGAIN_DAYS, 'm', 2)).not.toBeNull()
  })
  it('asks a passage’s questions in order, and only those not answered yet', () => {
    const [id] = ids('m', 2), n = allPassages().find((p) => p.id === id)!.questions.length, d = empty()
    expect(passageSlots(d, id, TODAY).map((x) => [x.q, x.opens ?? false])).toEqual(Array.from({ length: n }, (_, i) => [i, i === 0]))
    d.marks[id] = { started: TODAY }
    d.items[`${id}#0@1`] = { n: 1, wrong: 0, p: 0.5 }
    expect(passageSlots(d, id, TODAY)[0]).toMatchObject({ q: 1, opens: true })
    expect(new Set(readingSlots(empty(), TODAY, 's').map((x) => x.tech)).size).toBe(2)
    expect(new Set(readingSlots(empty(), TODAY, 'm').map((x) => x.tech)).size).toBe(1)
  })
})

describe('a longer read', () => {
  it('lists the lengths a session has no room for, one left part-way first, and what’s been read apart', () => {
    const d = empty(), shelf = longerShelf(d, TODAY), [half] = ids('l')
    expect(shelf.shelves.map((x) => [x.size, x.ids.length])).toEqual([['m', 30], ['l', 10], ['x', 3]])
    expect(shelf.going).toEqual([])
    d.marks[half] = { started: TODAY }
    having(d, [[ids('x')[0], '1111111']])
    const next = longerShelf(d, TODAY)
    expect(next.going).toEqual([half])
    expect(next.read).toEqual([ids('x')[0]])
    expect(next.shelves.map((x) => x.ids.length)).toEqual([30, 9, 2])
    // All three extra-long ones read: they can be read again.
    having(d, ids('x').map((id) => [id, '1111111']))
    expect(longerShelf(d, TODAY).shelves[2].ids).toHaveLength(3)
    d.marks[ids('x')[1]].placed = TODAY
    expect(longerShelf(d, TODAY).shelves[2].ids).toHaveLength(2)
    expect(Object.values(PASSAGE_COUNT).flat().reduce((a, b) => a + b, 0)).toBe(allPassages().length)
  })
  it('is offered by the games’ rule, with reading and English on', () => {
    const d = empty(), s = { ...DEFAULTS, bedtime: { school: '22:00', weekend: '23:00' }, wake: { school: '06:30', weekend: '09:00' } }
    expect(longerOffered(d, NOW, s)).toBe(false)
    d.lastEnd = { day: TODAY - 1, left: 0 }
    expect(longerOffered(d, NOW, s)).toBe(true)
    expect(longerOffered(d, NOW, { ...s, reading: false })).toBe(false)
    expect(longerOffered(d, NOW, { ...s, english: false })).toBe(false)
    expect(longerOffered(d, new Date(2027, 0, 11, 23), s)).toBe(false)
  })
})

describe('reading in Stats', () => {
  it('counts passages by length, and says which kinds go well once there are enough answers', () => {
    const d = having(empty(), [[ids('s')[0], '11'], [ids('m')[0], '11111'], [ids('l')[0], '111111']])
    d.subjects.rg = { v: 0.2, n: 40 }
    const k = (v: number, attempts: number) => ({ v, n: attempts, attempts, times: [], lastT: 0, last3: [] })
    Object.assign(d.skills, { 'rg.infer': k(-1, 20), 'rg.detail': k(1.5, 20), 'rg.word': k(0.2, 20), 'rg.data': k(-3, 2) })
    const x = readingStats(d)
    expect(x.read).toEqual({ s: 1, m: 1, l: 1, x: 0 })
    expect(x.kinds.map((y) => [y.kind, y.going])).toEqual([['infer', 'work'], ['word', 'mixed'], ['detail', 'well'], ['data', 'early']])
  })
})

describe('months with reading', () => {
  const DAYS = 120
  const runs = new Map<string, Promise<{ days: MathDay[]; events: Stored[] }>>()
  const run = (len: Length, on: boolean, seed = 'year') => {
    const key = `${len} ${on} ${seed}`
    if (!runs.has(key)) runs.set(key, simulateMath({ sch, days: DAYS, seed, len, words: true, spelling: true, trivia: true, reading: on, ftc: true, english: true, knows: knowing(`k${seed}`, 0.35), knowsEnglish: knowingEnglish(`e${seed}`, 0.35) }))
    return runs.get(key)!
  }
  const median = (xs: number[]) => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)]
  const p95 = (xs: number[]) => [...xs].sort((a, b) => a - b)[Math.floor(xs.length * 0.95)]
  const end = (days: MathDay[]) => days.at(-1)!
  const sum = (days: MathDay[], f: (x: MathDay) => number) => days.reduce((a, x) => a + f(x), 0)

  it('keep to the session’s length, finish what they open, and repeat nothing until its length has all been read', { timeout: 240_000 }, async () => {
    for (const len of [10, 20, 30] as const) {
      const { days } = await run(len, true), at = `${len} minutes`, minutes = days.map((x) => x.ms / 60_000), asked = days.flatMap((x) => x.read.map((y) => `${y.id}#${y.q}`))
      expect(median(minutes), at).toBeLessThan(len)
      expect(p95(minutes), at).toBeLessThan(len * 1.25)
      expect(asked.length, at).toBeGreaterThan(20)
      const seen = new Map<string, number>()
      for (const x of days) for (const id of new Set(x.read.map((y) => y.id))) {
        const before = seen.get(id)
        // A second time: only long after, and once every passage of its length has had a first.
        if (before !== undefined) {
          expect(x.day - before, id).toBeGreaterThanOrEqual(AGAIN_DAYS)
          expect([...seen.keys()].filter((y) => sizeOf(y) === sizeOf(id)).length, id).toBe(ids(sizeOf(id)).length)
        }
        seen.set(id, x.day)
        // Begun is finished, the same day, in order.
        expect(x.read.filter((y) => y.id === id).map((y) => y.q), id).toEqual(allPassages().find((p) => p.id === id)!.questions.map((_, q) => q))
      }
      if (len !== 30) expect(new Set(asked).size, at).toBe(asked.length)
      expect(finished(end(days).d).every((id) => ['s', 'm'].includes(sizeOf(id))), at).toBe(true)
      // Two days running never both have reading.
      const on = days.filter((x) => x.read.length).map((x) => x.day)
      expect(on.every((x, i) => !i || x - on[i - 1] >= READ_EVERY), at).toBe(true)
    }
  })
  it('give reading its share beside grammar, with medium passages where there’s time for them', { timeout: 120_000 }, async () => {
    const grammar = (x: MathDay) => x.ran.some((b) => b.subject === 'en' && b.kind !== 'rebuild' && b.kind !== 'check')
    for (const len of [10, 20, 30] as const) {
      const { days } = await run(len, true), from = days.findIndex((x) => x.read.length), since = days.slice(from), read = since.filter((x) => x.read.length).length, gram = since.filter(grammar).length
      // 35 to 25 is 58%. In longer sessions free time adds to it.
      const share = read / (read + gram)
      expect(share, `${len}`).toBeGreaterThan(0.42)
      expect(share, `${len}`).toBeLessThan(len === 10 ? 0.68 : 0.8)
      const sizes = new Set(since.flatMap((x) => x.read.map((y) => sizeOf(y.id))))
      expect(sizes.has(len === 10 ? 's' : 'm'), `${len}`).toBe(true)
    }
  })
  it('leave the other subjects their pace', { timeout: 240_000 }, async () => {
    for (const len of [10, 20, 30] as const) {
      // One made-up learner's luck moves these by more than reading does, so several are taken together: most at thirty minutes, where days differ most.
      const seeds = ['year', 'a', 'b', 'c', 'd', 'e'].slice(0, { 10: 3, 20: 3, 30: 6 }[len]), at = `${len} minutes`
      const all = async (on: boolean) => Promise.all(seeds.map(async (seed) => (await run(len, on, seed)).days))
      const off = await all(false), on = await all(true), each = (runs: MathDay[][], f: (days: MathDay[]) => number) => runs.reduce((a, days) => a + f(days), 0) / runs.length
      const compare = (f: (days: MathDay[]) => number) => [each(on, f), each(off, f)]
      const [math, math0] = compare((x) => end(x).freshMath), [mental, mental0] = compare((x) => sum(x, (y) => y.startedMental.length)), [met, met0] = compare((x) => end(x).met), [parts, parts0] = compare((x) => end(x).parts)
      const [ftc, ftc0] = compare((x) => sum(x, (y) => Number(y.ran.some((b) => b.kind === 'dive' && !b.subject)))), [left, left0] = compare((x) => sum(x, (y) => y.left)), [grammar, grammar0] = compare((x) => sum(x, (y) => y.startedEnglish.length)), [ms, ms0] = compare((x) => median(x.map((y) => y.ms)))
      expect(math, `${at}, math not started`).toBeLessThanOrEqual(math0 + 6)
      expect(mental, `${at}, tricks started`).toBeGreaterThan(mental0 * 0.85)
      expect(met, `${at}, words met`).toBeGreaterThanOrEqual(met0 - 10)
      expect(parts, `${at}, word parts`).toBeGreaterThanOrEqual(parts0 - 4)
      expect(ftc, `${at}, FTC turns`).toBeGreaterThanOrEqual(ftc0 - 3)
      expect(left, `${at}, cards left over`).toBeLessThanOrEqual(left0 * 1.25 + 30)
      expect(ms, `${at}, a day's time`).toBeLessThan(ms0 + 60_000)
      // Grammar gives up the turns reading takes; it goes on all the same.
      expect(grammar, `${at}, grammar lessons`).toBeGreaterThan(grammar0 * 0.4)
    }
  })
  it('fold to the same state for every other subject as a log without reading', { timeout: 60_000 }, async () => {
    const { events } = await run(20, true), mine = (id: string) => isReading(id)
    const others = events.filter((e) => !((e.k === 'rv' || e.k === 'at' || e.k === 'mk') && mine(e.skill)))
    expect(others.length).toBeLessThan(events.length - 100)
    const a = fold(sch, events, undefined, GRAPH), b = fold(sch, others, undefined, GRAPH)
    const drop = <T>(x: Record<string, T>) => Object.fromEntries(Object.entries(x).filter(([k]) => !mine(k)))
    for (const k of ['subjects', 'skills', 'cards', 'marks', 'credit', 'lastAgain', 'hist', 'firsts', 'items', 'settings', 'checks'] as const) expect(drop(a[k] as Record<string, unknown>), k).toEqual(b[k])
    expect(a.lastEnd).toEqual(b.lastEnd)
    // And nothing about reading ever makes a card.
    expect(Object.keys(a.cards).filter(mine)).toEqual([])
  })
  it('take about as long as they’re planned to', { timeout: 60_000 }, async () => {
    // The learners from before: one of them alone may never have a day that starts with a short passage.
    const days = (await Promise.all(['year', 'a', 'b', 'c', 'd', 'e'].map((seed) => run(30, true, seed)))).flatMap((x) => x.days), took = (size: string) => median(days.filter((x) => x.read.length && sizeOf(x.read[0].id) === size).map((x) => x.readMs / 1000))
    expect(Math.abs(took('m') / READ_S.m - 1)).toBeLessThan(0.25)
    expect(Math.abs(took('s') / (2 * READ_S.s) - 1)).toBeLessThan(0.3)
  })
})
