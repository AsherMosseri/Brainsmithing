// The planner's promises with math in the day, checked over made-up learners
// and, with months.ts, months of sessions.

import { beforeAll, describe, expect, it } from 'vitest'
import { studyDay } from '../../engine/day.ts'
import { empty, type Derived } from '../../engine/fold.ts'
import { createSchedulers, newCard, type Schedulers } from '../../engine/fsrs.ts'
import { rng } from '../../engine/rng.ts'
import { skillById } from '../../gen/math/index.ts'
import { ORDER } from '../mental/catalog.ts'
import { alternatives, planDay, type DayInput } from '../mental/plan.ts'
import { below, beyond, COURSE_KEY, isMath, MATH, MATH_GRAPH, MATH_ORDER, strandOf } from './catalog.ts'
import { PER_PART, strandMark } from './check.ts'
import { chooseMath, MAX_LEARNING_MATH, mathBeingLearned, newMath, STUCK_DAYS } from './plan.ts'
import { LATE, PAUSED, promises } from './months.ts'
import { knowing, simulateMath } from './sim-learner.ts'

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

  it('teaches nothing from a later class while a gap or a skill of the current one is ready, however little it builds on', () => {
    const place = (id: string) => below(skillById.get(id)!.course, 'geo') ?? 0
    // Adding matrices needs only negative numbers and like terms.
    const under = (ids: readonly string[]): string[] => ids.flatMap((id) => { const es = MATH_GRAPH.prereqs.get(id)!.map((e) => e.id); return [...es, ...under(es)] })
    const d = checked([...knowing('early matrices', 0.15), ...under(['ma.s16.06'])], 'geo')
    expect(newMath(d, today)).toContain('ma.s16.06')
    for (let day = 0; day < 40; day++) {
      const order = newMath(d, today + day), next = order[0]
      if (order.some((id) => place(id) >= 0)) expect(place(next), next).toBeGreaterThanOrEqual(0)
      d.marks[next] = { started: today + day, placed: today + day } as Marks
    }
    // With the current class done and gaps left, the next class has its turns, and the one after it waits.
    const done = checked([...MATH_ORDER.filter((id) => place(id) === 0 || MATH_GRAPH.depth.get(id)! < 3), ...under(['ma.s16.01', 'ma.s12.05', 'ma.s15.01', 'ma.s10.19'])], 'geo'), firsts: number[] = []
    for (let day = 0; day < 9; day++) { const next = newMath(done, today + day)[0]; firsts.push(place(next)); done.marks[next] = { started: today + day, placed: today + day } as Marks }
    expect(firsts.filter((n) => n > 0)).toHaveLength(6)
    expect(firsts.filter((n) => n === -1)).toHaveLength(3)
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

describe('months of sessions with math', () => {
  it('gets through the whole map for someone who never moves their class up, with geometry and the strands past it last, checked before it is taught', { timeout: 240_000 }, async () => {
    const { days } = await simulateMath({ sch, days: 830, seed: 'whole', len: 10, course: 'pre-alg', knows: knowing('whole', 0.3), skip: (d) => d % 7 === 6, light: (d) => d > 0 && LATE(d), paused: PAUSED })
    promises(days, 10)
    expect(days.at(-1)!.freshMath).toBe(0)
    expect(days.at(-1)!.leftMath).toBeLessThanOrEqual(3)
    const picture = days.flatMap((x) => x.startedMath).filter((id) => ['ma.s2.01', 'ma.s4.06', 'ma.s17.05', 'ma.s22.04'].includes(id))
    expect(picture.length).toBeGreaterThan(1)
    // Rational expressions, series and complex numbers are as far on as geometry, and open with it.
    const shapes = new Set(MATH_ORDER.map(strandOf).filter((s) => MATH_ORDER.every((id) => strandOf(id) !== s || beyond(id, 'pre-alg'))))
    expect([...shapes]).toEqual(['s14', 's15', 's16', 's17', 's18', 's19', 's20'])
    const isShape = (id: string) => shapes.has(strandOf(id))
    const first = days.findIndex((x) => x.startedMath.some(isShape)), checked = days.findIndex((x) => x.d.marks[strandMark('s17')]?.placed !== undefined)
    expect(checked).toBeGreaterThan(0)
    expect(first).toBeGreaterThan(checked)
    expect(days[checked].d.checks[MATH].some((a) => isShape(a.skill))).toBe(true)
    // All but a skill that's built on one of those itself, such as geometric probability on areas.
    const onShapes = (id: string): boolean => MATH_GRAPH.prereqs.get(id)!.some((e) => isShape(e.id) || onShapes(e.id)), others = MATH_ORDER.filter((id) => !isShape(id) && !onShapes(id))
    expect(others.length).toBeGreaterThan(140)
    expect(others.every((id) => days[first].d.marks[id]?.placed !== undefined || days[first].d.marks[id]?.passed !== undefined)).toBe(true)
  })

  it('settles into light upkeep for a learner who knows it all', { timeout: 120_000 }, async () => {
    // How much the check leaves open is luck, from five and a half months of light days to a year, over nine of them. So five learners are taken together, and the middle one is through. Its time grows with the skills there are: 200 days when there were 203, and 260 for 263.
    const lessons: string[] = [], left: number[] = []
    for (const who of ['', 'b', 'c', 'd', 'e']) {
      const { days } = await simulateMath({ sch, days: 260, seed: `knows${who}`, len: 10, light: (d) => d > 0 && LATE(d), paused: PAUSED, course: 'geo', knows: new Set(MATH_ORDER) })
      promises(days, 10)
      left.push(days.at(-1)!.freshMath)
      lessons.push(...days.flatMap((x) => x.startedMath))
      // Placed skills are asked again now and then, so a wrong placement turns up.
      const asked = new Set(days.flatMap((x) => MATH_ORDER.filter((id) => x.d.skills[id] !== undefined)))
      expect(asked.size).toBeGreaterThan(30)
    }
    expect([...left].sort((a, b) => a - b)[2], left.join()).toBe(0)
    // Few lessons: only for what the check left open, two quick questions not having placed it.
    // That's a fifth of the skills up to the class at most. Of the ones past it, 64 now and 11 when this was written, the check takes about half for not learned yet, and they get their lesson.
    const ahead = (id: string) => (below(skillById.get(id)!.course, 'geo') ?? 0) < 0, share = (is: boolean) => lessons.filter((id) => ahead(id) === is).length / 5 / MATH_ORDER.filter((id) => ahead(id) === is).length
    expect(share(false)).toBeLessThanOrEqual(0.2)
    expect(share(true)).toBeLessThanOrEqual(0.5)
  })
})
