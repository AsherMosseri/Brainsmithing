// Java's page without the page: which lesson is next, what's asked, what a try
// costs, what the log keeps, and that no plan or other subject notices.

import { beforeAll, describe, expect, it } from 'vitest'
import { studyDay } from '../../engine/day.ts'
import { empty, FOLD_VERSION, fold, type Derived } from '../../engine/fold.ts'
import { createSchedulers, newCard, type Schedulers } from '../../engine/fsrs.ts'
import { groupOf } from '../../engine/subjects.ts'
import type { NewEv, Stored } from '../../sync/events.ts'
import { eventId, nextTime } from '../../sync/ids.ts'
import { keyAnswer, type Problem } from '../../gen/java/program.ts'
import { answerText } from '../../gen/java/judge.ts'
import { kindsOf, problem, SKILLS } from '../../gen/java/index.ts'
import { JAVA, titleJava } from '../../gen/java/java.ts'
import { GRAPH } from '../graph.ts'
import { titleOf } from '../items.ts'
import { gapDays, planDay } from '../mental/plan.ts'
import { sessionKey } from '../mental/runner.ts'
import { rng } from '../../engine/rng.ts'
import { checkAsks, CHECKS, clean, dueJava, lessonAsks, nextLesson, practiceAsks, shakyJava, SITTING, standing, type Ask } from './catalog.ts'
import { askedCount, check, cleanCount, comesBack, fixed, halfDone, hasHints, hint, hintsNow, keep, next, problemNow, ready, resume, showMe, SITTINGS_KEY, startCheck, startLesson, startPractice, typing, type Sitting, type Took } from './sitting.ts'

let sch: Schedulers
beforeAll(async () => { sch = await createSchedulers() })
const DAY = 86_400_000, T0 = new Date(2027, 0, 11, 17).getTime(), TOOK: Took = { ms: 20_000, vis: true, inp: 'pad' }
const [A, B] = SKILLS.map((s) => s.id)

class World {
  events: Stored[] = []
  clock = T0
  private seq = 0
  private lastT = 0
  record(ev: NewEv): Stored {
    const t = nextTime(this.clock, this.lastT); this.lastT = t; this.clock += 1000
    const s = { ...ev, t, id: eventId('waaaaa', this.seq++) } as Stored
    this.events.push(s)
    return s
  }
  get d(): Derived { return this.events.length ? fold(sch, this.events, undefined, GRAPH) : empty() }
  get today() { return studyDay(new Date(this.clock)) }
  /** Next, as the screen does it. */
  next(s: Sitting): Sitting { const to = next(s, this.d, this.today), [at] = to.events.map((ev) => this.record(ev)); if (to.fix) this.record({ k: 'fx', ref: at.id, fix: to.fix }); return to.s }
  /** A whole sitting, right or missed question by question. */
  play(s: Sitting, right: (s: Sitting) => boolean = () => true): Sitting {
    for (let i = 0; !s.over; i++) { expect(i).toBeLessThan(40); s = this.next(right(s) ? solved(s) : missed(s)) }
    return s
  }
  learn(id: string) { this.record({ k: 'mk', skill: id, mark: 'started' }); return this.play(startLesson(id, `l${id}`)) }
  answers() { return this.events.filter((e) => e.k === 'at') }
}
/** What a question shows. */
const face = (a: Ask) => { const p = problem(a.skill, a.kind, a.seed); return JSON.stringify([a.kind, p.draft.ask, p.lines, p.key]) }
const solved = (s: Sitting): Sitting => { const p = problemNow(s), a = keyAnswer(p); return check(typing(s, p.kind === 'says' ? { typed: [answerText(p)] } : a), TOOK) }
/** Something that's plainly wrong, in the shape of the question, and never the same twice. */
let wrongs = 0
const wrong = (s: Sitting): Sitting => {
  const p = problemNow(s), a = keyAnswer(p), z = `zzz${++wrongs}`
  return typing(s, p.kind === 'says' ? { typed: [z] } : p.kind === 'fix' ? { typed: [], edit: { line: p.bug!.line, text: `int ${z} = true;` } } : { ...a, typed: a.typed.map(() => `int ${z} = true;`) })
}
const missed = (s: Sitting): Sitting => { let x = s; for (let i = 0; !x.now.done; i++) { expect(i).toBeLessThan(4); x = check(wrong(x), TOOK) } return x }

