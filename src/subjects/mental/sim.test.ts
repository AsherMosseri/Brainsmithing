// Property test: weeks of daily sessions with a simulated learner who is
// sometimes wrong, checked against the planner's promises.

import { beforeAll, describe, expect, it } from 'vitest'
import { studyDay } from '../../engine/day.ts'
import { empty, foldInto, type Derived } from '../../engine/fold.ts'
import { createSchedulers, isDue, reviewedToday, type Schedulers } from '../../engine/fsrs.ts'
import { rng } from '../../engine/rng.ts'
import type { NewEv, Stored } from '../../sync/events.ts'
import { eventId, nextTime } from '../../sync/ids.ts'
import { GRAPH } from '../graph.ts'
import { BASELINE, beingLearned, needsPractice, ORDER, statusOf } from './catalog.ts'
import { answerText } from './items.ts'
import { itemSeconds, LIGHT_MINUTES, MAX_LEARNING, MINUTES, planDay, type Length } from './plan.ts'
import { MentalSession } from './runner.ts'
import { OPTIONAL } from '../../gen/mental/late.ts'
import '../../gen/mental/load-now.ts'

let sch: Schedulers
beforeAll(async () => { sch = await createSchedulers() })

const DAY = 86_400_000
const start = new Date(2026, 11, 7, 17).getTime()
/** Strands D and E come after the first three (decision 365). */
const isLaterStrand = (id: string) => id[3] > 'c'

interface DayLog { day: number; mode: string; kinds: string[]; planned: number; cap: number; ms: number; budgetMs: number; learning: number; started: number; maxOverdue: number; left: number; cards: number; fresh: number; freshA: number; freshLater: number; early: string[]; probes: string[]; lessons: string[]; needs: boolean; practiceS: number }

interface SimOpts {
  len?: Length
  /** How often a trick not taught yet is right: 0.6 in the baseline and 0.8 after it, unless set. */
  fresh?: (tech: string) => number
  /** Days the session starts after bedtime (light review only). */
  light?: (day: number) => boolean
}

