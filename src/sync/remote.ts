// Firestore side of the event log. Rules for every write here:
// - never write an empty map (merge would treat it as an overwrite)
// - never update(): it fails on a missing bucket and the queued write is dropped
// - no transactions on the answer path (they fail offline)

import {
  collection, deleteDoc, doc, getDocFromServer, getDocsFromServer, query, serverTimestamp, setDoc, Timestamp, waitForPendingWrites, where, type Firestore,
} from 'firebase/firestore'
import { dateKey, mergeBuckets, placeEvent, type OpenBucket } from './buckets.ts'
import type { Ev } from './events.ts'
import { getMeta, setMeta, type LocalStore } from './local.ts'
import { addUsage, overLimit, type Usage } from './usage.ts'
import { studyDay } from '../engine/day.ts'
import type { Piece, PieceRemote } from './pieces.ts'
import type { Pending, Remote } from './store.ts'

/** Re-read buckets changed up to this long before the last sync, to cover clock and commit races. */
export const OVERLAP_MS = 120_000

/** Group events into bucket writes (pure). `date` is the write day; by default each event's own day. */
export function bucketWrites(writer: string, open: OpenBucket | null, items: readonly Pending[], date?: string) {
  const writes = new Map<string, Record<string, Ev>>()
  let cur = open
  for (const { id, ev } of items) {
    cur = placeEvent(cur, writer, id, ev, date ?? dateKey(ev.t))
    const m = writes.get(cur.id) ?? {}
    m[id] = ev
    writes.set(cur.id, m)
  }
  return { open: cur, writes }
}

const logCol = (db: Firestore, uid: string) => collection(db, 'users', uid, 'log')

/**
 * Queue events for the server. The writes land in the local cache at once; the
 * returned `acked` promise resolves only when the server confirms (it stays
 * pending while offline, which is what the "n unsynced" badge counts).
 */
export function appendEvents(db: Firestore, uid: string, writer: string, open: OpenBucket | null, items: readonly Pending[], date?: string) {
  if (items.length === 0) return { open, acked: Promise.resolve(), writes: 0 }
  const { open: next, writes } = bucketWrites(writer, open, items, date)
  const acked = Promise.all(
    [...writes].map(([bid, ev]) => setDoc(doc(logCol(db, uid), bid), { ev, u: serverTimestamp() }, { merge: true })),
  ).then(() => undefined)
  return { open: next, acked, writes: writes.size }
}

/**
 * Buckets the server changed since `sinceMs` (minus the overlap), or all of
 * them on a fresh device. Throws when offline; the caller keeps the local copy.
 */
export async function fetchSince(db: Firestore, uid: string, sinceMs: number | null) {
  const q = sinceMs === null ? logCol(db, uid) : query(logCol(db, uid), where('u', '>', Timestamp.fromMillis(sinceMs - OVERLAP_MS)))
  const snap = await getDocsFromServer(q)
  let maxU = sinceMs ?? 0
  const buckets: Record<string, Ev>[] = []
  for (const d of snap.docs) {
    const data = d.data() as { ev?: Record<string, Ev>; u?: Timestamp }
    if (data.ev) buckets.push(data.ev)
    if (data.u) maxU = Math.max(maxU, data.u.toMillis())
  }
  return { buckets, maxU, reads: snap.size }
}

const subCol = (db: Firestore, uid: string) => collection(db, 'users', uid, 'subs')

/**
 * Submissions: users/{uid}/subs/{id}, created and deleted, never changed. The
 * text and the prompt are fields of their own because those two names are left
 * out of Firestore's indexes. `count` takes the reads and writes billed.
 */
export function firestorePieces(db: Firestore, uid: string, count: (reads: number, writes: number) => Promise<void> = async () => undefined): PieceRemote {
  return {
    async put({ id, ...rest }: Piece) {
      const ref = doc(subCol(db, uid), id)
      void count(0, 1)
      try { await setDoc(ref, { ...rest, u: serverTimestamp() }) } catch (e) {
        // The rules refuse a second write of a piece, and a piece can be sent twice when the app
        // closed before the first answer came. If the server has it, that's all that was wanted.
        if ((e as { code?: string }).code !== 'permission-denied') throw e
        void count(1, 0)
        if (!(await getDocFromServer(ref)).exists()) throw e
      }
    },
    async remove(id) { void count(0, 1); await deleteDoc(doc(subCol(db, uid), id)) },
    async fetchSince(since) {
      const snap = await getDocsFromServer(since === null ? subCol(db, uid) : query(subCol(db, uid), where('u', '>', Timestamp.fromMillis(since - OVERLAP_MS))))
      void count(Math.max(1, snap.size), 0)
      let maxU = since ?? 0
      const pieces = snap.docs.map((d) => { const { u, ...rest } = d.data() as { u?: Timestamp }; if (u) maxU = Math.max(maxU, u.toMillis()); return { ...rest, id: d.id } })
      return { pieces, maxU }
    },
  }
}

/**
 * The store's server side on Firestore. The open bucket (which part this
 * device is filling today) is kept on the device so restarts keep filling it.
 */
export function firestoreRemote(db: Firestore, uid: string, writer: string, local: LocalStore): Remote {
  let chain: Promise<unknown> = Promise.resolve()
  /** This device's billed reads and writes today, for the dev-only alert. */
  let counting: Promise<unknown> = Promise.resolve()
  const count = (reads: number, writes: number): Promise<void> => {
    const mine = counting.then(() => countNow(reads, writes))
    counting = mine.catch(() => undefined)
    return mine
  }
  const countNow = async (reads: number, writes: number) => {
    const u = addUsage((await getMeta<Usage>(local, 'fsUsage')) ?? null, studyDay(new Date()), reads, writes)
    await setMeta(local, 'fsUsage', u)
    const over = overLimit(u)
    if (import.meta.env.DEV && over.length) console.warn(`Firestore usage today: ${u.reads} reads, ${u.writes} writes (over the ${over.join(' and ')} alert)`)
  }
  return {
    append(items) {
      // Only choosing the bucket is serialized (it reads and updates the open
      // bucket). The writes themselves go to Firestore's queue at once: waiting
      // for each server confirmation here would hold every later answer in memory
      // while offline, and lose them when the app closes.
      const placed = chain.then(async () => {
        const open = (await getMeta<OpenBucket>(local, 'openBucket')) ?? null
        const w = appendEvents(db, uid, writer, open, items, dateKey(Date.now()))
        await setMeta(local, 'openBucket', w.open)
        await count(0, w.writes)
        return { acked: w.acked }
      })
      chain = placed.catch(() => undefined)
      return placed.then((p) => p.acked)
    },
    async fetchSince(since) {
      const { buckets, maxU, reads } = await fetchSince(db, uid, since)
      await count(Math.max(1, reads), 0) // a query that matches nothing still bills one read
      return { events: mergeBuckets(buckets), maxU }
    },
    waitForPending: () => waitForPendingWrites(db),
    pieces: firestorePieces(db, uid, count),
  }
}