describe('the skills in the log', () => {
  it('are kept like the core of any subject, and change nothing about how a log is read', () => {
    for (const s of SKILLS) expect(groupOf(s.id)).toBe(groupOf('mm.a1'))
    expect(FOLD_VERSION).toBe(17)
    expect(titleOf('cs.java.int-division')).toBe('Java: int division')
    expect(titleJava('mm.a1')).toBeUndefined()
    expect(SKILLS.every((s) => s.id.startsWith(JAVA))).toBe(true)
  })
})

describe('someone partway through when units 12 to 16 came', () => {
  // The 50 skills there were, in their order. One added later goes after them.
  const FIRST = ('variable types update order int-division remainder cast shorthand join letters equals compare logic if else-if while for off-by-one break method parameter return scope array array-loop list for-each '
    + 'class constructor private static final null enum switch extends override abstract interface linear-opmode iterative-opmode hardware-map motor sticks buttons telemetry timer clamp toggle states').split(' ').map((x) => JAVA + x)
  it('finds every skill where it was, and the next lesson the same one', () => {
    expect(FIRST).toHaveLength(50)
    expect(SKILLS.slice(0, 50).map((s) => s.id)).toEqual(FIRST)
    const d = empty()
    for (const id of FIRST) {
      expect(nextLesson(d)?.id).toBe(id)
      d.cards[id] = newCard(sch, id, 'core', new Date(T0))
    }
    // With all 50 learned, the first of the whole methods, and what's due is what was.
    expect(nextLesson(d)?.id).toBe('cs.java.whole-decide')
    expect(dueJava(d, studyDay(new Date(T0 + 30 * DAY))).every((id) => FIRST.includes(id))).toBe(true)
  })
})

describe('a lesson', () => {
  it('climbs from blanks to a line written alone, the same each time for its name, and never asks one thing twice', () => {
    for (const s of SKILLS) {
      const asks = lessonAsks(s.id, 'x')
      expect(asks).toEqual(lessonAsks(s.id, 'x'))
      expect(asks.length, s.id).toBeGreaterThanOrEqual(5); expect(asks.length, s.id).toBeLessThanOrEqual(6)
      expect(asks[0].kind, s.id).toBe('blank'); expect(asks.at(-1)!.kind, s.id).toBe('write')
      expect(asks.some((a) => a.kind === 'says'), s.id).toBe(kindsOf(s).includes('says'))
      let st: Sitting = startLesson(s.id, 'x')
      const seen = new Set<string>()
      while (!st.over) { const p = problemNow(st); seen.add(JSON.stringify([p.kind, p.draft.ask, p.lines])); st = next(solved(st), empty(), 1).s }
      expect(seen.size, s.id).toBe(asks.length)
    }
  }, 60_000)
  it('makes the skill’s card when it goes well, and it’s known once it’s right on a later day', () => {
    const w = new World()
    expect(standing(w.d, A)).toBe('new'); expect(nextLesson(w.d)!.id).toBe(A)
    const end = w.learn(A)
    expect(cleanCount(end)).toBe(askedCount(end))
    expect(w.answers().filter((e) => e.k === 'at' && e.g !== null)).toHaveLength(1)
    expect(standing(w.d, A)).toBe('learning'); expect(nextLesson(w.d)!.id).toBe(B)
    expect(w.d.marks[A]).toMatchObject({ started: w.today, passed: w.today })
    expect(dueJava(w.d, w.today)).toEqual([])
    w.clock = T0 + 40 * DAY
    expect(dueJava(w.d, w.today)).toEqual([A])
    w.play(startPractice(w.d, w.today, 'p')!)
    expect(standing(w.d, A)).toBe('known')
    expect(dueJava(w.d, w.today)).toEqual([])
  })
  it('that goes badly is back the next day, and what was missed is asked again at the end', () => {
    const w = new World()
    w.record({ k: 'mk', skill: A, mark: 'started' })
    const end = w.play(startLesson(A, 'x'), (s) => s.asks[s.at].how === 'again')
    expect(end.asks.filter((a) => a.how === 'again')).toHaveLength(end.asks.filter((a) => a.how === 'lesson').length)
    expect(cleanCount(end)).toBe(0)
    expect(standing(w.d, A)).toBe('learning'); expect(shakyJava(w.d, w.today)).toEqual([A])
    w.clock += DAY
    expect(dueJava(w.d, w.today)).toEqual([A])
  })
  it('asks a missed one again with other numbers, never the same question', () => {
    for (const s of SKILLS) for (const name of ['x', 'y']) {
      let st: Sitting = startLesson(s.id, name)
      while (!st.over) st = next(st.asks[st.at].how === 'lesson' ? showMe(st, TOOK) : solved(st), empty(), 1).s
      const faces = st.asks.map(face)
      expect(new Set(faces).size, s.id).toBe(faces.length)
      // The same shape, wherever it has other numbers.
      const n = st.asks.filter((a) => a.how === 'lesson').length
      if (s.id === 'cs.java.variable') st.asks.slice(n).forEach((a, i) => { expect(a.kind).toBe(st.asks[i].kind); expect(a.seed % s.make[a.kind]!.length).toBe(st.asks[i].seed % s.make[a.kind]!.length) })
    }
  }, 60_000)
  it('“I was right” on its last question fixes that question, and not the lesson’s grade', () => {
    const bad = new World()
    bad.record({ k: 'mk', skill: A, mark: 'started' })
    let s = startLesson(A, 'x')
    while (s.at + 1 < s.asks.length || s.asks[s.at].how === 'lesson') s = bad.next(s.asks[s.at].how === 'lesson' ? missed(s) : solved(s))
    s = bad.next(fixed(missed(s), 'right'))
    expect(s.over).toBe(true)
    expect(bad.answers().at(-1)).toMatchObject({ g: 1, ok: true })
    expect(standing(bad.d, A)).toBe('learning'); expect(shakyJava(bad.d, bad.today)).toEqual([A])
    expect(bad.events.filter((e) => e.k === 'fx')).toHaveLength(1)
    bad.clock += DAY
    expect(dueJava(bad.d, bad.today)).toEqual([A])
    // In one that went well it's right like any other.
    const well = new World()
    let t = startLesson(A, 'x')
    while (t.at + 1 < t.asks.length) t = well.next(solved(t))
    well.next(fixed(missed(t), 'right'))
    expect(well.events.some((e) => e.k === 'fx' && e.fix === 'right')).toBe(true)
    expect(well.d.hist[A]).toEqual([{ day: well.today, g: 3 }])
  })
  it('that’s begun and left is the next one offered, before any new one', () => {
    const w = new World()
    w.record({ k: 'mk', skill: B, mark: 'started' })
    expect(nextLesson(w.d)!.id).toBe(B); expect(standing(w.d, B)).toBe('learning')
  })
})

