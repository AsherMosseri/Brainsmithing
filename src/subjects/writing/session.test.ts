// Writing in a session: what's left in the log, passing a task over, leaving one
// for later, and resuming part-way or after it was finished somewhere else.

import { beforeAll, describe, expect, it } from 'vitest'
import { studyDay } from '../../engine/day.ts'
import { empty, fold, type Derived } from '../../engine/fold.ts'
import { createSchedulers, type Schedulers } from '../../engine/fsrs.ts'
import type { Block, Plan } from '../../engine/session.ts'
import { ENGLISH_SKILLS } from '../../gen/english/map.ts'
import { MATH_SKILLS } from '../../gen/math/map.ts'
import '../../gen/mental/index.ts'
import '../../gen/trivia/load-now.ts'
import '../../gen/writing/load-now.ts'
import { day, writingSeed } from '../../../e2e/writing-seed.ts'
import { previewPlan } from '../../ui/session.ts'
import type { NewEv, Stored } from '../../sync/events.ts'
import { eventId, nextTime } from '../../sync/ids.ts'
import { wellFormed } from '../../sync/store.ts'
import { GRAPH } from '../graph.ts'
import { MentalSession, sessionKey, type SessionSnap, type View } from '../mental/runner.ts'
import { factBlock } from '../trivia/plan.ts'
import { nextTask, sizeOf, wroteToday } from './catalog.ts'
import { beganEvents, finishedEvent } from './finish.ts'
import { writingBlock } from './plan.ts'
import '../../gen/mental/load-now.ts'

let sch: Schedulers
beforeAll(async () => { sch = await createSchedulers() })
const T0 = new Date(2027, 0, 11, 17).getTime()
type WriteView = Extract<View, { type: 'write' }>
const asWrite = (v: View): WriteView => { expect(v.type).toBe('write'); return v as WriteView }

class World {
  events: Stored[] = []
  clock = T0
  drafted: string[] = []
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
  deps(seed = 's') { return { sch, derived: this.d, record: this.record, now: () => this.clock, seed, drafted: () => this.drafted, save: (x: SessionSnap | null) => { this.saved = structuredClone(x) } } }
  run(blocks: Block[]) { return new MentalSession(this.deps(), { mode: 'normal', blocks, minutes: 10, line: '', due: 0, planned: 0 } satisfies Plan) }
  marks() { return this.events.flatMap((e) => (e.k === 'mk' ? [`${e.skill} ${e.mark}`] : [])) }
}

describe('a piece in a session', () => {
  it('is one task; finishing it leaves marks in the log, never an answer, a card or the words', async () => {
    const w = new World(), run = w.run([writingBlock(1), factBlock()]), v = asWrite(await run.start()), id = nextTask(empty(), w.today, 1)!
    expect(v).toEqual({ type: 'write', task: id, block: 'dive', subject: 'wr' })
    // Begun with the first words, once.
    expect(w.d.marks[id]).toBeUndefined()
    await run.beganWriting()
    await run.beganWriting()
    w.clock += 200_000
    const end = await run.wrote({ of: 'waaaaa_abc', words: 31 }, 200_000)
    expect(end).toMatchObject({ type: 'block-end', subject: 'wr', rate: false })
    expect(end).not.toHaveProperty('rest')
    expect(w.marks()).toEqual(['en dive', 'wr dive', `${id} started`, `${id} placed`])
    expect(w.events.find((e) => e.k === 'mk' && e.mark === 'placed')).toMatchObject({ sub: 'waaaaa_abc', w: 31 })
    expect(w.events.filter((e) => e.k === 'rv' || e.k === 'at')).toEqual([])
    const d = w.d
    expect(d.marks[id]).toEqual({ started: w.today, placed: w.today })
    expect([d.cards, d.skills, d.subjects]).toEqual([{}, {}, {}])
    expect(wroteToday(d, w.today)).toBe(true)
    let last = await run.rate()
    while (last.type !== 'done') last = last.type === 'item' ? (await run.answer('x', 1000, { visible: true }).catch(() => undefined), await run.next()) : last.type === 'block-end' ? await run.rate() : await run.next()
    expect(last).toMatchObject({ type: 'done', wrote: 1 })
  })
  it('writes events the log accepts, and that an older version of the app would read as plain marks', async () => {
    const d = empty(), evs = [...beganEvents(d, 'wr.1.say.x'), finishedEvent(d, 'wr.1.say.x', { of: 'waaaaa_abc', words: 31 })]
    for (const ev of evs) expect(wellFormed({ ...ev, t: T0, id: eventId('waaaaa', 1) } as Stored), JSON.stringify(ev)).toBe(true)
    // The second time around it says so with another mark.
    d.marks['wr.1.say.x'] = { started: 1, placed: 1 }
    expect(beganEvents(d, 'wr.1.say.x')).toEqual([])
    expect(finishedEvent(d, 'wr.1.say.x', { of: 'waaaaa_abd', words: 5 })).toMatchObject({ mark: 'rebuilt' })
  })
  it('can be passed over before it’s begun: it’s put aside, and another of its length is opened', async () => {
    const w = new World(), run = w.run([writingBlock(1)]), first = asWrite(await run.start()).task, next = asWrite(await run.skipTask()).task
    expect(next).not.toBe(first)
    expect(sizeOf(next)).toBe(1)
    expect(w.d.marks[first].stops).toEqual({ day: w.today, n: 1 })
    expect(nextTask(w.d, w.today, 1)).toBe(next)
    // As many times as there are tasks.
    const seen = new Set([first, next])
    for (let i = 0; i < 8; i++) { const v = asWrite(await run.skipTask()); expect(seen.has(v.task)).toBe(false); seen.add(v.task) }
  })
  it('can be left for later: the session goes on, the draft’s task comes first next time, and the day counts as English’s turn', async () => {
    const w = new World(), run = w.run([writingBlock(1), factBlock()]), id = asWrite(await run.start()).task
    await run.beganWriting()
    w.drafted = [id]
    const end = await run.leaveWriting()
    expect(end).toMatchObject({ type: 'block-end', subject: 'wr', rest: true })
    expect(w.d.marks[id]).toEqual({ started: w.today })
    expect(wroteToday(w.d, w.today)).toBe(false)
    expect(w.d.marks.wr.dives).toEqual([w.today])
    expect((await run.rate()).type).toBe('item')
    w.clock += 3 * 86_400_000
    expect(asWrite(await w.run([writingBlock(1)]).start()).task).toBe(id)
  })
  it('isn’t opened when the day’s piece is already written', async () => {
    const w = new World()
    await w.record(finishedEvent(w.d, 'wr.4.how.library-card', { of: 'waaaaa_abc', words: 160 }))
    expect((await w.run([writingBlock(1), factBlock()]).start()).type).toBe('item')
    expect(w.marks().filter((x) => x === 'wr dive')).toEqual([])
  })
  it('takes nothing but a piece while one is open', async () => {
    const w = new World(), run = w.run([factBlock()])
    await run.start()
    await expect(run.wrote({ of: 'waaaaa_a', words: 1 })).rejects.toThrow()
    await expect(run.leaveWriting()).rejects.toThrow()
    await expect(run.skipTask()).rejects.toThrow()
    await run.beganWriting()
    expect(w.marks()).toEqual([])
  })
})

