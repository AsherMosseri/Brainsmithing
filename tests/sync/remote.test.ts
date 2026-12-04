// Runs against the Firestore emulator with the owner-only rules:
//   RULES_FILE=firestore.rules.owner npm run test:rules
import { readFileSync } from 'node:fs'
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { initializeTestEnvironment, type RulesTestEnvironment } from '@firebase/rules-unit-testing'
import { doc, getDoc, type Firestore } from 'firebase/firestore'
import { appendEvents, fetchSince } from '../../src/sync/remote.ts'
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
})
