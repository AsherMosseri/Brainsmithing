import { describe, expect, it } from 'vitest'
import { empty, type CheckAnswer, type Derived } from '../../engine/fold.ts'
import { rng } from '../../engine/rng.ts'
import { mathById, skillById } from '../../gen/math/index.ts'
import { below, COURSE_KEY, COURSES, MATH, MATH_GRAPH, MATH_ORDER, strandOf, type Course } from './catalog.ts'
import { beliefs, beliefsOf, checkBegun, checkOpen, ENOUGH, extraProblem, KNOWN, MOST, nextQuestion, outcome, prior, SLOW, strandMark, toCheck, UNKNOWN, unsure, weigh } from './check.ts'
import { knowing } from './sim-learner.ts'

const answer = (skill: string, ok: boolean, extra: Partial<CheckAnswer> = {}): CheckAnswer => ({ skill, ok, ms: 5000, tier: 2, day: 100, ...extra })
const learner = (course?: Course): Derived => {
  const d = empty()
  if (course) d.settings[COURSE_KEY] = { val: course, t: 1, w: 'waaaaa' } as Derived['settings'][string]
  d.checks[MATH] = []
  return d
}
/** Ask until the check is done. */
function run(d: Derived, right: (id: string) => boolean): string[] {
  const asked: string[] = []
  for (let q = nextQuestion(d); q !== null; q = nextQuestion(d)) { asked.push(q); d.checks[MATH].push(answer(q, right(q))) }
  return asked
}

