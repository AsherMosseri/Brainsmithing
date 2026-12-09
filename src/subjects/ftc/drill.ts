// The timed-calls drill (skill C2), apart from the screen: a whole match on
// the clock (AUTO, the transition, TELEOP, as the config times them), the
// call buttons each event offers in tap mode, scoring a tap against the
// event's window, and the attempt each response records.

import { rng } from '../../engine/rng.ts'
import type { NewEv } from '../../sync/events.ts'
import { BIOBUZZ as G } from './biobuzz.ts'
import { CALLOUTS, drillTimeline, type DrillEvent } from './calls.ts'

export const SKILL = 'ftc.c2'
export const GEN = 'ftc.c2@1'

const AUTO_MS = G.timing.auto * 1000
const TRANSITION_MS = G.timing.transition * 1000
const TELEOP_MS = G.timing.teleop * 1000
/** AUTO starts; TELEOP starts; the match ends (ms from the start). */
export const TELEOP_AT = AUTO_MS + TRANSITION_MS
export const MATCH_MS = TELEOP_AT + TELEOP_MS

/** Every call the drill's timeline can ask for, in the order their buttons appear. */
export const DRILL_CALLS: readonly string[] = ['tip-now', 'nectar-in', 'good-tip', 'one-minute', 'twenty', 'last-cycle', 'park-now', 'back-off', 'defender', 'partner-down']
/** Both right after a tip, so neither is offered as the wrong answer for the other: which one is due depends on the clock, and that's taught by the cue, not by a trap. */
const TWINS: Record<string, string> = { 'nectar-in': 'good-tip', 'good-tip': 'nectar-in' }

const sayOf = new Map(CALLOUTS.map((c) => [c.id, c.say]))

export interface Choice {
  /** The callout id (recorded as the response). */
  id: string
  label: string
}

export interface PlannedEvent extends DrillEvent {
  /** Its window, in ms from the start of the match. */
  startMs: number
  endMs: number
  /** Tap mode: the expected call and three others, in DRILL_CALLS order. */
  choices: readonly Choice[]
}

export interface DrillPlan {
  seed: number
  cycleS: number
  events: readonly PlannedEvent[]
}

/** A match for the drill from a seed and the robot's cycle time. */
export function planDrill(seed: number, cycleS: number): DrillPlan {
  const timeline = drillTimeline(rng(seed), cycleS)
  const r = rng(`${seed}:choices`)
  const events = timeline.map((e) => {
    const startMs = TELEOP_AT + (G.timing.teleop - e.at) * 1000
    const others = r.shuffle(DRILL_CALLS.filter((id) => id !== e.call && id !== TWINS[e.call])).slice(0, 3)
    const choices = DRILL_CALLS.filter((id) => id === e.call || others.includes(id)).map((id) => ({ id, label: id === e.call ? e.say : sayOf.get(id)! }))
    return { ...e, startMs, endMs: Math.min(MATCH_MS, startMs + e.window * 1000), choices }
  })
  return { seed, cycleS, events }
}

export type Phase = 'auto' | 'transition' | 'teleop' | 'over'

