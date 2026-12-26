// Months of made-up days with math in them, and what must hold on every one.
// Test code only: months-ten.test.ts, months-ftc.test.ts, months-more.test.ts and plan.test.ts run
// it, a learner at a time, so that no more than one's days are in memory.

import { beforeAll, describe, expect, it } from 'vitest'
import { createSchedulers, type Schedulers } from '../../engine/fsrs.ts'
import { MATH, MATH_GRAPH, MATH_ORDER } from './catalog.ts'
import { PER_PART, strandMark } from './check.ts'
import { MAX_LEARNING_MATH } from './plan.ts'
import { knowing, simulateMath, type MathDay } from './sim-learner.ts'

export const DAY_OFF = (day: number) => day % 7 === 6 || (day >= 60 && day < 67) || (day >= 120 && day < 134)
export const LATE = (day: number) => day % 17 === 9
export const PAUSED = (day: number) => day >= 90 && day < 95

/** What must hold on every day, whoever the learner is. */
export function promises(days: MathDay[], len: number) {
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

/**
 * Minutes a day, the share of skills missing, FTC, the class, and how long the
 * whole map of 342 skills takes at one new skill a day at most, with lessons
 * taking turns with mental math, two weeks and a week off, and every seventh
 * day: for someone who knows most of it, and for three who start with next to
 * none. The spans grow with the map. Split over three files, since together they take minutes.
 */
const LEARNERS = { ten: [[10, 0.03, false, 'alg1', 727]], ftc: [[10, 0.6, true, undefined, 1403]], more: [[20, 0.25, true, 'geo', 1147], [30, 1, false, undefined, 1096]] } as const

export function monthsOf(which: keyof typeof LEARNERS): void {
  let sch: Schedulers
  beforeAll(async () => { sch = await createSchedulers() })
  for (const [len, gaps, ftc, course, span] of LEARNERS[which]) describe('months of sessions with math', () => {
    it(`${len} minutes a day, ${gaps * 100}% of skills missing${ftc ? ', with FTC' : ''}: within time, no growing backlog, and both subjects move`, { timeout: 240_000 }, async () => {
      const piles: { early: number; late: number }[] = []
      // The fullest day of a few months turns on one unlucky review or two, so where the days are fullest five made-up learners are taken together for it. Over twenty it's 6.5 late and 5.9 early, and three of them could pass 8 by luck. Each keeps every other promise.
      for (const who of len === 10 && ftc ? ['', 'b', 'c', 'd', 'e'] : ['']) piles.push(await months(who))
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
  })
}
