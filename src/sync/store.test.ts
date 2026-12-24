import 'fake-indexeddb/auto'
import { IDBFactory } from 'fake-indexeddb'
import { beforeAll, describe, expect, it } from 'vitest'
import { createSchedulers, type Schedulers } from '../engine/fsrs.ts'
import { fold } from '../engine/fold.ts'
import { rng } from '../engine/rng.ts'
import { GRAPH } from '../subjects/mental/catalog.ts'
import type { AttemptEv, Ev, NewEv, Stored } from './events.ts'
import { outboxCount, openLocal, putEvents } from './local.ts'
import { eventId } from './ids.ts'
import { BACKUP_FORMAT, EventStore, type Pending, type Remote } from './store.ts'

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
  it('records an answer at once while a sync is stuck on a slow connection', async () => {
    const clock = { t: T0 }
    const a = await device('slow', clock)
    let arrive!: (r: { events: Stored[]; maxU: number }) => void
    const remote: Remote = {
      append: async () => undefined,
      fetchSince: () => new Promise((r) => { arrive = r }),
      waitForPending: async () => undefined,
    }
    void a.connect(remote)
    await new Promise((r) => setTimeout(r, 20))
    const done = await Promise.race([a.record(attempt('mm.a1', true, 3)).then(() => 'recorded'), new Promise((r) => setTimeout(() => r('stuck'), 500))])
    expect(done).toBe('recorded')
    // What the sync brings back late still merges, older than the answer just recorded.
    const other = { ...attempt('mm.a2', true, 3), t: T0 - 5000, id: eventId('wother', 0) } as Stored
    arrive({ events: [other], maxU: 9 })
    await new Promise((r) => setTimeout(r, 50))
    expect(Object.keys(a.derived.cards).sort()).toEqual(['mm.a1', 'mm.a2'])
    expect(a.derived.n).toBe(2)
  })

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

  // ---------- the outbox (review findings sync-1, sync-2, platform-1) ----------

  const tick = () => new Promise((r) => setTimeout(r, 10))

  it('sends what was recorded before sign-in once the owner signs in', async () => {
    const server = new FakeServer(), clock = { t: T0 }
    const a = await device('o1', clock)
    await a.record({ k: 'st', key: 'bedtime', val: '10:00 pm' })
    await a.record(attempt('mm.a1', true, 3))
    expect(a.sync.pending).toBe(2)
    await a.connect(server.remote({ online: true }))
    await tick()
    expect(server.ev.size).toBe(2)
    expect(a.sync.pending).toBe(0)
    expect(a.sync.unsyncedSince).toBeNull()
  })

  it('keeps every offline answer when the app closes before reconnecting, and sends them at the next launch', async () => {
    const server = new FakeServer(), clock = { t: T0 }
    const local = await openLocal('o2', new IDBFactory())
    const a = await EventStore.open({ local, sch, graph: GRAPH, random: rng('o2').next, now: () => clock.t })
    await a.connect(server.remote({ online: false })).catch(() => undefined)
    for (let i = 0; i < 5; i++) { clock.t += 60_000; await a.record(attempt('mm.a2', i % 2 === 0, null)) }
    expect(server.ev.size).toBe(0)
    // The app closes; the in-memory queue is gone. Next launch, online:
    const again = await EventStore.open({ local, sch, graph: GRAPH, random: rng('o2').next, now: () => clock.t })
    expect(again.sync.pending).toBe(5)
    expect(again.sync.unsyncedSince).not.toBeNull()
    await again.connect(server.remote({ online: true }))
    await tick()
    expect(server.ev.size).toBe(5)
    expect(again.sync.pending).toBe(0)
  })

  it('re-sends writes the server refused at the next sign-in, and records nothing to the server while signed out', async () => {
    const server = new FakeServer(), clock = { t: T0 }
    const a = await device('o3', clock)
    await a.connect(server.remote({ online: true }, { refuse: true }))
    await a.record(attempt('mm.a1', true, null))
    await tick()
    expect(a.sync.failed).toBe(1)
    expect(a.sync.pending).toBe(1)
    a.disconnect()
    await a.record(attempt('mm.a1', false, null))
    expect(server.ev.size).toBe(0)
    await a.connect(server.remote({ online: true }))
    await tick()
    expect(server.ev.size).toBe(2)
    expect(a.sync.pending).toBe(0)
    expect(a.sync.failed).toBe(0)
  })

  // ---------- re-folds (engine-1, engine-2, sync-6, sync-7) ----------

  it('re-scores "I was right" at once on the device that recorded it', async () => {
    const clock = { t: T0 }
    const a = await device('r1', clock)
    await a.record(attempt('mm.a2', true, 3))
    clock.t += 3 * 86_400_000
    const miss = await a.record(attempt('mm.a2', false, null))
    clock.t += 5_000
    const twin = await a.record({ ...attempt('mm.a2', false, 1), tw: miss.id } as NewEv)
    clock.t += 5_000
    await a.record({ k: 'fx', ref: twin.id, fix: 'right' })
    const everything = await allOf(a)
    expect(a.derived).toEqual(fold(sch, everything, undefined, GRAPH))
    expect(a.derived.lastAgain['mm.a2']).toBeUndefined()
  })

  it("records after pulling another device's event stamped ahead of this clock, and still sends it", async () => {
    const server = new FakeServer(), clockA = { t: T0 }, clockB = { t: T0 + 3 * 60_000 }
    const a = await device('s1', clockA), b = await device('s2', clockB)
    await a.connect(server.remote({ online: true })); await b.connect(server.remote({ online: true }))
    await b.record(attempt('mm.a1', true, 3))
    await tick()
    await a.pull()
    const s = await a.record(attempt('mm.a1', true, null))
    expect(s.t).toBeGreaterThan(clockB.t)
    await tick()
    expect(server.ev.has(s.id)).toBe(true)
    // Far ahead (an hour): this event sorts first, and a re-fold keeps the state right.
    clockB.t += 3_600_000
    await b.record(attempt('mm.a4', true, 3))
    await tick()
    await a.pull()
    clockA.t += 1000
    const late = await a.record(attempt('mm.a4', false, null))
    await tick()
    expect(server.ev.has(late.id)).toBe(true)
    expect(a.derived).toEqual(fold(sch, await allOf(a), undefined, GRAPH))
  })

  it('folds what another tab records, and a snapshot that missed events is never used', async () => {
    const clock = { t: T0 }
    const idb = new IDBFactory()
    const name = `tabs-${Math.random()}`
    const tab = async () => EventStore.open({ local: await openLocal('tabs', idb), sch, graph: GRAPH, random: rng('tabs').next, now: () => clock.t, channel: name })
    const a = await tab(), b = await tab()
    await a.record(attempt('mm.a1', true, 3))
    clock.t += 1000
    await b.record(attempt('mm.a2', true, 3))
    await tick()
    const truth = fold(sch, await allOf(a), undefined, GRAPH)
    expect(a.derived).toEqual(truth)
    expect(b.derived).toEqual(truth)
    // An event stored but never folded (a crash mid-merge): the newest snapshot no longer counts.
    const local = await openLocal('tabs', idb)
    await putEvents(local, [{ ...attempt('mm.a4', false, null), id: eventId('wzzzzz', 0), t: T0 + 500 } as Stored])
    const c = await EventStore.open({ local, sch, graph: GRAPH, random: rng('tabs').next, now: () => clock.t })
    expect(c.derived).toEqual(fold(sch, await allOf(c), undefined, GRAPH))
    expect(c.derived.skills['mm.a4']).toBeDefined()
  })

  it('skips malformed events in a backup instead of breaking every later launch, and sends the new ones', async () => {
    const clock = { t: T0 }
    const good = { ...attempt('mm.a1', true, 3), id: eventId('wqqqqq', 0), t: T0 - 1000 }
    const json = JSON.stringify({ format: BACKUP_FORMAT, version: 1, events: [good, { ...good, id: 'not-an-id' }, { ...good, id: eventId('wqqqqq', 1), k: 'zz' }] })
    const blob = await new Response(new Blob([json]).stream().pipeThrough(new CompressionStream('gzip'))).blob()
    const local = await openLocal('bk', new IDBFactory())
    const a = await EventStore.open({ local, sch, graph: GRAPH, random: rng('bk').next, now: () => clock.t })
    expect(await a.importBackup(blob)).toEqual({ added: 1 })
    expect(await outboxCount(local)).toBe(1)
    const again = await EventStore.open({ local, sch, graph: GRAPH, random: rng('bk').next, now: () => clock.t })
    expect(again.derived.skills['mm.a1'].attempts).toBe(1)
  })
})

async function allOf(s: EventStore): Promise<Stored[]> {
  const blob = await s.exportBackup()
  const text = await new Response(blob.stream().pipeThrough(new DecompressionStream('gzip'))).text()
  return (JSON.parse(text) as { events: Stored[] }).events
}

