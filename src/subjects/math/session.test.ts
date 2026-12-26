// The runner with math in the plan: the check, the lesson's climb, and
// resuming part-way.

import { beforeAll, describe, expect, it } from 'vitest'
import { studyDay } from '../../engine/day.ts'
import { empty, fold, type Derived } from '../../engine/fold.ts'
import { createSchedulers, type Schedulers } from '../../engine/fsrs.ts'
import { Grade } from '../../engine/grades.ts'
import { rng } from '../../engine/rng.ts'
import type { Block, Plan } from '../../engine/session.ts'
import { NOT_LEARNED, type AttemptEv, type NewEv, type Stored } from '../../sync/events.ts'
import { eventId, nextTime } from '../../sync/ids.ts'
import { GRAPH } from '../graph.ts'
import { answerText } from '../items.ts'
import { planDay } from '../mental/plan.ts'
import { MentalSession, type Feedback, type SessionSnap, type View } from '../mental/runner.ts'
import { statusOf } from '../mental/catalog.ts'
import { COURSE_KEY, isMath, MATH, MATH_ORDER, strandOf } from './catalog.ts'
import { checkOpen, PER_PART, strandMark } from './check.ts'
import '../../gen/math/stories/load-now.ts'
import { frameKey } from '../../gen/math/story.ts'
import type { Problem } from '../../gen/mental/types.ts'
import { WORD_ANSWERS } from '../../gen/math/alg/expr.ts'
import { mathById } from '../../gen/math/index.ts'
import type { Problem as MathProblem } from '../../gen/math/types.ts'
import { askedAs } from '../../diagram/say.ts'
import { cueOf, stepsOf } from '../items.ts'
import { alikeKey } from './items.ts'
import { exampleFirst } from './lesson.ts'
import { lessonSeconds, LESSON_MOST_S, mathLessonSlots, topNeeded } from './plan.ts'
import '../../gen/mental/load-now.ts'

let sch: Schedulers
beforeAll(async () => { sch = await createSchedulers() })

const DAY = 86_400_000, T0 = new Date(2027, 0, 11, 17).getTime()
type ItemView = Extract<View, { type: 'item' }>

class World {
  events: Stored[] = []
  clock = T0
  private seq = 0
  private lastT = 0
  saved: SessionSnap | null = null
  readonly record = async (ev: NewEv): Promise<Stored> => {
    const t = nextTime(this.clock, this.lastT); this.lastT = t
    const s = { ...ev, t, id: eventId('waaaaa', this.seq++) } as Stored
    this.events.push(s)
    return s
  }
  get d(): Derived { return this.events.length ? fold(sch, this.events, undefined, GRAPH) : empty() }
  get today() { return studyDay(new Date(this.clock)) }
  deps(seed = 's') { return { sch, derived: this.d, record: this.record, now: () => this.clock, seed, save: (x: SessionSnap | null) => { this.saved = x } } }
  run(blocks: Block[], seed = 's') { return new MentalSession(this.deps(seed), { mode: 'normal', blocks, minutes: 10, line: '', due: 0, planned: 0 } satisfies Plan) }
  /** Past the check: every strand covered, `known` placed. */
  async checked(known: readonly string[] = []) {
    for (const s of new Set(MATH_ORDER.map(strandOf))) await this.record({ k: 'mk', skill: strandMark(s), mark: 'placed' })
    for (const id of known) await this.record({ k: 'mk', skill: id, mark: 'placed' })
    this.clock += DAY
  }
  attempts() { return this.events.filter((e): e is Stored & AttemptEv => e.k === 'at') }
}

const wrong = (v: ItemView) => (v.served.problem.answer.kind === 'yesno' ? (answerText(v.served.problem) === 'yes' ? 'no' : 'yes') : v.served.problem.answer.kind === 'math' ? 'x = 987654' : '987654')
async function play(w: World, run: MentalSession, resp: (v: ItemView, n: number) => string, ms = 4000) {
  let v = await run.start(), n = 0
  const views: View[] = [v], fbs: Feedback[] = []
  for (let guard = 0; guard < 300 && v.type !== 'done'; guard++) {
    if (v.type === 'item') { w.clock += ms; fbs.push(await run.answer(resp(v, n++), ms, { visible: true })); v = await run.next() } else v = v.type === 'block-end' ? await run.rate() : await run.next()
    views.push(v)
  }
  expect(v.type).toBe('done')
  return { views, fbs, items: views.filter((x): x is ItemView => x.type === 'item') }
}

