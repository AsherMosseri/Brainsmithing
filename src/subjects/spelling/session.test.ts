// Spelling and facts in a session: a word's first try, its card and retries,
// the fact at the very end and its one second asking, sittings from the games
// list, and resuming part-way.

import { beforeAll, describe, expect, it } from 'vitest'
import { studyDay } from '../../engine/day.ts'
import { empty, fold, type Derived } from '../../engine/fold.ts'
import { createSchedulers, type Schedulers } from '../../engine/fsrs.ts'
import { Grade } from '../../engine/grades.ts'
import type { Block, Plan } from '../../engine/session.ts'
import { allFamilies } from '../../gen/spelling/spelling.ts'
import '../../gen/spelling/load-now.ts'
import { allFacts, findFact, makeFact } from '../../gen/trivia/trivia.ts'
import '../../gen/trivia/load-now.ts'
import '../../gen/riddles/load-now.ts'
import '../../gen/words/load-now.ts'
import { rng } from '../../engine/rng.ts'
import type { NewEv, ReviewEv, Stored } from '../../sync/events.ts'
import { eventId, nextTime } from '../../sync/ids.ts'
import { GRAPH } from '../graph.ts'
import { answerText, formToFix } from '../items.ts'
import { MentalSession, sessionKey, type Feedback, type SessionSnap, type View } from '../mental/runner.ts'
import { nextRiddles, riddleEvents, riddleStats, RIDDLES_A_SITTING } from '../riddles/catalog.ts'
import { FACTS_SKILL, factStats, factToday, nextFacts, setEvents, setFacts, SET_SIZE } from '../trivia/catalog.ts'
import { factBlock } from '../trivia/plan.ts'
import { closeBlock } from '../words/plan.ts'
import { wordyRows } from '../wordy.ts'
import { dueSpell, nextSpelling, sittingEvents, sittingWords, spellToday, TURN_WORDS } from './catalog.ts'
import { spellingBlock } from './plan.ts'
import { spellingStats } from './stats.ts'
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
  async all(evs: readonly NewEv[]) { for (const e of evs) await this.record(e) }
  get d(): Derived { return this.events.length ? fold(sch, this.events, undefined, GRAPH) : empty() }
  get today() { return studyDay(new Date(this.clock)) }
  deps(seed = 's') { return { sch, derived: this.d, record: this.record, now: () => this.clock, seed, save: (x: SessionSnap | null) => { this.saved = structuredClone(x) } } }
  run(blocks: Block[], seed = `s${this.clock}`) { return new MentalSession(this.deps(seed), { mode: 'normal', blocks, minutes: 10, line: '', due: 0, planned: 0 } satisfies Plan) }
  reviews() { return this.events.filter((e): e is Stored & ReviewEv => e.k === 'rv') }
}
const review = (ids: string[]): Block => ({ kind: 'review', slots: ids.map((tech) => ({ tech, role: 'review' as const })), budgetS: 600 })
async function play(w: World, run: MentalSession, resp: (v: ItemView) => string = (v) => answerText(v.served.problem), first?: View) {
  let v = first ?? await run.start()
  const views: View[] = [v], fbs: Feedback[] = []
  for (let guard = 0; guard < 200 && v.type !== 'done'; guard++) {
    if (v.type === 'item') { w.clock += 5000; fbs.push(await run.answer(resp(v), 5000, { visible: true })); v = await run.next() } else v = v.type === 'block-end' ? await run.rate() : await run.next()
    views.push(v)
  }
  expect(v.type).toBe('done')
  return { views, fbs, items: views.filter((x): x is ItemView => x.type === 'item') }
}
const wrongFact = (v: ItemView) => { const a = v.served.problem.answer; if (a.kind !== 'choice') throw new Error('no choices'); return a.options.find((o) => o.text !== a.text)!.text }

