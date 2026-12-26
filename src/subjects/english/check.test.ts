import { describe, expect, it } from 'vitest'
import { empty, type CheckAnswer, type Derived } from '../../engine/fold.ts'
import { rng } from '../../engine/rng.ts'
import { knowingEnglish } from '../math/sim-learner.ts'
import { ENGLISH_GRAPH, ENGLISH_ORDER, clusterOf } from './catalog.ts'
import { CHECKED, checkBegun, checkedCluster, checkOpen, clusterMark, isGap, nextQuestion, outcome, PER_CLUSTER, PER_PART, questionsLeft, unsure, type Question } from './check.ts'

const answer = (d: Derived, q: Question, ok: boolean, day = 1) => { d.checks.en = [...(d.checks.en ?? []), { skill: q.skill, ok, ms: 5000, tier: q.tier, day } satisfies CheckAnswer] }
/** Marks what the finished clusters say, as a part's end does. */
const settle = (d: Derived) => { const o = outcome(d); for (const id of [...(o?.known ?? []), ...(o?.clusters ?? [])]) d.marks[id] = { ...d.marks[id], placed: 1 } }
/** The whole check for a learner, a part at a time. */
function run(right: (q: Question) => boolean): { d: Derived; asked: Question[] } {
  const d = empty(), asked: Question[] = []
  for (let q = nextQuestion(d); q; q = nextQuestion(d)) {
    asked.push(q)
    answer(d, q, right(q))
    if (asked.length % PER_PART === 0) settle(d)
    if (asked.length > 100) throw new Error('never ends')
  }
  settle(d)
  return { d, asked }
}
const placed = (d: Derived) => ENGLISH_ORDER.filter((id) => d.marks[id]?.placed !== undefined)