describe('carrying on', () => {
  it('saves a session with writing as version 8, and resumes on the same task', async () => {
    const w = new World(), run = w.run([writingBlock(1), factBlock()]), v = asWrite(await run.start())
    await run.beganWriting()
    expect(w.saved!.v).toBe(8)
    const back = MentalSession.restore(w.deps(), structuredClone(w.saved!))!
    expect(await back.resume()).toEqual(v)
    await back.wrote({ of: 'waaaaa_abc', words: 12 })
    // How many were written comes back too.
    expect(w.saved!.wrote).toBe(1)
    const again = MentalSession.restore(w.deps(), structuredClone(w.saved!))!
    let last = await again.resume()
    while (last.type !== 'done') last = last.type === 'item' ? (await again.answer('x', 1000, { visible: true }).catch(() => undefined), await again.next()) : last.type === 'block-end' ? await again.rate() : await again.next()
    expect(last).toMatchObject({ wrote: 1 })
    // Without writing, nothing about a saved session has changed.
    const plain = new World()
    await plain.run([factBlock()]).start()
    expect(plain.saved!.v).toBe(6)
    expect(plain.saved).not.toHaveProperty('wrote')
  })
  it('stays current while something longer is written, and skips the day’s writing once that’s finished', async () => {
    const w = new World(), run = w.run([writingBlock(1), factBlock()])
    await run.start()
    const before = sessionKey(w.d)
    await w.record({ k: 'mk', skill: 'wr.5.claim.x', mark: 'started' })
    await w.record(finishedEvent(w.d, 'wr.5.claim.x', { of: 'waaaaa_abc', words: 280 }))
    await w.record({ k: 'st', key: 'gone.waaaaa_abc', val: true })
    expect(sessionKey(w.d)).toBe(before)
    const back = MentalSession.restore(w.deps(), structuredClone(w.saved!))!, v = await back.resume()
    expect(v.type).not.toBe('write')
  })
  it('has no writing where there’s nowhere to keep it', async () => {
    const w = new World(), { drafted: _, ...deps } = w.deps()
    const plan: Plan = { mode: 'normal', blocks: [writingBlock(1), factBlock()], minutes: 10, line: '', due: 0, planned: 0 }
    expect((await new MentalSession(deps, plan).start()).type).toBe('item')
    const other = new World()
    await other.run([writingBlock(1)]).start()
    expect(MentalSession.restore(deps, structuredClone(other.saved!))).toBeNull()
  })
  it('won’t carry on a task this version of the app doesn’t have', async () => {
    const w = new World()
    await w.run([writingBlock(1)]).start()
    const snap = structuredClone(w.saved!)
    if (snap.view?.type === 'write') snap.view.task = 'wr.1.say.not-here'
    expect(MentalSession.restore(w.deps(), snap)).toBeNull()
  })
})

it('the browser tests’ day has a piece of writing in its session, at every length', () => {
  for (const len of [10, 20, 30]) {
    const events = writingSeed(MATH_SKILLS, ENGLISH_SKILLS, { len }) as unknown as Stored[]
    expect(events.every(wellFormed)).toBe(true)
    const p = previewPlan(fold(sch, events, undefined, GRAPH), sch, 'waaaaa', day(1))
    expect(p.line, `${len}`).toContain('a short piece of writing')
    expect(p.blocks.filter((b) => b.subject === 'wr'), `${len}`).toHaveLength(1)
    expect(previewPlan(fold(sch, writingSeed(MATH_SKILLS, ENGLISH_SKILLS, { len, writing: false }) as unknown as Stored[], undefined, GRAPH), sch, 'waaaaa', day(1)).line).not.toContain('writing')
  }
})
