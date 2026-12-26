// The pages by ear without their screens: what a lesson asks and in what order,
// that nothing can be checked before it's been heard, what a try costs, what the
// log keeps, and that no plan or other subject notices.

import { beforeAll, describe, expect, it } from 'vitest'
import { studyDay } from '../../engine/day.ts'
import { empty, fold, type Derived } from '../../engine/fold.ts'
import { createSchedulers, type Schedulers } from '../../engine/fsrs.ts'
import { groupOf, isFluency, isGraphPlaced } from '../../engine/subjects.ts'
import { OIDO } from '../../gen/listening/es/index.ts'
import { ORECCHIO } from '../../gen/listening/it/index.ts'
import { TALK } from '../../gen/listening/kit.ts'
import { EARS, isEar } from '../../gen/listening/listening.ts'
import { isPlain } from '../../gen/plain/subjects.ts'
import { isSpanish } from '../../gen/spanish/spanish.ts'
import type { NewEv, Stored } from '../../sync/events.ts'
import { eventId, nextTime } from '../../sync/ids.ts'
import { GRAPH } from '../graph.ts'
import { titleOf } from '../items.ts'
import { CHECKS, standing } from '../lessons/catalog.ts'
import type { Took } from '../lessons/sitting.ts'
import { gapDays } from '../mental/plan.ts'
import { sessionKey } from '../mental/runner.ts'
import { earPage, TYPED, type Answer, type EarPage, type Sitting } from './course.ts'

let sch: Schedulers
beforeAll(async () => { sch = await createSchedulers() })
const T0 = new Date(2027, 0, 11, 17).getTime(), DAY = 86_400_000, TOOK: Took = { ms: 20_000, vis: true, inp: 'pad' }
const PAGES = [earPage('spanish-by-ear', OIDO, 'es'), earPage('italian-by-ear', ORECCHIO, 'it')] as const, ES = PAGES[0]

class World {
  events: Stored[] = []
  clock = T0
  private seq = 0
  private lastT = 0
  private x: EarPage
  constructor(x: EarPage) { this.x = x }
  record(ev: NewEv): Stored {
    const t = nextTime(this.clock, this.lastT); this.lastT = t; this.clock += 1000
    const s = { ...ev, t, id: eventId('waaaaa', this.seq++) } as Stored
    this.events.push(s)
    return s
  }
  get d(): Derived { return this.events.length ? fold(sch, this.events, undefined, GRAPH) : empty() }
  get today() { return studyDay(new Date(this.clock)) }
  next(s: Sitting): Sitting { const to = this.x.sit.next(s, this.d, this.today); for (const ev of to.events) this.record(ev); return to.s }
  play(s: Sitting, right: (s: Sitting) => boolean = () => true): Sitting { for (let i = 0; !s.over; i++) { expect(i).toBeLessThan(40); s = this.next(right(s) ? solve(this.x, s) : miss(this.x, s)) } return s }
  answers() { return this.events.filter((e) => e.k === 'at') }
}
const keyOf = (x: EarPage, s: Sitting): Answer => { const p = x.sit.problemNow(s); return { typed: p.options.length ? '' : p.key, ...(p.options.length ? { pick: p.options.findIndex((o) => o.right) } : {}), heard: true } }
const wrongTo = (x: EarPage, s: Sitting): Answer => { const p = x.sit.problemNow(s); return p.options.length ? { typed: '', pick: p.options.findIndex((o) => !o.right), heard: true } : { typed: 'zzz qqq xxx', heard: true } }
const give = (x: EarPage, s: Sitting, a: Answer) => x.sit.check(x.sit.typing(s, a), TOOK)
const solve = (x: EarPage, s: Sitting) => { const y = give(x, s, keyOf(x, s)); expect(y.now.done, x.sit.problemNow(s).key).toBe('right'); return y }
const miss = (x: EarPage, s: Sitting) => { const y = give(x, s, wrongTo(x, s)); expect(y.now.misses).toBe(1); return y.now.done ? y : x.sit.showMe(y, TOOK) }

