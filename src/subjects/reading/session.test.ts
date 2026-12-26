// Reading in a session: a passage's questions kept together whatever the time,
// what each answer leaves in the log, passing one over, and resuming part-way.

import { beforeAll, describe, expect, it } from 'vitest'
import { studyDay } from '../../engine/day.ts'
import { empty, fold, type Derived } from '../../engine/fold.ts'
import { createSchedulers, type Schedulers } from '../../engine/fsrs.ts'
import type { Block, Plan } from '../../engine/session.ts'
import '../../gen/mental/index.ts'
import '../../gen/reading/load-now.ts'
import '../../gen/trivia/load-now.ts'
import '../../gen/words/load-now.ts'
import { findPassage, makeReading } from '../../gen/reading/reading.ts'
import type { NewEv, ReviewEv, Stored } from '../../sync/events.ts'
import { eventId, nextTime } from '../../sync/ids.ts'
import { GRAPH } from '../graph.ts'
import { answerText } from '../items.ts'
import { MentalSession, sessionKey, type Feedback, type SessionSnap, type View } from '../mental/runner.ts'
import { factBlock } from '../trivia/plan.ts'
import { answeredReading, nextPassage, passageSlots, readingEvents, sizeOf } from './catalog.ts'
import { readingBlock } from './plan.ts'
import '../../gen/mental/load-now.ts'

let sch: Schedulers
beforeAll(async () => { sch = await createSchedulers() })
const T0 = new Date(2027, 0, 11, 17).getTime()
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
  deps(seed = 's') { return { sch, derived: this.d, record: this.record, now: () => this.clock, seed, save: (x: SessionSnap | null) => { this.saved = structuredClone(x) } } }
  run(blocks: Block[], seed = 's') { return new MentalSession(this.deps(seed), { mode: 'normal', blocks, minutes: 10, line: '', due: 0, planned: 0 } satisfies Plan) }
  reviews() { return this.events.filter((e): e is Stored & ReviewEv => e.k === 'rv') }
}
const right = (v: ItemView) => answerText(v.served.problem)
const wrong = (v: ItemView) => { const a = v.served.problem.answer; if (a.kind !== 'choice') throw new Error('no choices'); return a.options.find((o) => o.text !== a.text)!.text }
async function play(w: World, run: MentalSession, resp: (v: ItemView, n: number) => string = right, ms = 5000, first?: View) {
  let v = first ?? await run.start(), n = 0
  const views: View[] = [v], fbs: Feedback[] = []
  for (let guard = 0; guard < 200 && v.type !== 'done'; guard++) {
    if (v.type === 'item') { w.clock += ms; fbs.push(await run.answer(resp(v, n++), ms, { visible: true })); v = await run.next() } else v = v.type === 'block-end' ? await run.rate() : await run.next()
    views.push(v)
  }
  expect(v.type).toBe('done')
  return { views, fbs, items: views.filter((x): x is ItemView => x.type === 'item') }
}
const ASKED = 'mm.a1'

