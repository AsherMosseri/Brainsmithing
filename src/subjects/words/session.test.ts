// Words in a session: the card at the close, "I know this one", typed reviews
// in fresh sentences, retries, word parts, and resuming part-way.

import { beforeAll, describe, expect, it } from 'vitest'
import { studyDay } from '../../engine/day.ts'
import { empty, fold, type Derived } from '../../engine/fold.ts'
import { createSchedulers, type Schedulers } from '../../engine/fsrs.ts'
import { Grade } from '../../engine/grades.ts'
import type { Block, Plan } from '../../engine/session.ts'
import '../../gen/words/load-now.ts'
import { allParts, allWords, wordKey, type WordProblem } from '../../gen/words/words.ts'
import type { NewEv, ReviewEv, Stored } from '../../sync/events.ts'
import { eventId, nextTime } from '../../sync/ids.ts'
import { GRAPH } from '../graph.ts'
import { answerText, formToFix, titleOf } from '../items.ts'
import { MentalSession, type Feedback, type SessionSnap, type View } from '../mental/runner.ts'
import { dueVocab, meetsToday, nextWord, PART_S, passedOver, taughtParts, WORD_COUNT } from './catalog.ts'
import { closeBlock, partsBlock } from './plan.ts'
import { wordList, wordStats, wordStatus } from './stats.ts'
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
const FIRST = 'vo.mitigate'

describe('the word of the day', () => {
  it('is shown, asked about once, and then the session is done; its card waits for the next day’s typed review', async () => {
    const w = new World()
    expect(allWords()[0].id).toBe(FIRST)
    const { views, items } = await play(w, w.run([closeBlock()]))
    expect(views.map((v) => v.type)).toEqual(['meet', 'item', 'done'])
    expect(views[0]).toEqual({ type: 'meet', word: FIRST, block: 'close', subject: 'vo', canPass: true })
    expect(items[0].served.problem.answer.kind).toBe('choice')
    expect(w.reviews()).toEqual([expect.objectContaining({ card: FIRST, skill: 'vo.words', g: null, c: 0.25, blk: 'close', ok: true })])
    let d = w.d
    expect(d.cards[FIRST]).toBeUndefined()
    expect(meetsToday(d, w.today)).toBe(false)
    expect(dueVocab(d, w.today)).toEqual([])
    w.clock += DAY
    expect(dueVocab(d, w.today)).toEqual([FIRST])
    expect(nextWord(d)).toBe(allWords()[1].id)

    const next = await play(w, w.run([review([FIRST]), closeBlock()]))
    expect(next.items[0].served.problem.answer.kind).toBe('word')
    expect(next.items[0].served.problem.prompt).not.toBe(items[0].served.problem.prompt)
    d = w.d
    expect(d.hist[FIRST]).toEqual([{ day: w.today, g: Grade.Good }])
    expect(d.cards[FIRST].dueDay).toBeGreaterThan(w.today + 3)
    expect(d.cards[FIRST].group).toBe('vocab')
  })

  it('is passed over with "I know this one", twice a day at most, and passed-over words don’t come back', async () => {
    const w = new World(), run = w.run([closeBlock()])
    let v = await run.start()
    v = await run.knowWord()
    expect(v).toMatchObject({ type: 'meet', word: allWords()[1].id, canPass: true })
    v = await run.knowWord()
    expect(v).toMatchObject({ type: 'meet', word: allWords()[2].id, canPass: false })
    await expect(run.knowWord()).rejects.toThrow()
    await play(w, run, undefined, v)
    expect(passedOver(w.d)).toHaveLength(2)
    w.clock += 400 * DAY
    expect(dueVocab(w.d, w.today)).toEqual([allWords()[2].id])
    expect(wordStatus(w.d, FIRST)).toBe('said')
    // Asked for from the word list, it's reviewed like any other from the next day.
    await w.record({ k: 'mk', skill: FIRST, mark: 'started' })
    expect(meetsToday(w.d, w.today)).toBe(true)
    w.clock += DAY
    expect(dueVocab(w.d, w.today)).toContain(FIRST)
  })

  it('costs nothing to skip: no mark, and the same word is there the next day', async () => {
    const w = new World(), run = w.run([closeBlock()])
    await run.start()
    expect((await run.skipWord()).type).toBe('done')
    expect(w.events.map((e) => e.k)).toEqual(['ss', 'ss'])
    w.clock += DAY
    expect(await w.run([closeBlock()]).start()).toMatchObject({ type: 'meet', word: FIRST })
  })

  it('comes after anything missed has been asked again, and has no rating', async () => {
    const w = new World()
    for (const x of allWords().slice(0, 2)) await w.record({ k: 'mk', skill: x.id, mark: 'started' })
    w.clock += DAY
    let n = 0
    const { views } = await play(w, w.run([review(allWords().slice(0, 2).map((x) => x.id)), closeBlock()]), (v) => (n++ === 0 ? 'nothing' : answerText(v.served.problem)))
    expect(views.map((v) => (v.type === 'item' ? `${v.served.slot.role} ${v.block} ${v.subject ?? ''}`.trim() : v.type))).toEqual(['review review', 'review review', 'block-end', 'retry review', 'meet', 'practice close vo', 'done'])
    // The question missed and the retry are different sentences.
    const keys = views.filter((v): v is ItemView => v.type === 'item').map((v) => wordKey(v.served.problem as WordProblem))
    expect(new Set(keys).size).toBe(keys.length)
  })

  it('goes on to the words added since for someone who has met the first 393, and changes nothing for anyone before that', async () => {
    const w = new World(), ids = allWords().map((x) => x.id)
    for (const [i, id] of ids.slice(0, 392).entries()) await w.record({ k: 'mk', skill: id, mark: i % 5 ? 'started' : 'placed' })
    w.clock += DAY
    expect(nextWord(w.d)).toBe(ids[392]); expect(ids[392]).toBe('vo.stipulation')
    await w.record({ k: 'mk', skill: ids[392], mark: 'started' })
    w.clock += DAY
    expect(meetsToday(w.d, w.today)).toBe(true); expect(nextWord(w.d)).toBe(ids[393])
    expect(await w.run([closeBlock()]).start()).toMatchObject({ type: 'meet', word: ids[393] })
  })
  it('skips itself when there’s no word left', async () => {
    const w = new World()
    for (const x of allWords()) await w.record({ k: 'mk', skill: x.id, mark: 'placed' })
    expect(allWords()).toHaveLength(WORD_COUNT)
    expect(meetsToday(w.d, w.today)).toBe(false)
    expect((await w.run([closeBlock()]).start()).type).toBe('done')
  })
})

