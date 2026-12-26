// The day's plan with English in it, alone and over months of simulated days.
// What English leaves of math's pace is in math-pace.test.ts.

import { beforeAll, describe, expect, it } from 'vitest'
import { studyDay } from '../../engine/day.ts'
import { empty, type Derived } from '../../engine/fold.ts'
import { createSchedulers, newCard, type Schedulers } from '../../engine/fsrs.ts'
import { rng } from '../../engine/rng.ts'
import type { Block } from '../../engine/session.ts'
import { MATH, MATH_ORDER, strandOf as mathStrand } from '../math/catalog.ts'
import { strandMark } from '../math/check.ts'
import { knowingEnglish, simulateMath, type MathDay } from '../math/sim-learner.ts'
import { ORDER } from '../mental/catalog.ts'
import { alternatives, planDay, type DayInput } from '../mental/plan.ts'
import { ENGLISH, ENGLISH_GRAPH, ENGLISH_ORDER, isEnglish, levelOf, strandOf } from './catalog.ts'
import { CHECKED, checkBegun, checkIsLater, clusterMark, PER_PART } from './check.ts'
import { LATE, LEARNERS, months, PAUSED } from './months.ts'
import { alternate, chooseEnglish, ENGLISH_STUCK, englishTurn, MAX_LEARNING_ENGLISH, newEnglish, PARTS, PARTS_IN } from './plan.ts'

let sch: Schedulers
beforeAll(async () => { sch = await createSchedulers() })

const now = new Date(2027, 0, 11, 17), today = studyDay(now)
type Marks = Derived['marks'][string]

/** A learner past the baseline and both checks: tricks known, math half known, and `known` English skills placed. */
function checked(known: readonly string[] = [], opts: { english?: boolean } = {}): Derived {
  const d = empty()
  for (const id of ORDER) { d.marks[id] = { placed: today - 9 } as Marks; d.skills[id] = { v: 0, n: 5, attempts: 5, times: [3000], last3: [], lastT: now.getTime() - 86_400_000 } as unknown as Derived['skills'][string] }
  for (const s of new Set(MATH_ORDER.map(mathStrand))) d.marks[strandMark(s)] = { placed: today - 5 } as Marks
  if (opts.english !== false) for (const c of CHECKED) d.marks[clusterMark(c.id)] = { placed: today - 5 } as Marks
  for (const id of known) d.marks[id] = { placed: today - 5 } as Marks
  // Three days of answers, with math's deep part yesterday and mental math's before it.
  for (const n of [1, 2, 3, 4]) d.days[today - n] = { rv: 4, ms: 500_000 }
  d.marks[MATH] = { dives: [today - 3, today - 1] } as Marks
  return d
}
const plan = (d: Derived, o: Partial<DayInput> = {}) => planDay({ d, now, len: 10, light: false, paused: false, sch, math: true, english: true, ...o }, rng('p'))
const inEnglish = (b: Block) => b.subject === ENGLISH || b.slots.some((x) => isEnglish(x.tech))
const has = (d: Derived, o: Partial<DayInput> = {}) => plan(d, o).blocks.some(inEnglish)

