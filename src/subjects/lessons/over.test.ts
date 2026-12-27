// "Go over a few" without its screen: what's picked and in what order, what a
// miss brings, stopping part-way, and what the log hears.

import { beforeAll, describe, expect, it } from 'vitest'
import { studyDay } from '../../engine/day.ts'
import { empty, fold, FOLD_VERSION, type Derived } from '../../engine/fold.ts'
import { createSchedulers, type Schedulers } from '../../engine/fsrs.ts'
import { rng } from '../../engine/rng.ts'
import { answerText } from '../../gen/java/judge.ts'
import { keyAnswer as javaKey, type Problem as JavaProblem } from '../../gen/java/program.ts'
import { SKILLS as JAVA_SKILLS } from '../../gen/java/index.ts'
import { MONEY } from '../../gen/money/index.ts'
import { keyAnswer, type Problem } from '../../gen/plain/problem.ts'
import { THINKING } from '../../gen/thinking/index.ts'
import type { NewEv, Stored } from '../../sync/events.ts'
import { eventId, nextTime } from '../../sync/ids.ts'
import { GRAPH } from '../graph.ts'
import { JAVA_COURSE, JAVA_SHORT } from '../java/course.ts'
import { javaSittings, javaShort } from '../java/sitting.ts'
import { plainPage } from '../plain/course.ts'
import { begin, change, comesBack, FEW, isLast, isOver, missed, mix, MOST, next, oneMore, onlyKnown, pageNow, pickFew, sitNow, without, type AnySittings, type Mixed } from './over.ts'
import type { Took } from './sitting.ts'

let sch: Schedulers
beforeAll(async () => { sch = await createSchedulers() })
const DAY = 86_400_000, T0 = new Date(2027, 0, 11, 17).getTime(), TODAY = studyDay(new Date(T0)), TOOK: Took = { ms: 9000, vis: true, inp: 'pad' }

type Name = 'money' | 'thinking' | 'java'
const PAGES = [{ screen: 'java', prefix: 'cs.java.' }, { screen: 'money', prefix: 'mo.' }, { screen: 'thinking', prefix: 'logic.' }] as const
const money = plainPage('money', MONEY), thinking = plainPage('thinking', THINKING)
const SITS = { money: money.sit, thinking: thinking.sit, java: javaShort } as unknown as Record<Name, AnySittings>
const IDS: Record<Name, string[]> = { money: MONEY.skills.map((s) => s.id), thinking: THINKING.skills.map((s) => s.id), java: JAVA_SKILLS.map((s) => s.id) }

class World {
  events: Stored[] = []
  private seq = 0
  private lastT = 0
  record(ev: NewEv, at = T0) { const t = nextTime(at, this.lastT); this.lastT = t; this.events.push({ ...ev, t, id: eventId('waaaaa', this.seq++) } as Stored) }
  /** Lessons finished this many days ago. */
  learn(ids: readonly string[], days: number): this {
    for (const skill of ids) {
      this.record({ k: 'mk', skill, mark: 'started' }, T0 - days * DAY)
      this.record({ k: 'at', skill, gen: `${skill}@1`, seed: 1, tier: 8, prompt: 'q', ans: '1', resp: '1', ok: true, ms: 1000, b: 0, g: 3, vis: true, blk: 'lesson', inp: 'kbd' }, T0 - days * DAY)
      this.record({ k: 'mk', skill, mark: 'passed' }, T0 - days * DAY)
    }
    return this
  }
  get d(): Derived { return this.events.length ? fold(sch, this.events, undefined, GRAPH) : empty() }
  start(name = 'x'): Mixed<Name> { return begin(pickFew(this.d, TODAY, PAGES, name), SITS, name) }
  /** The question on screen answered right, or given up on, and gone on from. */
  go(m: Mixed<Name>, right = true): Mixed<Name> {
    const to = next(change(m, right ? solved(m) : SITS[pageNow(m)].showMe(sitNow(m), TOOK)), SITS, this.d, TODAY)
    for (const ev of to.events) this.record(ev)
    return to.m
  }
  answers() { return this.events.flatMap((e) => (e.k === 'at' && e.blk !== 'lesson' ? [e] : [])) }
}
const asked = (m: Mixed<Name>) => { const s = sitNow(m); return s.asks[s.at] }
function solved(m: Mixed<Name>) {
  const page = pageNow(m), sit = SITS[page], s = sitNow(m), p = sit.problemNow(s)
  const a = page === 'java' ? ((p as JavaProblem).kind === 'says' ? { typed: [answerText(p as JavaProblem)] } : javaKey(p as JavaProblem)) : keyAnswer(p as Problem)
  const to = sit.check(sit.typing(s, a), TOOK)
  expect(to.now.done, `${asked(m).skill} ${asked(m).kind} ${asked(m).seed}`).toBe('right')
  return to
}
const rows = (order: readonly string[]) => order.filter((x, i) => i > 0 && order[i - 1] === x).length
const ids = (d: Derived, name = 'x', few?: number) => pickFew(d, TODAY, PAGES, name, few).flatMap((x) => x.ids)