describe('a word’s typed review', () => {
  const due = async (w: World, id = FIRST) => { await w.record({ k: 'mk', skill: id, mark: 'started' }); w.clock += DAY }
  it('takes another form or a small typo as right, and says so', async () => {
    const w = new World()
    await due(w)
    const run = w.run([review([FIRST])]), v = await run.start() as ItemView, key = answerText(v.served.problem)
    const fb = await run.answer(`${key.slice(0, 3)}${key[2]}${key.slice(3)}`, 5000, { visible: true })
    expect(fb).toMatchObject({ ok: true, note: `It’s spelled “${key}”.` })
    expect(w.d.hist[FIRST][0].g).toBe(Grade.Good)
  })
  it('doesn’t score a word that means nearly the same', async () => {
    const w = new World()
    await due(w)
    const v = await w.run([review([FIRST])]).start() as ItemView, { answer } = v.served.problem
    if (answer.kind !== 'word') throw new Error('not typed')
    expect(formToFix(v.served.problem, answer.near[0])).toBe('other-word')
    expect(formToFix(v.served.problem, 'elephant')).toBeNull()
  })
  it('comes back in the session after a miss, and the next day', async () => {
    const w = new World()
    await due(w)
    let n = 0
    const { fbs, items } = await play(w, w.run([review([FIRST])]), (v) => (n++ ? answerText(v.served.problem) : 'explicit'))
    expect(fbs[0]).toMatchObject({ ok: false, retry: true, slip: expect.stringMatching(/^“Explicit” means/) })
    expect(items.map((v) => v.served.slot.role)).toEqual(['review', 'retry'])
    expect(w.d.hist[FIRST]).toEqual([{ day: w.today, g: Grade.Again }])
    expect(w.d.cards[FIRST].dueDay).toBe(w.today + 1)
  })
  it('uses every sentence once before any comes round again', async () => {
    const w = new World(), seen: string[] = []
    await due(w)
    for (let i = 0; i < 6; i++) {
      const { items } = await play(w, w.run([review([FIRST])]))
      seen.push(...items.map((v) => v.served.problem.prompt))
      w.clock += 366 * DAY
    }
    expect(new Set(seen).size).toBe(6)
  })
  it('keeps its card, its due day and the sentences already used when its questions get a new version', async () => {
    const w = new World()
    await play(w, w.run([closeBlock()]))
    for (let i = 0; i < 3; i++) { w.clock += (i + 1) * 40 * DAY; await play(w, w.run([review([FIRST])])) }
    const now = w.d
    // The same log as an app from before the change wrote it: every answer at version 1.
    w.events = w.events.map((e) => (e.k === 'rv' ? { ...e, cv: 1 } : e))
    const before = w.d, state = (d: Derived) => ({ cards: d.cards, skills: d.skills, due: dueVocab(d, w.today), next: nextWord(d), stats: wordStats(d, sch, new Date(w.clock)), list: wordList(d) })
    expect(w.reviews().map((e) => e.cv)).toEqual([1, 1, 1, 1])
    expect(state(before)).toEqual(state(now))
    w.clock += 200 * DAY
    const { items } = await play(w, w.run([review([FIRST])])), last = items[0].served
    expect(last.cv).toBe(2)
    expect(w.reviews().slice(0, 4).map((e) => e.item.split('#')[1].slice(1))).not.toContain(last.item!.split('#')[1].slice(1))
  })

  it('counts in Stats and the list', async () => {
    const w = new World()
    await due(w)
    expect(wordStats(w.d, sch, new Date(w.clock))).toMatchObject({ learning: 1, known: 0, due: 1, remembered: null })
    expect(wordStats(w.d, sch, new Date(w.clock)).forecast.slice(0, 2)).toEqual([0.3, 0])
    for (let i = 0; i < 3; i++) { await play(w, w.run([review([FIRST])])); w.clock += 366 * DAY }
    const s = wordStats(w.d, sch, new Date(w.clock - 366 * DAY))
    expect(s).toMatchObject({ learning: 0, known: 1, said: 0, due: 0, remembered: { of: 1, n: 1 } })
    expect(wordList(w.d)).toEqual([FIRST])
    expect(titleOf(FIRST)).toBe('mitigate')
  })
})

