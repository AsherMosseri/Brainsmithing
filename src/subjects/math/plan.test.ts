// The planner's promises with math in the day, checked over made-up learners
// and months of sessions.

import { beforeAll, describe, expect, it } from 'vitest'
import { studyDay } from '../../engine/day.ts'
import { empty, type Derived } from '../../engine/fold.ts'
import { createSchedulers, newCard, type Schedulers } from '../../engine/fsrs.ts'
import { rng } from '../../engine/rng.ts'
import { skillById } from '../../gen/math/index.ts'
import { ORDER } from '../mental/catalog.ts'
import { alternatives, planDay, type DayInput } from '../mental/plan.ts'
import { below, COURSE_KEY, isMath, MATH, MATH_GRAPH, MATH_ORDER, strandOf } from './catalog.ts'
import { PER_PART, strandMark } from './check.ts'
import { chooseMath, MAX_LEARNING_MATH, mathBeingLearned, newMath, STUCK_DAYS } from './plan.ts'
import { knowing, simulateMath, type MathDay } from './sim-learner.ts'

let sch: Schedulers
beforeAll(async () => { sch = await createSchedulers() })

const now = new Date(2027, 0, 11, 17), today = studyDay(now)
const card = () => newCard(sch, 'x', 'core', now)
type Marks = Derived['marks'][string]

/** A learner past the baseline and the math check: `known` math skills placed, every other one still to learn. */
function checked(known: readonly string[] = [], course?: string): Derived {
  const d = empty()
  for (const id of ORDER) { d.marks[id] = { placed: today - 9 } as Marks; d.skills[id] = { v: 0, n: 5, attempts: 5, times: [3000], last3: [], lastT: now.getTime() - 86_400_000 } as unknown as Derived['skills'][string] }
  for (const s of new Set(MATH_ORDER.map(strandOf))) d.marks[strandMark(s)] = { placed: today - 5 } as Marks
  for (const id of known) d.marks[id] = { placed: today - 5 } as Marks
  if (course) d.settings[COURSE_KEY] = { val: course, t: 1, w: 'waaaaa' } as Derived['settings'][string]
  return d
}
const plan = (d: Derived, o: Partial<DayInput> = {}) => planDay({ d, now, len: 10, light: false, paused: false, sch, math: true, ...o }, rng('p'))
const isMathBlock = (b: { subject?: string; slots: { tech: string }[] }) => b.subject === MATH || b.slots.some((x) => isMath(x.tech))