describe('what English asks of a day', () => {
  it('is nothing on the first day, after bedtime, or with English off', () => {
    expect(has(checked())).toBe(true)
    expect(has(empty())).toBe(false)
    expect(has(checked(), { light: true })).toBe(false)
    expect(has(checked(), { english: false })).toBe(false)
    expect(plan(checked(), { english: false })).toEqual(plan(checked(), { english: undefined }))
  })

  it('starts with its check, in parts of twelve at most, with nothing else placed that day', () => {
    const d = checked([], { english: false })
    d.marks[ORDER.at(-1)!] = {} as Marks
    delete d.skills[ORDER.at(-1)!]
    for (const len of [10, 20, 30] as const) {
      const p = plan(d, { len }), check = p.blocks.find((b) => b.kind === 'check')!
      expect(check).toMatchObject({ subject: ENGLISH })
      expect(check.slots.length).toBeGreaterThanOrEqual(5)
      expect(check.slots.length).toBeLessThanOrEqual(PER_PART)
      expect(p.blocks.flatMap((b) => b.slots).some((x) => x.role === 'probe'), `${len}`).toBe(false)
      expect(p.line).toContain('an English check to see what you already know')
      expect(alternatives(check, d, now, rng('a'))).toEqual([])
    }
    expect(has(d, { paused: true })).toBe(false)
  })

  it('waits while math’s check has a part to run', () => {
    const d = checked([], { english: false })
    for (const s of new Set(MATH_ORDER.map(mathStrand))) delete d.marks[strandMark(s)]
    for (const len of [10, 20, 30] as const) expect(plan(d, { len }).blocks.filter((b) => b.kind === 'check').map((b) => b.subject), `${len}`).toEqual([MATH])
  })

  it('takes the deep part one day in four at ten minutes, and keeps the warm-up', () => {
    const p = plan(checked())
    expect(p.blocks.map((b) => [b.kind, b.subject ?? 'mm'])).toEqual([['warmup', 'mm'], ...(p.blocks.some((b) => b.kind === 'review') ? [['review', 'mm']] : []), ['lesson', ENGLISH], ...p.blocks.slice(p.blocks.findIndex((b) => b.subject === ENGLISH) + 1).map((b) => [b.kind, 'mm'])])
    for (const ago of [1, 2, 3]) { const d = checked(); d.marks[ENGLISH] = { dives: [today - ago] } as Marks; expect(plan(d).blocks.some((b) => b.subject === ENGLISH), `${ago} days ago`).toBe(false) }
    const d = checked()
    d.marks[ENGLISH] = { dives: [today - 4] } as Marks
    expect(plan(d).blocks.some((b) => b.subject === ENGLISH)).toBe(true)
  })

  it('takes a day in three at ten minutes while its check is open, and comes a day sooner after word parts', () => {
    const turn = (ago: number, parts: boolean, every: 2 | 3 | 4) => { const d = checked(); d.marks[ENGLISH] = { dives: [today - ago] } as Marks; if (parts) d.marks.vo = { dives: [today - ago] } as Marks; return englishTurn(d, today, every) }
    expect([1, 2, 3, 4].map((n) => turn(n, false, 4))).toEqual([false, false, false, true])
    expect([1, 2, 3, 4].map((n) => turn(n, true, 4))).toEqual([false, false, true, true])
    expect([1, 2, 3].map((n) => turn(n, false, 3))).toEqual([false, false, true])
    expect([1, 2].map((n) => turn(n, true, 2))).toEqual([false, true])
    const d = checked([], { english: false })
    d.marks[ENGLISH] = { dives: [today - 2] } as Marks
    expect(has(d)).toBe(false)
    d.marks[ENGLISH] = { dives: [today - 3] } as Marks
    expect(plan(d).blocks.find((b) => b.kind === 'check')).toMatchObject({ subject: ENGLISH })
  })

  it('starts nothing new on Pause or in catch-up', () => {
    const o = { paused: false, catchup: false }
    expect(chooseEnglish(checked(), today, { ...o, paused: true })).toBeNull()
    expect(chooseEnglish(checked(), today, { ...o, catchup: true })).toBeNull()
    expect(chooseEnglish(checked(), today, o)).toMatchObject({ continuing: false })
  })

  it('teaches a skill only once what it builds on is in use, gaps first, then earlier school levels, strands in turn', () => {
    for (let s = 0; s < 40; s++) {
      const known = [...knowingEnglish(`ready${s}`, 0.3)], d = checked(known)
      for (const id of newEnglish(d, today)) for (const e of ENGLISH_GRAPH.prereqs.get(id)!) expect(known).toContain(e.id)
    }
    const d = checked(), order = newEnglish(d, today).map(levelOf)
    expect(order).toEqual([...order].sort((a, b) => a - b))
    // Both of a cluster's questions missed: its skills go first, whatever their level.
    const ready = newEnglish(d, today), gap = CHECKED.find((c) => c.skills.includes(ready.at(-1)!))!
    d.checks.en = [gap.first, gap.easy].map((skill) => ({ skill, ok: false, ms: 1, tier: 1, day: today - 5 }))
    expect(gap.skills).toContain(newEnglish(d, today)[0])
    // The strand just taught goes behind the others at its level.
    const e = checked(), [a] = newEnglish(e, today)
    e.marks[a] = { started: today - 1, passed: today - 1, placed: today - 1 } as Marks
    const next = newEnglish(e, today)
    expect(strandOf(next[0])).not.toBe(strandOf(a))
  })

  it('gives the parts of a sentence one lesson in ten at most, even where they’re a gap', () => {
    const parts = CHECKED.find((c) => c.id === 'anatomy')!, d = checked()
    d.checks.en = [parts.first, parts.easy].map((skill) => ({ skill, ok: false, ms: 1, tier: 1, day: today - 5 }))
    const taught: string[] = []
    // A lesson a day, each one passed that day. A card makes it one that's being learned.
    for (let i = 0; newEnglish(d, today + i).length; i++) { const id = newEnglish(d, today + i)[0]; taught.push(id); d.marks[id] = { started: today + i, passed: today + i } as Marks; d.cards[id] = newCard(sch, 'x', 'core', now) }
    expect(taught).toHaveLength(ENGLISH_ORDER.length)
    const at = taught.flatMap((id, i) => (strandOf(id) === PARTS ? [i] : []))
    expect(at).toHaveLength(10)
    expect(at[0]).toBe(0)
    for (let i = 1; i < at.length; i++) expect(at[i] - at[i - 1], `${at}`).toBeGreaterThanOrEqual(PARTS_IN)
    // Nor do skills placed by two questions on the way make room for more of them.
    const e = checked()
    e.marks[parts.easy] = { started: today - 9, passed: today - 9 } as Marks
    e.cards[parts.easy] = newCard(sch, 'x', 'core', now)
    for (const id of ENGLISH_ORDER.filter((x) => strandOf(x) === 'c')) e.marks[id] = { started: today - 5, placed: today - 5 } as Marks
    expect(strandOf(newEnglish(e, today)[0])).not.toBe(PARTS)
    expect(newEnglish(e, today).some((id) => strandOf(id) === PARTS)).toBe(true)
  })

  it('goes on with a lesson part-way, then asks someone checked before about what’s new, in two parts', () => {
    const added = ['reference', 'voice', 'placement', 'logic', 'build', 'diction', 'register', 'words2', 'anatomy'], d = checked(), going = 'en.g.b05'
    for (const c of added) delete d.marks[clusterMark(c)]
    d.marks[going] = { started: today - 2 } as Marks
    expect(checkIsLater(d)).toBe(true)
    expect(checkBegun(d)).toBe(false)
    expect(plan(d, { len: 20 }).blocks.find((b) => b.subject === ENGLISH)).toMatchObject({ kind: 'lesson', tech: going })
    // A lesson that's stuck doesn't hold the check up, and one that's passed doesn't either.
    for (const m of [{ started: today - ENGLISH_STUCK }, { started: today - 2, passed: today - 1, placed: today - 1 }]) {
      const e = { ...d, marks: { ...d.marks, [going]: m as Marks } }, p = plan(e, { len: 20 })
      expect(p.blocks.find((b) => b.subject === ENGLISH)).toMatchObject({ kind: 'check' })
      expect(p.line).toContain('an English check to see what you already know')
      e.checks = { en: added.slice(0, 5).flatMap((c) => { const x = CHECKED.find((y) => y.id === c)!; return [x.first, x.hard].map((skill) => ({ skill, ok: true, ms: 1, tier: 2, day: today - 2 })) }) }
      expect(checkBegun(e)).toBe(true)
      expect(plan(e, { len: 20 }).blocks.find((b) => b.subject === ENGLISH)!.slots).toHaveLength(8)
    }
  })

  it('takes one new skill a day, three being learned at most, and lets a stuck lesson wait its turn', () => {
    const o = { paused: false, catchup: false }, d = checked(), [a, b, c] = newEnglish(d, today)
    d.marks[a] = { started: today } as Marks
    expect(chooseEnglish(d, today, o)).toEqual({ skill: a, continuing: true })
    d.marks[a] = { started: today, passed: today } as Marks
    d.cards[a] = newCard(sch, 'x', 'core', now)
    expect(chooseEnglish(d, today, o)).toBeNull()
    for (const [i, id] of [a, b, c].entries()) { d.marks[id] = { started: today - 6 + i, passed: today - 6 + i } as Marks; d.cards[id] = newCard(sch, 'x', 'core', now) }
    expect(MAX_LEARNING_ENGLISH).toBe(3)
    expect(chooseEnglish(d, today, o)).toBeNull()
    for (const id of [b, c]) { delete d.marks[id]; delete d.cards[id] }
    delete d.cards[a]
    d.marks[a] = { started: today - ENGLISH_STUCK } as Marks
    expect([0, 1].map((n) => chooseEnglish(d, today + n, o)!.continuing).sort()).toEqual([false, true])
  })

  it('offers another skill or mental math in place of a new lesson', () => {
    const d = checked(), b = plan(d).blocks.find((x) => x.subject === ENGLISH)!, alts = alternatives(b, d, now, rng('a'))
    expect(b.kind).toBe('lesson')
    expect(alts[0].label).toMatch(/^Learn .* instead$/)
    expect(alts[0].block).toMatchObject({ subject: ENGLISH, kind: 'lesson' })
    expect(alts[0].block.tech).not.toBe(b.tech)
    expect(alts[0].block.slots[0].role).toBe('explain')
    expect(alts[1]).toMatchObject({ label: 'Mental-math practice instead' })
  })

  it('puts neighbors from different subjects where it can', () => {
    const of = (s: string) => s[0]
    expect(alternate(['a1', 'a2', 'b1', 'b2', 'c1'], of)).toEqual(['a1', 'b1', 'a2', 'b2', 'c1'])
    expect(alternate(['a1', 'a2', 'a3', 'b1'], of)).toEqual(['a1', 'b1', 'a2', 'a3'])
    expect(alternate(['a1', 'b1'], of, 'a')).toEqual(['b1', 'a1'])
    expect(alternate([], of)).toEqual([])
  })
})

