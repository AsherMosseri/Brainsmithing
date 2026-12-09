import { describe, expect, it, beforeAll } from 'vitest'
import { rng, hash32 } from './rng.ts'
import { studyDay, dayStart } from './day.ts'
import { predict, update, uSubj, uSkill, targetB, pref, nearest, initialBeta, TIER_B } from './elo.ts'
import { Grade, gradeItem, gradeSkill, gradeRetry } from './grades.ts'
import { createSchedulers, newCard, review, isDue, retrievability, band, bandFor, reviewedToday, type Schedulers } from './fsrs.ts'
import { speedScore, medianMs, rtValid, eloScore } from './timing.ts'
import { nudgeBias, buttonBias, target, shouldStopLesson } from './targets.ts'
import { best, sProb } from './scorer.ts'

describe('rng', () => {
  it('is deterministic per seed and differs across seeds', () => {
    const a = rng(42), b = rng(42), c = rng(43)
    const xs = [a.next(), a.next(), a.next()]
    expect([b.next(), b.next(), b.next()]).toEqual(xs)
    expect(c.next()).not.toBe(xs[0])
    expect(rng('mm.a1@1:7').next()).toBe(rng(hash32('mm.a1@1:7')).next())
  })
  it('int covers both ends and nothing outside', () => {
    const r = rng(1), seen = new Set<number>()
    for (let i = 0; i < 5000; i++) {
      const x = r.int(3, 9)
      expect(x).toBeGreaterThanOrEqual(3)
      expect(x).toBeLessThanOrEqual(9)
      seen.add(x)
    }
    expect(seen.size).toBe(7)
  })
  it('shuffle keeps every element', () => {
    expect(rng(5).shuffle([1, 2, 3, 4, 5]).sort()).toEqual([1, 2, 3, 4, 5])
  })
})

describe('study day', () => {
  it('starts at 4:00 am local', () => {
    const d = studyDay(new Date(2026, 11, 4, 12))
    expect(studyDay(new Date(2026, 11, 4, 4, 0))).toBe(d)
    expect(studyDay(new Date(2026, 11, 5, 3, 59))).toBe(d)
    expect(studyDay(new Date(2026, 11, 5, 4, 0))).toBe(d + 1)
    expect(studyDay(new Date(2026, 11, 4, 3, 59))).toBe(d - 1)
  })
  it('dayStart round-trips', () => {
    const d = studyDay(new Date(2026, 2, 8, 10)) // a US DST change day
    expect(studyDay(dayStart(d))).toBe(d)
    expect(dayStart(d).getHours()).toBe(4)
  })
})

describe('elo', () => {
  it('predicts 0.5 at equal ability and difficulty, with a guess floor', () => {
    expect(predict(0, 0, 0)).toBeCloseTo(0.5)
    expect(predict(0, 0, 0, 0.25)).toBeCloseTo(0.625)
  })
  it('moves toward the result and keeps step floors', () => {
    const s = { v: 0, n: 0 }, k = { v: 0, n: 0 }
    const up = update(s, k, 0, 1)
    expect(up.p).toBeCloseTo(0.5)
    expect(up.subj.v).toBeCloseTo(0.4)
    expect(up.skill.v).toBeCloseTo(0.5)
    const down = update(s, k, 0, 0, { w: 0.5 })
    expect(down.skill.v).toBeCloseTo(-0.25)
    expect(uSubj(10_000)).toBe(0.05)
    expect(uSkill(10_000)).toBe(0.15)
  })
  it('clamps to [-4, 4]', () => {
    let s = { v: 0, n: 0 }, k = { v: 0, n: 0 }
    for (let i = 0; i < 500; i++) ({ subj: s, skill: k } = update(s, k, 10, 1))
    expect(s.v).toBe(4)
    expect(k.v).toBe(4)
  })
  it('targetB inverts predict', () => {
    for (const [th, be, pt, c] of [[0.3, -0.2, 0.8, 0], [1, 1, 0.9, 0.25], [-2, 0.5, 0.6, 0.5]]) {
      expect(predict(th, be, targetB(th, be, pt, c), c)).toBeCloseTo(pt)
    }
  })
  it('pref is the tier-3 prediction', () => {
    expect(pref(0, 0)).toBeCloseTo(predict(0, 0, TIER_B[2]))
  })
  it('nearest picks the closest b, first on ties', () => {
    expect(nearest([3, 1, 2, -1], (x) => x, 1.5)).toBe(1)
    expect(nearest([3, 1, 2, -1], (x) => x, 0)).toBe(1)
  })
  it('initial beta is prerequisite mean minus 0.5', () => {
    expect(initialBeta([1, 0])).toBeCloseTo(0)
    expect(initialBeta([])).toBe(0)
  })
})

