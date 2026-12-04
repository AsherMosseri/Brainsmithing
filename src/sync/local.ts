// The device's own copy of the event log, plus derived-state snapshots, in
// IndexedDB. The app renders from this at once; Firestore is the sync path.

import type { Derived } from '../engine/fold.ts'
import type { NewEv, Stored } from './events.ts'
import { eventId, newWriterId, nextTime } from './ids.ts'

const VERSION = 1

export interface LocalStore {
  db: IDBDatabase
}

function req<T>(r: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    r.onsuccess = () => resolve(r.result)
    r.onerror = () => reject(r.error)
  })
}
function done(tx: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error)
    tx.onabort = () => reject(tx.error ?? new Error('transaction aborted'))
  })
}

export async function openLocal(name = 'brainsmithing', idb: IDBFactory = indexedDB): Promise<LocalStore> {
  const open = idb.open(name, VERSION)
  open.onupgradeneeded = () => {
    const db = open.result
    const evs = db.createObjectStore('events', { keyPath: 'id' })
    evs.createIndex('t', 't')
    db.createObjectStore('meta')
    db.createObjectStore('snapshots')
  }
  return { db: await req(open) }
}

export async function getMeta<T>(s: LocalStore, key: string): Promise<T | undefined> {
  return (await req(s.db.transaction('meta').objectStore('meta').get(key))) as T | undefined
}
export async function setMeta(s: LocalStore, key: string, val: unknown): Promise<void> {
  const tx = s.db.transaction('meta', 'readwrite')
  tx.objectStore('meta').put(val, key)
  await done(tx)
}

/** This install's writer id, created once. A wiped device gets a new one. */
export async function writerId(s: LocalStore, random: () => number): Promise<string> {
  const existing = await getMeta<string>(s, 'writer')
  if (existing) return existing
  const w = newWriterId(random)
  await setMeta(s, 'writer', w)
  return w
}

/** Run `f` holding a cross-tab lock where the browser has one (two tabs must not share a sequence number). */
async function locked<T>(name: string, f: () => Promise<T>): Promise<T> {
  const locks = (globalThis.navigator as Navigator | undefined)?.locks
  return locks ? (locks.request(name, f) as Promise<T>) : f()
}

/**
 * Record a new event from this device: allocate the next sequence number and
 * a strictly increasing time, and store it, all in one transaction.
 */
export function record(s: LocalStore, writer: string, ev: NewEv, now = Date.now()): Promise<Stored> {
  return locked('brainsmithing-seq', async () => {
    const tx = s.db.transaction(['meta', 'events'], 'readwrite')
    const meta = tx.objectStore('meta')
    const seq = ((await req(meta.get('seq'))) as number | undefined) ?? 0
    const lastT = ((await req(meta.get('lastT'))) as number | undefined) ?? 0
    const t = nextTime(now, lastT)
    const stored = { ...ev, t, id: eventId(writer, seq) } as Stored
    meta.put(seq + 1, 'seq')
    meta.put(t, 'lastT')
    tx.objectStore('events').put(stored)
    await done(tx)
    return stored
  })
}

/** Add events read from the server (ids already exist elsewhere; re-adding is harmless). Returns the ones that were new. */
export async function putEvents(s: LocalStore, evs: readonly Stored[]): Promise<Stored[]> {
  const tx = s.db.transaction('events', 'readwrite')
  const store = tx.objectStore('events')
  const fresh: Stored[] = []
  for (const e of evs) {
    const had = await req(store.getKey(e.id))
    if (had === undefined) { store.put(e); fresh.push(e) }
  }
  await done(tx)
  return fresh
}

export async function allEvents(s: LocalStore): Promise<Stored[]> {
  return (await req(s.db.transaction('events').objectStore('events').getAll())) as Stored[]
}

/** The events with these ids (missing ones are skipped). */
export async function getEvents(s: LocalStore, ids: readonly string[]): Promise<Stored[]> {
  const os = s.db.transaction('events').objectStore('events')
  const out = await Promise.all(ids.map((id) => req(os.get(id) as IDBRequest<Stored | undefined>)))
  return out.filter((e): e is Stored => e !== undefined)
}

/** Events with time >= t (for folding on top of a snapshot). */
export async function eventsFrom(s: LocalStore, t: number): Promise<Stored[]> {
  const idx = s.db.transaction('events').objectStore('events').index('t')
  return (await req(idx.getAll(IDBKeyRange.lowerBound(t)))) as Stored[]
}

/** Keep a few daily snapshots of derived state, keyed by study day. */
export async function putSnapshot(s: LocalStore, day: number, d: Derived, keep = 3): Promise<void> {
  const tx = s.db.transaction('snapshots', 'readwrite')
  const store = tx.objectStore('snapshots')
  store.put(d, day)
  const keys = (await req(store.getAllKeys())) as number[]
  for (const k of keys.sort((a, b) => b - a).slice(keep)) store.delete(k)
  await done(tx)
}

/** The newest snapshot whose last event is strictly before time t (or any, if t is omitted). */
export async function snapshotBefore(s: LocalStore, t = Infinity): Promise<Derived | null> {
  const all = (await req(s.db.transaction('snapshots').objectStore('snapshots').getAll())) as Derived[]
  const ok = all.filter((d) => (d.last ? d.last.t < t : true)).sort((a, b) => (b.last?.t ?? 0) - (a.last?.t ?? 0))
  return ok[0] ?? null
}

/** Drop snapshots that don't include events from time t on (older events just arrived), so no re-fold starts from one. */
export async function dropSnapshotsFrom(s: LocalStore, t: number): Promise<void> {
  const tx = s.db.transaction(['snapshots', 'meta'], 'readwrite')
  const store = tx.objectStore('snapshots')
  const keys = (await req(store.getAllKeys())) as number[]
  const vals = (await req(store.getAll())) as Derived[]
  let dropped = false
  vals.forEach((d, i) => { if (!d.last || d.last.t >= t) { store.delete(keys[i]); dropped = true } })
  if (dropped) tx.objectStore('meta').delete('snapDay')
  await done(tx)
}
