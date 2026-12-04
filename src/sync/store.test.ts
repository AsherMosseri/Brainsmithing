import 'fake-indexeddb/auto'
import { IDBFactory } from 'fake-indexeddb'
import { beforeAll, describe, expect, it } from 'vitest'
import { createSchedulers, type Schedulers } from '../engine/fsrs.ts'
import { fold } from '../engine/fold.ts'
import { rng } from '../engine/rng.ts'
import { GRAPH } from '../subjects/mental/catalog.ts'
import type { AttemptEv, Ev, NewEv, Stored } from './events.ts'
import { openLocal } from './local.ts'
import { EventStore, type Pending, type Remote } from './store.ts'

let sch: Schedulers
beforeAll(async () => { sch = await createSchedulers() })

/** A fake Firestore: events by id with the server time of their write. Offline devices queue writes. */
class FakeServer {
  ev = new Map<string, { ev: Ev; u: number }>()
  clock = 1_000
  remote(dev: { online: boolean }, opts: { refuse?: boolean } = {}): Remote & { flush(): void } {
    const queue: { items: readonly Pending[]; done: () => void; fail: (e: Error) => void }[] = []
    const flush = () => {
      if (!dev.online) return
      for (const q of queue.splice(0)) {
        if (opts.refuse) { q.fail(new Error('permission-denied')); continue }
        this.clock += 10
        for (const { id, ev } of q.items) this.ev.set(id, { ev, u: this.clock })
        q.done()
      }
    }
    return {
      flush,
      append: (items) => new Promise<void>((done, fail) => { queue.push({ items, done, fail }); flush() }),
      fetchSince: async (since) => {
        if (!dev.online) throw new Error('offline')
        const out: Stored[] = []
        let maxU = since ?? 0
        for (const [id, { ev, u }] of this.ev) {
          if (since === null || u > since - 120_000 / 1000) out.push({ ...ev, id } as Stored)
          maxU = Math.max(maxU, u)
        }
        return { events: out, maxU }
      },
      waitForPending: async () => { while (queue.length) await new Promise((r) => setTimeout(r, 1)) },
    }
  }
}

const T0 = new Date(2026, 11, 7, 18).getTime()
const attempt = (skill: string, ok: boolean, g: 1 | 2 | 3 | null): NewEv =>
  ({ k: 'at', skill, gen: `${skill}@1`, seed: 1, tier: 1, prompt: 'x', ans: '1', resp: ok ? '1' : '2', ok, ms: 3000, b: -1, g, vis: true }) as Omit<AttemptEv, 't'>

async function device(name: string, clock: { t: number }) {
  const local = await openLocal(name, new IDBFactory())
  return EventStore.open({ local, sch, graph: GRAPH, random: rng(name).next, now: () => clock.t })
}