const part = (n = PER_PART): Block => ({ kind: 'check', subject: MATH, budgetS: 600, slots: Array.from({ length: n }, (_, i) => ({ tech: MATH, role: i === n >> 1 ? 'calib' as const : 'check' as const, tier: 2 as const })) })
const lesson = (d: Derived, id: string, budgetS = 600): Block => ({ kind: 'lesson', subject: MATH, tech: id, slots: mathLessonSlots(d, id), budgetS })
const ID = 'ma.s2.07'

describe('graphs to pick from', () => {
  it('says what a wrong one got wrong, shows the working, and passes the lesson on right ones', async () => {
    const w = new World()
    await w.checked(MATH_ORDER.filter((id) => id !== 'ma.s9.06'))
    let missed = 0
    const { fbs, items } = await play(w, w.run([{ ...lesson(w.d, 'ma.s9.06'), slots: mathLessonSlots(w.d, 'ma.s9.06').filter((x) => x.role !== 'probe') }]), (v) => {
      const a = v.served.problem.answer
      return a.kind === 'choice' && !missed++ ? a.options.find((o) => o.text !== a.text)!.text : answerText(v.served.problem)
    })
    const at = items.findIndex((v) => v.served.problem.answer.kind === 'choice'), a = items[at].served.problem.answer
    if (a.kind !== 'choice') throw new Error('no graphs came')
    expect(a.options.map((o) => o.text)).toEqual(['Graph A', 'Graph B', 'Graph C', 'Graph D'])
    expect(fbs[at]).toMatchObject({ ok: false, answer: a.text, slip: a.options.find((o) => o.text !== a.text)!.why })
    expect(fbs[at].steps.length).toBeGreaterThan(1)
    expect(fbs.at(-1)).toMatchObject({ ok: true, gate: 'passed' })
    expect(w.d.marks['ma.s9.06'].passed).toBe(w.today)
  })
})

describe('a part of the math check', () => {
  it('says what it is first, asks ten questions, and carries on another day until it has what it needs', async () => {
    const w = new World()
    let parts = 0
    for (; checkOpen(w.d); parts++, w.clock += DAY) {
      expect(parts).toBeLessThan(4)
      const { views, items } = await play(w, w.run([part()], `p${parts}`), (v) => answerText(v.served.problem))
      expect(views[0]).toMatchObject({ type: 'intro', questions: PER_PART, first: parts === 0 })
      expect(items.length).toBeLessThanOrEqual(PER_PART)
      expect(items.every((v) => v.canSkip && v.subject === MATH)).toBe(true)
      expect(views.find((v) => v.type === 'block-end')).toMatchObject({ block: 'check', rate: false, ...(checkOpen(w.d) ? { rest: true } : {}) })
      expect(views.at(-1)).toEqual({ type: 'done', answered: 0, right: 0, checked: items.length })
    }
    // Placed skills get a mark and no card.
    const d = w.d, placed = MATH_ORDER.filter((id) => d.marks[id]?.placed !== undefined)
    expect(placed.length).toBeGreaterThan(25)
    expect(MATH_ORDER.some((id) => d.cards[id])).toBe(false)
    expect(w.attempts().every((e) => e.g === null)).toBe(true)
    expect(Object.keys(d.settings).some((k) => k.startsWith('bias'))).toBe(false)
  })

  it('logs its one uncounted question as such, and gives no working or mistakes away', async () => {
    const w = new World()
    const { fbs } = await play(w, w.run([part()]), (v, n) => (n % 3 === 2 ? wrong(v) : answerText(v.served.problem)))
    const calib = w.attempts().filter((e) => e.blk === 'calib')
    expect(calib).toHaveLength(1)
    expect(w.d.checks[MATH]).toHaveLength(w.attempts().length - 1)
    expect(fbs.every((f) => f.steps.length === 0 && !f.slip && !f.twin && !f.retry)).toBe(true)
  })

  it('takes "I haven\'t learned this" as an answer, and an "I was right" as a right one', async () => {
    const w = new World(), run = w.run([part()])
    await run.start()
    await run.next()
    const f = await run.answer(NOT_LEARNED, 3000, { visible: true })
    expect(f).toMatchObject({ ok: false, never: true })
    expect(w.d.checks[MATH][0]).toMatchObject({ ok: false, never: true })
    const v = await run.next() as ItemView
    await run.answer(wrong(v), 3000, { visible: true })
    await run.iWasRight()
    expect(w.d.checks[MATH][1]).toMatchObject({ ok: true })
    expect(await run.stop()).toEqual({ type: 'done', answered: 0, right: 0, checked: 2 })
  })

  it('records the class picked on its first screen', async () => {
    const w = new World(), run = w.run([part()])
    await run.start()
    await run.setCourse('geo')
    expect(w.d.settings[COURSE_KEY].val).toBe('geo')
    expect(run.current()).toMatchObject({ type: 'intro' })
  })

  it('skips itself when another device finished the check first', async () => {
    const w = new World()
    await w.checked()
    const v = await w.run([part()]).start()
    expect(v.type).toBe('done')
  })
})