describe('“I know this”', () => {
  it('is three typed questions, and all three right marks it known and puts it in reviews', () => {
    const w = new World(), asks = checkAsks(A, 'x')
    expect(asks).toHaveLength(CHECKS); expect(asks.every((a) => a.kind === 'write' || a.kind === 'fix')).toBe(true)
    const end = w.play(startCheck(A, 'x'))
    expect(end.stopped).toBeUndefined(); expect(standing(w.d, A)).toBe('known'); expect(w.d.cards[A]).toBeDefined()
    expect(nextLesson(w.d)!.id).toBe(B)
  })
  it('never asks one shape twice, or one question twice, in any skill', () => {
    for (const s of SKILLS) for (let i = 0; i < 12; i++) {
      const asks = checkAsks(s.id, `x${i}`), shape = asks.map((a) => `${a.kind}${a.seed % s.make[a.kind]!.length}`)
      expect(new Set(shape).size, s.id).toBe(CHECKS); expect(new Set(asks.map(face)).size, s.id).toBe(CHECKS)
    }
  }, 60_000)
  it('gives no hints', () => {
    const s = startCheck(A, 'x')
    expect(hasHints(s)).toBe(false); expect(hint(s)).toBe(s); expect(hasHints(startLesson(A, 'x'))).toBe(true)
  })
  it('passed on the day its lesson went badly makes it known, and out of what’s shaky', () => {
    const w = new World()
    w.record({ k: 'mk', skill: A, mark: 'started' })
    w.play(startLesson(A, 'x'), () => false)
    expect(standing(w.d, A)).toBe('learning')
    w.play(startCheck(A, 'y'))
    expect(standing(w.d, A)).toBe('known'); expect(shakyJava(w.d, w.today)).toEqual([])
    expect(w.answers().at(-1)).toMatchObject({ g: 3 })
    // And a miss on a later day puts it back to learning.
    w.clock += 20 * DAY
    w.next(missed(startPractice(w.d, w.today, 'z')!))
    expect(standing(w.d, A)).toBe('learning')
  })
  it('ends at the first miss, with nothing held against it', () => {
    const w = new World(), end = w.play(startCheck(A, 'x'), () => false)
    expect(end).toMatchObject({ over: true, stopped: true, at: 0 })
    expect(standing(w.d, A)).toBe('new'); expect(w.d.cards[A]).toBeUndefined()
  })
})