describe('a turn at word parts', () => {
  it('teaches three parts, asks about each, mixes in older ones, and marks English’s turn but not FTC’s', async () => {
    const w = new World()
    const { views, items } = await play(w, w.run([partsBlock(300)]))
    expect(views.filter((v) => v.type === 'explain')).toHaveLength(3)
    expect(views.find((v) => v.type === 'block-end')).toMatchObject({ block: 'dive', subject: 'vo', rate: false })
    expect(items.length).toBeGreaterThanOrEqual(8)
    const d = w.d
    expect(taughtParts(d)).toEqual(allParts().slice(0, 3).map((p) => p.id))
    expect([d.marks.vo?.dives, d.marks.en?.dives, d.marks.ftc]).toEqual([[w.today], [w.today], undefined])
    expect(Object.keys(d.cards)).toEqual([])
    expect(items.every((v) => v.served.problem.answer.kind === 'choice')).toBe(true)
    expect(new Set(items.map((v) => v.served.problem.prompt)).size).toBe(items.length)
    expect(PART_S).toBeLessThan(60)
  })
})

describe('resuming with words in the session', () => {
  it('carries on from the word’s card, and from a typed question, as version 5', async () => {
    const w = new World()
    await w.record({ k: 'mk', skill: FIRST, mark: 'started' })
    w.clock += DAY
    const run = w.run([review([FIRST]), closeBlock()], 'r')
    const typed = await run.start()
    expect(w.saved?.v).toBe(5)
    const again = MentalSession.restore(w.deps('r'), w.saved!)!
    expect(await again.resume()).toEqual(typed)
    expect(MentalSession.restore(w.deps('r'), { ...w.saved!, v: 9 as 8 })).toBeNull()
    await again.answer(answerText((typed as ItemView).served.problem), 5000, { visible: true })
    await again.next()
    const card = await again.rate()
    expect(card.type).toBe('meet')
    const third = MentalSession.restore(w.deps('r'), w.saved!)!
    expect(await third.resume()).toEqual(card)
    expect((await play(w, third, undefined, card)).items).toHaveLength(1)
  })
  it('starts fresh when it holds a word this version doesn’t have', async () => {
    const w = new World()
    await w.run([review([FIRST])], 'r').start()
    const snap = JSON.parse(JSON.stringify(w.saved)) as SessionSnap
    snap.plan.blocks[0].slots[0].tech = 'vo.zyzzyva'
    expect(MentalSession.restore(w.deps('r'), snap)).toBeNull()
  })
})