describe('event store', () => {
  it('records locally first, counts unconfirmed writes, and clears the flag once the server has them', async () => {
    const server = new FakeServer(), clock = { t: T0 }, dev = { online: false }
    const a = await device('a1', clock)
    const remote = server.remote(dev)
    await a.connect(remote).catch(() => undefined)
    await a.record(attempt('mm.a1', true, 3))
    expect(a.derived.cards['mm.a1']).toBeDefined()
    expect(a.sync.pending).toBe(1)
    expect(a.sync.unsyncedSince).toBe(T0)
    dev.online = true
    remote.flush()
    await new Promise((r) => setTimeout(r, 10))
    expect(a.sync.pending).toBe(0)
    expect(a.sync.unsyncedSince).toBeNull()
    expect(server.ev.size).toBe(1)
  })

  it('merges two devices used offline into the same state as one fold of everything', async () => {
    const server = new FakeServer(), clock = { t: T0 }
    const onA = { online: true }, onB = { online: true }
    const a = await device('a2', clock), b = await device('b2', clock)
    const ra = server.remote(onA), rb = server.remote(onB)
    await a.connect(ra); await b.connect(rb)
    // B works for a few days online; A works offline on the same days, earlier each day.
    for (let day = 0; day < 4; day++) {
      onA.online = false
      clock.t = T0 + day * 86_400_000
      await a.record(attempt('mm.a4', day % 2 === 0, 3))
      clock.t += 3_600_000
      await b.record(attempt('mm.a6', true, 3))
      await b.record(attempt('mm.a4', true, null))
    }
    await b.pull()
    onA.online = true
    ra.flush()
    await new Promise((r) => setTimeout(r, 10))
    await a.pull()
    const res = await b.pull()
    expect(res.fresh).toBe(4)
    expect(res.refolded).toBe(true)
    const everything = [...server.ev].map(([id, { ev }]) => ({ ...ev, id }) as Stored)
    const truth = fold(sch, everything, undefined, GRAPH)
    const norm = (d: typeof truth) => ({ ...d, last: null })
    expect(norm(a.derived)).toEqual(norm(truth))
    expect(norm(b.derived)).toEqual(norm(truth))
  })

  it('reopens from its snapshot to the same state', async () => {
    const server = new FakeServer(), clock = { t: T0 }
    const local = await openLocal('a3', new IDBFactory())
    const a = await EventStore.open({ local, sch, graph: GRAPH, random: rng('a3').next, now: () => clock.t })
    await a.connect(server.remote({ online: true }))
    for (let i = 0; i < 30; i++) { clock.t = T0 + i * 7_200_000; await a.record(attempt(i % 2 ? 'mm.a1' : 'mm.a2', i % 3 !== 0, i % 5 === 0 ? 3 : null)) }
    const again = await EventStore.open({ local, sch, graph: GRAPH, random: rng('other').next, now: () => clock.t })
    expect(again.writer).toBe(a.writer)
    expect(again.derived).toEqual(a.derived)
  })

  it('exports a backup that rebuilds the same state on a fresh device, and re-importing adds nothing', async () => {
    const clock = { t: T0 }
    const a = await device('a4', clock)
    for (let i = 0; i < 20; i++) { clock.t = T0 + i * 3_600_000; await a.record(attempt('mm.a3', i % 4 !== 0, i % 6 === 0 ? 3 : null)) }
    const blob = await a.exportBackup()
    const b = await device('b4', clock)
    expect(await b.importBackup(blob)).toEqual({ added: 20 })
    expect(b.derived).toEqual(a.derived)
    expect(await b.importBackup(blob)).toEqual({ added: 0 })
    const notOurs = await new Response(new Blob(['{"format":"other","events":[]}']).stream().pipeThrough(new CompressionStream('gzip'))).blob()
    await expect(b.importBackup(notOurs)).rejects.toThrow('not a Brainsmithing backup')
    await expect(b.importBackup(new Blob(['plain text']))).rejects.toThrow()
  })

  it('counts writes the server refuses and keeps them on the device', async () => {
    const server = new FakeServer(), clock = { t: T0 }
    const a = await device('a5', clock)
    await a.connect(server.remote({ online: true }, { refuse: true }))
    await a.record(attempt('mm.a1', true, null))
    await new Promise((r) => setTimeout(r, 5))
    expect(a.sync.failed).toBe(1)
    expect(a.derived.skills['mm.a1'].attempts).toBe(1)
  })

  it('sends big folds to foldMany (a worker in the app) and gets the same state', async () => {
    const clock = { t: T0 }
    const a = await device('a6', clock)
    for (let i = 0; i < 12; i++) { clock.t = T0 + i * 3_600_000; await a.record(attempt('mm.a4', i % 3 !== 0, i % 4 === 0 ? 3 : null)) }
    const blob = await a.exportBackup()
    let calls = 0, biggest = 0
    const foldMany = async (evs: Stored[], from: Parameters<typeof fold>[2]) => { calls++; biggest = Math.max(biggest, evs.length); return fold(sch, evs, from, GRAPH) }
    const local = await openLocal('b6', new IDBFactory())
    const b = await EventStore.open({ local, sch, graph: GRAPH, random: rng('b6').next, now: () => clock.t, foldMany, workerMin: 10 })
    expect(calls).toBe(0) // an empty log stays on the main thread
    await b.importBackup(blob)
    expect(calls).toBe(1)
    expect(biggest).toBe(12)
    expect(b.derived).toEqual(a.derived)
  })

  it('keeps the session in progress on the device, BigInt answers included', async () => {
    const clock = { t: T0 }
    const a = await device('a7', clock)
    expect(await a.savedSession()).toBeNull()
    await a.keepSession({ v: 1, answer: 1225n })
    expect(await a.savedSession()).toEqual({ v: 1, answer: 1225n })
    await a.keepSession(null)
    expect(await a.savedSession()).toBeNull()
  })
})