describe('grades', () => {
  it('maps item answers', () => {
    expect(gradeItem({ correct: true })).toBe(Grade.Good)
    expect(gradeItem({ correct: true, accent: 'minor' })).toBe(Grade.Good)
    expect(gradeItem({ correct: true, hinted: true })).toBe(Grade.Hard)
    expect(gradeItem({ correct: true, accent: 'changes-word' })).toBe(Grade.Again)
    expect(gradeItem({ correct: true, revealedFirst: true })).toBe(Grade.Again)
    expect(gradeItem({ correct: false })).toBe(Grade.Again)
  })
  it('maps skill reviews with the twin', () => {
    expect(gradeSkill({ correct: true })).toBe(Grade.Good)
    expect(gradeSkill({ correct: true, hinted: true })).toBe(Grade.Hard)
    expect(gradeSkill({ correct: false }, { correct: true })).toBe(Grade.Hard)
    expect(gradeSkill({ correct: false }, { correct: false })).toBe(Grade.Again)
    expect(() => gradeSkill({ correct: false })).toThrow()
  })
  it('sends only correct retries', () => {
    expect(gradeRetry(true)).toBe(Grade.Good)
    expect(gradeRetry(false)).toBeNull()
  })
})

describe('fsrs adapter', () => {
  let sch: Schedulers
  beforeAll(async () => { sch = await createSchedulers() })

  it('never schedules an Again sooner than tomorrow', () => {
    const now = new Date(2026, 11, 4, 21, 30)
    const today = studyDay(now)
    const c = review(sch, newCard(sch, 'mm.a1', 'core', now), Grade.Again, now)
    expect(c.dueDay).toBe(today + 1)
    expect(isDue(c, today)).toBe(false)
    expect(isDue(c, today + 1)).toBe(true)
    expect(reviewedToday(c, today)).toBe(true)
  })

  it('counts intervals in local study days at any hour, DST changes included', () => {
    const r = rng(7)
    for (let i = 0; i < 400; i++) {
      const now = new Date(2026, r.int(0, 11), r.int(1, 28), r.int(0, 23), r.int(0, 59))
      let c = newCard(sch, `card${i}`, i % 2 ? 'core' : 'vocab', now)
      c = review(sch, c, Grade.Good, now)
      expect(c.dueDay - studyDay(now)).toBe(Math.max(1, Math.round(c.c7.scheduledDays)))
    }
    // Reviews near 4:00 am with a DST change inside the interval (US dates).
    for (const now of [new Date(2027, 2, 13, 3, 30), new Date(2026, 9, 28, 4, 30), new Date(2026, 9, 21, 4, 30)]) {
      let c = newCard(sch, 'dst', 'core', now)
      for (let k = 0; k < 4; k++) c = review(sch, c, Grade.Good, new Date(now.getTime() + k * 86_400_000))
      const last = new Date(now.getTime() + 3 * 86_400_000)
      expect(c.dueDay - studyDay(last)).toBe(Math.max(1, Math.round(c.c7.scheduledDays)))
    }
  })

  it('gives the FSRS-6 shadow study days too, so an evening review is not counted as the next day', () => {
    // Two Goods one study day apart; only the time of the first differs (5:30 pm vs 9:30 pm).
    const run = (h: number) => {
      const a = new Date(2026, 11, 7, h, 30), b = new Date(2026, 11, 8, 18)
      let c = newCard(sch, 'shadow', 'core', a)
      c = review(sch, review(sch, c, Grade.Good, a), Grade.Good, b)
      return c.c6.stability
    }
    expect(run(21)).toBeCloseTo(run(17), 6)
  })

  it('is deterministic for the same card id and history', () => {
    const t = [new Date(2026, 11, 4, 19), new Date(2026, 11, 8, 19), new Date(2026, 11, 20, 7)]
    const run = () => {
      let c = newCard(sch, 'es.v.casa', 'vocab', t[0])
      for (const now of t) c = review(sch, c, Grade.Good, now)
      return c
    }
    expect(run()).toEqual(run())
  })

  it('keeps the FSRS-6 shadow in step and caps intervals at 365 days', () => {
    let now = new Date(2026, 0, 1, 18)
    let c = newCard(sch, 'x', 'core', now)
    for (let i = 0; i < 30; i++) {
      c = review(sch, c, Grade.Good, now)
      now = new Date(now.getTime() + Math.max(1, c.c7.scheduledDays) * 86_400_000)
    }
    expect(c.c6.reps).toBe(30)
    expect(c.c7.scheduledDays).toBeLessThanOrEqual(365)
    expect(c.c6.scheduledDays).toBeLessThanOrEqual(365)
  })

  it('predicts recall near the group retention on the due day, and bands relative to it', () => {
    const now = new Date(2026, 11, 4, 18)
    let c = review(sch, newCard(sch, 'y', 'vocab', now), Grade.Good, now)
    c = review(sch, c, Grade.Good, new Date(now.getTime() + c.c7.scheduledDays * 86_400_000))
    const at = c.c7.dueAt
    const { r7, r6 } = retrievability(sch, c, at)
    expect(r7).toBeGreaterThan(0.8)
    expect(r7).toBeLessThan(0.9)
    expect(r6).toBeGreaterThan(0)
    expect(band(sch, c, new Date(at.getTime() - 86_400_000))).toBe('fresh')
    expect(band(sch, c, new Date(at.getTime() + 10 * 86_400_000))).toBe('due')
    expect(band(sch, c, new Date(at.getTime() + 2000 * 86_400_000))).toBe('fading')
  })

  it('bands relative to each group retention', () => {
    expect(bandFor(0.88, 'vocab')).toBe('fresh')
    expect(bandFor(0.88, 'core')).toBe('due')
    expect(bandFor(0.78, 'core')).toBe('fading')
    expect(bandFor(0.78, 'vocab')).toBe('due')
    expect(bandFor(0.59, 'core')).toBe('faded')
    expect(bandFor(0.59, 'vocab')).toBe('fading')
  })
})