describe('what math asks of a day', () => {
  it('is nothing on the first day, after bedtime, or with math off', () => {
    expect(plan(empty()).blocks.some(isMathBlock)).toBe(false)
    expect(plan(checked(), { light: true }).blocks.some(isMathBlock)).toBe(false)
    expect(plan(checked(), { math: false }).blocks.some(isMathBlock)).toBe(false)
    expect(plan(checked(), { math: undefined }).blocks.some(isMathBlock)).toBe(false)
  })

  it('opens with a part of the check, one uncounted question in it, and nothing else placed that day', () => {
    const d = checked()
    for (const s of new Set(MATH_ORDER.map(strandOf))) delete d.marks[strandMark(s)]
    // A trick the warm-up would otherwise ask two placing questions on.
    d.marks[ORDER.at(-1)!] = {} as Marks
    delete d.skills[ORDER.at(-1)!]
    for (const len of [10, 20, 30] as const) {
      const p = plan(d, { len }), check = p.blocks.find((b) => b.kind === 'check')!
      expect(check.slots.length).toBeLessThanOrEqual(PER_PART)
      expect(check.slots.filter((x) => x.role === 'calib')).toHaveLength(1)
      expect(p.blocks.flatMap((b) => b.slots).some((x) => x.role === 'probe')).toBe(false)
      expect(p.line).toContain('math check')
      expect(alternatives(check, d, now, rng('a'))).toEqual([])
    }
    expect(plan(d, { paused: true }).blocks.some(isMathBlock)).toBe(false)
  })

  it('starts nothing new on Pause (wind-down uses it too)', () => {
    expect(chooseMath(checked(), today, { paused: true, catchup: false })).toBeNull()
    expect(chooseMath(checked(), today, { paused: false, catchup: true })).toBeNull()
    expect(chooseMath(checked(), today, { paused: false, catchup: false })).toMatchObject({ continuing: false })
  })

  it('teaches a skill only once everything it builds on is known or being learned', () => {
    for (let s = 0; s < 40; s++) {
      const known = [...knowing(`ready${s}`, 0.3)], d = checked(known)
      for (const id of newMath(d, today)) for (const e of MATH_GRAPH.prereqs.get(id)!) expect(known).toContain(e.id)
    }
  })

  it('fills gaps first: skills from classes before the current one, two for each newer one', () => {
    const courses = [...new Set(MATH_ORDER.map((id) => skillById.get(id)!.course))]
    const gap = (d: Derived, now: 'alg1' | 'pre-alg', id: string) => { void d; return (below(skillById.get(id)!.course, now) ?? 0) > 0 }
    const known = MATH_ORDER.filter((id) => MATH_GRAPH.depth.get(id)! < 2)
    const d = checked(known, 'alg1'), order = newMath(d, today)
    // Every gap that's ready comes before everything that isn't one.
    const kinds = order.map((id) => gap(d, 'alg1', id))
    expect(kinds).toEqual([...kinds].sort((a, b) => Number(b) - Number(a)))
    if (courses.length > 1 && kinds.includes(true) && kinds.includes(false)) {
      // After two gaps in a row, one from the current class.
      const two = order.filter((id) => gap(d, 'alg1', id)).slice(0, 2)
      two.forEach((id, i) => { d.marks[id] = { placed: today - 1, started: today - 2 + i } as Marks })
      expect(gap(d, 'alg1', newMath(d, today)[0])).toBe(false)
    }
  })

  it('teaches the current class before later ones, and statistics beside it', () => {
    const known = MATH_ORDER.filter((id) => ['pre-alg'].includes(skillById.get(id)!.course))
    const place = (id: string) => below(skillById.get(id)!.course, 'alg1') ?? 0
    const order = newMath(checked(known, 'alg1'), today).map(place)
    expect(new Set(order).size).toBeGreaterThan(1)
    expect(order).toEqual([...order].sort((a, b) => b - a))
  })

  it('takes one new skill a day, three being learned at most, and lets a stuck lesson wait its turn', () => {
    const d = checked(MATH_ORDER.filter((id) => MATH_GRAPH.depth.get(id)! < 2)), [a, b, c] = newMath(d, today)
    expect(c).toBeDefined()
    d.marks[a] = { started: today } as Marks
    expect(chooseMath(d, today, { paused: false, catchup: false })).toEqual({ skill: a, continuing: true })
    // Passed today: nothing else new until tomorrow.
    d.marks[a] = { started: today, passed: today } as Marks
    d.cards[a] = card()
    expect(chooseMath(d, today, { paused: false, catchup: false })).toBeNull()
    for (const [i, id] of [a, b, c].entries()) { d.marks[id] = { started: today - 6 + i, passed: today - 6 + i } as Marks; d.cards[id] = card() }
    expect(MAX_LEARNING_MATH).toBe(3)
    expect(chooseMath(d, today, { paused: false, catchup: false })).toBeNull()
    // One lesson not passed for days, and room for another: they alternate.
    for (const id of [b, c]) { delete d.marks[id]; delete d.cards[id] }
    delete d.cards[a]
    d.marks[a] = { started: today - STUCK_DAYS } as Marks
    const picks = [0, 1].map((n) => chooseMath(d, today + n, { paused: false, catchup: false }))
    expect(picks.map((p) => p!.continuing).sort()).toEqual([false, true])
  })

  it('frees a place when a skill comes back right on its own or through one built on it, not before', () => {
    const id = 'ma.s1.08', d = checked()
    const at = (lastDay: number, hist: [number, number][]) => { d.cards[id] = { ...card(), lastDay }; d.hist[id] = hist.map(([day, g]) => ({ day, g })) as Derived['hist'][string]; return mathBeingLearned(d, id, today) }
    d.marks[id] = { started: today - 9, passed: today - 9 } as Marks
    expect(at(today - 9, [[today - 9, 3]])).toBe(true)
    // Credit for a harder skill reviewed it four days on.
    expect(at(today - 5, [[today - 9, 3]])).toBe(false)
    // Then a miss of its own: being learned again.
    expect(at(today - 2, [[today - 9, 3], [today - 2, 1]])).toBe(true)
    expect(at(today - 1, [[today - 9, 3], [today - 2, 1], [today - 1, 3]])).toBe(false)
  })

  it('offers another skill or mental math in place of a new lesson, without opening questions', () => {
    const p = plan(checked()), b = p.blocks.find((x) => x.subject === MATH)!
    expect(b.kind).toBe('lesson')
    const alts = alternatives(b, checked(), now, rng('a'))
    expect(alts[0].label).toMatch(/^Learn .* instead$/)
    expect(alts[0].block.tech).not.toBe(b.tech)
    expect(alts[0].block.slots[0].role).toBe('explain')
    expect(alts[1]).toMatchObject({ label: 'Mental-math practice instead', block: { kind: 'practice' } })
  })
})