describe.each(PAGES.map((p) => [p.course.name, p] as const))('%s', (_, x) => {
  it('asks six in a lesson, by ear first and the whole of a sentence last, none of them twice', () => {
    for (const s of x.bank.skills) for (const name of ['a', 'b', 'c']) {
      const asks = x.cat.lessonAsks(s.id, name), ps = asks.map((a) => x.bank.problem(a.skill, a.kind, a.seed))
      if (s.talks.length) {
        expect(asks.map((a) => a.kind)).toEqual(['gap', ...TALK, ...TALK])
        // The point of a talk, and then its details, before the next one.
        expect(new Set(ps.slice(1, 4).map((p) => p.talk)).size).toBe(1); expect(new Set(ps.slice(4).map((p) => p.talk)).size).toBe(1); expect(ps[1].talk).not.toBe(ps[4].talk)
      } else { expect(asks.map((a) => a.kind)).toEqual(['which', 'gap', 'means', 'gap', 'type', 'type']); expect(new Set(ps.map((p) => p.say[0])).size, s.id).toBe(6) }
    }
  })
  it('takes no answer before it’s been heard', () => {
    for (const s of x.bank.skills) {
      const st = x.sit.startLesson(s.id, 'a'), p = x.sit.problemNow(st), a = keyOf(x, st)
      expect(x.course.ready(p, x.course.blank(p))).toBe(false); expect(x.course.ready(p, { ...a, heard: undefined })).toBe(false); expect(x.course.ready(p, a)).toBe(true); expect(x.course.ready(p, { typed: ' . ', heard: true })).toBe(false)
    }
  })
  it('goes through a lesson, makes one card, and reviews it on another day', () => {
    const w = new World(x), id = x.bank.skills[0].id
    w.record({ k: 'mk', skill: id, mark: 'started' })
    expect(w.play(x.sit.startLesson(id, 'n')).over).toBe(true)
    expect(w.answers()).toHaveLength(6); expect(w.answers().map((e) => (e as { g: number | null }).g)).toEqual([null, null, null, null, null, 3]); expect(standing(w.d, id)).toBe('learning')
    w.clock += 40 * DAY
    expect(x.cat.due(w.d, w.today)).toEqual([id])
    const p = x.sit.startPractice(w.d, w.today, 'p')!
    expect(p.asks[0]).toMatchObject({ skill: id, how: 'review' })
    w.play(p); expect(standing(w.d, id)).toBe('known')
  })
  it('gives two tries to what’s typed, and one to a pick', () => {
    for (const s of x.bank.skills.slice(0, 3)) {
      let st = x.sit.startLesson(s.id, 'a')
      const w = new World(x)
      while (!st.over && st.at < 6) {
        const typed = TYPED.includes(st.asks[st.at].kind), once = give(x, st, wrongTo(x, st))
        expect(once.now.done).toBe(typed ? null : 'shown')
        if (typed) expect(give(x, once, { ...keyOf(x, once) }).now).toMatchObject({ done: 'right', misses: 1 })
        st = w.next(solve(x, st))
      }
    }
  })
})

it('“I know this” is three to type, or one talk from its point to its details', () => {
  const kinds = (id: string) => ES.cat.checkAsks(id, 'x').map((a) => a.kind)
  expect(kinds('hear.es.lo-le')).toEqual(['gap', 'type', 'type']); expect(kinds('hear.es.story')).toEqual(['point', 'first', 'second']); expect(kinds('hear.es.story')).toHaveLength(CHECKS)
  expect(new Set(ES.cat.checkAsks('hear.es.story', 'x').map((a) => ES.bank.problem(a.skill, a.kind, a.seed).talk)).size).toBe(1)
  const w = new World(ES); w.play(ES.sit.startCheck('hear.es.lo-le', 'x')); expect(standing(w.d, 'hear.es.lo-le')).toBe('known')
})
it('leaving part-way logs nothing, and what was typed is still there', () => {
  const kept = new Map<string, string>(), store = { getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => { kept.set(k, v) }, removeItem: (k: string) => { kept.delete(k) } }
  const s = ES.sit.typing(ES.sit.startLesson('hear.es.lo-le', 'x'), { typed: 'lo', heard: true })
  expect(ES.sit.keep(store, s)).toBe(true)
  // Neither the words nor the key is kept beside it.
  const p = ES.sit.problemNow(s); expect([...kept.values()].join()).not.toContain(p.key)
  expect(ES.sit.resume(store, 'hear.es.lo-le')?.now.answer).toEqual({ typed: 'lo', heard: true })
})
it('hearing it again, faster or slower, is the same answer, and is kept out of the log', () => {
  const p = ES.bank.problem('hear.es.lo-le', 'type', 0)
  expect(ES.course.same!({ typed: 'Lo  llamé.', heard: true }, p)).toBe(ES.course.same!({ typed: 'lo llamé' }, p))
  const w = new World(ES), s = w.next(solve(ES, ES.sit.startLesson('hear.es.lo-le', 'x')))
  expect(s.at).toBe(1); expect(JSON.stringify(w.answers()[0])).not.toMatch(/heard":|slow/); expect(w.answers()[0]).not.toHaveProperty('hint')
})
it('is apart from every other subject, and from the day’s plan', () => {
  // In no plan: the graph that plans are made from has none of them.
  expect([...GRAPH.prereqs.keys()].filter(isEar)).toEqual([])
  for (const { screen, name, prefix } of EARS) for (const { id } of PAGES.find((x) => x.course.name === screen)!.bank.skills) {
    expect(id.startsWith(prefix)).toBe(true); expect(isEar(id)).toBe(true); expect(isPlain(id)).toBe(false); expect(isSpanish(id)).toBe(false); expect(isFluency(id)).toBe(false); expect(isGraphPlaced('hear')).toBe(false); expect(groupOf(id)).toBe('vocab'); expect(titleOf(id).startsWith(`${name}: `)).toBe(true)
  }
  const w = new World(ES), before = w.d; w.play(ES.sit.startLesson('hear.es.lo-le', 'x'))
  expect(gapDays(w.d, w.today)).toBe(gapDays(before, w.today)); expect(sessionKey(w.d)).toBe(sessionKey(before))
})