async function simulate(days: number, skip: (day: number) => boolean, seed: string, opts: SimOpts = {}): Promise<DayLog[]> {
  const len = opts.len ?? 10
  const learner = rng(`learner:${seed}`)
  // Folded in place, answer by answer: nothing here keeps an older day's state.
  const d: Derived = empty()
  let seq = 0, lastT = 0
  const logs: DayLog[] = []
  for (let day = 0; day < days; day++) {
    if (skip(day)) continue
    let clock = start + day * DAY
    const today = studyDay(new Date(clock))
    const overdue = Object.values(d.cards).filter((c) => isDue(c, today)).map((c) => today - c.dueDay)
    const light = opts.light?.(day) ?? false
    const plan = planDay({ d, now: new Date(clock), len, light, paused: false, sch }, rng(`${seed}:${day}`))
    const secs = itemSeconds(d)
    const needs = needsPractice(d, today)
    // Optional tricks a plan checks or teaches while another of their strand isn't known.
    const early = plan.blocks.flatMap((b) => b.slots).filter((x) => (x.role === 'probe' || x.role === 'explain') && OPTIONAL.has(x.tech) && d.marks[x.tech]?.started === undefined)
      .map((x) => x.tech).filter((id) => ORDER.some((x) => x.slice(0, 4) === id.slice(0, 4) && !OPTIONAL.has(x) && statusOf(d, x, today) !== 'known'))
    const startedBefore = ORDER.filter((id) => d.marks[id]?.started === today).length
    const record = async (ev: NewEv): Promise<Stored> => {
      const t = nextTime(clock, lastT); lastT = t
      const s = { ...ev, t, id: eventId('waaaaa', seq++) } as Stored
      foldInto(d, sch, [s], GRAPH)
      return s
    }
    const run = new MentalSession({ sch, derived: d, record, current: () => d, now: () => clock, seed: `${seed}:${day}`, copyMs: 2000 }, plan)
    const t0 = clock
    let v = await run.start()
    for (let guard = 0; guard < 400 && v.type !== 'done'; guard++) {
      if (v.type === 'item') {
        const st = statusOf(run.derived, v.served.skill, today)
        const role = v.served.slot.role
        const p = opts.fresh && (role === 'baseline' || role === 'probe') ? opts.fresh(v.served.skill) : role === 'baseline' ? 0.6 : st === 'known' ? 0.92 : st === 'learning' ? 0.85 : 0.8
        const ok = learner.next() < p
        const ms = 2500 + Math.floor(learner.next() * 4000)
        clock += ms
        const resp = ok ? answerText(v.served.problem) : v.served.problem.answer.kind === 'yesno' ? (answerText(v.served.problem) === 'yes' ? 'no' : 'yes') : '999999'
        await run.answer(resp, ms, { visible: true })
        clock += 4000
        v = await run.next()
      } else if (v.type === 'explain') { clock += 20_000; v = await run.next() }
      else if (v.type === 'block-end') v = await run.rate()
    }
    expect(v.type).toBe('done')
    logs.push({
      day, mode: plan.mode, kinds: plan.blocks.map((b) => b.kind), planned: plan.planned,
      // The review cap as planned (from the seconds per item before the session).
      cap: Math.floor(((light ? LIGHT_MINUTES : MINUTES[len].review) * 60) / secs),
      ms: clock - t0,
      budgetMs: plan.blocks.reduce((s, b) => s + (b.budgetS ?? 0), 0) * 1000,
      // Tricks being learned (a placed trick that lapses into a card is a review, not new learning).
      learning: ORDER.filter((id) => beingLearned(d, id, today)).length,
      started: ORDER.filter((id) => d.marks[id]?.started === today).length - startedBefore,
      maxOverdue: overdue.length ? Math.max(...overdue) : 0,
      // Due cards the session's review cap left for another day.
      left: Object.values(d.cards).filter((c) => isDue(c, today) && !reviewedToday(c, today)).length,
      cards: Object.keys(d.cards).length,
      // Tricks never placed or started: in the first three strands, in strand A, and in strands D and E, whose
      // optional ones aren't counted, since they wait for a day when all the rest are known.
      fresh: ORDER.filter((id) => !isLaterStrand(id) && statusOf(d, id, today) === 'new').length,
      freshLater: ORDER.filter((id) => isLaterStrand(id) && !OPTIONAL.has(id) && statusOf(d, id, today) === 'new').length,
      early,
      freshA: BASELINE.filter((id) => statusOf(d, id, today) === 'new').length,
      probes: plan.blocks.flatMap((b) => b.slots.filter((x) => x.role === 'probe').map((x) => x.tech)),
      lessons: plan.blocks.flatMap((b) => (b.kind === 'lesson' && b.tech ? [b.tech] : [])),
      needs,
      practiceS: plan.blocks.filter((b) => b.kind === 'practice').reduce((s, b) => s + (b.budgetS ?? 0), 0),
    })
  }
  return logs
}

describe('six weeks of sessions', () => {
  it('keeps the planner’s promises with daily practice and one 5-day gap', { timeout: 120_000 }, async () => {
    const logs = await simulate(42, (day) => day >= 20 && day < 25, 'sim1')
    for (const l of logs) {
      expect(l.learning, `day ${l.day}`).toBeLessThanOrEqual(MAX_LEARNING)
      expect(l.started, `day ${l.day}`).toBeLessThanOrEqual(1)
      if (l.mode === 'normal' || l.mode === 'catchup') expect(l.planned, `day ${l.day}`).toBeLessThanOrEqual(l.cap)
    }
    expect(logs.find((l) => l.day === 25)!.mode).toBe('catchup')
    // With daily sessions, nothing waits long (outside the days right after the gap).
    for (const l of logs.filter((x) => x.day < 20 || x.day > 28)) expect(l.maxOverdue, `day ${l.day}`).toBeLessThanOrEqual(2)
    // The tricks keep coming.
    const started = logs.reduce((s, l) => s + l.started, 0)
    expect(started).toBeGreaterThanOrEqual(5)
    // Sessions (after the first, which has the baseline) stay near their planned length.
    for (const l of logs.slice(1)) if (l.budgetMs > 0) expect(l.ms, `day ${l.day}`).toBeLessThanOrEqual(l.budgetMs + 8 * 60_000)
  })
})

