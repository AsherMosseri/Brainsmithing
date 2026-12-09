import { beforeAll, describe, expect, it } from 'vitest'
import { createSchedulers, type Schedulers } from './fsrs.ts'
import { fold, TREND_DAYS } from './fold.ts'
import { prefChange, prefSeries } from './trend.ts'
import { eventId } from '../sync/ids.ts'
import type { Stored } from '../sync/events.ts'
import { studyDay } from './day.ts'
import { pref } from './elo.ts'

let sch: Schedulers
beforeAll(async () => { sch = await createSchedulers() })

const T0 = new Date(2026, 8, 1, 18).getTime()
let seq = 0
const at = (day: number, skill: string, ok: boolean): Stored => ({
  id: eventId('wtrend', seq++), k: 'at', t: T0 + day * 86_400_000 + seq * 1000, skill, gen: `${skill}@1`, seed: seq, tier: 1,
  prompt: '1 + 1', ans: '2', resp: ok ? '2' : '3', ok, ms: 2000, b: -0.5, g: null, vis: true,
})

describe('Pref trend', () => {
  it('shows the last 30 days against the 30 before, carrying values over days without answers', () => {
    seq = 0
    const evs: Stored[] = []
    // Days 0-39: mostly misses; days 40-99: right every time, but only every third day.
    for (let day = 0; day < 100; day++) {
      if (day >= 40 && day % 3 !== 0) continue
      for (let i = 0; i < 4; i++) evs.push(at(day, 'mm.a1', day >= 40 || i === 0))
    }
    const d = fold(sch, evs)
    const today = studyDay(new Date(T0 + 99 * 86_400_000))
    expect(Object.keys(d.trend).length).toBeLessThanOrEqual(TREND_DAYS + 1)
    const s = prefSeries(d, 'mm', today, 61)
    expect(s.every((x) => x !== null)).toBe(true)
    expect(s.at(-1)).toBeCloseTo(pref(d.subjects.mm.v, 0), 10)
    const ch = prefChange(d, 'mm', today)
    expect(ch.last30).not.toBeNull()
    expect(ch.prev30).not.toBeNull()
    expect(ch.prev30!).toBeGreaterThan(0)
    // A skill's own series follows its estimate too.
    expect(prefSeries(d, 'mm', today, 1, 'mm.a1')[0]).toBeCloseTo(pref(d.subjects.mm.v, d.skills['mm.a1'].v), 10)
  })

  it('has nothing to compare before the first answer', () => {
    seq = 1000
    const d = fold(sch, [at(0, 'mm.a1', true)])
    const today = studyDay(new Date(T0 + 10 * 86_400_000))
    expect(prefChange(d, 'mm', today)).toEqual({ last30: null, prev30: null })
    expect(prefSeries(d, 'mm', today, 11)[0]).not.toBeNull()
    expect(prefSeries(d, 'mm', today, 12)[0]).toBeNull()
  })
})
