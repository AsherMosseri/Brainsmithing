// Sprint: one opt-in minute of mental math, mostly times-table facts, against
// the learner's own best. It's apart from sessions on purpose: the planner
// never picks it, and its answers are never recorded as attempts, so rushing
// can't move a review date or an ability estimate (decision 97). The only thing
// kept is a best score, as a settings event.
//
// Pure data here (which tricks, which problems, the clock, the best); the
// screen is ui/Sprint.tsx.

import type { Derived } from '../../engine/fold.ts'
import type { Rng } from '../../engine/rng.ts'
import { isLight, isWindDown, type Settings } from '../../engine/settings.ts'
import { byId, makeItem } from '../../gen/mental/index.ts'
import type { Problem, Tier } from '../../gen/mental/types.ts'
import type { Input } from '../../sync/events.ts'
import { mastered, ORDER } from './catalog.ts'

export const SPRINT_MS = 60_000
/** Times tables: the bulk of every sprint, so nothing is offered until they're known. */
export const FACTS = 'mm.b1'
/** One problem in this many comes from another known trick, when there is one. */
export const OTHER_EVERY = 5
/** Other tricks join only if their easiest problems take about this long (seconds), so one can't use up the minute. */
export const QUICK_S = 4
/** A fact doesn't come back until this many others have been asked. */
export const APART = 12

const SEED_MAX = 2 ** 31 - 1

// ---------- who and when ----------

/**
 * Known already: mastered, or placed by a check and not missed since (a missed
 * check starts a card). The same as the catalog's "known", with no need of the day.
 */
const known = (d: Derived, id: string) => mastered(d, id) || (d.marks[id]?.placed !== undefined && !d.cards[id])

/** The known tricks a sprint draws from, times tables first; empty until times tables are known. */
export function sprintPool(d: Derived): string[] {
  if (!known(d, FACTS)) return []
  return [FACTS, ...ORDER.filter((id) => id !== FACTS && byId.get(id)!.softTime[0] <= QUICK_S && known(d, id))]
}

/** Nothing timed in wind-down or after bedtime: the app only offers calm review then. */
export const sprintTime = (now: Date, s: Settings) => !isLight(now, s) && !isWindDown(now, s)

export const sprintOffered = (d: Derived, now: Date, s: Settings) => sprintTime(now, s) && sprintPool(d).length > 0

// ---------- the problems ----------

/** A fact is the same either way round: 7 × 8 and 8 × 7. */
const factKey = (p: Problem) => (p.tech === FACTS ? [Number(p.params.n), Number(p.params.m)].sort((a, b) => a - b).join('×') : p.expr)

/**
 * Deals one problem at a time. Each five hold four facts and one problem from
 * another known trick (at its easiest tier). The facts' tiers come round
 * evenly, never matched to ability, so one sprint is about as hard as the next
 * and a best stays fair to compare with. Never a decoy, and only answers typed
 * as a number on the keypad.
 */
export function dealer(pool: readonly string[], r: Rng): () => Problem {
  const others = pool.filter((id) => id !== FACTS)
  let turns: boolean[] = []
  let tiers: Tier[] = []
  let recent: string[] = []
  const draw = (id: string, tier: Tier): Problem | null => {
    for (let i = 0; i < 50; i++) {
      const p = makeItem(byId.get(id)!, r.int(0, SEED_MAX), tier)
      if (p.answer.kind === 'num' && !recent.includes(factKey(p))) return p
    }
    return null
  }
  return () => {
    if (!turns.length) turns = r.shuffle(Array.from({ length: OTHER_EVERY }, (_, i) => i === 0))
    let p = turns.pop() && others.length ? draw(r.pick(others), 1) : null
    while (!p) {
      if (!tiers.length) tiers = r.shuffle<Tier>([1, 2, 3])
      p = draw(FACTS, tiers.pop()!)
    }
    recent = [...recent, factKey(p)].slice(-APART)
    return p
  }
}

// ---------- the clock ----------

/** Time used so far, on a clock that never jumps with the time of day (performance.now), so midnight and clock changes don't matter. */
export interface Clock {
  /** Milliseconds used before the current run. */
  used: number
  /** When the current run began, or null while paused. */
  since: number | null
  /** The last time the clock was read while running. */
  seen: number
}

/** The clock is read several times a second. A longer silence means the device slept, or the browser froze the page. */
export const ASLEEP_MS = 5000

export const startClock = (now: number): Clock => ({ used: 0, since: now, seen: now })
/** Whole milliseconds, so a rounding error in the browser's clock can't show an extra second. */
export const usedMs = (c: Clock, now: number) => Math.round(c.used + (c.since === null ? 0 : now - c.since))
export const secondsLeft = (c: Clock, now: number) => Math.max(0, Math.ceil((SPRINT_MS - usedMs(c, now)) / 1000))
export const timeUp = (c: Clock, now: number) => usedMs(c, now) >= SPRINT_MS

/** Reads the clock. After a silence it stops at the last reading, so time asleep doesn't count. */
export function readClock(c: Clock, now: number): Clock {
  if (c.since === null) return c
  return now - c.seen > ASLEEP_MS ? { ...c, used: usedMs(c, c.seen), since: null } : { ...c, seen: now }
}
export function pauseClock(c: Clock, now: number): Clock {
  const read = readClock(c, now)
  return read.since === null ? read : { used: usedMs(read, now), since: null, seen: now }
}
export const resumeClock = (c: Clock, now: number): Clock => (c.since === null ? { ...c, since: now, seen: now } : c)

// ---------- the score ----------

export interface SprintAnswer {
  problem: Problem
  /** What was typed, or null for a skipped problem. */
  resp: string | null
  ok: boolean
}

export const rightCount = (xs: readonly SprintAnswer[]) => xs.filter((x) => x.ok).length

/**
 * A best is kept per input (typing on a keyboard is faster than tapping a
 * keypad, so one never judges the other). Each device writes only its own key
 * and the best is the highest of them, so two devices that were both offline
 * can't overwrite each other's.
 */
const BEST = 'sprint.best.'
export const bestKey = (inp: Input, writer: string) => `${BEST}${inp}.${writer}`

/** The learner's best for an input across their devices, or null before the first. */
export function bestOf(d: Derived, inp: Input): number | null {
  let best = 0
  for (const [k, x] of Object.entries(d.settings)) {
    if (k.startsWith(`${BEST}${inp}.`) && typeof x.val === 'number' && Number.isSafeInteger(x.val)) best = Math.max(best, x.val)
  }
  return best > 0 ? best : null
}

/** How a score sits beside the best before it. "none": nothing right and no best yet. */
export type Versus = 'none' | 'first' | 'beat' | 'met' | 'below'
export function versus(right: number, best: number | null): Versus {
  if (best === null) return right > 0 ? 'first' : 'none'
  return right > best ? 'beat' : right === best ? 'met' : 'below'
}
/** Whether a score is a new best to keep. */
export const isNewBest = (right: number, best: number | null) => right > (best ?? 0)