const DAY_OFF = (day: number) => day % 7 === 6 || (day >= 60 && day < 67) || (day >= 120 && day < 134)
const LATE = (day: number) => day % 17 === 9
const PAUSED = (day: number) => day >= 90 && day < 95

/** What must hold on every day, whoever the learner is. */
function promises(days: MathDay[], len: number) {
  const known = (x: MathDay, id: string) => x.d.marks[id]?.placed !== undefined || x.d.marks[id]?.passed !== undefined || x.d.cards[id] !== undefined
  for (const x of days) {
    const at = `day ${x.day}: ${x.plan.line}`
    expect(x.placements.size, at).toBeLessThanOrEqual(1)
    expect(x.checks, at).toBeLessThanOrEqual(PER_PART)
    expect(x.startedMath.length, at).toBeLessThanOrEqual(1)
    expect(x.startedMental.length, at).toBeLessThanOrEqual(1)
    expect(x.learningMath, at).toBeLessThanOrEqual(MAX_LEARNING_MATH + 1)
    expect(new Set(x.prompts).size, `${at}: a repeated problem`).toBe(x.prompts.length)
    expect(new Set(x.frames).size, `${at}: a repeated story`).toBe(x.frames.length)
    // The plan says no more than the length chosen; the first day is the baseline, as before math.
    if (x.day > 0) {
      expect(x.plan.minutes, at).toBeLessThanOrEqual(len + 2)
      expect(x.ms, at).toBeLessThanOrEqual((len + 10) * 60_000)
    }
    for (const id of [...x.startedMath, ...x.placedMath]) for (const e of MATH_GRAPH.prereqs.get(id)!) expect(known(x, e.id), `${at}: ${id} before ${e.id}`).toBe(true)
    if (LATE(x.day) && x.day > 0) {
      expect(x.plan.mode, at).toBe('light')
      expect(x.ran.every((b) => b.kind === 'review'), at).toBe(true)
    }
    if (LATE(x.day) || PAUSED(x.day) || x.plan.mode === 'catchup') {
      expect([...x.startedMath, ...x.startedMental], at).toEqual([])
      expect(x.checks, at).toBe(0)
    }
  }
  // Eight minutes over takes a lesson of long problems, most of them missed, with more to ask again at the end. That's about one day in 13,000.
  expect(days.filter((x) => x.day > 0 && x.ms > (len + 8) * 60_000).map((x) => x.day).length, 'days over eight minutes long').toBeLessThanOrEqual(1)
}

