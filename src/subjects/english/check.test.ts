import { describe, expect, it } from 'vitest'
import { empty, type CheckAnswer, type Derived } from '../../engine/fold.ts'
import { rng } from '../../engine/rng.ts'
import { knowingEnglish } from '../math/sim-learner.ts'
import { ENGLISH_GRAPH, ENGLISH_ORDER, clusterOf } from './catalog.ts'
import { CHECKED, checkBegun, checkedCluster, checkOpen, clusterMark, isGap, nextQuestion, outcome, PER_CLUSTER, questionsLeft, unsure, type Question } from './check.ts'

const answer = (d: Derived, q: Question, ok: boolean, day = 1) => { d.checks.en = [...(d.checks.en ?? []), { skill: q.skill, ok, ms: 5000, tier: q.tier, day } satisfies CheckAnswer] }
/** Marks what the finished clusters say, as a part's end does. */
const settle = (d: Derived) => { const o = outcome(d); for (const id of [...(o?.known ?? []), ...(o?.clusters ?? [])]) d.marks[id] = { ...d.marks[id], placed: 1 } }
/** The whole check for a learner, ten questions a part. */
function run(right: (q: Question) => boolean): { d: Derived; asked: Question[] } {
  const d = empty(), asked: Question[] = []
  for (let q = nextQuestion(d); q; q = nextQuestion(d)) {
    asked.push(q)
    answer(d, q, right(q))
    if (asked.length % 10 === 0) settle(d)
    if (asked.length > 100) throw new Error('never ends')
  }
  settle(d)
  return { d, asked }
}
const placed = (d: Derived) => ENGLISH_ORDER.filter((id) => d.marks[id]?.placed !== undefined)

describe('the English check', () => {
  it('covers every enabled skill in clusters, each asking about two different skills where it can', () => {
    expect(CHECKED).toHaveLength(15)
    expect(CHECKED.flatMap((c) => c.skills).sort()).toEqual([...ENGLISH_ORDER].sort())
    for (const c of CHECKED) for (const id of [c.first, c.hard, c.easy]) expect(c.skills, c.id).toContain(id)
    expect(CHECKED.filter((c) => c.first === c.hard).map((c) => c.id)).toEqual([])
  })

  it('takes two questions a cluster, never two running about the same one while another waits', () => {
    const { asked, d } = run(() => true)
    expect(asked).toHaveLength(30)
    expect(questionsLeft(empty())).toBe(30)
    expect(checkOpen(d)).toBe(false)
    const same = asked.filter((q, i) => i > 0 && clusterOf(q.skill) === clusterOf(asked[i - 1].skill)).length
    expect(same).toBeLessThanOrEqual(1)
    expect(checkBegun(empty())).toBe(false)
    expect(checkBegun(d)).toBe(true)
  })

  it('follows a right answer with a hard question and a miss with an easy one', () => {
    const c = CHECKED[0]
    for (const ok of [true, false]) {
      const d = empty()
      expect(nextQuestion(d)).toEqual({ skill: c.first, tier: 2 })
      answer(d, { skill: c.first, tier: 2 }, ok)
      expect(nextQuestion(d)!.skill).not.toBe(c.first)
      answer(d, nextQuestion(d)!, true)
      expect(nextQuestion(d)).toEqual(ok ? { skill: c.hard, tier: 3 } : { skill: c.easy, tier: 1 })
    }
  })

  it('places what two right answers show and what those build on, calls two misses a gap, and leaves the rest to its lesson', () => {
    const yes = run(() => true).d, no = run(() => false).d
    expect(placed(no)).toEqual([])
    expect(ENGLISH_ORDER.every((id) => isGap(no, id) && !unsure(no, id))).toBe(true)
    expect(placed(yes).length).toBeGreaterThan(35)
    // Whatever wasn't covered opens its lesson with two questions.
    for (const id of ENGLISH_ORDER) if (yes.marks[id]?.placed === undefined) expect(unsure(yes, id), id).toBe(true)
    for (const c of CHECKED) for (const id of [c.first, c.hard]) for (const x of [id, ...(ENGLISH_GRAPH.prereqs.get(id) ?? []).map((e) => e.id).filter((e) => clusterOf(e) === c.id)]) expect(yes.marks[x]?.placed, x).toBeDefined()
    // One of each: nothing placed, and no gap.
    const seen = new Set<string>(), mixed = run((q) => { const c = clusterOf(q.skill), first = !seen.has(c); seen.add(c); return first }).d
    expect(placed(mixed)).toEqual([])
    expect(ENGLISH_ORDER.some((id) => isGap(mixed, id))).toBe(false)
    expect(CHECKED.every((c) => checkedCluster(mixed, c.id))).toBe(true)
  })

  it('stands up to guessing and to slips', () => {
    const r = rng('luck'), RUNS = 200
    let lucky = 0, right = 0, known = 0, wrongly = 0, missing = 0
    for (let i = 0; i < RUNS; i++) {
      // Someone who knows nothing and always guesses, and someone who knows most of it and slips one time in twelve.
      lucky += placed(run(() => r.next() < 0.25).d).length
      const has = knowingEnglish(`check${i}`, 0.2), p = new Set(placed(run((q) => r.next() < (has.has(q.skill) ? 0.92 : 0.25)).d))
      for (const id of ENGLISH_ORDER) if (has.has(id)) { known++; if (p.has(id)) right++ } else { missing++; if (p.has(id)) wrongly++ }
    }
    expect(lucky / RUNS / ENGLISH_ORDER.length, 'placed by guessing').toBeLessThan(0.08)
    expect(right / known, 'known and placed').toBeGreaterThan(0.45)
    expect(wrongly / missing, 'not known and placed').toBeLessThan(0.15)
  })

  it('asks only about clusters added since, once it has been finished', () => {
    const { d } = run(() => true), c = CHECKED[3]
    delete d.marks[clusterMark(c.id)]
    d.checks.en = d.checks.en.filter((a) => clusterOf(a.skill) !== c.id)
    expect(questionsLeft(d)).toBe(PER_CLUSTER)
    expect(clusterOf(nextQuestion(d)!.skill)).toBe(c.id)
  })
})