describe('practice', () => {
  const learned = (n: number) => { const w = new World(); for (const s of SKILLS.slice(0, n)) w.learn(s.id); return w }
  it('has nothing until there’s a lesson done', () => { expect(startPractice(empty(), 1, 'x')).toBeNull() })
  it('asks what’s due first, eight at most, and no skill more than twice', () => {
    const w = learned(12)
    w.clock = T0 + 40 * DAY
    const asks = practiceAsks(w.d, w.today, 'x')
    expect(asks).toHaveLength(SITTING); expect(asks.every((a) => a.how === 'review')).toBe(true); expect(new Set(asks.map((a) => a.skill)).size).toBe(SITTING)
    const few = learned(2), two = practiceAsks(few.d, few.today, 'x')
    expect(two).toHaveLength(4); expect(two.every((a) => a.how === 'practice')).toBe(true)
    for (const s of [A, B]) { const kinds = two.filter((a) => a.skill === s).map((a) => a.kind); expect(kinds).toHaveLength(2); expect(kinds[0]).not.toBe(kinds[1]) }
  }, 30_000)
  it('grades a due one: Good alone, Hard on a second try or with a hint, Again when the answer was shown', () => {
    const grade = (how: (s: Sitting) => Sitting) => {
      const w = learned(1)
      w.clock = T0 + 40 * DAY
      const s = startPractice(w.d, w.today, 'x')!
      w.next(how(s))
      return w.answers().at(-1)
    }
    expect(grade(solved)).toMatchObject({ g: 3, ok: true, blk: 'review' })
    expect(grade((s) => solved(check(wrong(s), TOOK)))).toMatchObject({ g: 2, ok: false })
    expect(grade((s) => solved(hint(s)))).toMatchObject({ g: 2, ok: true, hint: true })
    expect(grade((s) => showMe(s, TOOK))).toMatchObject({ g: 1, ok: false })
    expect(grade(missed)).toMatchObject({ g: 1, ok: false })
  })
  it('brings a missed one back once, at the end, and lets that settle the day', () => {
    const w = learned(1)
    w.clock = T0 + 40 * DAY
    let first = true
    const end = w.play(startPractice(w.d, w.today, 'x')!, () => { const was = first; first = false; return !was })
    expect(end.asks.filter((a) => a.how === 'retry')).toHaveLength(1)
    expect(w.answers().filter((e) => e.k === 'at' && e.g !== null).map((e) => (e.k === 'at' ? [e.blk, e.g] : []))).toEqual([['lesson', 3], ['review', 1], ['retry', 3]])
  })
  it('that isn’t due changes nothing when it’s right, or right on a second try', () => {
    const w = learned(2), before = w.d.cards
    w.clock += DAY
    w.play(startPractice(w.d, w.today, 'x')!)
    w.next(solved(check(wrong(startPractice(w.d, w.today, 'y')!), TOOK)))
    expect(w.d.cards).toEqual(before)
  })
  it('that isn’t due and had to be shown brings the review sooner, once a day', () => {
    const w = learned(1)
    w.clock += DAY
    const due = w.d.cards[A].dueDay
    expect(due).toBeGreaterThan(w.today + 1)
    const s = startPractice(w.d, w.today, 'x')!
    expect(s.asks[0].how).toBe('practice')
    w.next(missed(s))
    expect(w.answers().at(-1)).toMatchObject({ blk: 'practice', g: 1 }); expect(w.d.cards[A].dueDay).toBe(w.today + 1); expect(shakyJava(w.d, w.today)).toEqual([A]); expect(standing(w.d, A)).toBe('learning')
    w.next(missed(startPractice(w.d, w.today, 'y')!))
    expect(w.answers().at(-1)).toMatchObject({ g: null })
    // Marked right after all: nothing to bring back.
    const v = learned(1); v.clock += DAY
    const was = v.d.cards
    v.next(fixed(missed(startPractice(v.d, v.today, 'x')!), 'right'))
    expect(v.d.cards).toEqual(was)
  })
  it('asks a missed one again with other numbers, never the same question', () => {
    const w = learned(8)
    for (const name of ['a', 'b', 'c']) {
      const end = w.play(startPractice(w.d, w.today, name)!, (s) => s.asks[s.at].how === 'retry'), faces = end.asks.map(face)
      expect(end.asks.some((a) => a.how === 'retry')).toBe(true); expect(new Set(faces).size).toBe(faces.length)
    }
  }, 60_000)
})

