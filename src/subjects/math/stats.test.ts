import { beforeAll, describe, expect, it } from 'vitest'
import { studyDay } from '../../engine/day.ts'
import { empty, type Derived } from '../../engine/fold.ts'
import { createSchedulers, type Schedulers } from '../../engine/fsrs.ts'
import { STRANDS } from '../../gen/math/index.ts'
import { mentalStats } from '../mental/stats.ts'
import { MATH_ORDER, strandOf } from './catalog.ts'
import { strandMark } from './check.ts'
import { knowing, simulateMath } from './sim-learner.ts'
import { hasMath, mathStats } from './stats.ts'

let sch: Schedulers
beforeAll(async () => { sch = await createSchedulers() })

describe('math on the Stats screen', () => {
  it('shows nothing before the check, and part-way through says so', () => {
    const now = new Date(2027, 0, 11, 17), d = empty()
    expect(hasMath(d)).toBe(false)
    expect(mathStats(d, sch, now)).toMatchObject({ pref: null, check: 'not started', strands: [], retention: null, fading: [] })
    d.checks.ma = [{ skill: 'ma.s1.03', ok: true, ms: 5000, tier: 2, day: 1 }]
    expect(hasMath(d)).toBe(true)
    expect(mathStats(d, sch, now).check).toBe('part-way')
    d.marks[strandMark('s1')] = { placed: 1 } as Derived['marks'][string]
    expect(mathStats(d, sch, now).strands.map((s) => s.title)).toEqual([STRANDS.s1])
  })

  it('counts every skill once, and adds its reviews to the time ahead', { timeout: 60_000 }, async () => {
    const { days } = await simulateMath({ sch, days: 40, seed: 'stats', knows: knowing('stats', 0.3) })
    const { d, day } = days.at(-1)!, now = new Date(2027, 0, 4 + day, 18), today = studyDay(now)
    const s = mathStats(d, sch, now)
    expect(s.check).toBe('done')
    expect(s.pref).toBeGreaterThan(0.2)
    for (const x of s.strands) expect(x.known + x.learning + x.toLearn).toBe(MATH_ORDER.filter((id) => strandOf(id) === x.strand).length)
    expect(s.reviewSuccess.of).toBeGreaterThan(5)
    expect(s.reviewSuccess.right).toBeLessThanOrEqual(s.reviewSuccess.of)
    expect(s.retention).toBeGreaterThan(0.5)
    expect(s.forecast).toHaveLength(30)
    const soon = MATH_ORDER.some((id) => d.cards[id] && d.cards[id].dueDay < today + 30)
    expect(s.forecast.some((m) => m > 0)).toBe(soon)
    // Mental math's own numbers don't count math's.
    expect(mentalStats(d, sch, now).tricks.every((t) => t.id.startsWith('mm.'))).toBe(true)
  })
})
