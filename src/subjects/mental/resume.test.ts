// A session iOS closes mid-way resumes exactly: killing it at any step and
// restoring from the saved snapshot records the same events as never stopping.

import 'fake-indexeddb/auto'
import { IDBFactory } from 'fake-indexeddb'
import { beforeAll, describe, expect, it } from 'vitest'
import { empty, fold, type Derived } from '../../engine/fold.ts'
import { createSchedulers, type Schedulers } from '../../engine/fsrs.ts'
import type { NewEv, Stored } from '../../sync/events.ts'
import { eventId, nextTime } from '../../sync/ids.ts'
import { openLocal } from '../../sync/local.ts'
import { EventStore } from '../../sync/store.ts'
import { firstAlternatives, firstSwap, keepingPaused, openSession, previewPlan, resumable, swapFirst } from '../../ui/session.ts'
import { GRAPH } from './catalog.ts'
import { answerText } from './items.ts'
import { planDay } from './plan.ts'
import { MentalSession, type SessionSnap, type View } from './runner.ts'
import { rng } from '../../engine/rng.ts'
import '../../gen/mental/load-now.ts'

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

  it('refuses a stale snapshot: another day, or answers, marks, session ends or its own settings recorded after it', async () => {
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
    // Settings changed while it's paused (bedtime on Today, the timer or theme in Settings) keep it.
    await record({ k: 'st', key: 'len', val: 20 })
    await record({ k: 'st', key: 'bedtime', val: { school: '22:00', weekend: '23:00' } })
    await record({ k: 'cp', text: '4,182', resp: '4,182', ms: 1500, inp: 'kbd' })
    const settled = [...w.events]
    expect(MentalSession.restore({ ...base, derived: fold(sch, settled, undefined, GRAPH) }, snap)).not.toBeNull()
    // An answer (a crash before the save, or another device), a mark, a session end, or the runner's own settings make it stale.
    const answer: NewEv = { k: 'at', skill: 'mm.a1', gen: 'mm.a1@1', seed: 1, tier: 1, prompt: '8 + 5', ans: '13', resp: '13', ok: true, ms: 3000, b: 0, g: null, blk: 'warmup' }
    const later: NewEv[] = [answer, { k: 'mk', skill: 'mm.a1', mark: 'placed' }, { k: 'ss', phase: 'end', left: 0 }, { k: 'st', key: 'bias.mm', val: 0.05 }, { k: 'st', key: 'catchup', val: true }, { k: 'fx', ref: 'x', fix: 'report' }]
    for (const ev of later) {
      w.events = [...settled]
      await record(ev)
      expect(MentalSession.restore({ ...base, derived: fold(sch, w.events, undefined, GRAPH) }, snap), ev.k).toBeNull()
    }
    // A snapshot saved before the key existed still compares the newest event.
    const old = { ...snap, key: undefined }
    expect(MentalSession.restore({ ...base, derived: now }, old)).not.toBeNull()
    expect(MentalSession.restore({ ...base, derived: fold(sch, settled, undefined, GRAPH) }, old)).toBeNull()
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

describe('opening a session from Today', () => {
  let dbs = 0
  async function device(clock: { t: number }) {
    const local = await openLocal(`resume-${dbs++}`, new IDBFactory())
    return EventStore.open({ local, sch, graph: GRAPH, random: () => 0.5, now: () => clock.t })
  }
  /** Answer right until `stop` items are in, or to the end. */
  async function play(run: MentalSession, first: View, clock: { t: number }, stop = Infinity) {
    let v = first, n = 0
    for (let guard = 0; guard < 600 && v.type !== 'done' && n < stop; guard++) {
      if (v.type === 'item') {
        clock.t += 2500
        await run.answer(answerText(v.served.problem), 2500, { visible: true })
        n++
        v = await run.next()
      } else if (v.type === 'block-end') v = await run.rate()
      else v = await run.next()
    }
    return v
  }

  it('keeps a paused session through “I was right” on a lesson’s answer, and not through one on its own', async () => {
    const lesson = (n: number): NewEv => ({ k: 'at', skill: 'cs.java.variable', gen: 'cs.java.variable@1', seed: n, tier: 1, prompt: 'q', ans: '1', resp: '2', ok: false, ms: 1000, b: 0, g: null, vis: true, blk: 'lesson', inp: 'kbd' })
    for (const [how, kept] of [['the lesson page’s way', true], ['any other way', false]] as const) {
      const clock = { t: T0 }, store = await device(clock), now = () => clock.t
      const o = await openSession(store, sch, 'kbd', now)
      const at = await play(o.run, o.view, clock, 20)
      const { id } = await store.record(lesson(1))
      expect(await resumable(store, sch, 'kbd', now), how).not.toBeNull()
      for (const fix of ['right', 'report'] as const) {
        const say = () => store.record({ k: 'fx', ref: id, fix })
        if (kept) await keepingPaused(store, say); else await say()
      }
      const again = await resumable(store, sch, 'kbd', now)
      expect(again !== null, how).toBe(kept)
      if (kept) expect(await again!.resume()).toEqual(at)
    }
    // With nothing paused, it only records.
    const store = await device({ t: T0 }), { id } = await store.record(lesson(1))
    await keepingPaused(store, () => store.record({ k: 'fx', ref: id, fix: 'right' }))
    expect(await store.savedSession()).toBeNull(); expect(store.derived.fixed[id]).toBe('right')
  })

  it('keeps a paused session through a settings change, like the bedtime question on Today', async () => {
    const clock = { t: T0 }
    const store = await device(clock)
    const now = () => clock.t
    const o = await openSession(store, sch, 'kbd', now)
    const at = await play(o.run, o.view, clock, 20)
    // Pause: back to Today, where the first-run bedtime form is saved.
    await store.record({ k: 'st', key: 'bedtime', val: { school: '22:00', weekend: '23:00' } })
    await store.record({ k: 'st', key: 'asked.bedtime', val: true })
    const again = await resumable(store, sch, 'kbd', now)
    expect(again).not.toBeNull()
    expect(await store.savedSession()).not.toBeNull()
    expect(await again!.resume()).toEqual(at)
  })

  it('starts the plan with the first block swapped on Today, through the copy check, until something changes', async () => {
    const clock = { t: T0 }
    const store = await device(clock)
    const now = () => clock.t
    // With math on, day two opens with its check, which can't be swapped.
    await store.record({ k: 'st', key: 'math', val: false })
    const o = await openSession(store, sch, 'kbd', now)
    expect(await play(o.run, o.view, clock)).toMatchObject({ type: 'done' })
    clock.t = T0 + DAY
    const today = () => new Date(clock.t)
    const plan = previewPlan(store.derived, sch, store.writer, today())
    const alts = firstAlternatives(store.derived, plan, store.writer, today())
    expect(alts.length).toBeGreaterThan(0)
    const alt = alts.at(-1)!
    swapFirst(store.derived, store.writer, today(), plan, alt)
    expect(firstSwap(store.derived, store.writer, today())).toBe(alt.label)
    // A device's first Begin runs the copy-a-number check; the swap holds.
    await store.record({ k: 'cp', text: '4,182', resp: '4,182', ms: 1500, inp: 'pad' })
    clock.t += 60_000
    const swapped = await openSession(store, sch, 'kbd', now)
    expect(swapped.run.snapshot().plan.blocks[0]).toEqual(alt.block)
    expect(swapped.run.snapshot().plan.blocks.slice(1)).toEqual(plan.blocks.slice(1))
    await swapped.run.stop()
    // A swap picked before a settings change is dropped: Begin runs the plan as it now stands.
    const plan2 = previewPlan(store.derived, sch, store.writer, today())
    const alt2 = firstAlternatives(store.derived, plan2, store.writer, today()).at(-1)!
    swapFirst(store.derived, store.writer, today(), plan2, alt2)
    await store.record({ k: 'st', key: 'len', val: 20 })
    expect(firstSwap(store.derived, store.writer, today())).toBeNull()
    const fresh = previewPlan(store.derived, sch, store.writer, today())
    const plain = await openSession(store, sch, 'kbd', now)
    expect(plain.run.snapshot().plan.blocks[0]).toEqual(fresh.blocks[0])
  })
})