describe('a math lesson', () => {
  it('explains, shows two worked examples, then climbs to a pass, which starts its reviews', async () => {
    const w = new World()
    await w.checked()
    await w.record({ k: 'at', skill: ID, gen: `${ID}@1`, seed: 1, tier: 2, prompt: 'x', ans: '1/2', resp: '1/3', ok: false, ms: 9000, b: 0, g: null, blk: 'placement' })
    w.clock += DAY
    const { views, items, fbs } = await play(w, w.run([lesson(w.d, ID)]), (v) => answerText(v.served.problem))
    expect(views[0]).toMatchObject({ type: 'explain', block: 'lesson', subject: MATH })
    expect(items.map((v) => [v.served.slot.role, v.served.tier])).toEqual([['example', 1], ['example', 1], ['gate', 1], ['gate', 2], ['gate', 3], ['gate', 3]])
    expect(fbs.at(-1)).toMatchObject({ gate: 'passed' })
    const d = w.d
    expect(statusOf(d, ID, w.today)).toBe('learning')
    expect(d.cards[ID].dueDay).toBeGreaterThan(w.today)
    expect(w.attempts().at(-1)!.g).toBe(Grade.Good)
    expect(new Set(items.map((v) => v.served.problem.prompt)).size).toBe(items.length)
  })

  it('opens with two questions for a skill the check could not settle, and ends there when both are right', async () => {
    const w = new World()
    await w.checked()
    // No time for another lesson after it.
    const { items, fbs } = await play(w, w.run([lesson(w.d, ID, 200)]), (v) => answerText(v.served.problem))
    expect(items.map((v) => [v.served.slot.role, v.canSkip])).toEqual([['probe', true], ['probe', true]])
    expect(fbs.map((f) => f.placed ?? false)).toEqual([false, true])
    expect(statusOf(w.d, ID, w.today)).toBe('known')
    expect(w.d.cards[ID]).toBeUndefined()
  })

  it('goes on to the next skill when the opening questions place one and there is time, and teaches one new skill at most', async () => {
    const w = new World()
    await w.checked()
    // The first two skills are known; the third isn't, so it's explained and climbed.
    const seen: string[] = [], known = (id: string) => { if (!seen.includes(id)) seen.push(id); return seen.indexOf(id) < 2 }
    const { views, items, fbs } = await play(w, w.run([lesson(w.d, ID, 900)]), (v) => (known(v.served.skill) || v.served.slot.role !== 'probe' ? answerText(v.served.problem) : NOT_LEARNED))
    expect(items.slice(0, 5).map((v) => [v.served.slot.role, seen.indexOf(v.served.skill)])).toEqual([['probe', 0], ['probe', 0], ['probe', 1], ['probe', 1], ['probe', 2]])
    expect(seen).toHaveLength(3)
    expect(fbs.at(-1)).toMatchObject({ gate: 'passed' })
    expect(views.filter((v) => v.type === 'block-end')).toHaveLength(1)
    expect(seen.map((id) => [w.d.marks[id].started, w.d.marks[id].placed, w.d.marks[id].passed].map((x) => x === w.today))).toEqual([[true, true, false], [true, true, false], [true, false, true]])
    expect(seen.map((id) => statusOf(w.d, id, w.today))).toEqual(['known', 'known', 'learning'])
  })

  it('goes straight to the explanation when an opening question is missed', async () => {
    const w = new World()
    await w.checked()
    const { views } = await play(w, w.run([lesson(w.d, ID)]), (v, n) => (n === 0 ? NOT_LEARNED : answerText(v.served.problem)))
    expect(views.slice(0, 3).map((v) => v.type)).toEqual(['item', 'explain', 'item'])
  })

  it('stops for the day after a run of misses, without a card', async () => {
    const w = new World()
    await w.checked()
    const { fbs } = await play(w, w.run([lesson(w.d, ID)]), wrong)
    expect(fbs.some((f) => f.stopped || f.gate === 'setback')).toBe(true)
    expect(w.d.cards[ID]).toBeUndefined()
    expect(w.attempts().length).toBeLessThanOrEqual(13)
  })

  it('stops when its time is up and says it goes on another day, but not one answer short of a pass', async () => {
    const w = new World()
    await w.checked()
    const slow = await play(w, w.run([lesson(w.d, ID, 60)]), (v, n) => (n === 0 ? NOT_LEARNED : answerText(v.served.problem)), 30_000)
    expect(slow.views.find((v) => v.type === 'block-end')).toMatchObject({ rest: true })
    expect(statusOf(w.d, ID, w.today)).toBe('lesson')
    const near = new World()
    await near.checked()
    // Time runs out only after three clean answers: the fourth is still asked.
    const done = await play(near, near.run([lesson(near.d, ID, 200)]), (v, n) => (n === 0 ? NOT_LEARNED : answerText(v.served.problem)), 32_000)
    expect(done.fbs.at(-1)).toMatchObject({ gate: 'passed' })
  })

  it('reviews on a later day like any other card: a miss gets a twin, and a second miss a retry', async () => {
    const w = new World()
    await w.checked()
    await play(w, w.run([lesson(w.d, ID)]), (v, n) => (n === 0 ? NOT_LEARNED : answerText(v.served.problem)))
    w.clock = T0 + (w.d.cards[ID].dueDay - studyDay(new Date(T0))) * DAY
    const { items, fbs } = await play(w, w.run([{ kind: 'review', slots: [{ tech: ID, role: 'review' }], budgetS: 240 }], 'r'), (v, n) => (n < 2 ? wrong(v) : answerText(v.served.problem)))
    expect(items.map((v) => v.served.slot.role)).toEqual(['review', 'twin', 'retry'])
    expect(fbs[0].steps.length).toBeGreaterThan(0)
    expect(w.attempts().slice(-3).map((e) => e.g)).toEqual([null, Grade.Again, Grade.Good])
  })
})