describe('strands B to E in the simulation', () => {
  const isLater = (id: string) => !BASELINE.includes(id)
  const first = (logs: DayLog[], key: 'probes' | 'lessons', strand: 'b' | 'c' | 'd' | 'e' = 'b') => logs.find((l) => l[key].some((id) => id.startsWith(`mm.${strand}`)))?.day
  /** The longest run of days between one trick being placed or started and the next, until none is left. */
  const longestWait = (logs: DayLog[]) => {
    let since = 0, worst = 0, fresh = ORDER.length
    for (const l of logs) if (l.fresh + l.freshLater < fresh) { worst = Math.max(worst, l.day - since); since = l.day; fresh = l.fresh + l.freshLater }
    return worst
  }
  /** Nothing of strands D and E is checked or taught while one of the first three strands' tricks is left, and no optional one too soon. */
  const inTurn = (logs: DayLog[]) => {
    for (const [i, l] of logs.entries()) {
      if (i && logs[i - 1].fresh > 0) expect([...l.probes, ...l.lessons].filter(isLaterStrand), `day ${l.day}`).toEqual([])
      expect(l.early, `day ${l.day}`).toEqual([])
    }
  }

  it('begins the session after strand A is known: B1 is checked on day 1, taught on day 2, strand C joins within a month, all 36 follow, then strands D and E', { timeout: 120_000 }, async () => {
    const logs = await simulate(300, (day) => day % 7 === 6, 'a-known', { fresh: (id) => (isLater(id) ? 0.1 : 1) })
    expect(logs[0].freshA).toBe(0)
    expect(logs[0].probes).toEqual([])
    expect(first(logs, 'probes')).toBe(1)
    expect(first(logs, 'lessons')).toBe(2)
    expect(first(logs, 'lessons', 'c')).toBeLessThanOrEqual(30)
    // The 36 take no longer than they did with three strands, and the rest four to five months more.
    expect(logs.findLast((l) => l.day < 180)!.fresh).toBe(0)
    expect(logs.at(-1)!.freshLater).toBe(0)
    expect(longestWait(logs)).toBeLessThanOrEqual(21)
    inTurn(logs)
    // Side by side: strand E doesn't wait for the end of strand D.
    expect(first(logs, 'lessons', 'e')! - first(logs, 'lessons', 'd')!).toBeLessThanOrEqual(21)
  })

  it('gets a learner who places next to nothing through all five strands, three side by side and then two, without a stall', { timeout: 120_000 }, async () => {
    const logs = await simulate(340, (day) => day % 7 === 6, 'from-nothing', { fresh: () => 0.1 })
    expect(first(logs, 'lessons')).toBeLessThanOrEqual(7)
    expect(first(logs, 'lessons', 'c')).toBeLessThanOrEqual(45)
    expect(logs.findLast((l) => l.day < 240)!.fresh).toBe(0)
    expect(logs.at(-1)!.freshLater).toBe(0)
    inTurn(logs)
    expect(longestWait(logs)).toBeLessThanOrEqual(21)
    for (const l of logs) {
      expect(l.learning, `day ${l.day}`).toBeLessThanOrEqual(MAX_LEARNING)
      expect(l.started, `day ${l.day}`).toBeLessThanOrEqual(1)
    }
  })
})

describe('a year of sessions', () => {
  it('never lets the backlog grow, and catch-up clears a two-week break', { timeout: 120_000 }, async () => {
    // Six days a week, plus a two-week break in the middle of the year.
    const BREAK = [196, 210]
    const logs = await simulate(365, (day) => day % 7 === 6 || (day >= BREAK[0] && day < BREAK[1]), 'year1')
    // Overflow (due cards a session's cap left over) clears within 2 sessions, outside catch-up.
    for (const [i, l] of logs.entries()) {
      if (l.mode !== 'normal' || l.left === 0) continue
      expect(logs.slice(i + 1, i + 3).some((x) => x.left === 0), `day ${l.day}`).toBe(true)
    }
    // The backlog doesn't grow: the second half of the year leaves no more over than the first.
    const half = (a: number, b: number) => Math.max(0, ...logs.filter((l) => l.day >= a && l.day < b && l.mode === 'normal').map((l) => l.left))
    expect(half(182, 365)).toBeLessThanOrEqual(Math.max(2, half(0, 182)))
    // Catch-up after the break ends within 9 sessions (the load simulation's 8 to 9 for two weeks).
    const after = logs.filter((l) => l.day >= BREAK[1])
    expect(after.findIndex((l) => l.mode === 'normal')).toBeLessThanOrEqual(9)
    // Every trick of the first three strands is placed or started within 4 months, as before there were five, and of all five within 6.
    expect(logs.find((l) => l.day >= 120)!.fresh).toBe(0)
    expect(logs.find((l) => l.day >= 180)!.freshLater).toBe(0)
    // No practice block when nothing needs practice (decision 49).
    for (const l of logs) if (!l.needs) expect(l.practiceS, `day ${l.day}`).toBe(0)
  })
})

