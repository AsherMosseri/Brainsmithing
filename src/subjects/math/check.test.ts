import { describe, expect, it } from 'vitest'
import { empty, type CheckAnswer, type Derived } from '../../engine/fold.ts'
import { rng } from '../../engine/rng.ts'
import { mathById, skillById } from '../../gen/math/index.ts'
import { below, beyond, COURSE_KEY, COURSES, MATH, MATH_GRAPH, MATH_ORDER, strandOf, type Course } from './catalog.ts'
import { beliefs, beliefsOf, checkBegun, checkIsLater, checkOpen, extraProblem, KNOWN, MOST, mostOf, nextQuestion, outcome, PER_PART, prior, SLOW, strandMark, toCheck, UNKNOWN, unsure, weigh } from './check.ts'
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

/** The strands with nothing before geometry in them. */
const SHAPES = ['s17', 's18', 's19', 's20']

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

  it('asks someone who was checked before lines and systems came about those two strands alone, and briefly', () => {
    const fresh = new Set(['s8', 's9']), counts: number[] = []
    for (const course of [undefined, 'alg1', 'geo'] as const) for (const gaps of [0, 0.3, 1]) for (let s = 0; s < 4; s++) {
      const r = rng(`later${course}:${gaps}:${s}`), knows = knowing(`l${gaps}:${s}`, gaps), d = learner(course)
      for (const strand of new Set(MATH_ORDER.map(strandOf))) if (!fresh.has(strand)) d.marks[strandMark(strand)] = { placed: 90 }
      for (const id of MATH_ORDER) if (!fresh.has(strandOf(id)) && knows.has(id)) d.marks[id] = { placed: 90 }
      const asked = run(d, (id) => (knows.has(id) ? r.bool(0.92) : r.bool(0.04)))
      expect(asked.every((id) => fresh.has(strandOf(id)))).toBe(true)
      expect(outcome(d)!.known.every((id) => fresh.has(strandOf(id)))).toBe(true)
      counts.push(asked.length)
    }
    // Two parts at most, each with one question that isn't counted.
    expect(Math.min(...counts)).toBeGreaterThan(0)
    expect(Math.max(...counts)).toBeLessThanOrEqual(2 * PER_PART - 2)
  })

  it('asks someone who was checked before geometry came about its three strands alone, in fewer questions than a first check', () => {
    const fresh = new Set(['s18', 's19', 's20']), counts: number[] = [], short: number[] = []
    for (const course of [undefined, 'alg1', 'geo', 'alg2'] as const) for (const gaps of [0, 0.3, 1]) for (let s = 0; s < 4; s++) {
      const r = rng(`shapes${course}:${gaps}:${s}`), knows = knowing(`g${gaps}:${s}`, gaps), d = learner(course)
      for (const strand of new Set(MATH_ORDER.map(strandOf))) if (!fresh.has(strand)) d.marks[strandMark(strand)] = { placed: 90 }
      for (const id of MATH_ORDER) if (!fresh.has(strandOf(id)) && knows.has(id)) d.marks[id] = { placed: 90 }
      expect(checkIsLater(d)).toBe(true)
      const asked = run(d, (id) => (knows.has(id) ? r.bool(0.92) : r.bool(0.04)))
      expect(asked.every((id) => fresh.has(strandOf(id)))).toBe(true)
      expect(outcome(d)!.known.every((id) => fresh.has(strandOf(id)))).toBe(true)
      counts.push(asked.length)
      if (gaps > 0 && course !== 'alg2') short.push(asked.length)
    }
    // Two parts at most. One is enough for nearly everyone in geometry or before who has something missing: 138 of 144 when it was tried on more, and 141 before the hand-written skills came.
    // This was "half of everyone", which it met with nothing to spare: over 288 it was 49% before and 48% now, since whoever knows it all, or is past geometry, takes two.
    expect(Math.min(...counts)).toBeGreaterThan(0)
    expect(Math.max(...counts)).toBeLessThanOrEqual(2 * PER_PART - 2)
    expect(short.filter((n) => n < PER_PART).length).toBeGreaterThanOrEqual(short.length * 0.8)
  })

  it('asks someone who was checked before functions, logs and matrices came about those strands alone, as far as a class ahead', () => {
    const fresh = new Set(['s12', 's13', 's14', 's15', 's16']), usual: Partial<Record<Course, number>> = {}
    for (const course of ['pre-alg', 'alg1', 'geo', 'alg2'] as const) {
      const counts: number[] = []
      for (const gaps of [0, 0.3, 1]) for (let s = 0; s < 4; s++) {
        const r = rng(`beyond${course}:${gaps}:${s}`), knows = knowing(`b${gaps}:${s}`, gaps), d = learner(course)
        for (const strand of new Set(MATH_ORDER.map(strandOf))) if (!fresh.has(strand)) d.marks[strandMark(strand)] = { placed: 90 }
        for (const id of MATH_ORDER) if (!fresh.has(strandOf(id)) && knows.has(id)) d.marks[id] = { placed: 90 }
        expect(checkIsLater(d)).toBe(true)
        const asked = run(d, (id) => (knows.has(id) ? r.bool(0.92) : r.bool(0.04)))
        expect(asked.every((id) => fresh.has(strandOf(id)) && !beyond(id, course))).toBe(true)
        expect(asked.length).toBeGreaterThan(0)
        counts.push(asked.length)
      }
      usual[course] = counts.reduce((a, b) => a + b) / counts.length
      expect(Math.max(...counts), course).toBeLessThanOrEqual(course === 'pre-alg' || course === 'alg1' ? PER_PART - 1 : MOST)
    }
    // A question or few for what's near an early class, and two parts or so where most of it is near.
    expect(usual['alg1']!).toBeLessThan(PER_PART)
    expect(usual['geo']!).toBeLessThanOrEqual(2 * PER_PART)
  })

  it('counts what’s ahead of the class for less, so the questions go to what comes first', () => {
    for (const course of ['alg1', 'geo'] as const) {
      const asked = run(learner(course), () => true)
      expect(asked.filter((id) => below(skillById.get(id)!.course, course)! < 0).length, course).toBeLessThan(asked.length / 2)
    }
  })

  it('leaves calculus until precalculus, and asks about little of it then', () => {
    const calc = (id: string) => skillById.get(id)!.course === 'calc'
    for (const course of ['alg1', 'geo', 'alg2'] as const) expect(toCheck(learner(course)).some(calc), course).toBe(false)
    expect(toCheck(learner('precalc')).some(calc)).toBe(true)
    for (const gaps of [0, 0.1, 0.3]) for (let s = 0; s < 4; s++) { const knows = knowing(`calc${gaps}${s}`, gaps); expect(run(learner('precalc'), (id) => knows.has(id)).filter(calc).length).toBeLessThanOrEqual(3) }
  })

  it('is as long as what it covers: a part for a strand or so, three for the whole map', () => {
    // Geometry's three later strands have 37 skills since the hand-written ones came: still two parts.
    expect([1, 14, 18, 19, 20, 33, 36, 37, 38, 54, 149, MATH_ORDER.length].map((n) => mostOf(n) / (PER_PART - 1))).toEqual([1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3])
  })

  it('places much of a big map for a learner who knows it all, leaves the rest open, and places nothing for one who knows none of it', () => {
    for (const [course, many] of [['geo', 100], ['alg2', 130], [undefined, 100]] as const) {
      const all = learner(course), asked = run(all, () => true)
      expect(asked.length).toBeLessThanOrEqual(MOST)
      // 27 questions settle a hundred skills or more, however many there are. What they leave open begins its lesson with two of its own instead.
      const known = new Set(outcome(all)!.known)
      expect(known.size, course).toBeGreaterThan(many)
      expect(MATH_ORDER.filter((id) => !known.has(id)).every((id) => unsure(all, id))).toBe(true)
    }
    const none = learner()
    run(none, () => false)
    expect(outcome(none)!.known).toEqual([])
  })

  it('rarely places a skill the learner lacks, with careless misses and lucky hits', { timeout: 60_000 }, () => {
    let wrongly = 0, missed = 0, ruledOut = 0, knew = 0, runs = 0
    for (const course of [undefined, 'alg1', 'geo'] as const) {
      for (let s = 0; s < 40; s++, runs++) {
        const r = rng(`noise${course}${s}`), knows = knowing(`n${s}`, 0.1), d = learner(course)
        run(d, (id) => (knows.has(id) ? r.bool(0.92) : r.bool(0.04)))
        const known = new Set(outcome(d)!.known)
        for (const id of MATH_ORDER) {
          if (known.has(id) && !knows.has(id)) wrongly++
          if (!knows.has(id)) continue
          knew++
          if (!known.has(id)) { missed++; if (!unsure(d, id)) ruledOut++ }
        }
      }
    }
    expect(wrongly / runs).toBeLessThan(2)
    // These learners know about 66 skills. 27 questions place 25 of them, as they did when the map had 149 and they knew 46; few are taken for unknown.
    expect((knew - missed) / runs).toBeGreaterThan(24)
    expect(ruledOut / knew).toBeLessThan(0.15)
  })

  it('places and rules out nothing on the class alone', () => {
    for (const course of COURSES) for (const { p, seen } of beliefs([], course).values()) { expect(seen).toBe(false); expect(p).toBeLessThan(KNOWN); expect(p).toBeGreaterThan(UNKNOWN) }
    const d = learner('precalc')
    d.checks[MATH].push(answer('ma.s1.01', true))
    expect(beliefsOf(d).get('ma.s4.10')).toMatchObject({ seen: false })
    expect(nextQuestion(d)).not.toBeNull()
  })

  it('covers strands added later on their own, for a learner who finished the check before', { timeout: 60_000 }, () => {
    const before = ['s1', 's2', 's4'], all = [...new Set(MATH_ORDER.map(strandOf))].filter((s) => !before.includes(s))
    for (const right of [true, false]) for (const course of [undefined, 'alg1', 'geo'] as const) {
      // Rational expressions, series, complex numbers, trigonometry and calculus are two classes past Algebra 1 or more, so there those strands wait. The last two wait for geometry too.
      const d = learner(course), later = all.filter((s) => MATH_ORDER.some((id) => strandOf(id) === s && !beyond(id, course ?? null)))
      expect(all.filter((s) => !later.includes(s))).toEqual(course === 'alg1' ? ['s14', 's15', 's16', 's21', 's25'] : course === 'geo' ? ['s21', 's25'] : [])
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

  it('checks the strands added after a finished check in three parts at most, and leaves the finished ones alone', () => {
    const lengths: number[] = []
    for (const [course, gaps] of [['alg1', 0.2], ['geo', 0], [undefined, 0.5]] as const) for (let s = 0; s < 6; s++) {
      const d = learner(course), knows = knowing(`later${s}`, gaps), later = ['s3', 's5', 's6', 's7', 's8', 's9', 's10', 's11'], first = [...new Set(MATH_ORDER.map(strandOf))].filter((x) => !later.includes(x))
      // Eight strands, up to quadratics. (It was every strand but the first three, while there were few more than these. Now that would be nearly the whole map, which takes all three parts.)
      for (const x of first) d.marks[strandMark(x)] = { placed: 100 } as Derived['marks'][string]
      const asked = run(d, (id) => knows.has(id))
      expect(asked.length).toBeGreaterThan(0)
      expect(asked.length).toBeLessThanOrEqual(MOST)
      lengths.push(asked.length)
      expect(asked.some((id) => first.includes(strandOf(id)))).toBe(false)
    }
    expect(lengths.reduce((a, b) => a + b) / lengths.length).toBeLessThan(MOST - 3)
  })

  it('asks nothing more than a class past the current one, and lets a strand wait that is all beyond it', () => {
    const early = learner('pre-alg')
    const asked = run(early, () => true)
    expect(asked.length).toBeGreaterThan(5)
    expect(asked.map((id) => below(skillById.get(id)!.course, 'pre-alg') ?? 0).every((n) => n >= -1)).toBe(true)
    // Geometry is two classes on: no check of it yet, so no lessons either, until the class moves up.
    for (const s of SHAPES) expect(outcome(early)!.strands).not.toContain(strandMark(s))
    for (const m of outcome(early)!.strands) early.marks[m] = { placed: 100 } as Derived['marks'][string]
    expect(checkOpen(early)).toBe(false)
    early.settings[COURSE_KEY] = { val: 'alg1', t: 2, w: 'waaaaa' } as Derived['settings'][string]
    expect(checkOpen(early)).toBe(true)
    expect(new Set(toCheck(early).map(strandOf))).toEqual(new Set(SHAPES))
  })

  it('opens the later strands once everything nearer is placed or taught, so no class leaves them out for good', () => {
    const d = learner('pre-alg'), later = MATH_ORDER.filter((id) => SHAPES.includes(strandOf(id))), near = MATH_ORDER.filter((id) => !SHAPES.includes(strandOf(id)))
    for (const s of new Set(near.map(strandOf))) d.marks[strandMark(s)] = { placed: 100 } as Derived['marks'][string]
    near.forEach((id, i) => { d.marks[id] = (i % 2 ? { placed: 100 } : { started: 101, passed: 102 }) as Derived['marks'][string] })
    expect(toCheck(d)).toEqual(later)
    expect(checkIsLater(d)).toBe(true)
    // One skill still being taught, and they wait.
    d.marks[near[4]] = { started: 101 } as Derived['marks'][string]
    expect(checkOpen(d)).toBe(false)
  })

  it('doesn’t wait for a skill that is itself built on a later strand: the two would wait for each other for good', () => {
    const d = learner('pre-alg'), later = MATH_ORDER.filter((id) => SHAPES.includes(strandOf(id))), near = MATH_ORDER.filter((id) => !SHAPES.includes(strandOf(id)))
    const onLater = near.filter((id) => MATH_GRAPH.prereqs.get(id)!.some((e) => SHAPES.includes(strandOf(e.id))))
    // Geometric probability goes on areas.
    expect(onLater).toContain('ma.s23.12')
    for (const s of new Set(near.map(strandOf))) d.marks[strandMark(s)] = { placed: 100 } as Derived['marks'][string]
    for (const id of near) if (!onLater.includes(id)) d.marks[id] = { started: 101, passed: 102 } as Derived['marks'][string]
    expect(toCheck(d)).toEqual(later)
    // Once it's one that could be taught, it's waited for like any other.
    for (const id of onLater) for (const e of MATH_GRAPH.prereqs.get(id)!) d.marks[e.id] = { placed: 100 } as Derived['marks'][string]
    expect(checkOpen(d)).toBe(false)
  })

  it('asks about a new strand even when what it builds on was missed long ago, once that has been taught', () => {
    const d = learner('alg1'), later = 's17', under = MATH_ORDER.filter((id) => strandOf(id) !== later)
    for (const s of new Set(under.map(strandOf))) d.marks[strandMark(s)] = { placed: 100 } as Derived['marks'][string]
    for (const id of under) d.checks[MATH].push(answer(id, false, { never: true }))
    // Nothing taught yet: what's missing under it settles it.
    expect(nextQuestion(d)).toBeNull()
    for (const id of under) d.marks[id] = { started: 120, passed: 120 } as Derived['marks'][string]
    expect(strandOf(nextQuestion(d)!)).toBe(later)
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