const DEEP = new Set(['lesson', 'practice', 'check', 'dive', 'rebuild'])
const subjectIn = (b: Block) => b.subject ?? (b.kind === 'dive' ? 'ftc' : 'mm')
/** Neighbors from one subject in a list that some other order would have kept apart. */
const bunched = (xs: readonly string[]) => {
  const count = new Map<string, number>()
  for (const x of xs) count.set(x, (count.get(x) ?? 0) + 1)
  const most = Math.max(0, ...count.values()), forced = Math.max(0, 2 * most - xs.length - 1)
  return xs.filter((x, i) => i > 0 && x === xs[i - 1]).length - forced
}

/** What must hold on every day, whoever the learner is. */
function promises(days: MathDay[], len: number) {
  const inUse = (x: MathDay, id: string) => x.d.marks[id]?.placed !== undefined || x.d.marks[id]?.passed !== undefined || x.d.cards[id] !== undefined
  for (const x of days) {
    const at = `day ${x.day}: ${x.plan.line}`
    expect(x.placements.size, at).toBeLessThanOrEqual(1)
    expect(x.checksEnglish, at).toBeLessThanOrEqual(PER_PART)
    expect(x.startedEnglish.length, at).toBeLessThanOrEqual(1)
    expect(x.startedEnglish.length + x.startedMath.length + x.startedMental.length, at).toBeLessThanOrEqual(len === 10 ? 1 : 2)
    expect(x.learningEnglish, at).toBeLessThanOrEqual(MAX_LEARNING_ENGLISH + 1)
    expect(new Set(x.sentences).size, `${at}: a repeated sentence`).toBe(x.sentences.length)
    if (x.day > 0) {
      expect(x.plan.minutes, at).toBeLessThanOrEqual(len + 2)
      expect(x.ms, at).toBeLessThanOrEqual((len + 8) * 60_000)
    }
    for (const id of [...x.startedEnglish, ...x.placedEnglish]) for (const e of ENGLISH_GRAPH.prereqs.get(id)!) expect(inUse(x, e.id), `${at}: ${id} before ${e.id}`).toBe(true)
    // The deep parts, and the review's questions as planned, change subject wherever they can on a day with English.
    if (x.plan.blocks.some((b) => b.subject === ENGLISH)) {
      const deep = x.plan.blocks.filter((b) => DEEP.has(b.kind)).map(subjectIn)
      expect(bunched(deep), `${at}: ${deep}`).toBeLessThanOrEqual(0)
    }
    if (LATE(x.day) && x.day > 0) expect(x.ran.every((b) => b.kind === 'review'), at).toBe(true)
    if (LATE(x.day) || PAUSED(x.day) || x.plan.mode === 'catchup') {
      expect([...x.startedEnglish, ...x.startedMath, ...x.startedMental], at).toEqual([])
      expect(x.checksEnglish, at).toBe(0)
    }
  }
}

