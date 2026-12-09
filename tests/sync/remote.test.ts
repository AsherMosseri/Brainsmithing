// Runs against the Firestore emulator with the owner-only rules:
//   npm run test:rules
import 'fake-indexeddb/auto'
import { IDBFactory } from 'fake-indexeddb'
import { readFileSync } from 'node:fs'
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { initializeTestEnvironment, type RulesTestEnvironment } from '@firebase/rules-unit-testing'
import { disableNetwork, doc, enableNetwork, getDoc, type Firestore } from 'firebase/firestore'
import { appendEvents, fetchSince, firestoreRemote } from '../../src/sync/remote.ts'
import { openLocal, getMeta, outboxCount } from '../../src/sync/local.ts'
import { EventStore } from '../../src/sync/store.ts'
import { createSchedulers } from '../../src/engine/fsrs.ts'
import { rng } from '../../src/engine/rng.ts'
import { GRAPH } from '../../src/subjects/mental/catalog.ts'
import { mergeBuckets } from '../../src/sync/buckets.ts'
import { eventId } from '../../src/sync/ids.ts'
import type { AttemptEv } from '../../src/sync/events.ts'

const RULES_FILE = process.env.RULES_FILE ?? 'firestore.rules'
const rules = readFileSync(RULES_FILE, 'utf8')
const OWNER = /function owner\(\) \{ return '([^']+)'; \}/.exec(rules)?.[1]
const deployable = OWNER !== undefined

let env: RulesTestEnvironment
beforeAll(async () => {
  env = await initializeTestEnvironment({ projectId: 'demo-brainsmithing', firestore: { rules } })
})
afterAll(async () => { await env?.cleanup() })
beforeEach(async () => { await env.clearFirestore() })

const at = (t: number, seed: number): AttemptEv => ({
  k: 'at', t, skill: 'mm.a1', gen: 'mm.a1@1', seed, tier: 1, prompt: '8 + 5', ans: '13', resp: '13', ok: true, ms: 1500, b: -1.5, g: null,
})