describe('a turn at spelling', () => {
  it('shows a family’s idea, then tries its words; right ones are done with and missed ones get a card', async () => {
    const w = new World(), family = allFamilies()[0], words = family.words.slice(0, TURN_WORDS)
    let n = 0
    const { views, items, fbs } = await play(w, w.run([spellingBlock()]), (v) => (v.served.slot.role === 'try' && n++ === 1 ? 'ocurred' : answerText(v.served.problem)))
    expect(views[0]).toMatchObject({ type: 'explain', block: 'dive', subject: 'sp', served: { slot: { tech: family.id } } })
    expect(items.filter((v) => v.served.slot.role === 'try').map((v) => v.served.slot.tech)).toEqual(words.map((x) => x.id))
    expect(items.filter((v) => v.served.slot.role === 'retry').map((v) => v.served.slot.tech)).toEqual([words[1].id, words[1].id])
    expect(fbs[1]).toMatchObject({ ok: false, retry: true, answer: 'occurred', steps: [{ text: family.idea }] })
    expect(views.find((v) => v.type === 'block-end')).toMatchObject({ rate: false, subject: 'sp' })
    const d = w.d
    expect(Object.keys(d.cards)).toEqual([words[1].id])
    expect(d.hist[words[1].id]).toEqual([{ day: w.today, g: Grade.Again }])
    expect(d.marks[words[0].id]).toEqual({ placed: w.today })
    expect(d.marks[words[1].id]).toEqual({ started: w.today })
    expect(d.marks.sp.dives).toEqual([w.today])
    expect(Object.keys(d.marks).filter((id) => id === 'ftc' || id === 'en')).toEqual([])
    // Nothing moves mental math's own guard or level.
    expect(Object.keys(d.settings)).toEqual([])
    expect(spellToday(d, w.today)).toBe(false)
    w.clock += 3 * DAY
    expect(spellToday(d, w.today)).toBe(true)
    // Another family's turn next, and the due word comes back until it's known.
    expect(nextSpelling(d, 5)!.family).toBe(allFamilies()[1].id)
    expect(dueSpell(d, w.today)).toEqual([words[1].id])
    await play(w, w.run([review([words[1].id])]))
    expect(w.d.hist[words[1].id].at(-1)).toEqual({ day: w.today, g: Grade.Good })
    expect(w.d.cards[words[1].id].dueDay).toBeGreaterThan(w.today)
    expect(spellingStats(w.d, new Date(w.clock))).toMatchObject({ knew: TURN_WORDS - 1, learning: 1, learned: 0, due: 0, reviews: { n: 1, right: 1 } })
  })
  it('doesn’t count a word misheard, and asks again', async () => {
    const w = new World(), run = w.run([spellingBlock()])
    await run.start()
    const v = await run.next() as ItemView
    expect(formToFix(v.served.problem, 'elephant')).toBe('misheard')
    expect(w.reviews()).toEqual([])
  })
  it('works through every word once, family by family', () => {
    const d = empty(), seen: string[] = []
    for (let day = 1; ; day++) {
      const next = nextSpelling(d, TURN_WORDS)
      if (!next) break
      for (const id of next.words) { seen.push(id); d.marks[id] = { placed: day } }
    }
    expect(new Set(seen).size).toBe(seen.length)
    expect(seen).toHaveLength(allFamilies().flatMap((f) => f.words).length)
  })
})

describe('the fact at the close', () => {
  it('comes last, after the word of the day and anything missed, and its answer is no review', async () => {
    const w = new World()
    const { views, items } = await play(w, w.run([closeBlock(), factBlock()]))
    expect(views.map((v) => v.type)).toEqual(['meet', 'item', 'item', 'done'])
    expect(items[1]).toMatchObject({ block: 'close', subject: 'tr' })
    const id = allFacts()[0].id
    expect(w.reviews().at(-1)).toMatchObject({ card: id, item: id, skill: FACTS_SKILL, g: null, ok: true, blk: 'close' })
    expect(w.d.cards).toEqual({})
    expect(w.d.marks[id]).toEqual({ placed: w.today })
    expect(factToday(w.d, w.today)).toBe(false)
    w.clock += DAY
    expect(nextFacts(w.d, w.today, 1)).toEqual([allFacts()[1].id])
  })
  it('is asked once more three days after a miss, and then never again', async () => {
    const w = new World(), id = allFacts()[0].id
    const first = await play(w, w.run([factBlock()]), wrongFact)
    expect(first.fbs[0]).toMatchObject({ ok: false, again: true, retry: false, steps: [{ text: findFact(id)!.why }] })
    expect(first.items).toHaveLength(1)
    w.clock += 2 * DAY
    expect(nextFacts(w.d, w.today, 1)).toEqual([allFacts()[1].id])
    w.clock += DAY
    expect(nextFacts(w.d, w.today, 1)).toEqual([id])
    const second = await play(w, w.run([factBlock()]), wrongFact)
    expect(second.fbs[0].again).toBeUndefined()
    w.clock += 30 * DAY
    expect(nextFacts(w.d, w.today, 500)).not.toContain(id)
    expect(factStats(w.d)).toEqual({ seen: 1, right: 0 })
  })
  it('costs nothing to skip', async () => {
    const w = new World(), run = w.run([factBlock()])
    await run.start()
    expect((await run.skipFact()).type).toBe('done')
    expect(w.events.map((e) => e.k)).toEqual(['ss', 'ss'])
    expect(factToday(w.d, w.today)).toBe(true)
  })
})