describe('months of sessions with math', () => {
  // How long the whole map of 203 skills takes at one new skill a day at most, with lessons taking turns with mental math,
  // two weeks and a week off, and every seventh day: for someone who knows most of it, and for three who start with next to none.
  for (const [len, gaps, ftc, course, span] of [[10, 0.03, false, 'alg1', 360], [10, 0.6, true, undefined, 840], [20, 0.25, true, 'geo', 680], [30, 1, false, undefined, 650]] as const) {
    it(`${len} minutes a day, ${gaps * 100}% of skills missing${ftc ? ', with FTC' : ''}: within time, no growing backlog, and both subjects move`, { timeout: 240_000 }, async () => {
      const piles: { early: number; late: number }[] = []
      // The fullest day of a few months turns on one unlucky review or two, so where the days are fullest three made-up learners are taken together for it. Each keeps every other promise.
      for (const who of len === 10 && ftc ? ['', 'b', 'c'] : ['']) piles.push(await months(who))
      // The pile is no bigger late than early.
      const usual = (when: 'early' | 'late') => piles.reduce((s, x) => s + x[when], 0) / piles.length
      expect(usual('late'), JSON.stringify(piles)).toBeLessThanOrEqual(Math.max(8, usual('early')))
    })
    const months = async (who: string) => {
      const { days } = await simulateMath({ sch, days: span, seed: `months${len}${gaps}${who}`, len, ftc, course, knows: knowing(`g${gaps}${who}`, gaps), skip: DAY_OFF, light: (d) => d > 0 && LATE(d), paused: PAUSED })
      promises(days, len)
      // The check starts the first full session after the baseline and is done within a week.
      expect(days[1].checks).toBeGreaterThan(0)
      const done = days.find((x) => x.d.marks[strandMark('s1')]?.placed !== undefined)!
      expect(done.day).toBeLessThanOrEqual(7)
      // What's left over clears within a few sessions.
      const normal = days.filter((x) => x.plan.mode === 'normal')
      const most = (a: number, b: number) => Math.max(0, ...normal.filter((x) => x.day >= a && x.day < b).map((x) => x.left))
      expect(days.at(-1)!.leftMath).toBeLessThanOrEqual(3)
      for (const [i, x] of days.entries()) if (x.plan.mode === 'normal' && x.leftMath > 0 && i + 6 < days.length) expect(days.slice(i + 1, i + 7).some((y) => y.leftMath === 0), `day ${x.day}`).toBe(true)
      // Neither subject stalls: every math skill taught or known within the span, with no 20 sessions (three weeks and a bit) without a new one, breaks and the catching up after them included; and new tricks all along.
      expect(days.at(-1)!.freshMath, 'math skills never reached').toBe(0)
      for (const [i, x] of days.entries()) { const later = days[i + 20]; if (i > 5 && x.freshMath > 3 && later) expect(later.freshMath, `day ${x.day} to ${later.day}`).toBeLessThan(x.freshMath) }
      const tricks = days.map((x) => x.freshMental)
      expect(tricks.at(-1)!).toBeLessThan(tricks[0] * 0.4)
      // Stories are part of it, and over the months one skill's come from many frames.
      const told = new Set(days.flatMap((x) => x.frames))
      expect(told.size, 'different stories').toBeGreaterThan(60)
      expect(Math.max(...MATH_ORDER.map((id) => [...told].filter((f) => f.startsWith(`${id}#`)).length)), 'frames of one skill').toBeGreaterThan(12)
      const mathDays = days.filter((x) => x.day > 0 && x.day < 60 && x.ran.some((b) => b.subject === MATH)).length
      const trickDays = days.filter((x) => x.day < 60 && x.startedMental.length).length
      expect(mathDays).toBeGreaterThan(12)
      expect(trickDays).toBeGreaterThan(3)
      return { early: most(0, 60), late: most(span - 70, span) }
    }
  }

  it('gets through the whole map for someone who never moves their class up, with geometry last, checked before it is taught', { timeout: 240_000 }, async () => {
    const { days } = await simulateMath({ sch, days: 640, seed: 'whole', len: 10, course: 'pre-alg', knows: knowing('whole', 0.3), skip: (d) => d % 7 === 6, light: (d) => d > 0 && LATE(d), paused: PAUSED })
    promises(days, 10)
    expect(days.at(-1)!.freshMath).toBe(0)
    expect(days.at(-1)!.leftMath).toBeLessThanOrEqual(3)
    const picture = days.flatMap((x) => x.startedMath).filter((id) => ['ma.s2.01', 'ma.s4.06', 'ma.s17.05', 'ma.s22.04'].includes(id))
    expect(picture.length).toBeGreaterThan(1)
    const shapes = new Set(['s17', 's18', 's19', 's20']), isShape = (id: string) => shapes.has(strandOf(id))
    const first = days.findIndex((x) => x.startedMath.some(isShape)), checked = days.findIndex((x) => x.d.marks[strandMark('s17')]?.placed !== undefined)
    expect(checked).toBeGreaterThan(0)
    expect(first).toBeGreaterThan(checked)
    expect(days[checked].d.checks[MATH].some((a) => isShape(a.skill))).toBe(true)
    // All but a skill that's built on geometry itself, such as geometric probability on areas.
    const onShapes = (id: string): boolean => MATH_GRAPH.prereqs.get(id)!.some((e) => isShape(e.id) || onShapes(e.id)), others = MATH_ORDER.filter((id) => !isShape(id) && !onShapes(id))
    expect(others.length).toBeGreaterThan(140)
    expect(others.every((id) => days[first].d.marks[id]?.placed !== undefined || days[first].d.marks[id]?.passed !== undefined)).toBe(true)
  })

  it('settles into light upkeep for a learner who knows it all', { timeout: 120_000 }, async () => {
    // How much the check leaves open is luck, from two months of light days to five. So five learners are taken together, and the middle one is through.
    const lessons: number[] = [], left: number[] = []
    for (const who of ['', 'b', 'c', 'd', 'e']) {
      const { days } = await simulateMath({ sch, days: 130, seed: `knows${who}`, len: 10, light: (d) => d > 0 && LATE(d), paused: PAUSED, course: 'geo', knows: new Set(MATH_ORDER) })
      promises(days, 10)
      left.push(days.at(-1)!.freshMath)
      lessons.push(days.flatMap((x) => x.startedMath).length)
      // Placed skills are asked again now and then, so a wrong placement turns up.
      const asked = new Set(days.flatMap((x) => MATH_ORDER.filter((id) => x.d.skills[id] !== undefined)))
      expect(asked.size).toBeGreaterThan(30)
    }
    expect([...left].sort((a, b) => a - b)[2], left.join()).toBe(0)
    // Few lessons: only for what the check left open, two quick questions not having placed it.
    expect(lessons.reduce((a, b) => a + b) / 5, lessons.join()).toBeLessThanOrEqual(0.2 * MATH_ORDER.length)
  })
})
