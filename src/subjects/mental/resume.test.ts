// A session iOS closes mid-way resumes exactly: killing it at any step and
// restoring from the saved snapshot records the same events as never stopping.

import { beforeAll, describe, expect, it } from 'vitest'
import { empty, fold, type Derived } from '../../engine/fold.ts'
import { createSchedulers, type Schedulers } from '../../engine/fsrs.ts'
import type { NewEv, Stored } from '../../sync/events.ts'
import { eventId, nextTime } from '../../sync/ids.ts'
import { GRAPH } from './catalog.ts'
import { answerText } from './items.ts'
import { planDay } from './plan.ts'
import { MentalSession, type SessionSnap, type View } from './runner.ts'
import { rng } from '../../engine/rng.ts'

let sch: Schedulers
beforeAll(async () => { sch = await createSchedulers() })

const DAY = 86_400_000
const T0 = new Date(2026, 11, 7, 17).getTime()

interface World { events: Stored[]; clock: number; seq: number; lastT: number }

const wrong = (v: Extract<View, { type: 'item' }>) => {
  const p = v.served.problem
  return p.answer.kind === 'yesno' ? (answerText(p) === 'yes' ? 'no' : 'yes') : '999999'
}

/** Runs one session. Steps count every screen shown and every answer given; `killAt` restarts the runner there. */
async function session(w: World, day: number, seed: string, killAt: number | null): Promise<{ steps: number; restored: boolean }> {
  w.clock = T0 + day * DAY
  const record = async (ev: NewEv): Promise<Stored> => {
    const t = nextTime(w.clock, w.lastT); w.lastT = t
    const s = { ...ev, t, id: eventId('waaaaa', w.seq++) } as Stored
    w.events.push(s)
    return s
  }
  let saved: SessionSnap | null = null
  const deps = (derived: Derived) => ({
    sch, derived, record, now: () => w.clock, seed, copyMs: 2000,
    // IndexedDB keeps it by structured clone (answers are exact BigInt decimals), so the test copies it the same way.
    save: (s: SessionSnap | null) => { saved = s === null ? null : structuredClone(s) },
  })
  const d0 = fold(sch, w.events, undefined, GRAPH)
  const plan = planDay({ d: d0, now: new Date(w.clock), len: 10, light: false, paused: false }, rng(`${seed}:plan`))
  let run = new MentalSession(deps(d0), plan)
  let v = await run.start()
  let step = 0, restored = false
  const kill = async () => {
    if (step++ !== killAt) return false
    const again = MentalSession.restore(deps(fold(sch, w.events, undefined, GRAPH)), saved!)
    expect(again).not.toBeNull()
    run = again!
    restored = true
    return true
  }
  for (let guard = 0; guard < 600 && v.type !== 'done'; guard++) {
    if (await kill()) { v = await run.resume(); continue }
    if (v.type === 'item') {
      // A fixed rule per item, so both runs answer alike.
      const ok = v.served.seed % 5 !== 0
      w.clock += 3000
      await run.answer(ok ? answerText(v.served.problem) : wrong(v), 3000, { visible: true })
      if (await kill()) { v = await run.resume(); continue }
      v = await run.next()
    } else if (v.type === 'explain') v = await run.next()
    else v = await run.rate()
  }
  expect(v.type).toBe('done')
  expect(saved).toBeNull() // a finished session leaves nothing to resume
  return { steps: step, restored }
}

async function history(days: number[], killDay: number | null, killAt: number | null) {
  const w: World = { events: [], clock: T0, seq: 0, lastT: 0 }
  let steps = 0
  for (const day of days) {
    const r = await session(w, day, `s${day}`, day === killDay ? killAt : null)
    if (day === killDay) { steps = r.steps; if (killAt !== null) expect(r.restored).toBe(true) }
  }
  return { events: w.events, steps }
}

describe('resuming a session', () => {
  it('records the same events when killed at any step and restored', { timeout: 120_000 }, async () => {
    const days = [0, 1, 2, 4, 5]
    for (const killDay of days) {
      const { events: whole, steps } = await history(days, killDay, null)
      // Every step on short days; every third on long ones keeps this quick.
      const stride = steps > 60 ? 3 : 1
      for (let k = 0; k < steps; k += stride) {
        const { events } = await history(days, killDay, k)
        expect(events, `day ${killDay}, killed at step ${k}`).toEqual(whole)
      }
    }
  })

  it('refuses a stale snapshot: another day, or events recorded after it', async () => {
    const w: World = { events: [], clock: T0, seq: 0, lastT: 0 }
    const record = async (ev: NewEv): Promise<Stored> => {
      const t = nextTime(w.clock, w.lastT); w.lastT = t
      const s = { ...ev, t, id: eventId('waaaaa', w.seq++) } as Stored
      w.events.push(s)
      return s
    }
    let saved: SessionSnap | null = null
    const base = { sch, record, now: () => w.clock, seed: 'x', save: (s: SessionSnap | null) => { saved = s } }
    const plan = planDay({ d: empty(), now: new Date(w.clock), len: 10, light: false, paused: false }, rng('p'))
    const run = new MentalSession({ ...base, derived: empty() }, plan)
    await run.start()
    const snap = saved!
    const now = fold(sch, w.events, undefined, GRAPH)
    expect(MentalSession.restore({ ...base, derived: now }, snap)).not.toBeNull()
    expect(MentalSession.restore({ ...base, derived: now, seed: 'other' }, snap)).toBeNull()
    expect(MentalSession.restore({ ...base, derived: now, now: () => w.clock + DAY }, snap)).toBeNull()
    await record({ k: 'st', key: 'len', val: 20 })
    expect(MentalSession.restore({ ...base, derived: fold(sch, w.events, undefined, GRAPH) }, snap)).toBeNull()
  })

  it("won't take two answers for one item", async () => {
    const w: World = { events: [], clock: T0, seq: 0, lastT: 0 }
    const record = async (ev: NewEv): Promise<Stored> => ({ ...ev, t: w.clock++, id: eventId('waaaaa', w.seq++) } as Stored)
    const plan = planDay({ d: empty(), now: new Date(w.clock), len: 10, light: false, paused: false }, rng('p'))
    const run = new MentalSession({ sch, derived: empty(), record, now: () => w.clock, seed: 'y' }, plan)
    const v = await run.start()
    expect(v.type).toBe('item')
    await expect(run.next()).rejects.toThrow('answer the item first')
    await run.answer('1', 2000, { visible: true })
    await expect(run.answer('1', 2000, { visible: true })).rejects.toThrow('already answered')
  })
})