describe('tries', () => {
  const start = () => startLesson('cs.java.update', 'x')
  it('let one slip go, then count', () => {
    let s = start()
    const p = problemNow(s), slip = (n: number) => typing(s, { typed: p.key.map((k) => `${'('.repeat(n)}${k}`) })
    s = check(slip(1), TOOK)
    expect(s.now).toMatchObject({ misses: 0, slipped: true, done: null }); expect(s.now.said!.v).toBe('slip')
    s = check(slip(2), TOOK)
    expect(s.now).toMatchObject({ misses: 1, done: null }); expect(s.now.said!.v).toBe('miss')
    s = check(slip(3), TOOK)
    expect(s.now).toMatchObject({ misses: 2, done: 'shown', took: TOOK })
    expect(comesBack(s)).toBe(true)
  })
  it('don’t count one answer checked twice over', () => {
    let s = check(wrong(start()), TOOK)
    expect(s.now.misses).toBe(1)
    expect(check(s, TOOK)).toBe(s)
    // Typed again the same, it's still the same.
    expect(check(typing(s, { ...s.now.answer }), TOOK).now).toMatchObject({ misses: 1, done: null })
    const p = problemNow(start()), slip = check(typing(start(), { typed: p.key.map((k) => `(${k}`) }), TOOK)
    expect(check(slip, TOOK)).toBe(slip); expect(slip.now).toMatchObject({ misses: 0, slipped: true })
    s = check(wrong(s), TOOK)
    expect(s.now).toMatchObject({ misses: 2, done: 'shown' })
  })
  it('never count what works in another form, however often', () => {
    const at = Array.from({ length: 40 }, (_, seed) => ({ skill: 'cs.java.shorthand', kind: 'write' as const, seed, how: 'lesson' as const })).find((a) => { const p = problem(a.skill, a.kind, a.seed); return p.draft.form && /^(\w+) \+= (\w+);$/.test(p.key[0]) })!
    let s: Sitting = { ...start(), asks: [at], now: { ...start().now, answer: { typed: [''] } } }
    const [, name, by] = /^(\w+) \+= (\w+);$/.exec(problemNow(s).key[0])!
    for (const x of [`${name} = ${name} + ${by};`, `${name} = ${by} + ${name};`, `${name} = (${name} + ${by});`]) {
      s = check(typing(s, { typed: [x] }), TOOK)
      expect(s.now, x).toMatchObject({ misses: 0, slipped: false, done: null }); expect(s.now.said!.v).toBe('form')
    }
    s = check(typing(s, { typed: [`${name} += ${by};`] }), TOOK)
    expect(s.now).toMatchObject({ misses: 0, done: 'right' })
  })
  it('take a line out only where the question says that can be the fix', () => {
    const of = (drop: boolean) => Array.from({ length: 20 }, (_, i) => problem('cs.java.linear-opmode', 'fix', i)).find((p) => (p.draft.drop === true) === drop)!
    const none = (p: Problem) => ready(p, { typed: [], edit: { line: p.bug!.line, text: '' } })
    expect(none(of(true))).toBe(true); expect(none(of(false))).toBe(false)
  })
  it('show the answer after the second miss, or when asked; then nothing changes it', () => {
    const s = showMe(start(), TOOK)
    expect(s.now.done).toBe('shown')
    for (const f of [check(s, TOOK), typing(s, { typed: ['x'] }), hint(s), showMe(s, TOOK)]) expect(f).toBe(s)
  })
  it('give at most three hints, one at a time', () => {
    let s = start()
    const n = hintsNow(s).length
    for (let i = 0; i < 5; i++) s = hint(s)
    expect(s.now.hints).toBe(n)
  })
  it('count as right when marked so, and the log says both', () => {
    const s = fixed(missed(start()), 'right')
    expect(comesBack(s)).toBe(false); expect(fixed(s, 'report').now.fix).toBe('right')
    expect(next(s, empty(), 1).events[0]).toMatchObject({ k: 'at', ok: false })
    expect(clean(next(s, empty(), 1).s.went[0])).toBe(true)
    expect(fixed(start(), 'right').now.fix).toBeUndefined()
  })
  it('need every blank filled, or a line changed', () => {
    const s = start(), p = problemNow(s)
    expect(ready(p, s.now.answer)).toBe(false); expect(ready(p, keyAnswer(p))).toBe(true)
    const f = { ...s, at: s.asks.findIndex((a) => a.kind === 'fix') }, q = problemNow(f)
    expect(ready(q, { typed: [] })).toBe(false); expect(ready(q, { typed: [], edit: { line: 0, text: q.lines[0].join('') } })).toBe(false); expect(ready(q, keyAnswer(q))).toBe(true)
  })
})