describe('a lesson with more than one kind of problem', () => {
  const KINDS = MATH_ORDER.filter((id) => mathById.get(id)!.kinds)
  const kindIn = (p: { tech: string }) => mathById.get(p.tech)!.kindOf!(p as MathProblem)
  const alone = (w: World, id: string, budgetS?: number): Block => ({ ...lesson(w.d, id, budgetS), slots: mathLessonSlots(w.d, id).filter((x) => x.role !== 'probe') })
  const teach = async (id: string, seed: string, right: (n: number) => boolean) => {
    const w = new World()
    await w.checked()
    return { w, ...await play(w, w.run([alone(w, id)], seed), (v, n) => (right(n) ? answerText(v.served.problem) : wrong(v)), 9000) }
  }

  it('never asks one before a worked example of it, whoever is learning', { timeout: 60_000 }, async () => {
    let brought = 0
    for (const id of KINDS) for (const [seed, skill] of [['a', 1], ['b', 0.7], ['c', 0.5]] as const) {
      const r = rng(`${id}${seed}`), { views } = await teach(id, seed, () => r.bool(skill)), shown: string[] = []
      let after: string | null = null
      for (const v of views) {
        if (v.type !== 'explain' && v.type !== 'item') continue
        const { slot, problem } = v.served, kind = kindIn(problem), at = `${id} ${seed}: ${problem.prompt}`
        if (v.type === 'explain') expect(kind, at).toBe(mathById.get(id)!.kinds![0][0])
        if (slot.role === 'gate') {
          expect(shown, at).toContain(kind)
          // The one after an example is like it, unless that would give away an answer in words, or the only answer its kind has.
          if (after !== null) expect(kind, at).toBe(after)
        }
        if (slot.fresh) { expect(shown, at).not.toContain(kind); expect(slot).toMatchObject({ role: 'example', fade: 1 }); if (slot.tier !== 1) brought++ }
        after = slot.fresh && slot.tier !== 1 && !(problem.answer.kind === 'math' && WORD_ANSWERS.has(problem.answer.text)) && !mathById.get(id)!.tells?.(problem as MathProblem) ? kind : null
        if (!shown.includes(kind)) shown.push(kind)
      }
    }
    expect(brought).toBeGreaterThan(60)
  })

  it('never follows an example with the same numbers under other letters', { timeout: 60_000 }, async () => {
    let pairs = 0
    for (const id of KINDS.filter((x) => mathById.get(x)!.alike)) for (const seed of ['a', 'b', 'c', 'd']) {
      const { views } = await teach(id, seed, () => true)
      let example: MathProblem | null = null
      for (const v of views) {
        if (v.type !== 'explain' && v.type !== 'item') continue
        const p = v.served.problem as MathProblem, key = alikeKey(p)
        if (example && key !== null) { pairs++; expect(key, `${id} ${seed}: "${example.prompt}" and then "${p.prompt}"`).not.toBe(alikeKey(example)) }
        example = v.type === 'explain' || v.served.slot.role === 'example' ? p : null
      }
    }
    expect(pairs).toBeGreaterThan(200)
  })

  it('may follow the example of a kind with only one answer by any kind shown, so it isn’t given away', () => {
    const told = KINDS.filter((id) => mathById.get(id)!.tells && /s18/.test(id)).flatMap((id) => { const g = mathById.get(id)!; return ([1, 2, 3] as const).flatMap((tier) => Array.from({ length: 60 }, (_, s) => g.gen(rng(`t${s}`), tier)).filter((p) => g.tells?.(p))) })
    expect(new Set(told.map(kindIn))).toContain('HL')
    for (const p of told.slice(0, 40)) {
      const shown = { seen: ['another kind'] }, slot = exampleFirst({ tech: p.tech, role: 'gate', tier: p.tier }, p, shown)
      expect(slot.role).toBe('example')
      expect((shown as { then?: string[] }).then).toEqual(['another kind', kindIn(p)])
    }
  })

  it('counts an example as neither a problem nor a clean answer, and still passes on two at the top, or on one where two wouldn’t fit in the longest lesson', async () => {
    for (const id of KINDS) {
      const { w, items, fbs } = await teach(id, 'clean', () => true), gates = items.filter((v) => v.served.slot.role === 'gate')
      expect(gates.map((v) => v.served.tier), id).toEqual(topNeeded(id) === 1 ? [1, 2, 3] : [1, 2, 3, 3])
      expect(fbs.at(-1), id).toMatchObject({ gate: 'passed' })
      expect(items.length - gates.length, id).toBeLessThanOrEqual(5)
      expect(new Set(items.map((v) => askedAs(v.served.problem as MathProblem))).size, id).toBe(items.length)
      expect(w.d.marks[id].passed).toBe(w.today)
    }
  })

  it('is planned time for its examples, and no lesson is planned for longer than the most', () => {
    for (const id of KINDS) { expect(lessonSeconds(id), id).toBeGreaterThan(120); expect(lessonSeconds(id), id).toBeLessThanOrEqual(LESSON_MOST_S) }
  })

  it('can be passed in the time it is planned for, at the pace its problems are timed for', async () => {
    for (const id of KINDS) {
      const w = new World()
      await w.checked()
      const run = w.run([alone(w, id, lessonSeconds(id))], 'pace')
      let v = await run.start(), last: Feedback | undefined
      while (v.type !== 'block-end') {
        if (v.type === 'item') { const ms = mathById.get(id)!.softTime[v.served.tier - 1] * 1000; w.clock += ms; last = await run.answer(answerText(v.served.problem), ms, { visible: true }) }
        v = await run.next()
      }
      expect(last, id).toMatchObject({ gate: 'passed' })
    }
  })

  it('takes its extra time from the practice after it, not from the day', async () => {
    const after = async (ms: number) => {
      const w = new World()
      await w.checked()
      const run = w.run([alone(w, 'ma.s9.03', 900), { kind: 'practice', slots: [{ tech: 'mm.a1', role: 'practice' }], budgetS: 300 }])
      let v = await run.start()
      while (v.type !== 'block-end') { if (v.type === 'item') await run.answer(answerText(v.served.problem), ms, { visible: true }); v = await run.next() }
      return run.snapshot().plan.blocks.slice(1).map((b) => b.budgetS)
    }
    expect(await after(10_000)).toEqual([300])
    const [left] = await after(80_000)
    expect(left).toBeGreaterThanOrEqual(60)
    expect(left).toBeLessThan(300)
    expect(await after(110_000)).toEqual([])
  })

  it('does the same for a review where a long problem is missed and comes back', async () => {
    const after = async (ms: number, right: boolean) => {
      const w = new World()
      await w.checked()
      const run = w.run([{ kind: 'review', slots: [{ tech: 'ma.s9.07', role: 'review' }, { tech: 'ma.s7.07', role: 'review' }], budgetS: 240 }, { kind: 'practice', slots: [{ tech: 'mm.a1', role: 'practice' }], budgetS: 300 }])
      let v = await run.start()
      while (v.type !== 'block-end') { if (v.type === 'item') await run.answer(right ? answerText(v.served.problem) : wrong(v), ms, { visible: true }); v = await run.next() }
      return run.snapshot().plan.blocks.slice(1).map((b) => b.budgetS)
    }
    expect(await after(60_000, true)).toEqual([300])
    const [left] = await after(110_000, false)
    expect(left).toBeGreaterThanOrEqual(60)
    expect(left).toBeLessThan(300)
  })

  it('brings in no new kind once its time is up', async () => {
    const w = new World()
    await w.checked()
    // Slow enough that the last question comes after the budget: it’s of a kind already shown.
    const { items, fbs } = await play(w, w.run([alone(w, 'ma.s9.03', 130)], 'late'), (v) => answerText(v.served.problem), 26_000)
    const late = items.slice(5)
    expect(late.length).toBeGreaterThan(0)
    expect(late.every((v) => !v.served.slot.fresh)).toBe(true)
    expect(fbs.at(-1)).toMatchObject({ ok: true })
  })

  it('knows what it has shown after the app is closed and opened again', async () => {
    const w = new World()
    await w.checked()
    let run = w.run([alone(w, 'ma.s9.03')], 'again'), v = await run.start()
    const shown: string[] = []
    for (let i = 0; v.type !== 'block-end'; i++) {
      if (i > 40) throw new Error('the lesson never ended')
      if (v.type === 'item' || v.type === 'explain') { const k = kindIn(v.served.problem); if (v.served.slot.role === 'gate') expect(shown).toContain(k); shown.push(k) }
      if (v.type === 'item') await run.answer(answerText(v.served.problem), 4000, { visible: true })
      await run.next()
      run = MentalSession.restore(w.deps('again'), structuredClone(w.saved!))!
      expect(run).not.toBeNull()
      v = await run.resume()
    }
    expect(new Set(shown)).toEqual(new Set(mathById.get('ma.s9.03')!.kinds!.flat()))
  })

  it('leaves the start of the last line to finish from, when it has one', { timeout: 60_000 }, () => {
    expect(cueOf({ text: 'Divide both sides by −2. That’s a negative, so < turns into >: `x > 3`' })).toBe('Divide both sides by −2. That’s a negative, so < turns into >:')
    // The same answer written two ways is all left to finish.
    expect(cueOf({ text: 'Start plus rate times x: `y = 30 − 2x`, which is the same as `y = −2x + 30`' })).toBe('Start plus rate times x:')
    for (const text of ['So it’s `x > 5`.', 'It can’t be −6 or less: no solution.', 'In `y ≥ 2x`: `2(3) = 6`, and 0 isn’t.']) expect(cueOf({ text })).toBeNull()
    // Never the answer itself.
    for (const id of KINDS) for (const tier of [1, 2, 3] as const) for (let seed = 0; seed < 60; seed++) {
      const g = mathById.get(id)!, p = g.gen(rng(`${seed}`), tier), cue = cueOf(stepsOf({ slot: { tech: id, role: 'example' }, skill: id, tier, seed, problem: p, gen: '' }).at(-1)!)
      if (cue !== null && p.answer.kind === 'math') expect(cue).not.toContain(`\`${p.answer.text}\``)
    }
  })
})