describe('a passage in a session', () => {
  it('asks its questions in order, says why, and leaves practice in the log and no card', async () => {
    const w = new World(), id = nextPassage(w.d, w.today, 'm', 2)!, page = findPassage(id)!
    const { items, fbs, views } = await play(w, w.run([readingBlock('m', true)]), (v, n) => (n === 1 ? wrong(v) : right(v)))
    expect(items.map((v) => [v.served.slot.tech, v.served.slot.q, v.served.slot.opens ?? false])).toEqual(page.questions.map((_, q) => [id, q, q === 0]))
    expect(items[0]).toMatchObject({ block: 'dive', subject: 'rg', served: { card: id, item: `${id}#0`, cv: 1 } })
    expect(fbs[0]).toMatchObject({ ok: true, twin: false, steps: [{ text: page.questions[0].why }] })
    expect(fbs[1]).toMatchObject({ ok: false, twin: false, slip: expect.any(String) })
    expect(fbs[1].retry).toBe(false)
    expect(views.find((v) => v.type === 'block-end')).toMatchObject({ rate: false, subject: 'rg' })
    expect(w.reviews().map((e) => [e.card, e.item, e.skill, e.g, e.c])).toEqual(page.questions.map((x, q) => [id, `${id}#${q}`, `rg.${x.kind}`, null, 0.25]))
    const d = w.d
    expect(d.marks[id]).toEqual({ started: w.today, placed: w.today })
    expect(d.cards).toEqual({})
    expect(d.marks.rg.dives).toEqual([w.today])
    // It was English's turn, and reading had it.
    expect(d.marks.en.dives).toEqual([w.today])
    expect(d.marks['rg.turn'].dives).toEqual([w.today])
    expect(Object.keys(d.settings)).toEqual([])
    expect(views.at(-1)).toMatchObject({ type: 'done', answered: page.questions.length, right: page.questions.length - 1 })
  })
  it('in free time takes nobody’s turn', async () => {
    const w = new World()
    await play(w, w.run([readingBlock('s', false)]))
    expect(w.d.marks.en).toBeUndefined()
    expect(w.d.marks['rg.turn']).toBeUndefined()
  })
  it('stops only between passages when the time is up', async () => {
    const w = new World()
    // Slow: the first short passage uses all of the time, so its other question is still asked and the second passage isn't opened.
    const { items } = await play(w, w.run([readingBlock('s', false)]), right, 400_000)
    expect(new Set(items.map((v) => v.served.slot.tech)).size).toBe(1)
    expect(items).toHaveLength(findPassage(items[0].served.slot.tech)!.questions.length)
    const quick = new World(), two = await play(quick, quick.run([readingBlock('s', false)]), right, 20_000)
    expect(new Set(two.items.map((v) => v.served.slot.tech)).size).toBe(2)
  })
  it('lets nothing come between a passage’s questions: a missed trick waits for its end', async () => {
    const w = new World()
    await w.record({ k: 'mk', skill: ASKED, mark: 'placed' })
    const block: Block = { kind: 'practice', slots: [{ tech: ASKED, role: 'practice', tier: 1 }], budgetS: 600 }
    const miss = (v: ItemView) => (v.served.slot.tech === ASKED ? (answerText(v.served.problem) === '1' ? '2' : '1') : right(v))
    const { items } = await play(w, w.run([block, readingBlock('m', false)]), miss), kinds = items.map((v) => v.served.slot.tech)
    const from = kinds.findIndex((x) => sizeOfMaybe(x) === 'm'), n = findPassage(kinds[from])!.questions.length
    expect(new Set(kinds.slice(from, from + n)).size).toBe(1)
    expect(kinds.slice(from + n)).toContain(ASKED)
  })
  it('can be passed over: put aside, and another opened', async () => {
    const w = new World(), run = w.run([readingBlock('s', false)])
    const v = await run.start() as ItemView, first = v.served.slot.tech, next = await run.skipPassage() as ItemView
    expect(next.type).toBe('item')
    expect(next.served.slot).toMatchObject({ q: 0, opens: true })
    expect(next.served.slot.tech).not.toBe(first)
    expect(w.d.marks[first].stops).toEqual({ day: w.today, n: 1 })
    expect(nextPassage(w.d, w.today, 's', 2)).not.toBe(first)
    await run.answer(right(next), 5000, { visible: true })
    await expect(run.skipPassage()).rejects.toThrow()
    const alone = new World(), one = alone.run([readingBlock('m', false), factBlock()])
    await one.start()
    const passed = (one.current() as ItemView).served.slot.tech, other = await one.skipPassage() as ItemView
    // It was the only one planned, so a new one takes its place.
    expect(other.served.slot).toMatchObject({ q: 0, opens: true })
    expect(other.served.slot.tech).not.toBe(passed)
    expect(sizeOf(other.served.slot.tech)).toBe('m')
  })
  it('notes a very slow read, only with the page in view, and says nothing', async () => {
    for (const [ms, visible, noted] of [[1_200_000, true, true], [1_200_000, false, false], [60_000, true, false]] as const) {
      const w = new World(), run = w.run([readingBlock('m', false)]), v = await run.start() as ItemView
      const fb = await run.answer(right(v), ms, { visible })
      expect(w.d.marks[v.served.slot.tech].setback !== undefined, `${ms} ${visible}`).toBe(noted)
      expect(JSON.stringify(fb)).not.toMatch(/slow|time|minute/i)
    }
  })
})
const sizeOfMaybe = (id: string) => (id.startsWith('rg.') ? sizeOf(id) : null)

