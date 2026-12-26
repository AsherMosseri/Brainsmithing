// The runner with English in the plan: its check, the lesson's climb, what a
// choice's feedback says, and resuming part-way.

import { beforeAll, describe, expect, it } from 'vitest'
import { studyDay } from '../../engine/day.ts'
import { empty, fold, type Derived } from '../../engine/fold.ts'
import { createSchedulers, type Schedulers } from '../../engine/fsrs.ts'
import { Grade } from '../../engine/grades.ts'
import { rng } from '../../engine/rng.ts'
import type { Block, Plan } from '../../engine/session.ts'
import type { EnglishProblem } from '../../gen/english/english.ts'
import { sentenceKey } from '../../gen/english/english.ts'
import '../../gen/english/load-now.ts'
import '../../gen/math/stories/load-now.ts'
import { englishSkill } from '../../gen/english/map.ts'
import type { Problem } from '../../gen/mental/types.ts'
import { NOT_LEARNED, type AttemptEv, type NewEv, type Stored } from '../../sync/events.ts'
import { eventId, nextTime } from '../../sync/ids.ts'
import { GRAPH } from '../graph.ts'
import { answerText, titleOf } from '../items.ts'
import { statusOf } from '../mental/catalog.ts'
import { rebuildSlots } from '../mental/plan.ts'
import { MentalSession, type Feedback, type SessionSnap, type View } from '../mental/runner.ts'
import { ENGLISH, ENGLISH_ORDER } from './catalog.ts'
import { serveEnglish } from './items.ts'
import { CHECKED, checkOpen, clusterMark, PER_PART } from './check.ts'
import { ENGLISH_STREAK, englishLessonSlots } from './plan.ts'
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
  /** Past the check: every cluster covered, `known` placed. */
  async checked(known: readonly string[] = []) {
    for (const c of CHECKED) await this.record({ k: 'mk', skill: clusterMark(c.id), mark: 'placed' })
    for (const id of known) await this.record({ k: 'mk', skill: id, mark: 'placed' })
    this.clock += DAY
  }
  attempts() { return this.events.filter((e): e is Stored & AttemptEv => e.k === 'at') }
}
const wrong = (v: ItemView) => (v.served.problem as EnglishProblem).answer.options.find((o) => o.fault)!.text
const right = (v: ItemView) => answerText(v.served.problem)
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
const part = (n = PER_PART): Block => ({ kind: 'check', subject: ENGLISH, budgetS: null, slots: Array.from({ length: n }, () => ({ tech: ENGLISH, role: 'check' as const, tier: 2 as const })) })
const lesson = (d: Derived, id: string, budgetS = 600): Block => ({ kind: 'lesson', subject: ENGLISH, tech: id, slots: englishLessonSlots(d, id), budgetS })
const review = (ids: string[]): Block => ({ kind: 'review', slots: ids.map((tech) => ({ tech, role: 'review' as const })), budgetS: 600 })
const ID = 'en.g.b05', NEXT = 'en.g.b06'
/** A miss on the skill in the check, so its lesson doesn't open with placing questions. */
const missed = (w: World, id: string) => w.record({ k: 'at', skill: id, gen: `${id}@1`, seed: 1, tier: 2, prompt: 'x', ans: 'a', resp: 'b', ok: false, ms: 9000, b: 0, c: 0.25, g: null, blk: 'placement' })

describe('a part of the English check', () => {
  it('says what it is first, asks ten questions, and is done in five parts', async () => {
    const w = new World()
    // Three parts while there were 15 clusters. Now 24 of them take 48 questions, eight in the last part.
    let parts = 0
    for (; checkOpen(w.d); parts++, w.clock += DAY) {
      expect(parts).toBeLessThan(5)
      const n = parts < 4 ? PER_PART : 8
      const { views, items, fbs } = await play(w, w.run([part(n)], `p${parts}`), right)
      expect(views[0]).toEqual({ type: 'intro', block: 'check', subject: ENGLISH, questions: n, first: parts === 0 })
      expect(items).toHaveLength(n)
      expect(items.every((v) => v.canSkip && v.subject === ENGLISH)).toBe(true)
      expect(new Set(items.map((v) => sentenceKey(v.served.problem as Problem))).size).toBe(n)
      expect(views.find((v) => v.type === 'block-end')).toMatchObject({ block: 'check', subject: ENGLISH, rate: false, ...(checkOpen(w.d) ? { rest: true } : {}) })
      expect(views.at(-1)).toEqual({ type: 'done', answered: 0, right: 0, checked: n, checkOf: ENGLISH })
      // It only finds out: no reasons yet.
      expect(fbs.every((f) => f.steps.length === 0 && !f.slip && !f.twin)).toBe(true)
    }
    expect(parts).toBe(5)
    const d = w.d
    expect(ENGLISH_ORDER.filter((id) => d.marks[id]?.placed !== undefined).length).toBeGreaterThan(90)
    expect(ENGLISH_ORDER.some((id) => d.cards[id])).toBe(false)
    expect(w.attempts().every((e) => e.g === null && e.c === 0.25)).toBe(true)
    expect(d.checks.ma).toBeUndefined()
  })

  it('takes "I haven\'t learned this" as an answer', async () => {
    const w = new World(), run = w.run([part()])
    await run.start()
    await run.next()
    expect(await run.answer(NOT_LEARNED, 3000, { visible: true })).toMatchObject({ ok: false, never: true })
    expect(w.d.checks[ENGLISH][0]).toMatchObject({ ok: false, never: true })
  })

  it('skips itself when another device finished the check first', async () => {
    const w = new World()
    await w.checked()
    expect((await w.run([part()]).start()).type).toBe('done')
  })
})