describe('a skill the check placed', () => {
  it('stays without a card when it is right in a review, and gets one when it and its twin are missed', async () => {
    const review: Block = { kind: 'review', slots: [{ tech: ID, role: 'review' }], budgetS: 240 }
    const fine = new World()
    await fine.checked([ID])
    await play(fine, fine.run([structuredClone(review)]), (v) => answerText(v.served.problem))
    expect(fine.d.cards[ID]).toBeUndefined()
    expect(statusOf(fine.d, ID, fine.today)).toBe('known')
    const gone = new World()
    await gone.checked([ID])
    await play(gone, gone.run([structuredClone(review)]), (v, n) => (n < 2 ? wrong(v) : answerText(v.served.problem)))
    expect(gone.d.cards[ID]).toBeDefined()
    expect(statusOf(gone.d, ID, gone.today)).toBe('learning')
  })
})

describe('resuming with math in the session', () => {
  /** One session of check, or of lesson, review and mental math, answered by a rule per item; killed and restored after step `at`. */
  async function go(blocks: (w: World) => Block[], at: number | null) {
    const w = new World()
    await w.checked(['ma.s1.01', 'ma.s1.02'])
    const plan = blocks(w)
    let run = w.run(plan), v = await run.start(), step = 0
    const kill = async () => {
      if (step++ !== at || !w.saved) return false
      const snap = structuredClone(w.saved)
      expect(snap.v).toBe(3)
      const back = MentalSession.restore(w.deps(), snap)
      expect(back, `step ${at}`).not.toBeNull()
      run = back!
      v = await run.resume()
      return true
    }
    for (let guard = 0; guard < 300 && v.type !== 'done'; guard++) {
      if (await kill()) continue
      if (v.type === 'item') {
        w.clock += 3000
        await run.answer(v.served.seed % 4 ? answerText(v.served.problem) : wrong(v), 3000, { visible: true })
        if (await kill()) continue
        v = await run.next()
      } else v = v.type === 'block-end' ? await run.rate() : await run.next()
    }
    expect(v.type).toBe('done')
    return { events: w.events, steps: step }
  }
  const story: Block = { kind: 'practice', subject: MATH, slots: Array.from({ length: 6 }, () => ({ tech: 'ma.s1.07', role: 'practice' as const, tier: 1 as const })), budgetS: 400 }
  const sessions: [string, (w: World) => Block[]][] = [
    ['a story lesson and more of the same stories', (w) => [lesson(w.d, 'ma.s1.07'), story]],
    ['a lesson and practice', (w) => [lesson(w.d, 'ma.s1.03'), { kind: 'practice', subject: MATH, slots: Array.from({ length: 6 }, () => ({ tech: 'ma.s1.01', role: 'practice' as const })), budgetS: 200 }]],
    ['an algebra lesson and review', (w) => [lesson(w.d, 'ma.s7.05'), { kind: 'review', slots: ['ma.s10.08', 'ma.s6.05', 'ma.s11.01'].map((tech) => ({ tech, role: 'review' as const })), budgetS: 400 }]],
    ['a skill that turns out to be known, then the next one', (w) => [{ ...lesson(w.d, 'ma.s4.06'), budgetS: 900 }]],
    ['the check', (w) => { w.events = w.events.filter((e) => !(e.k === 'mk')); return [part()] }],
  ]
  for (const [name, blocks] of sessions) {
    it(`records the same events when closed at any step of ${name}`, { timeout: 60_000 }, async () => {
      const whole = await go(blocks, null)
      expect(whole.steps).toBeGreaterThan(8)
      for (let k = 0; k < whole.steps; k++) expect((await go(blocks, k)).events, `step ${k}`).toEqual(whole.events)
    })
  }

  it('carries on a session saved by the app before math, and marks its own math ones so that app starts fresh', async () => {
    const w = new World(), plan = planDay({ d: empty(), now: new Date(w.clock), len: 10, light: false, paused: false, sch, math: true }, rng('p'))
    const run = new MentalSession(w.deps(), plan), first = await run.start()
    // The first day is mental math alone, so either version can carry it on.
    expect(w.saved!.v).toBe(1)
    const old = structuredClone(w.saved!) as Partial<SessionSnap>
    for (const k of ['recentMath', 'asked', 'checked'] as const) delete old[k]
    const back = MentalSession.restore(w.deps(), old as SessionSnap)
    expect(back).not.toBeNull()
    expect(await back!.resume()).toEqual(first)
    const m = new World()
    await m.run([part()]).start()
    expect(m.saved!.v).toBe(3)
    // One saved by the app before stories carries on; one from a version to come doesn't.
    expect(MentalSession.restore(m.deps(), { ...m.saved!, v: 2 })).not.toBeNull()
    expect(MentalSession.restore(m.deps(), { ...m.saved!, v: 9 as 8 })).toBeNull()
  })

  it('never tells one story twice, across blocks or a pause', async () => {
    const w = new World()
    await w.checked(['ma.s1.06'])
    let run = w.run([lesson(w.d, 'ma.s1.07'), { ...story, slots: [...story.slots, ...story.slots.slice(0, 2)] }]), v = await run.start()
    const told: string[] = []
    for (let guard = 0; guard < 200 && v.type !== 'done'; guard++) {
      if (v.type === 'item') {
        const frame = frameKey(v.served.problem as Problem)
        if (frame) told.push(frame)
        w.clock += 3000
        await run.answer(told.length % 3 ? answerText(v.served.problem) : wrong(v), 3000, { visible: true })
        run = MentalSession.restore(w.deps(), structuredClone(w.saved!))!
        v = await run.resume()
      } else v = v.type === 'block-end' ? await run.rate() : await run.next()
    }
    expect(v.type).toBe('done')
    expect(told.length).toBeGreaterThan(12)
    expect(new Set(told).size).toBe(told.length)
  })

  it('starts fresh when the problem on screen came from a generator that has changed since', async () => {
    const w = new World()
    await w.checked(['ma.s1.06'])
    const run = w.run([story])
    await run.start()
    const snap = structuredClone(w.saved!)
    expect(snap.view).toMatchObject({ type: 'item', served: { gen: 'ma.s1.07@1' } })
    expect(MentalSession.restore(w.deps(), structuredClone(snap))).not.toBeNull()
    ;(snap.view as ItemView).served.gen = 'ma.s1.07@0'
    expect(MentalSession.restore(w.deps(), snap)).toBeNull()
  })

  it('comes back to a problem with its picture, answered by a mark, and starts fresh when it holds a skill this version lacks', async () => {
    const w = new World()
    await w.checked()
    await w.record({ k: 'mk', skill: 'ma.s4.06', mark: 'started' })
    w.clock += DAY
    const run = w.run([lesson(w.d, 'ma.s4.06')])
    let v = await run.start()
    while (v.type !== 'item') v = await run.next()
    expect(v.served.problem).toMatchObject({ diagram: { kind: 'grid' }, answer: { kind: 'spot' } })
    const back = MentalSession.restore(w.deps(), structuredClone(w.saved!))!
    const again = await back.resume()
    expect(again).toEqual(v)
    const right = answerText(v.served.problem)
    expect(right).toMatch(/^\(-?\d, -?\d\)$/)
    expect(await back.answer(right, 5000, { visible: true })).toMatchObject({ ok: true })
    // The log keeps the mark as plain text.
    expect(w.attempts().at(-1)).toMatchObject({ skill: 'ma.s4.06', ans: right, resp: right, ok: true })
    const snap = structuredClone(w.saved!)
    expect(MentalSession.restore(w.deps(), snap)).not.toBeNull()
    expect(MentalSession.restore(w.deps(), { ...snap, queue: [...snap.queue, { tech: 'ma.s99.01', role: 'practice' }] })).toBeNull()
  })

  it('stays current when the class is set while it is paused, and goes stale when another device answers', async () => {
    const w = new World(), run = w.run([part()])
    await run.start()
    await run.next()
    const snap = structuredClone(w.saved!)
    await w.record({ k: 'st', key: COURSE_KEY, val: 'alg1' })
    expect(MentalSession.restore(w.deps(), snap)).not.toBeNull()
    await w.record({ k: 'at', skill: ID, gen: `${ID}@1`, seed: 1, tier: 2, prompt: 'x', ans: '1', resp: '1', ok: true, ms: 1000, b: 0, g: null, blk: 'placement' })
    expect(MentalSession.restore(w.deps(), snap)).toBeNull()
  })
})

it('keeps math ids to the skills the app has', () => {
  expect(MATH_ORDER.every(isMath)).toBe(true)
})