describe('two years of sessions at each length', () => {
  // Six days a week, a week off in month 7 and two weeks off in month 16, and
  // now and then a session after bedtime (light review only).
  const BREAKS = [[200, 207], [480, 494]]
  const off = (day: number) => day % 7 === 6 || BREAKS.some(([a, b]) => day >= a && day < b)
  const late = (day: number) => day % 13 === 5

  for (const len of [10, 20, 30] as const) {
    it(`${len}-minute sessions keep the planner’s promises at months 1, 3, 12 and 24`, { timeout: 120_000 }, async () => {
      const logs = await simulate(730, off, `two-years:${len}`, { len, light: late })
      for (const l of logs) {
        expect(l.learning, `day ${l.day}`).toBeLessThanOrEqual(MAX_LEARNING)
        expect(l.started, `day ${l.day}`).toBeLessThanOrEqual(1)
        expect(l.planned, `day ${l.day}`).toBeLessThanOrEqual(l.cap)
        if (late(l.day)) {
          // After bedtime: reviews only, nothing new, about 10 minutes at most.
          expect(l.mode, `day ${l.day}`).toBe('light')
          expect(l.kinds.every((k) => k === 'review'), `day ${l.day}`).toBe(true)
          expect(l.started, `day ${l.day}`).toBe(0)
          expect(l.ms, `day ${l.day}`).toBeLessThanOrEqual((LIGHT_MINUTES + 1) * 60_000)
        } else if (l.day > 0 && l.budgetMs > 0) expect(l.ms, `day ${l.day}`).toBeLessThanOrEqual(l.budgetMs + 8 * 60_000)
      }
      for (const month of [1, 3, 12, 24]) {
        const window = logs.filter((l) => l.day >= (month - 1) * 30 && l.day < month * 30)
        expect(window.length, `month ${month}`).toBeGreaterThan(20)
        // Carried-over overflow clears within about 2 sessions (outside catch-up).
        for (const l of window) {
          if (l.mode !== 'normal' || l.left === 0) continue
          const i = logs.indexOf(l)
          expect(logs.slice(i + 1, i + 3).some((x) => x.left === 0), `month ${month}, day ${l.day}`).toBe(true)
        }
        // The backlog doesn't grow week over week.
        const weekly = [0, 1, 2, 3].map((w) => Math.max(0, ...window.filter((l) => l.mode === 'normal' && Math.floor((l.day - (month - 1) * 30) / 7) === w).map((l) => l.left)))
        for (let w = 1; w < weekly.length; w++) expect(weekly[w], `month ${month}, week ${w + 1}: ${weekly.join(', ')}`).toBeLessThanOrEqual(Math.max(2, weekly[w - 1]))
      }
      // Catch-up after each break ends within 9 sessions (the load simulation's 6 for a week, 8 to 9 for two).
      for (const [, end] of BREAKS) {
        const after = logs.filter((l) => l.day >= end && l.mode !== 'light')
        expect(after.findIndex((l) => l.mode === 'normal'), `after day ${end}`).toBeLessThanOrEqual(9)
      }
      // Every trick of the first three strands is placed or started within 4 months, as before there were five, and of all five within 6.
      expect(logs.find((l) => l.day >= 120)!.fresh).toBe(0)
      expect(logs.find((l) => l.day >= 180)!.freshLater).toBe(0)
      expect(logs.flatMap((l) => l.early)).toEqual([])
    })
  }
})