describe('months of sessions with English beside math, mental math and FTC', () => {
  const runs = new Map<string, Promise<MathDay[]>>()
  const run = (x: (typeof LEARNERS)[number], who = '') => {
    const key = `${x[0]} ${x[1]} ${who}`
    if (!runs.has(key)) runs.set(key, months(sch, x, true, who))
    return runs.get(key)!
  }
  for (const learner of LEARNERS) {
    const [len, gaps, ftc] = learner
    it(`${len} minutes a day, ${gaps * 100}% of skills missing${ftc ? ', with FTC' : ''}: within time, no growing backlog, and every subject moves`, { timeout: 240_000 }, async () => {
      const days = await run(learner)
      promises(days, len)
      // The check is done within five weeks, a few questions at a time, after math's.
      const done = days.find((x) => CHECKED.every((c) => x.d.marks[clusterMark(c.id)]?.placed !== undefined))!
      expect(done.day).toBeLessThanOrEqual(35)
      // Two questions a cluster, or one where the first is "I haven't learned this".
      const answers = done.d.checks.en, one = CHECKED.filter((c) => answers.find((a) => c.skills.includes(a.skill))!.never)
      expect(days.reduce((n, x) => n + x.checksEnglish, 0)).toBe(2 * CHECKED.length - one.length)
      // What's left over clears within a few sessions, and doesn't grow.
      // At ten minutes the fullest day turns on one unlucky review or two, so there three made-up learners are taken together for it, as for math alone (over eight of them it's 3, and 4 before strands 12 to 16 of math).
      const fullest = (xs: MathDay[]) => Math.max(...xs.filter((x) => x.plan.mode === 'normal').slice(-50).map((x) => x.left))
      const piles = await Promise.all((len === 10 && ftc ? ['', 'b', 'c'] : ['']).map(async (who) => fullest(await run(learner, who))))
      expect(piles.reduce((a, b) => a + b) / piles.length, piles.join()).toBeLessThanOrEqual(8)
      for (const [i, x] of days.entries()) if (x.plan.mode === 'normal' && x.leftEnglish > 0 && i + 6 < days.length) expect(days.slice(i + 1, i + 7).some((y) => y.leftEnglish === 0), `day ${x.day}`).toBe(true)
      // Every subject moves, English on fewer days than math.
      const with_ = (subject: string) => days.filter((x) => x.ran.some((b) => b.subject === subject && DEEP.has(b.kind) && b.kind !== 'rebuild')).length
      expect(with_(ENGLISH)).toBeLessThan(with_(MATH))
      // 36 of 56 skills placed or taught in these months while that was the map. Of 150, at least 60.
      expect(ENGLISH_ORDER.length - days.at(-1)!.freshEnglish).toBeGreaterThan(60)
      // Of the three strands there were when this was written: D and E wait for them, so counting all five would ask for more tricks in the same months.
      expect(days.at(-1)!.freshFirst).toBeLessThan(days[0].freshFirst * 0.6)
    })
  }

  it('settles into light upkeep for a learner who knows it all, and asks placed skills again now and then', { timeout: 120_000 }, async () => {
    // 120 days while there were 56 skills to show, and there are 150.
    const { days } = await simulateMath({ sch, days: 160, seed: 'knows', len: 10, english: true, light: (d) => d > 0 && LATE(d), paused: PAUSED, knows: new Set(MATH_ORDER), knowsEnglish: new Set(ENGLISH_ORDER) })
    promises(days, 10)
    expect(days.at(-1)!.freshEnglish).toBeLessThanOrEqual(2)
    // Lessons a slip in the opening questions brought on: 12 at most while there were 56 skills, and there are 150.
    expect(days.flatMap((x) => x.startedEnglish).length).toBeLessThanOrEqual(32)
    expect(ENGLISH_ORDER.filter((id) => days.at(-1)!.d.skills[id] !== undefined).length).toBeGreaterThan(30)
  })

  it('works without math, taking turns with mental math', { timeout: 120_000 }, async () => {
    const { days } = await simulateMath({ sch, days: 80, seed: 'no math', len: 10, light: (d) => d > 0 && LATE(d), paused: PAUSED, math: false, english: true, knowsEnglish: knowingEnglish('nm', 0.4) })
    promises(days, 10)
    expect(days.every((x) => x.checks === 0 && !x.ran.some((b) => b.subject === MATH))).toBe(true)
    expect(days.flatMap((x) => x.startedEnglish).length).toBeGreaterThan(8)
    expect(days.flatMap((x) => x.startedMental).length).toBeGreaterThan(8)
  })
})