describe('what’s picked', () => {
  it('is nothing on a new device, and nothing from a lesson done today, only started, or not due yet', () => {
    expect(pickFew(empty(), TODAY, PAGES, 'x')).toEqual([])
    const w = new World()
    w.record({ k: 'mk', skill: IDS.money[0], mark: 'started' }, T0 - 30 * DAY)
    w.learn([IDS.money[1]], 0)
    expect(pickFew(w.d, TODAY, PAGES, 'x')).toEqual([])
  })
  it('is only due skills of these subjects, each once, eight at most, a turn each and the longest due first', () => {
    const w = new World().learn(IDS.money.slice(0, 2), 60).learn(['mm.a1', 'bg-recall.f'], 50).learn(IDS.money.slice(2, 9), 40).learn(IDS.java.slice(0, 5), 30).learn(IDS.thinking.slice(0, 2), 25).learn(IDS.thinking.slice(2, 4), 0)
    for (let i = 0; i < 40; i++) {
      const few = pickFew(w.d, TODAY, PAGES, `n${i}`), all = few.flatMap((x) => x.ids)
      expect(all).toHaveLength(FEW); expect(new Set(all).size).toBe(FEW)
      expect(Object.fromEntries(few.map((x) => [x.page, x.ids.length]))).toEqual({ money: 3, java: 3, thinking: 2 })
      expect(few.find((x) => x.page === 'money')!.ids.slice(0, 2).sort()).toEqual(IDS.money.slice(0, 2).sort())
      for (const id of all) expect(w.d.cards[id].dueDay).toBeLessThanOrEqual(TODAY)
    }
  })
  it('is the same for the same name, and never a subject that can’t be asked here', () => {
    const w = new World().learn(IDS.money.slice(0, 5), 40).learn(IDS.thinking.slice(0, 5), 40)
    expect(w.start('a')).toEqual(w.start('a'))
    expect(new Set(Array.from({ length: 30 }, (_, i) => w.start(`s${i}`).order.join())).size).toBeGreaterThan(1)
    expect(pickFew(w.d, TODAY, PAGES.filter((p) => p.screen !== 'money'), 'a').map((x) => x.page)).toEqual(['thinking'])
  })
  it('is what there is when there’s less than eight', () => {
    expect(ids(new World().learn([IDS.money[3]], 40).d)).toEqual([IDS.money[3]])
  })
  it('leaves out a lesson that only a newer version of the app has, which would throw', () => {
    const w = new World().learn(['mo.from-later', 'mo.from-later-too'], 60).learn(IDS.money.slice(0, 2), 40).learn(['logic.from-later'], 60)
    const has = (page: Name, id: string) => IDS[page].includes(id), few = pickFew(w.d, TODAY, PAGES, 'x')
    expect(few.flatMap((x) => x.ids)).toContain('mo.from-later')
    expect(() => begin(few, SITS, 'x')).toThrow()
    // Known as it's picked, or only once the subjects are here: the same.
    for (const x of [pickFew(w.d, TODAY, PAGES, 'x', FEW, has), onlyKnown(few, has)]) {
      expect(x.map((y) => [y.page, [...y.ids].sort()])).toEqual([['money', IDS.money.slice(0, 2).sort()]])
      expect(begin(x, SITS, 'x').order).toEqual(['money', 'money'])
    }
    // With eight to pick, those don't take a place from ones that can be asked.
    expect(pickFew(new World().learn(Array.from({ length: 9 }, (_, i) => `mo.later${i}`), 60).learn(IDS.money.slice(0, 9), 40).d, TODAY, PAGES, 'x', FEW, has).flatMap((x) => x.ids)).toHaveLength(FEW)
    // None left: a sitting that's over before it began.
    const none = begin(onlyKnown(pickFew(new World().learn(['mo.from-later'], 60).d, TODAY, PAGES, 'x'), has), SITS, 'x')
    expect(isOver(none)).toBe(true); expect(none.at).toBe(0); expect(missed(none)).toEqual([])
  })
})