describe.runIf(deployable)('event log against the emulator', () => {
  const db = () => env.authenticatedContext(OWNER!).firestore() as unknown as Firestore

  it('appends from two devices and reads everything back in canonical order', async () => {
    const t0 = new Date(2026, 11, 7, 18).getTime()
    const a = Array.from({ length: 30 }, (_, i) => ({ id: eventId('waaaaa', i), ev: at(t0 + i * 1000, i) }))
    const b = Array.from({ length: 30 }, (_, i) => ({ id: eventId('wbbbbb', i), ev: at(t0 + i * 1000 + 500, i) }))
    const dbA = db(), dbB = db()
    let openA = null
    for (let i = 0; i < a.length; i += 7) {
      const w = appendEvents(dbA, OWNER!, 'waaaaa', openA, a.slice(i, i + 7))
      openA = w.open
      await w.acked
    }
    await appendEvents(dbB, OWNER!, 'wbbbbb', null, b).acked
    const all = await fetchSince(db(), OWNER!, null)
    const merged = mergeBuckets(all.buckets)
    expect(merged.length).toBe(60)
    expect(merged[0].id).toBe('waaaaa_000000')
    expect(merged[1].id).toBe('wbbbbb_000000')
    expect(all.maxU).toBeGreaterThan(0)
  })

  it('fetches only buckets changed since the last sync', async () => {
    const t0 = new Date(2026, 11, 7, 18).getTime()
    await appendEvents(db(), OWNER!, 'waaaaa', null, [{ id: eventId('waaaaa', 0), ev: at(t0, 0) }]).acked
    const first = await fetchSince(db(), OWNER!, null)
    // Pretend the last sync was long after the overlap window.
    const later = await fetchSince(db(), OWNER!, first.maxU + 10 * 60_000)
    expect(later.reads).toBe(0)
    const day2 = new Date(2026, 11, 8, 18).getTime()
    await appendEvents(db(), OWNER!, 'waaaaa', null, [{ id: eventId('waaaaa', 1), ev: at(day2, 1) }]).acked
    const since = await fetchSince(db(), OWNER!, first.maxU + 1)
    expect(mergeBuckets(since.buckets).map((e) => e.id)).toContain('waaaaa_000001')
  })

  it('keeps earlier events when a bucket is merged again', async () => {
    const t0 = new Date(2026, 11, 7, 18).getTime()
    const w1 = appendEvents(db(), OWNER!, 'waaaaa', null, [{ id: eventId('waaaaa', 0), ev: at(t0, 0) }])
    await w1.acked
    await appendEvents(db(), OWNER!, 'waaaaa', w1.open, [{ id: eventId('waaaaa', 1), ev: at(t0 + 1, 1) }]).acked
    const snap = await getDoc(doc(db(), 'users', OWNER!, 'log', w1.open!.id))
    expect(Object.keys(snap.data()!.ev).sort()).toEqual(['waaaaa_000000', 'waaaaa_000001'])
  })

  it('syncs two event stores through Firestore, and a restart keeps filling the same bucket', async () => {
    const sch = await createSchedulers()
    const clock = { t: new Date(2026, 11, 7, 18).getTime() }
    const mk = async (name: string) => {
      const local = await openLocal(name, new IDBFactory())
      const store = await EventStore.open({ local, sch, graph: GRAPH, random: rng(name).next, now: () => clock.t })
      return { local, store }
    }
    const a = await mk('ea'), b = await mk('eb')
    await a.store.connect(firestoreRemote(db(), OWNER!, a.store.writer, a.local))
    await b.store.connect(firestoreRemote(db(), OWNER!, b.store.writer, b.local))
    for (let i = 0; i < 5; i++) {
      clock.t += 60_000
      await a.store.record({ ...at(clock.t, i), g: i === 0 ? 3 : null } as never)
    }
    await new Promise((r) => setTimeout(r, 200))
    const pulled = await b.store.pull()
    expect(pulled.fresh).toBe(5)
    expect(b.store.derived.skills['mm.a1'].attempts).toBe(5)
    expect(b.store.derived.cards['mm.a1']).toBeDefined()
    const open = await getMeta<{ id: string; count: number }>(a.local, 'openBucket')
    expect(open?.count).toBe(5)
    // Restart A: same writer, same open bucket, the next event lands in it.
    const a2 = await EventStore.open({ local: a.local, sch, graph: GRAPH, random: rng('x').next, now: () => clock.t })
    await a2.connect(firestoreRemote(db(), OWNER!, a2.writer, a.local))
    clock.t += 60_000
    await a2.record({ ...at(clock.t, 9), g: null } as never)
    await new Promise((r) => setTimeout(r, 200))
    expect((await getMeta<{ id: string; count: number }>(a.local, 'openBucket'))).toMatchObject({ id: open!.id, count: 6 })
    expect((await b.store.pull()).fresh).toBe(1)
  })

  it('queues every answer recorded offline with Firestore at once, and empties the outbox once the server has them', async () => {
    const sch = await createSchedulers()
    const clock = { t: new Date(2026, 11, 7, 18).getTime() }
    const local = await openLocal('off', new IDBFactory())
    const store = await EventStore.open({ local, sch, graph: GRAPH, random: rng('off').next, now: () => clock.t })
    const fs = db()
    await store.connect(firestoreRemote(fs, OWNER!, store.writer, local))
    await disableNetwork(fs)
    for (let i = 0; i < 4; i++) { clock.t += 60_000; await store.record({ ...at(clock.t, i), g: null } as never) }
    await new Promise((r) => setTimeout(r, 200))
    // Each write was placed without waiting for the one before it to reach the server.
    expect((await getMeta<{ count: number }>(local, 'openBucket'))?.count).toBe(4)
    expect(await outboxCount(local)).toBe(4)
    await enableNetwork(fs)
    for (let k = 0; k < 50 && (await outboxCount(local)) > 0; k++) await new Promise((r) => setTimeout(r, 100))
    expect(await outboxCount(local)).toBe(0)
    expect(store.sync.pending).toBe(0)
    const open = await getMeta<{ id: string }>(local, 'openBucket')
    const snap = await getDoc(doc(fs, 'users', OWNER!, 'log', open!.id))
    expect(Object.keys(snap.data()!.ev)).toHaveLength(4)
  })
})
