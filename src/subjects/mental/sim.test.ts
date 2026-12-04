// Property test: weeks of daily sessions with a simulated learner who is
// sometimes wrong, checked against the planner's promises.

import { beforeAll, describe, expect, it } from 'vitest'
import { studyDay } from '../../engine/day.ts'
import { empty, type Derived } from '../../engine/fold.ts'
import { createSchedulers, isDue, reviewedToday, type Schedulers } from '../../engine/fsrs.ts'
import { rng } from '../../engine/rng.ts'
import type { NewEv, Stored } from '../../sync/events.ts'
import { eventId, nextTime } from '../../sync/ids.ts'
import { beingLearned, needsPractice, ORDER, statusOf } from './catalog.ts'
import { answerText } from './items.ts'
import { itemSeconds, MAX_LEARNING, MINUTES, planDay } from './plan.ts'
import { MentalSession } from './runner.ts'

let sch: Schedulers
beforeAll(async () => { sch = await createSchedulers() })

const DAY = 86_400_000
const start = new Date(2026, 11, 7, 17).getTime()

interface DayLog { day: number; mode: string; planned: number; cap: number; ms: number; budgetMs: number; learning: number; started: number; maxOverdue: number; left: number; cards: number; fresh: number; needs: boolean; practiceS: number }

async function simulate(days: number, skip: (day: number) => boolean, seed: string): Promise<DayLog[]> {
  const learner = rng(`learner:${seed}`)
  let d: Derived = empty()
  let seq = 0, lastT = 0
  const logs: DayLog[] = []
  for (let day = 0; day < days; day++) {
    if (skip(day)) continue
    let clock = start + day * DAY
    const today = studyDay(new Date(clock))
    const overdue = Object.values(d.cards).filter((c) => isDue(c, today)).map((c) => today - c.dueDay)
    const plan = planDay({ d, now: new Date(clock), len: 10, light: false, paused: false, sch }, rng(`${seed}:${day}`))
    const needs = needsPractice(d, today)
    const startedBefore = ORDER.filter((id) => d.marks[id]?.started === today).length
    const record = async (ev: NewEv): Promise<Stored> => {
      const t = nextTime(clock, lastT); lastT = t
      return { ...ev, t, id: eventId('waaaaa', seq++) } as Stored
    }
    const run = new MentalSession({ sch, derived: d, record, now: () => clock, seed: `${seed}:${day}`, copyMs: 2000 }, plan)
    const t0 = clock
    let v = await run.start()
    for (let guard = 0; guard < 400 && v.type !== 'done'; guard++) {
      if (v.type === 'item') {
        const st = statusOf(run.derived, v.served.skill, today)
        const p = v.served.slot.role === 'baseline' ? 0.6 : st === 'known' ? 0.92 : st === 'learning' ? 0.85 : 0.8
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
    d = run.derived
    logs.push({
      day, mode: plan.mode, planned: plan.planned,
      cap: Math.floor((MINUTES[10].review * 60) / itemSeconds(d)),
      ms: clock - t0,
      budgetMs: plan.blocks.reduce((s, b) => s + (b.budgetS ?? 0), 0) * 1000,
      // Tricks being learned (a placed trick that lapses into a card is a review, not new learning).
      learning: ORDER.filter((id) => beingLearned(d, id, today)).length,
      started: ORDER.filter((id) => d.marks[id]?.started === today).length - startedBefore,
      maxOverdue: overdue.length ? Math.max(...overdue) : 0,
      // Due cards the session's review cap left for another day.
      left: Object.values(d.cards).filter((c) => isDue(c, today) && !reviewedToday(c, today)).length,
      cards: Object.keys(d.cards).length,
      // Tricks never placed or started.
      fresh: ORDER.filter((id) => statusOf(d, id, today) === 'new').length,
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
    // The tricks keep coming: most of strand A has started within six weeks.
    const started = logs.reduce((s, l) => s + l.started, 0)
    expect(started).toBeGreaterThanOrEqual(5)
    // Sessions (after the first, which has the baseline) stay near their planned length.
    for (const l of logs.slice(1)) if (l.budgetMs > 0) expect(l.ms, `day ${l.day}`).toBeLessThanOrEqual(l.budgetMs + 8 * 60_000)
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
    // Every strand-A trick is placed or started within 4 months.
    expect(logs.find((l) => l.day >= 120)!.fresh).toBe(0)
    // No practice block when nothing needs practice (decision 49).
    for (const l of logs) if (!l.needs) expect(l.practiceS, `day ${l.day}`).toBe(0)
  })
})