describe('the order', () => {
  it('never has one subject twice in a row where that can be helped', () => {
    const r = rng('mix')
    for (let i = 0; i < 2000; i++) {
      const of = ['a', 'b', 'c', 'd'].slice(0, r.int(1, 4)).map((page) => ({ page, ids: Array.from({ length: r.int(1, 5) }, (_, n) => `${page}${n}`) }))
      const order = mix(of, r), all = of.reduce((n, x) => n + x.ids.length, 0), most = Math.max(...of.map((x) => x.ids.length))
      expect(order).toHaveLength(all)
      for (const x of of) expect(order.filter((p) => p === x.page)).toHaveLength(x.ids.length)
      expect(rows(order)).toBe(Math.max(0, most - (all - most) - 1))
    }
  })
  it('takes one more at the end, or a little before it', () => {
    expect(oneMore(['a', 'b'], 0)).toEqual(['a', 'b', 'a'])
    expect(oneMore(['a', 'b', 'c', 'a'], 0)).toEqual(['a', 'b', 'a', 'c', 'a'])
    expect(oneMore(['b', 'a'], 1)).toEqual(['b', 'a', 'a'])
    expect(oneMore(['a', 'b', 'a'], 0)).toEqual(['a', 'b', 'a', 'a'])
  })
})

