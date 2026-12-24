// Device check C12: is the fold fast enough on this device? Two runs over a
// made-up history of mental-math answers (one writer, ~12 answers a day, the
// first answer per trick per day graded), through the app's own fold:
//   1. 3,000 answers on the main thread: what a normal startup folds on top
//      of a snapshot. Target: under 100 ms on the iPhone.
//   2. 150,000 answers in the fold worker, from nothing: a fresh device after
//      years of use, or a backup import. Target: under 10 s.
// Nothing is saved: the history is built in memory and thrown away.

import { fold } from '../engine/fold.ts'
import type { Schedulers } from '../engine/fsrs.ts'
import { rng } from '../engine/rng.ts'
import { GRAPH } from '../subjects/graph.ts'
import { ORDER } from '../subjects/mental/catalog.ts'
import { eventId } from '../sync/ids.ts'
import type { Stored } from '../sync/events.ts'
import type { FoldMany } from '../sync/store.ts'

export const QUICK_N = 3_000
export const QUICK_TARGET_MS = 100
export const BIG_N = 150_000
export const BIG_TARGET_MS = 10_000

const DAY = 86_400_000

/** n plausible attempt events, oldest first, ending now. */
export function syntheticHistory(n: number, now = Date.now(), seed = 12): Stored[] {
  const r = rng(seed)
  const perDay = 12
  const days = Math.ceil(n / perDay)
  const out: Stored[] = []
  let seq = 0
  for (let d = 0; d < days && out.length < n; d++) {
    let t = now - (days - d) * DAY + 17 * 3_600_000
    const graded = new Set<string>()
    for (let i = 0; i < perDay && out.length < n; i++) {
      const skill = ORDER[r.int(0, ORDER.length - 1)]
      const ok = r.bool(0.82)
      const g = graded.has(skill) ? (ok ? 3 : null) : ok ? 3 : 1
      graded.add(skill)
      t += r.int(3_000, 25_000)
      out.push({
        id: eventId('wspeed', seq++), k: 'at', t, skill, gen: `${skill}@1`, seed: seq, tier: r.int(1, 3),
        prompt: '48 + 9', ans: '57', resp: ok ? '57' : '17', ok, ms: r.int(900, 9000), b: r.int(-25, 15) / 10,
        g: g as 1 | 3 | null, vis: true, inp: 'pad',
      })
    }
  }
  return out
}

export interface SpeedResult { quickMs: number; bigMs: number }

export async function runSpeedCheck(sch: Schedulers, foldMany: FoldMany): Promise<SpeedResult> {
  const quick = syntheticHistory(QUICK_N)
  const t0 = performance.now()
  fold(sch, quick, undefined, GRAPH)
  const quickMs = performance.now() - t0
  const big = syntheticHistory(BIG_N)
  const t1 = performance.now()
  await foldMany(big, undefined)
  const bigMs = performance.now() - t1
  return { quickMs, bigMs }
}