describe('timing', () => {
  it('scores speed from the median', () => {
    expect(speedScore(1500, 1000)).toBe(1)
    expect(speedScore(2500, 1000)).toBeCloseTo(0.84)
    expect(speedScore(4000, 1000)).toBeCloseTo(0.6)
    expect(speedScore(9000, 1000)).toBe(0.6)
    expect(speedScore(9000, null)).toBe(1)
  })
  it('takes the median on log time over the last 20', () => {
    expect(medianMs([1000, 4000])).toBeCloseTo(2000)
    expect(medianMs([])).toBeNull()
    expect(medianMs([...Array(30)].map((_, i) => (i < 10 ? 99_000 : 1000)))).toBeCloseTo(1000)
  })
  it('ignores invalid times', () => {
    expect(rtValid({ ms: 200, visible: true })).toBe(false)
    expect(rtValid({ ms: 2000, visible: false })).toBe(false)
    expect(rtValid({ ms: 2000, visible: true, hinted: true })).toBe(false)
    expect(eloScore(true, true, { ms: 9000, visible: false }, 1000)).toBe(1)
    expect(eloScore(true, true, { ms: 9000, visible: true }, 1000)).toBe(0.6)
    expect(eloScore(false, true, { ms: 900, visible: true }, 1000)).toBe(0)
  })
})

describe('targets', () => {
  it('nudges and clamps the bias', () => {
    expect(nudgeBias(0, Array(10).fill(false))).toBe(0.05)
    expect(nudgeBias(0.1, Array(10).fill(false))).toBe(0.1)
    expect(nudgeBias(0, Array(10).fill(true))).toBe(-0.05)
    expect(nudgeBias(0, [true, true, true, true, true, true, true, true, false, false])).toBe(0)
    expect(buttonBias(0, 'harder')).toBe(-0.05)
    expect(buttonBias(-0.1, 'harder')).toBe(-0.1)
  })
  it('applies the frustration guard', () => {
    expect(target('practice', 0)).toBe(0.8)
    expect(target('practice', 0, [true, false, false, false])).toBe(0.95)
    expect(target('placement', 0.1)).toBe(0.6)
    expect(shouldStopLesson([true, false, false, true, false, true, false, false])).toBe(true)
    expect(shouldStopLesson([true, false, false, true, false, true, true, false])).toBe(false)
  })
})

describe('scorer', () => {
  it('prefers items near the target and not just seen', () => {
    expect(sProb(0.8, 0.8)).toBe(1)
    expect(best([{ p: 0.99, sinceS: null, n: 0 }, { p: 0.8, sinceS: null, n: 0 }], 0.8)).toBe(1)
    expect(best([{ p: 0.8, sinceS: 5, n: 3 }, { p: 0.75, sinceS: 3600, n: 3 }], 0.8)).toBe(1)
  })
})

describe('rng state', () => {
  it('resumes from a saved state with the same stream', async () => {
    const { rng: make, rngFrom } = await import('./rng.ts')
    const a = make('resume')
    for (let i = 0; i < 37; i++) a.next()
    const b = rngFrom(a.state())
    expect(Array.from({ length: 50 }, () => b.next())).toEqual(Array.from({ length: 50 }, () => a.next()))
    expect(() => rngFrom([1, 2, 3])).toThrow()
  })
})
