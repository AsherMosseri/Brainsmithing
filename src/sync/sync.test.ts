import { describe, expect, it } from 'vitest'
import { rng } from '../engine/rng.ts'
import { newWriterId, eventId, parseEventId, compareEvents, nextTime, isWriterId } from './ids.ts'
import { placeEvent, mergeBuckets, parseBucketId, MAX_EVENTS, type OpenBucket } from './buckets.ts'
import type { Ev, AttemptEv } from './events.ts'

const at = (t: number, extra: Partial<AttemptEv> = {}): AttemptEv => ({
  k: 'at', t, skill: 'mm.a1', gen: 'mm.a1@1', seed: 1, tier: 1, prompt: '8 + 5', ans: '13', resp: '13', ok: true, ms: 1800, b: -1, g: null, ...extra,
})

describe('ids', () => {
  it('makes valid writer and event ids that round-trip', () => {
    const r = rng(3)
    for (let i = 0; i < 200; i++) {
      const w = newWriterId(r.next)
      expect(isWriterId(w)).toBe(true)
      const seq = r.int(0, 36 ** 6 - 1)
      const id = eventId(w, seq)
      expect(id).toMatch(/^w[a-z0-9]{5}_[a-z0-9]{6}$/)
      expect(parseEventId(id)).toEqual({ writer: w, seq })
    }
    expect(() => eventId('abc', 1)).toThrow()
    expect(() => eventId('wabcde', -1)).toThrow()
  })
  it('keeps time strictly increasing per writer', () => {
    expect(nextTime(100, 50)).toBe(100)
    expect(nextTime(100, 100)).toBe(101)
    expect(nextTime(90, 100)).toBe(101)
  })
  it('orders by time, then writer, then sequence', () => {
    const evs = [
      { id: eventId('wbbbbb', 1), t: 5 },
      { id: eventId('waaaaa', 2), t: 5 },
      { id: eventId('waaaaa', 10), t: 5 },
      { id: eventId('wzzzzz', 0), t: 4 },
    ].sort(compareEvents)
    expect(evs.map((e) => e.id)).toEqual(['wzzzzz_000000', 'waaaaa_000002', 'waaaaa_00000a', 'wbbbbb_000001'])
  })
})

describe('buckets', () => {
  it('rolls to a new part at 500 events and at a new date', () => {
    let cur: OpenBucket | null = null
    const t0 = new Date(2026, 11, 4, 18).getTime()
    const ids = new Set<string>()
    for (let i = 0; i < MAX_EVENTS + 1; i++) {
      cur = placeEvent(cur, 'wabc12', eventId('wabc12', i), at(t0 + i))
      ids.add(cur.id)
    }
    expect([...ids]).toEqual(['20261204_wabc12_0', '20261204_wabc12_1'])
    cur = placeEvent(cur, 'wabc12', eventId('wabc12', 999), at(new Date(2026, 11, 5, 9).getTime()))
    expect(cur.id).toBe('20261205_wabc12_0')
    expect(parseBucketId(cur.id)).toEqual({ date: '20261205', writer: 'wabc12', part: 0 })
  })
  it('rolls on size before count when events are large', () => {
    let cur: OpenBucket | null = null
    const t0 = new Date(2026, 11, 4, 18).getTime()
    let parts = 0
    for (let i = 0; i < 400; i++) {
      const next: OpenBucket = placeEvent(cur, 'wabc12', eventId('wabc12', i), at(t0 + i, { prompt: 'x'.repeat(2000) }))
      if (next.part !== cur?.part) parts++
      cur = next
      expect(cur.bytes).toBeLessThanOrEqual(300_000)
    }
    expect(parts).toBeGreaterThan(1)
  })
  it('merges two offline devices without losing or duplicating events', () => {
    const r = rng(11)
    const devA: Record<string, Ev> = {}, devB: Record<string, Ev> = {}
    let tA = 0, tB = 0
    for (let i = 0; i < 300; i++) {
      tA = nextTime(1000 + r.int(0, 5000) + i * 10, tA)
      devA[eventId('waaaaa', i)] = at(tA)
      tB = nextTime(1000 + r.int(0, 5000) + i * 10, tB)
      devB[eventId('wbbbbb', i)] = at(tB)
    }
    const merged = mergeBuckets([devA, devB, devA]) // a re-read bucket is harmless
    expect(merged.length).toBe(600)
    const again = mergeBuckets([devB, devA])
    expect(again.map((e) => e.id)).toEqual(merged.map((e) => e.id))
    for (let i = 1; i < merged.length; i++) expect(compareEvents(merged[i - 1], merged[i])).toBeLessThan(0)
  })
})
