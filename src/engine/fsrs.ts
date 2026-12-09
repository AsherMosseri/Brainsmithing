// When to review: FSRS-7 through ts-fsrs 6.0.1 (pinned), with an FSRS-6
// shadow replayed from the same events. After 4-6 weeks the better-calibrated
// model schedules; switching is free because state is rebuilt from events.

import { DefaultScheduler, type DefaultSchedulerCard } from 'ts-fsrs'
import { studyDay } from './day.ts'
import type { Grade } from './grades.ts'

/** core: skills and procedures. vocab: every vocabulary card plus the extras. */
export type Group = 'core' | 'vocab'
export const RETENTION: Record<Group, number> = { core: 0.9, vocab: 0.85 }
export const MAX_INTERVAL = 365

type S7 = DefaultScheduler<'FSRS-7'>
type S6 = DefaultScheduler<'FSRS-6'>
export type Card7 = DefaultSchedulerCard<'FSRS-7'>
export type Card6 = DefaultSchedulerCard<'FSRS-6'>

export interface Schedulers {
  v7: Record<Group, S7>
  v6: Record<Group, S6>
  /** Which model sets due days. */
  primary: '7' | '6'
}

const BASE = {
  enableShortTerm: false,
  learningSteps: [],
  relearningSteps: [],
  enableFuzz: true, // seeded by card id inside ts-fsrs, so folds stay deterministic
  maximumInterval: MAX_INTERVAL,
} as const

export async function createSchedulers(primary: '7' | '6' = '7'): Promise<Schedulers> {
  const [c7, v7, c6, v6] = await Promise.all([
    DefaultScheduler({ ...BASE, desiredRetention: RETENTION.core }),
    DefaultScheduler({ ...BASE, desiredRetention: RETENTION.vocab }),
    DefaultScheduler({ ...BASE, desiredRetention: RETENTION.core, version: 'FSRS-6' }),
    DefaultScheduler({ ...BASE, desiredRetention: RETENTION.vocab, version: 'FSRS-6' }),
  ])
  return { v7: { core: c7, vocab: v7 }, v6: { core: c6, vocab: v6 }, primary }
}

export interface CardState {
  id: string
  group: Group
  c7: Card7
  c6: Card6
  /** Study day on which the card is next due. */
  dueDay: number
  /** Study day of the last review sent to FSRS, or null if never reviewed. */
  lastDay: number | null
}

/**
 * FSRS-6 counts elapsed time in whole UTC calendar days, so an evening review
 * in the US would land on the next day. It gets noon UTC of the study day
 * instead, which makes its day count the study-day count. (FSRS-7 counts
 * fractional days, so it gets the real time.)
 */
export const clock6 = (now: Date) => new Date(studyDay(now) * DAY_MS + DAY_MS / 2)
const DAY_MS = 86_400_000

export function newCard(sch: Schedulers, id: string, group: Group, now: Date): CardState {
  return {
    id,
    group,
    c7: sch.v7[group].newCard({ now, cardId: id }),
    c6: sch.v6[group].newCard({ now: clock6(now), cardId: id }),
    dueDay: studyDay(now),
    lastDay: null,
  }
}

/**
 * Send one review to both models. The due day is the interval in whole study
 * days from today, at least tomorrow: FSRS-7's built-in fast trace schedules an
 * Again seconds away, and counting from the due time instead would shift a day
 * when a daylight-saving change falls inside the interval.
 */
export function review(sch: Schedulers, st: CardState, grade: Grade, now: Date): CardState {
  const c7 = sch.v7[st.group].review({ card: st.c7, grade, now }).card
  const c6 = sch.v6[st.group].review({ card: st.c6, grade, now: clock6(now) }).card
  const today = studyDay(now)
  const days = sch.primary === '7' ? c7.scheduledDays : c6.scheduledDays
  return { ...st, c7, c6, dueDay: today + Math.max(1, Math.round(days)), lastDay: today }
}

export const isDue = (st: CardState, today: number) => st.dueDay <= today

/** True when today's first review has already been sent (later attempts are retries). */
export const reviewedToday = (st: CardState, today: number) => st.lastDay === today

/**
 * Predicted recall from both models. Nothing stores these: the 4-6 week
 * comparison replays the event log and calls this before each review (the
 * states are rebuilt from events, so the replay gives the same numbers).
 */
export function retrievability(sch: Schedulers, st: CardState, now: Date): { r7: number; r6: number } {
  if (st.lastDay === null) return { r7: 0, r6: 0 }
  const s7 = sch.v7[st.group], s6 = sch.v6[st.group]
  const n6 = clock6(now)
  const r7 = s7.model.forgettingCurve(st.c7, s7.chrono.difference(st.c7.lastReviewAt ?? now, now))
  const r6 = s6.model.forgettingCurve(st.c6, s6.chrono.difference(st.c6.lastReviewAt ?? n6, n6))
  return { r7, r6 }
}

/** The primary model's recall estimate. */
export function recall(sch: Schedulers, st: CardState, now: Date): number {
  const r = retrievability(sch, st, now)
  return sch.primary === '7' ? r.r7 : r.r6
}

/**
 * Fading bands are relative to each group's retention, so stats and the
 * scheduler agree. Faded triggers a rebuild block.
 */
export type Band = 'fresh' | 'due' | 'fading' | 'faded'
export function bandFor(r: number, group: Group): Band {
  const target = RETENTION[group]
  if (r < target - 0.3) return 'faded'
  if (r < target - 0.1) return 'fading'
  if (r < target) return 'due'
  return 'fresh'
}

/**
 * Note: FSRS-7's default curve has a long slow tail (a vocab card with two
 * Goods still predicts 0.67 recall after 2000 days), so in practice "faded"
 * comes mostly from the surprise-miss rule, which lives with the attempt history.
 */
export function band(sch: Schedulers, st: CardState, now: Date): Band {
  return st.lastDay === null ? 'due' : bandFor(recall(sch, st, now), st.group)
}

/** Snapshots store dates as epoch ms; turn them back into Dates (the library rejects numbers). */
export function reviveDates<T extends { dueAt: unknown; lastReviewAt?: unknown }>(card: T): T {
  const d = (x: unknown) => (x === null || x === undefined ? x : new Date(x as number | string | Date))
  return { ...card, dueAt: d(card.dueAt), lastReviewAt: d(card.lastReviewAt) }
}
