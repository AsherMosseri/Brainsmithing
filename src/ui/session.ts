// Opening a session: resume the one in progress on this device if it's still
// current, or plan a new one. The plan's seed comes from this device, the day
// and the newest event, so the home screen's preview is exactly what Begin runs.

import { studyDay } from '../engine/day.ts'
import type { Derived } from '../engine/fold.ts'
import type { Schedulers } from '../engine/fsrs.ts'
import { rng } from '../engine/rng.ts'
import type { Plan } from '../engine/session.ts'
import { isLight, isWindDown, settingsOf } from '../engine/settings.ts'
import { copyMs, DEFAULT_COPY_MS } from '../engine/copy.ts'
import type { Input } from '../sync/events.ts'
import type { EventStore } from '../sync/store.ts'
import { planDay } from '../subjects/mental/plan.ts'
import { MentalSession, type RunnerDeps, type SessionSnap, type View } from '../subjects/mental/runner.ts'

export const seedFor = (writer: string, d: Derived, now: Date) => `${writer}:${studyDay(now)}:${d.last?.id ?? 'none'}`

/** Today's plan as Begin would start it. */
export function previewPlan(d: Derived, sch: Schedulers, writer: string, now: Date): Plan {
  const s = settingsOf(d)
  // Wind-down (before bedtime) works like Pause for new tricks.
  const calm = isWindDown(now, s)
  const plan = planDay({ d, now, len: s.len, light: isLight(now, s), paused: s.paused || calm, sch }, rng(`${seedFor(writer, d, now)}:plan`))
  if (calm && !s.paused && plan.blocks.length) plan.line = `Winding down before bed, so no new tricks tonight. ${plan.line}`
  return plan
}

function deps(store: EventStore, sch: Schedulers, seed: string, inp: Input, now: () => number): RunnerDeps {
  const d = store.derived
  return {
    sch, derived: d, seed, now,
    record: (ev) => store.record(ev),
    current: () => store.derived,
    copyMs: d.copy[store.writer]?.[inp]?.length ? copyMs(d, store.writer, inp) : DEFAULT_COPY_MS,
    save: (snap) => store.keepSession(snap),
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

export interface Opened { run: MentalSession; view: View; resumed: boolean }

export async function openSession(store: EventStore, sch: Schedulers, inp: Input, now: () => number = Date.now): Promise<Opened> {
  const old = await resumable(store, sch, inp, now)
  if (old) return { run: old, view: await old.resume(), resumed: true }
  const at = new Date(now())
  const seed = seedFor(store.writer, store.derived, at)
  const plan = previewPlan(store.derived, sch, store.writer, at)
  const run = new MentalSession(deps(store, sch, seed, inp, now), plan)
  return { run, view: await run.start(), resumed: false }
}