const mmss = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`

/**
 * The field timer at `ms` into the match: AUTO counts 2:30 down to 2:00, the
 * timer holds at 2:00 through the transition (which shows its own seconds),
 * and TELEOP counts 2:00 down to 0:00. Whole seconds, rounded up, so the
 * timer reads 1:00 at the moment 60 seconds are left.
 */
export function clockAt(ms: number): { phase: Phase; timer: string; /** Seconds left in the transition (0 outside it). */ transitionLeft: number } {
  const up = (x: number) => Math.max(0, Math.ceil(x / 1000 - 1e-9))
  if (ms < AUTO_MS) return { phase: 'auto', timer: mmss(G.timing.teleop + up(AUTO_MS - ms)), transitionLeft: 0 }
  if (ms < TELEOP_AT) return { phase: 'transition', timer: mmss(G.timing.teleop), transitionLeft: up(TELEOP_AT - ms) }
  if (ms < MATCH_MS) return { phase: 'teleop', timer: mmss(up(MATCH_MS - ms)), transitionLeft: 0 }
  return { phase: 'over', timer: mmss(0), transitionLeft: 0 }
}

/** The field timer when an event happens ("1:36"). */
export const timerOf = (e: DrillEvent) => mmss(e.at)

/** The event whose window is open at `ms`, or -1. Windows never overlap (the timeline keeps calls a window apart). */
export function openAt(plan: DrillPlan, ms: number): number {
  return plan.events.findIndex((e) => ms >= e.startMs && ms < e.endMs)
}

export interface Tap {
  /** Inside the event's window: it counts as the response. */
  counted: boolean
  ok: boolean
  /** From the event to the tap. */
  ms: number
}

export function scoreTap(e: PlannedEvent, choice: string, ms: number): Tap {
  const counted = ms >= e.startMs && ms < e.endMs
  return { counted, ok: counted && choice === e.call, ms: Math.round(ms - e.startMs) }
}

/** Say-it mode's self-ratings. Only a call made inside the window counts as right. */
export type Rating = 'called' | 'late' | 'missed'
export const RATINGS: readonly { id: Rating; label: string }[] = [
  { id: 'called', label: 'Called it' },
  { id: 'late', label: 'Late' },
  { id: 'missed', label: 'Missed' },
]

/**
 * The attempt to record for one event. `g: null`: the drill moves the skill's
 * ability estimate and never a review card. A tap records the tapped call's id
 * ('' when no tap came inside the window); a self-rating records the rating.
 */
export function attemptOf(plan: DrillPlan, e: PlannedEvent, r: { resp: string; ok: boolean; ms: number; vis: boolean; self?: boolean }): NewEv {
  return {
    k: 'at', skill: SKILL, gen: GEN, seed: plan.seed, tier: 1, prompt: e.cue, ans: e.say, resp: r.resp, ok: r.ok,
    ms: Math.max(0, Math.round(r.ms)), b: 0, g: null, vis: r.vis, blk: 'drill', ...(r.self ? { self: true } : {}),
  }
}

/** A response: a tap (its call id, '' for none inside the window) or a self-rating. */
export type Result = { by: 'tap'; resp: string; ok: boolean; ms: number } | { by: 'self'; rating: Rating }

export const isRight = (r: Result | undefined) => (r?.by === 'tap' ? r.ok : r?.rating === 'called')

/** The attempt for a response (say-it ratings take the window's length as their time: when the call was said isn't known). */
export function attemptFor(plan: DrillPlan, i: number, r: Result, vis: boolean): NewEv {
  const e = plan.events[i]
  return r.by === 'tap'
    ? attemptOf(plan, e, { resp: r.resp, ok: r.ok, ms: r.ms, vis })
    : attemptOf(plan, e, { resp: r.rating, ok: r.rating === 'called', ms: e.window * 1000, vis, self: true })
}

/** One match in progress, as plain data: the screen renders it, the clock and the learner move it on. */
export interface Run {
  mode: 'tap' | 'say'
  /** Match time at the last step. */
  ms: number
  phase: Phase | null
  started: readonly boolean[]
  closed: readonly boolean[]
  results: readonly (Result | undefined)[]
  /** Windows during which the page was hidden or lost focus: their timing isn't valid. */
  away: readonly boolean[]
  /** Say-it mode: closed windows waiting for a rating, oldest first. */
  queue: readonly number[]
  /** The event whose cue (and, in tap mode, buttons) is on screen; -1 while a period's cue shows. */
  shown: number
  /** The last tap: it answered the shown event, or no window was open. */
  last: 'answered' | 'no-window' | null
  over: 'done' | 'stopped' | null
}

export type ToneKind = 'event' | 'phase' | 'end'

/** What a step asks the screen to do: tones to play, and responses to record (by event index). */
export interface Out {
  tones: ToneKind[]
  records: { i: number; result: Result }[]
}

const none = (): Out => ({ tones: [], records: [] })

export function startRun(plan: DrillPlan, mode: Run['mode']): Run {
  const n = plan.events.length
  const no = Array<boolean>(n).fill(false)
  return { mode, ms: 0, phase: null, started: no, closed: no, results: Array<Result | undefined>(n).fill(undefined), away: no, queue: [], shown: -1, last: null, over: null }
}

/** The clock moves to `ms`: periods change, events start, windows close (a tap-mode window with no tap records a miss). */
export function advance(plan: DrillPlan, run: Run, ms: number): [Run, Out] {
  if (run.over) return [run, none()]
  const out = none()
  const started = [...run.started], closed = [...run.closed], results = [...run.results], queue = [...run.queue]
  let { shown, last, phase: was } = run
  const { phase } = clockAt(ms)
  if (phase !== was) {
    was = phase
    if (phase !== 'over') { out.tones.push('phase'); shown = -1; last = null }
  }
  plan.events.forEach((e, i) => {
    if (!started[i] && ms >= e.startMs) {
      started[i] = true
      shown = i
      last = null
      out.tones.push('event')
    }
    if (started[i] && !closed[i] && ms >= e.endMs) {
      closed[i] = true
      if (run.mode === 'say') queue.push(i)
      else if (!results[i]) {
        const result: Result = { by: 'tap', resp: '', ok: false, ms: e.window * 1000 }
        results[i] = result
        out.records.push({ i, result })
      }
    }
  })
  const over = phase === 'over' ? 'done' : null
  if (over) out.tones.push('end')
  return [{ ...run, ms, phase: was, started, closed, results, queue, shown, last, over }, out]
}

/** A tap on one of event `i`'s calls at match time `ms`. It counts only inside that window, and only the first time. */
export function tapRun(plan: DrillPlan, run: Run, i: number, choice: string, ms: number): [Run, Out] {
  if (run.over || run.mode !== 'tap') return [run, none()]
  const e = plan.events[i]
  const t = e && !run.results[i] ? scoreTap(e, choice, ms) : null
  if (!t?.counted) return [{ ...run, last: 'no-window' }, none()]
  const result: Result = { by: 'tap', resp: choice, ok: t.ok, ms: t.ms }
  const results = [...run.results]
  results[i] = result
  return [{ ...run, results, last: 'answered' }, { tones: [], records: [{ i, result }] }]
}

/** Rates the oldest closed window waiting for one (say-it mode). */
export function rateRun(run: Run, rating: Rating): [Run, Out] {
  const [i, ...rest] = run.queue
  if (i === undefined) return [run, none()]
  const result: Result = { by: 'self', rating }
  const results = [...run.results]
  results[i] = result
  return [{ ...run, results, queue: rest }, { tones: [], records: [{ i, result }] }]
}

/** Ends the match early. A window still open wasn't a fair chance, so it's left out. */
export function stopRun(run: Run, ms: number): Run {
  return run.over ? run : { ...run, ms, over: 'stopped' }
}

/** The page went to the background or lost focus at `ms`: the open window's time doesn't count. */
export function markAway(plan: DrillPlan, run: Run, ms: number): Run {
  const i = openAt(plan, ms)
  if (i < 0 || run.away[i]) return run
  const away = [...run.away]
  away[i] = true
  return { ...run, away }
}