describe('an English lesson', () => {
  it('explains, then climbs to four clean answers in a row, which starts its reviews', async () => {
    const w = new World()
    await w.checked()
    await missed(w, ID)
    w.clock += DAY
    const { views, items, fbs } = await play(w, w.run([lesson(w.d, ID)]), right)
    expect(views[0]).toMatchObject({ type: 'explain', block: 'lesson', subject: ENGLISH })
    expect(items.map((v) => [v.served.slot.role, v.served.tier])).toEqual([['gate', 1], ['gate', 2], ['gate', 3], ['gate', 3]])
    expect(ENGLISH_STREAK).toBe(4)
    expect(items.every((v) => !v.served.slot.stepsHelp)).toBe(true)
    expect(fbs.at(-1)!.gate).toBe('passed')
    const d = w.d
    expect(d.marks[ID]).toMatchObject({ started: w.today, passed: w.today })
    expect(d.cards[ID]).toBeDefined()
    expect(w.attempts().at(-1)).toMatchObject({ g: Grade.Good, c: 0.25, blk: 'lesson' })
    expect(statusOf(d, ID, w.today)).toBe('learning')
    expect(d.marks[ENGLISH].dives).toEqual([w.today])
  })

  it('says why the answer is right, whatever was chosen, and after a miss what was wrong and whose skill it is', async () => {
    const w = new World()
    await w.checked()
    await missed(w, ID)
    w.clock += DAY
    const { items, fbs } = await play(w, w.run([lesson(w.d, ID)]), (v, n) => (n % 2 ? right(v) : wrong(v)))
    let linked = 0
    fbs.forEach((f, i) => {
      const a = (items[i].served.problem as EnglishProblem).answer, key = a.options.find((o) => o.text === a.text)!, chosen = a.options.find((o) => o.text === w.attempts()[i + 1].resp)!
      expect(f.steps).toEqual([{ text: key.why }])
      if (f.ok) expect(f.slip).toBeUndefined()
      else {
        expect(f.slip).toContain(chosen.why)
        if (chosen.skill) { linked++; expect(f.slip).toContain(`“${englishSkill.get(chosen.skill)!.title}”`) }
      }
    })
    expect(linked).toBeGreaterThan(0)
  })

  it('that opens with questions the learner gets right places the skill and goes on to the next', async () => {
    const w = new World()
    await w.checked()
    const { views, fbs } = await play(w, w.run([lesson(w.d, ID)]), (v, n) => (n < 2 ? right(v) : wrong(v)))
    expect(views.slice(0, 2).map((v) => v.type === 'item' && [v.served.slot.role, v.served.tier, v.canSkip])).toEqual([['probe', 2, true], ['probe', 3, true]])
    expect(fbs[1].placed).toBe(true)
    expect(w.d.marks[ID]).toMatchObject({ placed: w.today })
    expect(w.d.cards[ID]).toBeUndefined()
    const started = ENGLISH_ORDER.filter((id) => w.d.marks[id]?.started === w.today)
    expect(started).toHaveLength(2)
  })

  it('goes straight to the explanation when one of them is missed', async () => {
    const w = new World()
    await w.checked()
    const run = w.run([lesson(w.d, ID)])
    await run.start()
    await run.answer(NOT_LEARNED, 2000, { visible: true })
    expect(await run.next()).toMatchObject({ type: 'explain', served: { skill: ID } })
  })

  it('stops for the day after ten questions without four in a row', async () => {
    const w = new World()
    await w.checked()
    await missed(w, ID)
    w.clock += DAY
    const { fbs, views } = await play(w, w.run([lesson(w.d, ID)]), (v, n) => (n % 3 === 2 ? wrong(v) : right(v)))
    expect(fbs).toHaveLength(10)
    expect(fbs.at(-1)!.gate).toBe('setback')
    expect(views.find((v) => v.type === 'block-end')).not.toMatchObject({ rest: true })
    expect(w.d.marks[ID].setback).toBe(w.today)
  })
})