describe('leaving and coming back', () => {
  const store = () => { const m = new Map<string, string>(); return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k) } }
  it('picks up mid-question, with what was typed, the tries and the hints', () => {
    const at = store()
    let s = next(solved(startLesson(A, 'x')), empty(), 1).s
    s = check(wrong(hint(s)), TOOK)
    keep(at, s)
    expect(resume(at, A)).toEqual(s); expect(halfDone(at)).toEqual([A])
    // Each lesson has its own place, and practice another.
    keep(at, startLesson(B, 'y'))
    expect(resume(at, A)).toEqual(s); expect(resume(at, 'practice')).toBeNull()
  })
  it('keeps nothing once it’s over, and takes nothing that doesn’t fit', () => {
    const at = store(), s = startCheck(A, 'x')
    keep(at, s); keep(at, { ...s, over: true })
    expect(at.getItem(SITTINGS_KEY)).toBeNull()
    for (const bad of ['', '[]', 'null', '{"check":1}', '{"check":{"s":{"v":2}}}', JSON.stringify({ check: { s, versions: { [A]: 99 } } }), JSON.stringify({ check: { s, versions: { 'cs.java.gone': 1 } } }), JSON.stringify({ check: { s: { ...s, asks: [{ ...s.asks[0], kind: 'poem' }] }, versions: { [A]: 1 } } }), JSON.stringify({ check: { s: { ...s, now: { answer: { typed: [] } } }, versions: { [A]: 1 } } })]) {
      at.setItem(SITTINGS_KEY, bad)
      expect(resume(at, 'check'), bad).toBeNull(); expect(halfDone(at), bad).toEqual([])
    }
    expect(resume(null, 'check')).toBeNull()
    // It says when the device wouldn't have it.
    expect(keep(at, s)).toBe(true); expect(keep(null, s)).toBe(false)
    expect(keep({ getItem: () => null, setItem: () => { throw new Error('full') }, removeItem: () => undefined }, s)).toBe(false)
  })
})

describe('the rest of the app', () => {
  it('plans the same day, with the same pace, whatever was done here', () => {
    const w = new World()
    w.record({ k: 'mk', skill: 'mm.a1', mark: 'placed' })
    w.record({ k: 'at', skill: 'mm.a1', gen: 'mm.a1@1', seed: 1, tier: 1, prompt: '1 + 1', ans: '2', resp: '2', ok: true, ms: 900, b: -1, g: 3, vis: true, blk: 'practice', inp: 'pad' })
    const plain = w.d, key = sessionKey(plain), later = w.today + 4
    const planned = (d: Derived) => planDay({ d, now: new Date(T0 + 4 * DAY), len: 20, light: false, paused: false, math: true, english: true, words: true, spelling: true, trivia: true }, rng('p'))
    const before = planned(plain)
    w.learn(A); w.learn(B); w.play(startPractice(w.d, w.today, 'x')!, () => false)
    expect(sessionKey(w.d)).toBe(key); expect(gapDays(w.d, later)).toBe(gapDays(plain, later)); expect(gapDays(plain, later)).toBe(4)
    expect(planned(w.d).blocks).toEqual(before.blocks); expect(planned(w.d).line).toBe(before.line)
    // Nor does it touch another skill's card or level.
    const others = (d: Derived) => [Object.entries(d.cards), Object.entries(d.skills), Object.entries(d.marks)].map((x) => x.filter(([id]) => !id.startsWith(JAVA)))
    expect(others(w.d)).toEqual(others(plain))
  })
})