describe('sittings from the games list', () => {
  it('a trivia set mixes in facts to ask again, and moves nothing but its own answers and marks', async () => {
    const w = new World(), before = sessionKey(w.d), six = setFacts(w.d, w.today)
    expect(six).toEqual(allFacts().slice(0, SET_SIZE).map((f) => f.id))
    for (const [i, id] of six.entries()) { const p = makeFact(id, 5); await w.all(setEvents(w.d, p, 5, i ? p.answer.text : p.answer.options.find((o) => o.text !== p.answer.text)!.text, 4000, true)) }
    const d = w.d
    expect(Object.keys(d.skills)).toEqual(['bg-trivia.t'])
    expect([d.cards, d.items, d.days]).toEqual([{}, {}, {}])
    expect(sessionKey(d)).toBe(before)
    // The day's own fact is still to come, and it's another one.
    expect(factToday(d, w.today)).toBe(true)
    expect(nextFacts(d, w.today, 1)).toEqual([allFacts()[SET_SIZE].id])
    w.clock += 3 * DAY
    expect(setFacts(w.d, w.today)[0]).toBe(six[0])
    // Once they've all come up, a set goes back to old ones.
    for (const f of allFacts()) await w.record({ k: 'mk', skill: f.id, mark: 'placed' })
    expect(setFacts(w.d, w.today)).toHaveLength(SET_SIZE)
    expect(factToday(w.d, w.today)).toBe(false)
  })
  it('riddles go through every one before any comes back, the ones not got first', async () => {
    const w = new World(), r = () => rng('r'), first = nextRiddles(w.d, r(), RIDDLES_A_SITTING)
    for (const [i, x] of first.entries()) await w.all(riddleEvents(x, i ? 'got' : 'close', i === 1, 9000.4, true))
    expect(w.events[0]).toMatchObject({ k: 'at', skill: 'bg-riddle.r', self: true, ok: false, resp: 'close', ms: 9000, blk: 'game' })
    expect(nextRiddles(w.d, r(), 5).some((x) => first.includes(x))).toBe(false)
    expect(riddleStats(w.d)).toEqual({ met: 5, got: 4 })
    expect(wordyRows(w.d)).toEqual([{ title: 'Riddles', detail: '4 got.', count: '5 riddles' }])
    const all = nextRiddles(w.d, r(), 1000)
    expect(all.at(-5)).toBe(first[0])
    expect(new Set(all).size).toBe(all.length)
    expect([w.d.cards, w.d.days]).toEqual([{}, {}])
  })
  it('spelling asks missed words that are due, then new ones, graded as a session would', async () => {
    const w = new World()
    let list = sittingWords(w.d, w.today)
    expect(list.map((x) => x.how)).toEqual(Array(8).fill('try'))
    expect(list[0].idea).toBe(allFamilies()[0].id)
    for (const [i, x] of list.entries()) await w.all(sittingEvents(w.d, x, i < 2 ? 'zz' : x.word.slice(3), i >= 2, 5000, true, w.today))
    await w.all(sittingEvents(w.d, { word: list[0].word, how: 'retry' }, 'ok', true, 5000, true, w.today))
    expect(Object.keys(w.d.cards)).toEqual([list[0].word, list[1].word])
    expect(w.reviews().map((e) => e.g)).toEqual([Grade.Again, Grade.Again, null, null, null, null, null, null, Grade.Good])
    w.clock += 2 * DAY
    const due = dueSpell(w.d, w.today)
    list = sittingWords(w.d, w.today)
    expect(list.filter((x) => x.how === 'review').map((x) => x.word)).toEqual(due)
    expect(list).toHaveLength(8)
    expect(new Set(list.map((x) => x.word)).size).toBe(8)
    const [again] = sittingEvents(w.d, list[0], 'x', true, 5000, true, w.today)
    expect(again).toMatchObject({ g: Grade.Good, blk: 'review' })
  })
})

describe('resuming with spelling or a fact in the session', () => {
  it('carries on from each as version 6, even after a set was played in between', async () => {
    const w = new World(), run = w.run([spellingBlock(), factBlock()], 'r')
    const idea = await run.start()
    expect(w.saved?.v).toBe(6)
    const again = MentalSession.restore(w.deps('r'), w.saved!)!
    expect(await again.resume()).toEqual(idea)
    const word = await again.next()
    await w.all(setEvents(w.d, makeFact(allFacts()[3].id, 1), 1, 'x', 1000, true))
    const third = MentalSession.restore(w.deps('r'), w.saved!)!
    expect(await third.resume()).toEqual(word)
    expect((await play(w, third, undefined, word)).items.at(-1)).toMatchObject({ subject: 'tr' })
  })
  it('doesn’t ask the same fact again when the app closed just after its answer was kept', async () => {
    const w = new World(), run = w.run([factBlock()], 'r')
    await run.start()
    const before = structuredClone(w.saved!)
    await run.answer('x', 1000, { visible: true })
    const back = MentalSession.restore(w.deps('r'), before)!
    expect((await back.resume()).type).toBe('done')
    expect(w.reviews()).toHaveLength(1)
  })
  it('starts fresh when it holds a word or fact this version doesn’t have', async () => {
    const w = new World()
    await w.run([factBlock()], 'r').start()
    for (const tech of ['tr.zyzzyva', 'sp.zyzzyva']) {
      const snap = structuredClone(w.saved!)
      snap.plan.blocks[0].slots[0].tech = tech
      expect(MentalSession.restore(w.deps('r'), snap)).toBeNull()
    }
  })
})
