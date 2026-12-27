// Opening a session: resume the one in progress on this device if it's still
// current, or plan a new one. The plan's seed comes from this device, the day
// and the newest event, so the home screen's preview is exactly what Begin runs,
// including a first block swapped there.

import { studyDay } from '../engine/day.ts'
import type { Derived } from '../engine/fold.ts'
import type { Schedulers } from '../engine/fsrs.ts'
import { rng } from '../engine/rng.ts'
import type { Plan } from '../engine/session.ts'
import { isLight, isWindDown, settingsOf } from '../engine/settings.ts'
import { copyMs, DEFAULT_COPY_MS } from '../engine/copy.ts'
import type { Input } from '../sync/events.ts'
import type { EventStore } from '../sync/store.ts'
import { alternatives, planDay, swapBlock, type Alternative } from '../subjects/mental/plan.ts'
import { MentalSession, sessionKey, type RunnerDeps, type SessionSnap, type View } from '../subjects/mental/runner.ts'

export const seedFor = (writer: string, d: Derived, now: Date) => `${writer}:${studyDay(now)}:${d.last?.id ?? 'none'}`

/** Today's plan as Begin would start it. `keeps`: the device has somewhere to keep writing; without it, a turn at writing would come up every time and be passed over. */
export function previewPlan(d: Derived, sch: Schedulers, writer: string, now: Date, keeps = true): Plan {
  const s = settingsOf(d)
  // Wind-down (before bedtime) works like Pause for new tricks.
  const calm = isWindDown(now, s)
  const plan = planDay({ d, now, len: s.len, light: isLight(now, s), paused: s.paused || calm, sch, ftc: s.ftc, math: s.math, english: s.english, words: s.words, spelling: s.spelling, reading: s.reading, writing: s.writing && keeps, trivia: s.trivia }, rng(`${seedFor(writer, d, now)}:plan`))
  if (calm && !s.paused && plan.blocks.length) { plan.calm = true; plan.line = `Winding down before bed, so nothing new tonight. ${plan.line}` }
  return plan
}

/** What the plan's first block could be swapped for on Today, before Begin. */
export function firstAlternatives(d: Derived, plan: Plan, writer: string, now: Date): Alternative[] {
  const first = plan.blocks[0]
  return first ? alternatives(first, d, now, rng(`${seedFor(writer, d, now)}:swap`)) : []
}

/**
 * Everything a plan depends on, for keeping a swap until Begin: the day, the
 * answers and marks, and the settings. The copy-a-number check a device's first
 * Begin runs doesn't count, so a swap survives it.
 */
const planKey = (writer: string, d: Derived, now: Date) =>
  `${writer}:${studyDay(now)}:${sessionKey(d)}:${JSON.stringify(Object.keys(d.settings).sort().map((k) => [k, d.settings[k].t]))}`

/** The swapped plan Begin starts, while nothing it depends on has changed since it was picked. */
let swapped: { key: string; label: string; plan: Plan } | null = null

/** Swap the first block of `plan` (as previewed) for `alt`, or keep the plan with null. */
export function swapFirst(d: Derived, writer: string, now: Date, plan: Plan, alt: Alternative | null) {
  // A copy: the runner fills in blocks as it goes, and the preview shares them.
  swapped = alt && { key: planKey(writer, d, now), label: alt.label, plan: structuredClone(swapBlock(plan, 0, alt)) }
}

/** The label of the swap Begin would use, if it's still current. */
export function firstSwap(d: Derived, writer: string, now: Date): string | null {
  return swapped?.key === planKey(writer, d, now) ? swapped.label : null
}

function deps(store: EventStore, sch: Schedulers, seed: string, inp: Input, now: () => number): RunnerDeps {
  const d = store.derived
  return {
    sch, derived: d, seed, now,
    record: (ev) => store.record(ev),
    current: () => store.derived,
    copyMs: d.copy[store.writer]?.[inp]?.length ? copyMs(d, store.writer, inp) : DEFAULT_COPY_MS,
    save: (snap) => store.keepSession(snap),
    drafted: store.pieces ? () => [...store.pieces!.drafts.keys()] : undefined,
  }
}

/** The saved session, if it can still carry on. */
export async function resumable(store: EventStore, sch: Schedulers, inp: Input, now: () => number = Date.now): Promise<MentalSession | null> {
  const snap = await store.savedSession<SessionSnap>()
  if (!snap) return null
  const run = MentalSession.restore(deps(store, sch, snap.seed, inp, now), snap)
  if (!run) await store.keepSession(null) // stale: drop it
  return run
}

/**
 * Records a correction to something the paused session has nothing to do with, a
 * lesson's answer, without losing that session: its key counts every correction,
 * and can't tell whose one is.
 */
export async function keepingPaused<T>(store: Pick<EventStore, 'derived' | 'savedSession' | 'keepSession'>, record: () => Promise<T>): Promise<T> {
  const before = sessionKey(store.derived), done = await record(), snap = await store.savedSession<SessionSnap>()
  if (snap?.key === before) await store.keepSession({ ...snap, key: sessionKey(store.derived) })
  return done
}

export interface Opened { run: MentalSession; view: View; resumed: boolean }

export async function openSession(store: EventStore, sch: Schedulers, inp: Input, now: () => number = Date.now): Promise<Opened> {
  const pick = swapped
  swapped = null
  const old = await resumable(store, sch, inp, now)
  if (old) return { run: old, view: await old.resume(), resumed: true }
  const at = new Date(now())
  const seed = seedFor(store.writer, store.derived, at)
  const plan = pick?.key === planKey(store.writer, store.derived, at) ? pick.plan : previewPlan(store.derived, sch, store.writer, at, store.pieces !== null)
  const run = new MentalSession(deps(store, sch, seed, inp, now), plan)
  return { run, view: await run.start(), resumed: false }
}