describe('the math check', () => {
  it('starts from the class given, and from even odds without one', () => {
    expect(MATH_ORDER.every((id) => prior(skillById.get(id)!.course, null) === 0.5)).toBe(true)
    expect(prior('pre-alg', 'geo')).toBeGreaterThan(prior('pre-alg', 'alg1'))
    expect(prior('pre-alg', 'pre-alg')).toBeLessThan(0.5)
    expect(prior('precalc', 'alg1')).toBeLessThan(prior('alg1', 'alg1'))
  })

  it('passes a right answer down to prerequisites and a wrong one up to what builds on it', () => {
    const id = 'ma.s2.07', [pre] = MATH_GRAPH.prereqs.get(id)!, [dep] = MATH_GRAPH.dependents.get(id)!
    const none = beliefs([], null), hit = beliefs([answer(id, true)], null), miss = beliefs([answer(id, false)], null)
    expect(hit.get(pre.id)!.p).toBeGreaterThan(none.get(pre.id)!.p)
    expect(hit.get(dep.id)!).toEqual(none.get(dep.id))
    expect(miss.get(dep.id)!.p).toBeLessThan(none.get(dep.id)!.p)
    expect(miss.get(pre.id)!).toEqual(none.get(pre.id))
  })

  it('takes "not learned" as surer than a wrong answer, and a very slow right one as half', () => {
    const id = 'ma.s2.07', usual = mathById.get(id)!.softTime[1] * 1000
    expect(weigh(answer(id, false, { never: true }))).toBeLessThan(weigh(answer(id, false)))
    expect(weigh(answer(id, true, { ms: SLOW * usual + 1 }))).toBeCloseTo(weigh(answer(id, true, { ms: usual })) / 2)
  })

  it('takes few questions, asks none twice, and finishes for anyone', { timeout: 60_000 }, () => {
    for (const course of [undefined, ...COURSES]) {
      for (const gaps of [0, 0.05, 0.2, 1]) {
        for (let s = 0; s < 6; s++) {
          const r = rng(`${course}:${gaps}:${s}`), knows = knowing(`k${gaps}:${s}`, gaps), d = learner(course)
          const asked = run(d, (id) => (knows.has(id) ? r.bool(0.92) : r.bool(0.04)))
          expect(new Set(asked).size).toBe(asked.length)
          expect(asked.length).toBeLessThanOrEqual(MOST)
          expect(outcome(d)).not.toBeNull()
        }
      }
    }
  })

  it('places nearly everything in one or two parts for a learner who knows it all, and nothing for one who knows none of it', () => {
    const all = learner('geo'), few = run(all, () => true)
    expect(few.length).toBeLessThanOrEqual(18)
    // The few it couldn't settle open their lessons with two questions instead.
    const known = new Set(outcome(all)!.known)
    expect(known.size).toBeGreaterThanOrEqual(Math.floor(ENOUGH * MATH_ORDER.length))
    expect(MATH_ORDER.filter((id) => !known.has(id)).every((id) => unsure(all, id))).toBe(true)
    const none = learner()
    run(none, () => false)
    expect(outcome(none)!.known).toEqual([])
  })

  it('rarely places a skill the learner lacks, with careless misses and lucky hits', { timeout: 60_000 }, () => {
    let wrongly = 0, missed = 0, runs = 0
    for (const course of [undefined, 'alg1', 'geo'] as const) {
      for (let s = 0; s < 40; s++, runs++) {
        const r = rng(`noise${course}${s}`), knows = knowing(`n${s}`, 0.1), d = learner(course)
        run(d, (id) => (knows.has(id) ? r.bool(0.92) : r.bool(0.04)))
        const known = new Set(outcome(d)!.known)
        for (const id of MATH_ORDER) { if (known.has(id) && !knows.has(id)) wrongly++; if (!known.has(id) && knows.has(id)) missed++ }
      }
    }
    expect(wrongly / runs).toBeLessThan(2)
    expect(missed / runs).toBeLessThan(8)
  })

  it('places and rules out nothing on the class alone', () => {
    for (const course of COURSES) for (const { p, seen } of beliefs([], course).values()) { expect(seen).toBe(false); expect(p).toBeLessThan(KNOWN); expect(p).toBeGreaterThan(UNKNOWN) }
    const d = learner('precalc')
    d.checks[MATH].push(answer('ma.s1.01', true))
    expect(beliefsOf(d).get('ma.s4.10')).toMatchObject({ seen: false })
    expect(nextQuestion(d)).not.toBeNull()
  })

  it('covers strands added later on their own, for a learner who finished the check before', { timeout: 60_000 }, () => {
    const before = ['s1', 's2', 's4'], later = [...new Set(MATH_ORDER.map(strandOf))].filter((s) => !before.includes(s))
    for (const right of [true, false]) for (const course of [undefined, 'alg1', 'geo'] as const) {
      const d = learner(course)
      for (const s of before) d.marks[strandMark(s)] = { placed: 100 } as Derived['marks'][string]
      d.checks[MATH].push(answer('ma.s1.03', true), answer('ma.s2.03', true))
      expect(checkOpen(d)).toBe(true)
      expect(checkBegun(d)).toBe(false)
      expect(new Set(toCheck(d).map(strandOf))).toEqual(new Set(later))
      const asked = run(d, () => right)
      expect(asked.every((id) => later.includes(strandOf(id)))).toBe(true)
      expect(asked.length).toBeLessThanOrEqual(MOST)
      expect(outcome(d)!.strands).toEqual(later.map(strandMark))
      // Nothing from the strands already checked is placed again.
      expect(outcome(d)!.known.every((id) => later.includes(strandOf(id)))).toBe(true)
    }
  })

  it('covers a strand added later on its own', () => {
    const d = learner()
    for (const s of new Set(MATH_ORDER.map(strandOf))) if (s !== 's3') d.marks[strandMark(s)] = { placed: 100 } as Derived['marks'][string]
    d.checks[MATH].push(answer('ma.s1.03', true), answer('ma.s2.03', true))
    expect(checkOpen(d)).toBe(true)
    expect(checkBegun(d)).toBe(false)
    expect(toCheck(d).every((id) => strandOf(id) === 's3')).toBe(true)
    let n = 0
    for (let q = nextQuestion(d); q !== null; q = nextQuestion(d)) { n++; expect(strandOf(q)).toBe('s3'); d.checks[MATH].push(answer(q, true)) }
    expect(n).toBeLessThan(MOST / 3)
    expect(outcome(d)!.strands).toEqual([strandMark('s3')])
  })

  it('checks the strands added after a finished check in a part or two, and leaves the finished ones alone', () => {
    for (const [course, gaps] of [['alg1', 0.2], ['geo', 0], [undefined, 0.5]] as const) for (let s = 0; s < 6; s++) {
      const d = learner(course), knows = knowing(`later${s}`, gaps), first = ['s1', 's2', 's4']
      for (const x of first) d.marks[strandMark(x)] = { placed: 100 } as Derived['marks'][string]
      const asked = run(d, (id) => knows.has(id))
      expect(asked.length).toBeGreaterThan(0)
      expect(asked.length).toBeLessThanOrEqual(20)
      expect(asked.some((id) => first.includes(strandOf(id)))).toBe(false)
    }
  })

  it('asks nothing more than a class past the current one, and lets a strand wait that is all beyond it', () => {
    const early = learner('pre-alg')
    const asked = run(early, () => true)
    expect(asked.length).toBeGreaterThan(5)
    expect(asked.map((id) => below(skillById.get(id)!.course, 'pre-alg') ?? 0).every((n) => n >= -1)).toBe(true)
    // Geometry is two classes on: no check of it yet, so no lessons either, until the class moves up.
    expect(outcome(early)!.strands).not.toContain(strandMark('s17'))
    for (const m of outcome(early)!.strands) early.marks[m] = { placed: 100 } as Derived['marks'][string]
    expect(checkOpen(early)).toBe(false)
    early.settings[COURSE_KEY] = { val: 'alg1', t: 2, w: 'waaaaa' } as Derived['settings'][string]
    expect(checkOpen(early)).toBe(true)
    expect(toCheck(early).every((id) => strandOf(id) === 's17')).toBe(true)
  })

  it('draws its uncounted problem from skills it neither asked nor is about to', () => {
    const d = learner()
    d.checks[MATH].push(answer('ma.s1.03', true))
    for (let s = 0; s < 50; s++) {
      const id = extraProblem(d, rng(`x${s}`))
      expect([nextQuestion(d), 'ma.s1.03']).not.toContain(id)
    }
  })

  it('leaves a skill it could not settle to its lesson, unless it was asked about directly', () => {
    const d = learner()
    expect(unsure(d, 'ma.s1.03')).toBe(true)
    d.checks[MATH].push(answer('ma.s1.03', false))
    expect(unsure(d, 'ma.s1.03')).toBe(false)
  })
})