describe('English in reviews', () => {
  const due = async (ids: string[]) => {
    const w = new World()
    await w.checked()
    for (const id of ids) {
      await w.record({ k: 'mk', skill: id, mark: 'started' })
      await w.record({ k: 'at', skill: id, gen: `${id}@1`, seed: 1, tier: 3, prompt: 'x', ans: 'a', resp: 'a', ok: true, ms: 9000, b: 0.5, c: 0.25, g: 3, blk: 'lesson' })
      await w.record({ k: 'mk', skill: id, mark: 'passed' })
    }
    w.clock += 9 * DAY
    return w
  }
  it('sends Good for a right choice; a miss gets another sentence at once, and counts by that', async () => {
    const w = await due([ID, NEXT]), n0 = w.attempts().length
    const { items } = await play(w, w.run([review([ID, NEXT])]), (v, n) => (n === 1 ? wrong(v) : right(v)))
    expect(items.map((v) => v.served.slot.role)).toEqual(['review', 'review', 'twin'])
    expect(w.attempts().slice(n0).map((e) => e.g)).toEqual([Grade.Good, null, Grade.Hard])
    const frames = items.map((v) => sentenceKey(v.served.problem as Problem))
    expect(new Set(frames).size).toBe(frames.length)
  })

  it('relearns a faded skill from its explanation, with five easy questions', async () => {
    const w = await due([ID])
    const { views, items } = await play(w, w.run([{ kind: 'rebuild', subject: ENGLISH, tech: ID, slots: rebuildSlots(ID), budgetS: null }]), right)
    expect(views[0]).toMatchObject({ type: 'explain', block: 'rebuild', subject: ENGLISH })
    expect(items).toHaveLength(5)
    expect(w.d.marks[ID].rebuilt).toBe(w.today)
    // It isn't a deep part of its own, so it doesn't use up English's turn.
    expect(w.d.marks[ENGLISH]?.dives).toBeUndefined()
  })
})

describe('resuming with English in the session', () => {
  it('carries on at the same question with its choices in the same places, and never repeats a sentence', async () => {
    const w = new World()
    await w.checked()
    await missed(w, ID)
    w.clock += DAY
    let run = w.run([lesson(w.d, ID)]), v = await run.start()
    const seen: string[] = []
    for (let guard = 0; guard < 60 && v.type !== 'done'; guard++) {
      if (v.type === 'item') {
        const back = MentalSession.restore(w.deps(), structuredClone(w.saved!))!
        expect(await back.resume()).toEqual(v)
        seen.push(sentenceKey(v.served.problem as Problem)!)
        await back.answer(seen.length % 3 ? right(v) : wrong(v), 3000, { visible: true })
        run = MentalSession.restore(w.deps(), structuredClone(w.saved!))!
        v = await run.resume()
      } else v = v.type === 'block-end' ? await run.rate() : await run.next()
    }
    expect(seen.length).toBeGreaterThan(5)
    expect(new Set(seen).size).toBe(seen.length)
  })

  it('marks a session with English in it so an app from before English starts fresh, and carries on the older ones', async () => {
    const w = new World()
    await w.run([part()]).start()
    expect(w.saved!.v).toBe(4)
    expect(MentalSession.restore(w.deps(), w.saved!)).not.toBeNull()
    expect(MentalSession.restore(w.deps(), { ...w.saved!, v: 9 as 8 })).toBeNull()
    const old = structuredClone(w.saved!)
    delete old.recentEn
    expect(MentalSession.restore(w.deps(), { ...old, v: 3 })).not.toBeNull()
  })

  it('starts fresh when the saved session holds a skill this version doesn’t have', async () => {
    const w = new World()
    await w.checked()
    await w.run([lesson(w.d, ID)]).start()
    const snap = structuredClone(w.saved!)
    snap.plan.blocks[0].slots.push({ tech: 'en.g.z01', role: 'review' })
    expect(MentalSession.restore(w.deps(), snap)).toBeNull()
  })
})

it('names an English skill for the screen', () => {
  expect(titleOf(ID)).toBe(englishSkill.get(ID)!.title)
})

it('no sentence comes twice in a session, however many of one tier it asks', () => {
  // A skill with ten sentences to a tier: past them, the questions come from the middle tier, which has the others too.
  for (const tier of [1, 3] as const) {
    const asked = new Set<string>(), r = rng(`all${tier}`), tiers: number[] = []
    for (let i = 0; i < 18; i++) {
      const x = serveEnglish({ tech: 'en.g.c04', role: 'gate', tier }, empty(), 0.8, r, asked), key = sentenceKey(x.problem as EnglishProblem)!
      expect(asked.has(key)).toBe(false)
      expect((x.problem as EnglishProblem).tier).toBe(x.tier)
      asked.add(key); tiers.push(x.tier!)
    }
    expect(tiers.slice(0, 10).every((t) => t === tier)).toBe(true)
    expect(tiers.slice(10).every((t) => t === 2)).toBe(true)
  }
})