describe('carrying on', () => {
  it('saves a session with reading as version 7, and resumes on the same question', async () => {
    const w = new World(), run = w.run([readingBlock('m', false)]), v = await run.start() as ItemView
    await run.answer(right(v), 5000, { visible: true })
    const second = await run.next() as ItemView
    expect(w.saved!.v).toBe(7)
    const back = MentalSession.restore(w.deps(), structuredClone(w.saved!))!, at = await back.resume() as ItemView
    expect(at.served.slot).toEqual(second.served.slot)
    expect(at.served.problem.answer).toEqual(second.served.problem.answer)
    await play(w, back, right, 5000, at)
    expect(w.d.marks[v.served.slot.tech].placed).toBe(w.today)
    // Without reading, nothing about a saved session has changed.
    const plain = new World()
    await plain.run([{ kind: 'practice', slots: [{ tech: ASKED, role: 'practice', tier: 1 }], budgetS: 60 }]).start()
    expect(plain.saved!.v).toBe(1)
    const facts = new World()
    await facts.run([factBlock()]).start()
    expect(facts.saved!.v).toBe(6)
  })
  it('stays current while something longer is read, and skips what was answered there', async () => {
    const w = new World(), run = w.run([readingBlock('m', false)]), v = await run.start() as ItemView, id = v.served.slot.tech, before = sessionKey(w.d)
    // The same passage, opened from the list on Today: its first two questions.
    for (const q of [0, 1]) for (const ev of readingEvents(w.d, makeReading(id, q, 1), q, makeReading(id, q, 1).answer.text, 9000, true, false)) await w.record(ev)
    expect(sessionKey(w.d)).toBe(before)
    expect(answeredReading(w.d, id, 1, w.today)).toBe(true)
    const back = MentalSession.restore(w.deps(), structuredClone(w.saved!))!, at = await back.resume() as ItemView
    expect(at.served.slot).toMatchObject({ tech: id, q: 2 })
    await play(w, back, right, 5000, at)
    expect(w.reviews().map((e) => e.item)).toEqual(findPassage(id)!.questions.map((_, q) => `${id}#${q}`))
    expect(w.d.marks[id].placed).toBe(w.today)
  })
  it('won’t carry on a passage this version of the app doesn’t have', async () => {
    const w = new World()
    await w.run([readingBlock('m', false)]).start()
    const snap = structuredClone(w.saved!)
    snap.plan.blocks[0].slots = snap.plan.blocks[0].slots.map((x) => ({ ...x, tech: 'rg.m2.not-here' }))
    expect(MentalSession.restore(w.deps(), snap)).toBeNull()
    const old = structuredClone(w.saved!)
    if (old.view?.type === 'item') old.view.served.cv = 0
    expect(MentalSession.restore(w.deps(), old)).toBeNull()
  })
})

describe('a longer read', () => {
  it('leaves the same in the log as a session does, and finishes the passage with its last question', async () => {
    const w = new World(), id = nextPassage(w.d, w.today, 'x', 2)!, slots = passageSlots(w.d, id, w.today)
    await w.record({ k: 'mk', skill: id, mark: 'started' })
    for (const [i, { q }] of slots.entries()) {
      const p = makeReading(id, q!, i)
      expect(w.d.marks[id].placed).toBeUndefined()
      for (const ev of readingEvents(w.d, p, q!, i % 2 ? p.answer.options.find((o) => o.text !== p.answer.text)!.text : p.answer.text, 9000.4, true, i === slots.length - 1)) await w.record(ev)
    }
    expect(w.reviews()[0]).toMatchObject({ card: id, item: `${id}#0`, g: null, c: 0.25, cv: 1, ok: true, ms: 9000, blk: 'dive' })
    expect(w.reviews().filter((e) => e.ok)).toHaveLength(Math.ceil(slots.length / 2))
    expect(w.d.marks[id].placed).toBe(w.today)
    expect(w.d.cards).toEqual({})
    expect(w.d.marks.rg).toBeUndefined()
  })
})
