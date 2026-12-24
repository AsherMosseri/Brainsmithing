import 'fake-indexeddb/auto' // IDBKeyRange and friends as globals, like a browser
import { forceCloseDatabase, IDBFactory } from 'fake-indexeddb'
import { beforeAll, describe, expect, it } from 'vitest'
import { rng } from '../engine/rng.ts'
import { createSchedulers, type Schedulers } from '../engine/fsrs.ts'
import { fold } from '../engine/fold.ts'
import { allEvents, eventsFrom, getMeta, openLocal, outboxCount, outboxIds, putEvents, putSnapshot, record, snapshotBefore, writerId } from './local.ts'
import type { AttemptEv } from './events.ts'

let sch: Schedulers
beforeAll(async () => { sch = await createSchedulers() })

const attempt = (seed: number): Omit<AttemptEv, 't'> => ({
  k: 'at', skill: 'mm.a1', gen: 'mm.a1@1', seed, tier: 1, prompt: '8 + 5', ans: '13', resp: '13', ok: true, ms: 1500, b: -1.5, g: 3, vis: true,
})

describe('local store', () => {
  it('keeps one writer id per install', async () => {
    const s = await openLocal('t1', new IDBFactory())
    const r = rng(1)
    const w = await writerId(s, r.next)
    expect(await writerId(s, r.next)).toBe(w)
  })

  it('opens again after the browser closes the database, so answers keep saving', async () => {
    const s = await openLocal('t1b', new IDBFactory())
    await record(s, 'waaaaa', attempt(1))
    for (let i = 0; i < 2; i++) {
      forceCloseDatabase(s.db as unknown as Parameters<typeof forceCloseDatabase>[0])
      await new Promise((r) => setTimeout(r, 20))
      await record(s, 'waaaaa', attempt(2 + i))
    }
    expect(await allEvents(s)).toHaveLength(3)
  })

  it('allocates sequence numbers and strictly increasing times, even when many records race', async () => {
    const s = await openLocal('t2', new IDBFactory())
    const now = new Date(2026, 11, 7, 18).getTime()
    const out = await Promise.all(Array.from({ length: 50 }, (_, i) => record(s, 'waaaaa', attempt(i), now)))
    const ids = new Set(out.map((e) => e.id)), ts = new Set(out.map((e) => e.t))
    expect(ids.size).toBe(50)
    expect(ts.size).toBe(50)
    expect(await getMeta(s, 'seq')).toBe(50)
    // A clock that jumps backwards still gives a later time.
    const back = await record(s, 'waaaaa', attempt(99), now - 3_600_000)
    expect(back.t).toBeGreaterThan(Math.max(...ts))
  })

  it('adds server events once and reports which were new', async () => {
    const s = await openLocal('t3', new IDBFactory())
    const mine = await record(s, 'waaaaa', attempt(1), 1000)
    const theirs = { ...mine, id: 'wbbbbb_000000', t: 2000 }
    expect((await putEvents(s, [mine, theirs])).map((e) => e.id)).toEqual(['wbbbbb_000000'])
    expect((await allEvents(s)).length).toBe(2)
    expect((await eventsFrom(s, 1500)).map((e) => e.id)).toEqual(['wbbbbb_000000'])
  })

  it('resumes from a snapshot to the same state as a full fold', async () => {
    const s = await openLocal('t4', new IDBFactory())
    const t0 = new Date(2026, 11, 1, 18).getTime()
    for (let i = 0; i < 40; i++) await record(s, 'waaaaa', { ...attempt(i), ok: i % 4 !== 0, g: i % 5 === 0 ? 3 : null }, t0 + i * 3_600_000)
    const evs = await allEvents(s)
    const half = fold(sch, evs.filter((e) => e.t < t0 + 20 * 3_600_000))
    await putSnapshot(s, 1, half)
    const snap = await snapshotBefore(s)
    expect(snap).not.toBeNull()
    const rest = await eventsFrom(s, snap!.last!.t + 1)
    expect(fold(sch, rest, snap!)).toEqual(fold(sch, evs))
  })

  it('keeps only the newest few snapshots', async () => {
    const s = await openLocal('t5', new IDBFactory())
    for (let d = 1; d <= 5; d++) await putSnapshot(s, d, { ...fold(sch, []), last: { id: `waaaaa_00000${d}`, t: d } })
    const all = await snapshotBefore(s)
    expect(all?.last?.t).toBe(5)
    expect(await snapshotBefore(s, 3)).toBeNull()
  })
})

describe('upgrade to the outbox (version 2)', () => {
  it("queues this device's own events from a version-1 database, and no one else's", async () => {
    const idb = new IDBFactory()
    // A version-1 database as the first release left it.
    await new Promise<void>((resolve, reject) => {
      const open = idb.open('v1', 1)
      open.onupgradeneeded = () => {
        const db = open.result
        db.createObjectStore('events', { keyPath: 'id' }).createIndex('t', 't')
        db.createObjectStore('meta')
        db.createObjectStore('snapshots')
        const tx = open.transaction!
        tx.objectStore('meta').put('wmine1', 'writer')
        for (const [id, t] of [['wmine1_000000', 1], ['wother_000000', 2], ['wmine1_000001', 3]] as const) {
          tx.objectStore('events').put({ id, t, k: 'st', key: 'x', val: t })
        }
      }
      open.onsuccess = () => { open.result.close(); resolve() }
      open.onerror = () => reject(open.error)
    })
    const s = await openLocal('v1', idb)
    expect((await outboxIds(s)).sort()).toEqual(['wmine1_000000', 'wmine1_000001'])
    expect(await outboxCount(s)).toBe(2)
    // A fresh database starts with an empty outbox.
    expect(await outboxCount(await openLocal('fresh', idb))).toBe(0)
  })
})
