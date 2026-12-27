import { describe, expect, it } from 'vitest'
import { rng } from '../engine/rng.ts'
import { longestPause } from './pause.ts'
import type { Level } from './recorder.ts'

/** Talking (true) or not, for so many ms each, read every 50 ms, over a room that hums. */
function take(parts: readonly (readonly [boolean, number])[], { room = 0.002, talk = 0.08, seed = 'a' } = {}): Level[] {
  const r = rng(seed), out: Level[] = []
  let t = 0
  for (const [talking, ms] of parts) for (let i = 0; i < ms; i += 50) { t += 50; out.push({ t, v: (talking ? talk : room) * (0.6 + r.next()) }) }
  return out
}

describe('the longest pause', () => {
  it('is found with its place, to within a moment', () => {
    for (const seed of ['a', 'b', 'c', 'd', 'e']) {
      const p = longestPause(take([[false, 800], [true, 4000], [false, 1800], [true, 6000], [false, 3200], [true, 5000], [false, 900]], { seed }))!
      expect(Math.abs(p.ms - 3200)).toBeLessThanOrEqual(150); expect(Math.abs(p.at - 12_600)).toBeLessThanOrEqual(150)
    }
  })
  it('isn’t the quiet before the first word or after the last', () => {
    expect(longestPause(take([[false, 9000], [true, 8000], [false, 700], [true, 4000], [false, 9000]]))).toBeNull()
  })
  it('isn’t ended by a chair', () => {
    expect(longestPause(take([[true, 5000], [false, 1500], [true, 50], [false, 1500], [true, 5000]]))!.ms).toBeGreaterThan(2900)
  })
  it('says nothing where it can’t be told: a noisy room, no stop at all, silence, a few seconds, or readings that skipped', () => {
    const talk = [[true, 5000], [false, 3000], [true, 5000]] as const
    expect(longestPause(take(talk))).not.toBeNull()
    expect(longestPause(take(talk, { room: 0.02 }))).toBeNull()
    expect(longestPause(take([[true, 20_000]]))).toBeNull()
    expect(longestPause(take([[false, 20_000]]))).toBeNull()
    expect(longestPause([])).toBeNull()
    expect(longestPause(take([[true, 1000], [false, 1500]]))).toBeNull()
    expect(longestPause(take(talk).map((x, i) => (i > 100 ? { ...x, t: x.t + 900 } : x)))).toBeNull()
  })
})