describe('the English check', () => {
  it('covers every enabled skill in clusters, each asking about two different skills where it can', () => {
    // 15 clusters while 56 skills were on.
    expect(CHECKED).toHaveLength(24)
    expect(CHECKED.flatMap((c) => c.skills).sort()).toEqual([...ENGLISH_ORDER].sort())
    for (const c of CHECKED) for (const id of [c.first, c.hard, c.easy]) expect(c.skills, c.id).toContain(id)
    expect(CHECKED.filter((c) => c.first === c.hard).map((c) => c.id)).toEqual([])
  })

  it('takes two questions a cluster at most, never two running about the same one while another waits', () => {
    const { asked, d } = run(() => true)
    // 30 while there were 15 clusters.
    expect(asked).toHaveLength(48)
    expect(questionsLeft(empty())).toBe(48)
    // The parts of a sentence come last: there's more use in knowing about the rest.
    expect(asked.slice(0, -3).some((q) => clusterOf(q.skill) === 'anatomy')).toBe(false)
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
    // 35 of 56, in 30 questions, while there were 15 clusters.
    expect(placed(yes).length).toBeGreaterThan(90)
    // Whatever wasn't covered opens its lesson with two questions.
    for (const id of ENGLISH_ORDER) if (yes.marks[id]?.placed === undefined) expect(unsure(yes, id), id).toBe(true)
    for (const c of CHECKED) for (const id of [c.first, c.hard]) for (const x of [id, ...(ENGLISH_GRAPH.prereqs.get(id) ?? []).map((e) => e.id).filter((e) => clusterOf(e) === c.id)]) expect(yes.marks[x]?.placed, x).toBeDefined()
    // One of each: nothing placed, and no gap.
    const seen = new Set<string>(), mixed = run((q) => { const c = clusterOf(q.skill), first = !seen.has(c); seen.add(c); return first }).d
    expect(placed(mixed)).toEqual([])
    expect(ENGLISH_ORDER.some((id) => isGap(mixed, id))).toBe(false)
    expect(CHECKED.every((c) => checkedCluster(mixed, c.id))).toBe(true)
  })

  it('ends a cluster at “I haven’t learned this”, and calls it a gap', () => {
    const d = empty(), c = CHECKED[0]
    d.checks.en = [{ skill: c.first, ok: false, never: true, ms: 2000, tier: 2, day: 1 }]
    expect(questionsLeft(d)).toBe(2 * CHECKED.length - 2)
    expect(outcome(d)).toEqual({ known: [], clusters: [clusterMark(c.id)] })
    expect(c.skills.every((id) => isGap(d, id) && !unsure(d, id))).toBe(true)
    // Said to the second question, it's a miss like any other.
    d.checks.en = [{ skill: c.first, ok: true, ms: 2000, tier: 2, day: 1 }, { skill: c.hard, ok: false, never: true, ms: 2000, tier: 3, day: 1 }]
    expect(c.skills.some((id) => isGap(d, id))).toBe(false)
    // Someone who says so every time is through in one question a cluster.
    const all = empty()
    let n = 0
    for (let q = nextQuestion(all); q; q = nextQuestion(all), n++) all.checks.en = [...(all.checks.en ?? []), { skill: q.skill, ok: false, never: true, ms: 1, tier: q.tier, day: 1 }]
    expect(n).toBe(CHECKED.length)
  })

  it('lets two right answers speak for what they build on in another cluster, once that one has been asked and wasn’t missed', () => {
    const c = CHECKED.find((x) => x.id === 'joining')!, other = CHECKED.find((x) => x.id === 'fragments')!, base = 'en.g.b01'
    expect(clusterOf(base)).toBe(other.id)
    const both = { ...empty(), checks: { en: [c.first, c.hard].map((skill): CheckAnswer => ({ skill, ok: true, ms: 1, tier: 2, day: 1 })) } }
    expect(outcome(both)!.known).not.toContain(base)
    const then = (first: boolean, second: boolean): Derived => ({ ...both, checks: { en: [...both.checks.en, { skill: other.first, ok: first, ms: 1, tier: 2, day: 1 }, { skill: first ? other.hard : other.easy, ok: second, ms: 1, tier: 2, day: 1 }] } })
    expect(outcome(then(true, false))!.known).toContain(base)
    expect(outcome(then(false, false))!.known).not.toContain(base)
    // The easy question was about that very skill.
    expect(other.easy).toBe(base)
  })

  it('stands up to guessing and to slips', () => {
    const r = rng('luck'), RUNS = 200
    let lucky = 0, right = 0, known = 0, wrongly = 0, missing = 0
    for (let i = 0; i < RUNS; i++) {
      // Someone who knows nothing and always guesses, and someone who knows most of it and slips one time in twelve.
      // 0.15 of what they could learn next is missing, 0.2 while the map was 56 skills and less deep. Either way they know about 64% of it.
      lucky += placed(run(() => r.next() < 0.25).d).length
      const has = knowingEnglish(`check${i}`, 0.15), p = new Set(placed(run((q) => r.next() < (has.has(q.skill) ? 0.92 : 0.25)).d))
      for (const id of ENGLISH_ORDER) if (has.has(id)) { known++; if (p.has(id)) right++ } else { missing++; if (p.has(id)) wrongly++ }
    }
    expect(lucky / RUNS / ENGLISH_ORDER.length, 'placed by guessing').toBeLessThan(0.08)
    // It was 0.45 of 56 skills in 30 questions, half a skill for every question. Now it's 150 in 48, so a cluster's two speak for six skills and not four: a smaller share, and more for each question.
    expect(right / known, 'known and placed').toBeGreaterThan(0.4)
    expect(right / RUNS / (2 * CHECKED.length), 'known and placed for every question').toBeGreaterThan(0.75)
    expect(wrongly / missing, 'not known and placed').toBeLessThan(0.15)
  })

  it('asks only about clusters added since, once it has been finished', () => {
    const { d } = run(() => true), c = CHECKED[3]
    delete d.marks[clusterMark(c.id)]
    d.checks.en = d.checks.en.filter((a) => clusterOf(a.skill) !== c.id)
    expect(questionsLeft(d)).toBe(PER_CLUSTER)
    expect(clusterOf(nextQuestion(d)!.skill)).toBe(c.id)
  })

  it('asks someone who finished it with 56 skills nine clusters’ questions, and places what their old answers show', async () => {
    const first = Object.keys((await import('../../../data/english/live-edges.json')).default), was = [...new Set(first.map(clusterOf))], d = empty()
    expect(was).toHaveLength(15)
    // Two answers of theirs on the skills there were, all of them right.
    for (const c of was) { const [a, b] = first.filter((id) => clusterOf(id) === c); d.marks[clusterMark(c)] = { placed: 1 } as Derived['marks'][string]; for (const id of [a, b]) { answer(d, { skill: id, tier: 2 }, true); d.marks[id] = { placed: 1 } as Derived['marks'][string] } }
    expect(checkOpen(d)).toBe(true)
    expect(questionsLeft(d)).toBe(18)
    const asked: Question[] = []
    for (let q = nextQuestion(d); q; q = nextQuestion(d)) { asked.push(q); answer(d, q, false, 2) }
    expect(asked).toHaveLength(18)
    expect(asked.some((q) => was.includes(clusterOf(q.skill)))).toBe(false)
    // b01 is new, and under some of the skills they got right.
    const o = outcome(d)!
    expect(o.clusters).toHaveLength(9)
    expect(o.known).toContain('en.g.b01')
    expect(o.known.every((id) => was.includes(clusterOf(id)))).toBe(true)
    // A lesson they've begun since isn't called known over their head.
    expect(outcome({ ...d, marks: { ...d.marks, 'en.g.b01': { started: 1 } as Derived['marks'][string] } })!.known).not.toContain('en.g.b01')
  })
})
