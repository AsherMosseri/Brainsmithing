// Event buckets: users/{uid}/log/{YYYYMMDD}_{writer}_{part}. One bucket per
// device per day, so two devices never write the same document. A new part
// starts at 500 events or about 300 KB, far under Firestore's 1 MiB and
// 40,000-index-entry limits (a rejected offline write is dropped silently).

import type { Ev, Stored } from './events.ts'
import { compareEvents } from './ids.ts'

export const MAX_EVENTS = 500
export const MAX_BYTES = 300_000

export function dateKey(t: number): string {
  const d = new Date(t)
  return `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`
}

export const bucketId = (date: string, writer: string, part: number) => `${date}_${writer}_${part}`

export function parseBucketId(id: string): { date: string; writer: string; part: number } {
  const m = /^(\d{8})_(w[a-z0-9]{5})_(\d+)$/.exec(id)
  if (!m) throw new Error(`bad bucket id ${id}`)
  return { date: m[1], writer: m[2], part: Number(m[3]) }
}

/** Rough serialized size of one event in a bucket's `ev` map. */
export const evBytes = (id: string, ev: Ev) => id.length + JSON.stringify(ev).length + 8

export interface OpenBucket {
  id: string
  date: string
  part: number
  count: number
  bytes: number
}

/**
 * Where the next event goes: the bucket for `date`, the day it's written (an
 * older event re-sent today goes into today's bucket, so an old day's full
 * part never grows past the caps). Starts a new part when the date changes or
 * the current part would pass either cap.
 */
export function placeEvent(cur: OpenBucket | null, writer: string, id: string, ev: Ev, date = dateKey(ev.t)): OpenBucket {
  const size = evBytes(id, ev)
  if (cur && cur.date === date && cur.count + 1 <= MAX_EVENTS && cur.bytes + size <= MAX_BYTES) {
    return { ...cur, count: cur.count + 1, bytes: cur.bytes + size }
  }
  const part = cur && cur.date === date ? cur.part + 1 : 0
  return { id: bucketId(date, writer, part), date, part, count: 1, bytes: size }
}

/** Union of events from many buckets, keyed by id, in canonical order. */
export function mergeBuckets(buckets: Iterable<Record<string, Ev>>): Stored[] {
  const byId = new Map<string, Stored>()
  for (const ev of buckets) for (const [id, e] of Object.entries(ev)) if (!byId.has(id)) byId.set(id, { ...e, id })
  return [...byId.values()].sort(compareEvents)
}