describe('a sitting', () => {
  const three = () => new World().learn(IDS.money.slice(0, 4), 40).learn(IDS.thinking.slice(0, 4), 40).learn(IDS.java.slice(0, 4), 40)
  it('lands each answer on its own skill, as a review like any on its own page, and settles what was due', () => {
    for (const name of ['a', 'b', 'c']) {
      const w = three(), was = w.d, picked = ids(was, name), versions = { money: money.course, thinking: thinking.course, java: JAVA_COURSE }
      let m = w.start(name)
      const seen: string[] = []
      while (!isOver(m)) {
        const a = asked(m), page = pageNow(m)
        seen.push(a.skill); expect(IDS[page]).toContain(a.skill); expect(a.how).toBe('review')
        expect(isLast(m, SITS)).toBe(m.at + 1 === FEW)
        m = w.go(m)
        expect(w.answers().at(-1)).toMatchObject({ skill: a.skill, gen: `${a.skill}@${versions[page].version(a.skill)}`, seed: a.seed, blk: 'review', ok: true, g: 3 })
      }
      expect([...seen].sort()).toEqual([...picked].sort()); expect(missed(m)).toEqual([])
      expect(w.answers()).toHaveLength(FEW)
      const d = w.d
      for (const id of seen) { expect(d.cards[id].dueDay).toBeGreaterThan(TODAY); expect(d.marks[id].backGood).toBe(TODAY) }
      // What wasn't asked is as it was.
      for (const id of Object.keys(was.cards)) if (!seen.includes(id)) expect(d.cards[id]).toEqual(was.cards[id])
      expect(ids(d, 'z').some((id) => seen.includes(id))).toBe(false)
    }
    expect(FOLD_VERSION).toBe(19)
  })
  it('asks a missed one again in another way, once, and never one question twice', () => {
    const w = three()
    let m = w.start('b')
    const faces = new Set<string>()
    let n = 0
    for (; !isOver(m); n++) {
      const a = asked(m), page = pageNow(m)
      faces.add(JSON.stringify([page, a.skill, page === 'java' ? JAVA_COURSE.face(SITS.java.problemNow(sitNow(m)) as JavaProblem) : (SITS[page].problemNow(sitNow(m)) as Problem).ask, a.kind, a.seed]))
      m = w.go(m, a.how === 'retry')
    }
    expect(n).toBe(MOST); expect(faces.size).toBe(n)
    expect(w.answers().filter((e) => e.blk === 'review').every((e) => e.g === 1 && !e.ok)).toBe(true)
    // Right on the day of its miss settles it, as on its own page.
    expect(w.answers().filter((e) => e.blk === 'retry').map((e) => e.g)).toEqual(Array.from({ length: MOST - FEW }, () => 3))
    expect(missed(m).map((x) => x.skill).sort()).toEqual([...new Set(w.answers().map((e) => e.skill))].sort())
  })
  it('is eleven questions at most, however many are missed, and says so each time', () => {
    expect(MOST).toBe(FEW + 3)
    for (const name of ['a', 'b', 'c', 'd']) for (const w of [three(), new World().learn(IDS.money.slice(0, 9), 40)]) {
      let m = w.start(name), n = 0
      const more: string[] = [], again: string[] = [], first: string[] = []
      for (; !isOver(m); n++) {
        const a = asked(m), over = change(m, SITS[pageNow(m)].showMe(sitNow(m), TOOK)), back = comesBack(over, SITS), was = m.order.length
        if (a.how === 'retry') again.push(a.skill); else first.push(a.skill)
        if (back) more.push(a.skill)
        expect(isLast(over, SITS)).toBe(was === m.at + 1 && !back)
        m = w.go(m, false)
        expect(m.order.length).toBe(was + (back ? 1 : 0))
        // Each subject has as many questions left as it has turns.
        for (const [page, s] of Object.entries(m.of)) expect(s.asks.length - s.went.length, page).toBe(m.order.slice(m.at).filter((x) => x === page).length)
      }
      expect(n).toBe(MOST); expect(first).toHaveLength(FEW)
      // Whichever was said to come back did, and no other.
      expect([...again].sort()).toEqual([...more].sort()); expect(again).toHaveLength(3)
      // The rest are at the end with the others, and the log has their miss.
      expect(missed(m).map((x) => x.skill).sort()).toEqual([...first].sort())
      expect(w.answers().filter((e) => e.blk === 'review').map((e) => [e.ok, e.g])).toEqual(first.map(() => [false, 1]))
    }
  })
  it('asks the right one again after some were left out for want of room, and then others skipped', () => {
    const w = three()
    let m = w.start('b')
    for (let i = 0; i < 4; i++) m = w.go(m, false)
    expect(m.order).toHaveLength(MOST)
    // Room again, and a subject that already had a miss with none.
    const gone = (['money', 'thinking', 'java'] as const).find((x) => x !== pageNow(m))!
    m = without(m, [gone])
    expect(m.order.length).toBeLessThan(MOST)
    const more: string[] = [], again: string[] = []
    while (!isOver(m)) {
      const a = asked(m)
      if (a.how === 'retry') again.push(a.skill)
      if (comesBack(change(m, SITS[pageNow(m)].showMe(sitNow(m), TOOK)), SITS)) more.push(a.skill)
      m = w.go(m, false)
    }
    expect(more.length).toBeGreaterThan(0)
    for (const id of more) expect(again).toContain(id)
  })
  it('stopped part-way keeps what’s done, and the rest is still due', () => {
    const w = three()
    let m = w.start('c')
    const all = ids(w.d, 'c'), done: string[] = []
    for (let i = 0; i < 3; i++) { done.push(asked(m).skill); m = w.go(m) }
    const d = w.d, left = all.filter((id) => !done.includes(id))
    expect(w.answers().map((e) => e.skill)).toEqual(done)
    const due = ids(d, 'later', 99)
    for (const id of done) expect(due).not.toContain(id)
    for (const id of left) expect(due).toContain(id)
  })
  it('works with one subject only, and with one question', () => {
    const w = new World().learn(IDS.money.slice(0, 12), 40)
    let m = w.start()
    expect(m.order).toEqual(Array.from({ length: FEW }, () => 'money'))
    while (!isOver(m)) m = w.go(m)
    expect(new Set(w.answers().map((e) => e.skill)).size).toBe(FEW)
    const one = new World().learn([IDS.java[0]], 40)
    m = one.start()
    expect(isLast(m, SITS)).toBe(true)
    // Missed, there's one more like it, and then it's over.
    const shown = change(m, SITS.java.showMe(sitNow(m), TOOK))
    expect(isLast(shown, SITS)).toBe(false)
    m = one.go(m, false)
    expect(m.order).toEqual(['java', 'java']); expect(asked(m).skill).toBe(IDS.java[0])
    expect(isOver(one.go(m))).toBe(true)
  })
  it('goes on without what can’t be heard, and nothing is logged for it', () => {
    const w = three(), m = w.start('d'), page = pageNow(m), rest = without(m, [page])
    expect(rest.order).not.toContain(page); expect(rest.at).toBe(0); expect(w.answers()).toEqual([])
    expect(pageNow(rest)).not.toBe(page)
    const later = w.go(rest)
    expect(without(later, [pageNow(rest)]).order[0]).toBe(pageNow(rest))
    expect(isOver(without(new World().learn(IDS.money.slice(0, 2), 40).start(), ['money']))).toBe(true)
  })
  it('asks Java’s shorter kinds only, a missed one again too, and every skill has one', () => {
    for (const s of JAVA_SKILLS) {
      const kinds = JAVA_SHORT.kindsOf(s)
      expect(kinds.length, s.id).toBeGreaterThan(0); expect(kinds.some((k) => k === 'write' || k === 'fix'), s.id).toBe(false)
      let t = javaShort.startReview([s.id], 'k')
      expect(kinds).toContain(t.asks[0].kind)
      t = javaShort.next(javaShort.showMe(t, TOOK), empty(), TODAY).s
      expect(kinds, s.id).toContain(t.asks[1].kind)
      // The Java page's own rules read it the same, since its screen draws it.
      expect(javaSittings.problemNow(t)).toEqual(javaShort.problemNow(t))
    }
  })
})
