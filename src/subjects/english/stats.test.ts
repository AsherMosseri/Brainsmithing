import { beforeAll, describe, expect, it } from 'vitest'
import { studyDay } from '../../engine/day.ts'
import first from '../../../data/english/live-edges.json'
import { empty, type Derived } from '../../engine/fold.ts'
import { createSchedulers, type Schedulers } from '../../engine/fsrs.ts'
import { ENGLISH_STRANDS } from '../../gen/english/map.ts'
import { mathStats } from '../math/stats.ts'
import { knowing, knowingEnglish, simulateMath } from '../math/sim-learner.ts'
import { clusterOf, ENGLISH_ORDER, strandOf } from './catalog.ts'
import { clusterMark } from './check.ts'
import { englishStats, hasEnglish } from './stats.ts'

let sch: Schedulers
beforeAll(async () => { sch = await createSchedulers() })

describe('English on the Stats screen', () => {
  it('shows nothing before the check, and a strand once all of its questions are done', () => {
    const now = new Date(2027, 0, 11, 17), d = empty()
    expect(hasEnglish(d)).toBe(false)
    expect(englishStats(d, sch, now)).toMatchObject({ pref: null, check: 'not started', strands: [], retention: null, fading: [] })
    d.checks.en = [{ skill: 'en.g.b06', ok: true, ms: 5000, tier: 2, day: 1 }]
    expect(hasEnglish(d)).toBe(true)
    expect(englishStats(d, sch, now).check).toBe('part-way')
    const clusters = [...new Set(ENGLISH_ORDER.filter((id) => strandOf(id) === 'b').map(clusterOf))]
    clusters.forEach((c, i) => {
      expect(englishStats(d, sch, now).strands.map((s) => s.title), `${i} of its clusters done`).not.toContain(ENGLISH_STRANDS.b)
      d.marks[clusterMark(c)] = { placed: 1 } as Derived['marks'][string]
    })
    expect(englishStats(d, sch, now).strands.map((s) => s.title)).toContain(ENGLISH_STRANDS.b)
  })

  it('keeps the counts of someone checked before in sight while it asks about what’s new', () => {
    const now = new Date(2027, 0, 11, 17), d = empty()
    for (const c of new Set(Object.keys(first).map(clusterOf))) d.marks[clusterMark(c)] = { placed: 1 } as Derived['marks'][string]
    d.marks['en.g.g01'] = { started: 3, passed: 3, placed: 3 } as Derived['marks'][string]
    const s = englishStats(d, sch, now)
    expect(s.check).toBe('new topics')
    // Eleven strands had some of the first 56 skills in them, and the parts of a sentence wait for their questions.
    expect(s.strands.map((x) => x.strand).join('')).toBe('bcdefghijkl')
    expect(s.strands.find((x) => x.strand === 'g')).toMatchObject({ known: 1, learning: 0, toLearn: 20 })
  })

  it('counts every skill once, and adds its reviews to the time ahead, apart from math’s', { timeout: 60_000 }, async () => {
    const { days } = await simulateMath({ sch, days: 60, seed: 'stats en', len: 20, english: true, knows: knowing('stats', 0.3), knowsEnglish: knowingEnglish('stats', 0.4) })
    const { d, day } = days.at(-1)!, now = new Date(2027, 0, 4 + day, 18), today = studyDay(now), s = englishStats(d, sch, now)
    expect(s.check).toBe('done')
    expect(s.pref).toBeGreaterThan(0.2)
    expect(s.strands.reduce((n, x) => n + x.known + x.learning + x.toLearn, 0)).toBe(ENGLISH_ORDER.length)
    expect(s.reviewSuccess.of).toBeGreaterThan(3)
    expect(s.forecast).toHaveLength(30)
    expect(s.forecast.some((m) => m > 0)).toBe(ENGLISH_ORDER.some((id) => d.cards[id] && d.cards[id].dueDay < today + 30))
    expect(mathStats(d, sch, now).strands.every((x) => x.strand.startsWith('s'))).toBe(true)
  })
})
