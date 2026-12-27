// The plain subjects, Money and the rest, without their pages: what a
// lesson asks, what a try costs, what the log keeps, how sureness is tallied,
// and that no plan or other subject notices. The rules shared with Java and
// Spanish are tested there.

import { beforeAll, describe, expect, it } from 'vitest'
import { studyDay } from '../../engine/day.ts'
import { empty, FOLD_VERSION, fold, type Derived } from '../../engine/fold.ts'
import { createSchedulers, type Schedulers } from '../../engine/fsrs.ts'
import { rng } from '../../engine/rng.ts'
import { groupOf, isFluency, isGraphPlaced } from '../../engine/subjects.ts'
import { BIOLOGY } from '../../gen/biology/index.ts'
import { BUSINESS } from '../../gen/business/index.ts'
import { CHEMISTRY } from '../../gen/chemistry/index.ts'
import { COMPUTERS } from '../../gen/computers/index.ts'
import { EARTH_SPACE } from '../../gen/earth/index.ts'
import { ENGINEERING } from '../../gen/engineering/index.ts'
import { EXAM } from '../../gen/exam/index.ts'
import { GEOGRAPHY } from '../../gen/geography/index.ts'
import { HISTORY } from '../../gen/history/index.ts'
import { ITALIAN } from '../../gen/italian/index.ts'
import { LECTURA } from '../../gen/lectura/index.ts'
import { MAPS } from '../../gen/maps/index.ts'
import { MONEY } from '../../gen/money/index.ts'
import { PHYSICS } from '../../gen/physics/index.ts'
import { keyAnswer, SURE, TYPED, type Answer } from '../../gen/plain/problem.ts'
import { isPlain, titlePlain } from '../../gen/plain/subjects.ts'
import { SAT } from '../../gen/sat/index.ts'
import { SKILLS } from '../../gen/skills/index.ts'
import { SPEAKING } from '../../gen/speaking/index.ts'
import { THINKING } from '../../gen/thinking/index.ts'
import type { NewEv, Stored } from '../../sync/events.ts'
import { eventId, nextTime } from '../../sync/ids.ts'
import { GRAPH } from '../graph.ts'
import { titleOf } from '../items.ts'
import { CHECKS, standing } from '../lessons/catalog.ts'
import { askedCount, cleanCount, type Took } from '../lessons/sitting.ts'
import { isSpanish } from '../../gen/spanish/spanish.ts'
import { SKILLS as SPANISH } from '../../gen/spanish/index.ts'
import { gapDays, planDay } from '../mental/plan.ts'
import { sessionKey } from '../mental/runner.ts'
import { plainPage, SURE_TIER, type PlainPage, type Sitting } from './course.ts'
import { ENOUGH, sureLines, sureness } from './sure.ts'

let sch: Schedulers
beforeAll(async () => { sch = await createSchedulers() })
const DAY = 86_400_000, T0 = new Date(2027, 0, 11, 17).getTime(), TOOK: Took = { ms: 20_000, vis: true, inp: 'pad' }
const PAGES = { money: plainPage('money', MONEY), thinking: plainPage('thinking', THINKING), computers: plainPage('computers', COMPUTERS), biology: plainPage('biology', BIOLOGY), chemistry: plainPage('chemistry', CHEMISTRY), physics: plainPage('physics', PHYSICS), business: plainPage('business', BUSINESS), skills: plainPage('skills', SKILLS), speaking: plainPage('speaking', SPEAKING), geography: plainPage('geography', GEOGRAPHY), history: plainPage('history', HISTORY), engineering: plainPage('engineering', ENGINEERING), sat: plainPage('sat', SAT), sources: plainPage('sources', EXAM), italian: plainPage('italian', ITALIAN), 'spanish-reading': plainPage('spanish-reading', LECTURA), maps: plainPage('maps', MAPS), earth: plainPage('earth', EARTH_SPACE) }
const EVERY = Object.values(PAGES)

/** Plainly wrong, in the shape of the question. */
function wrongTo(x: PlainPage, s: Sitting): Answer {
  const p = x.sit.problemNow(s)
  if (p.kind === 'number') return { typed: String(p.num!.value * 7 + 1234), picks: [] }
  if (p.kind === 'word') return { typed: /^[\dA-F ]+$/.test(p.words[0]) ? `1${p.words[0]}1` : 'zzzz', picks: [] }
  if (p.kind === 'order') return { typed: '', picks: [...keyAnswer(p).picks].reverse() }
  if (p.kind === 'all') return { typed: '', picks: p.options.flatMap((o, i) => (o.right ? [] : [i])) }
  return { typed: '', picks: [p.options.findIndex((o) => !o.right)], ...(p.kind === 'sure' ? { sure: 90 } : {}) }
}
const solve = (x: PlainPage, s: Sitting): Sitting => x.sit.check(x.sit.typing(s, keyAnswer(x.sit.problemNow(s))), TOOK)
const miss = (x: PlainPage, s: Sitting): Sitting => { const y = x.sit.check(x.sit.typing(s, wrongTo(x, s)), TOOK); expect(y.now.misses, x.sit.problemNow(s).ask).toBe(1); return y.now.done ? y : x.sit.showMe(y, TOOK) }

class World {
  events: Stored[] = []
  clock = T0
  private seq = 0
  private lastT = 0
  readonly x: PlainPage
  constructor(x: PlainPage) { this.x = x }
  record(ev: NewEv): Stored {
    const t = nextTime(this.clock, this.lastT); this.lastT = t; this.clock += 1000
    const s = { ...ev, t, id: eventId('waaaaa', this.seq++) } as Stored
    this.events.push(s)
    return s
  }
  get d(): Derived { return this.events.length ? fold(sch, this.events, undefined, GRAPH) : empty() }
  get today() { return studyDay(new Date(this.clock)) }
  play(s: Sitting, right = () => true): Sitting {
    for (let i = 0; !s.over; i++) { expect(i).toBeLessThan(40); const to = this.x.sit.next(right() ? solve(this.x, s) : miss(this.x, s), this.d, this.today); to.events.forEach((ev) => this.record(ev)); s = to.s }
    return s
  }
  learn(id: string, right = () => true) { this.record({ k: 'mk', skill: id, mark: 'started' }); return this.play(this.x.sit.startLesson(id, `l${id}`), right) }
}
/** A sitting with one question of `kind` on it. */
function on(x: PlainPage, id: string, kind: string, seed: number): Sitting {
  const s = x.sit.startLesson(id, 'x'), ask = { skill: id, kind: kind as never, seed, how: 'lesson' as const }
  return { ...s, asks: [ask], at: 0, now: { ...s.now, answer: x.course.blank(x.bank.problem(id, kind as never, seed)) } }
}

describe('the skills in the log', () => {
  // Clear thinking, How computers work and the sciences come back at a skill's pace, the others at that of words and facts (engine/subjects.ts, as it was).
  it('have names of their own, are nobody’s fluency drill, and change nothing about how a log is read', () => {
    const ids = EVERY.flatMap((x) => x.bank.skills.map((s) => s.id))
    expect(new Set(ids).size).toBe(ids.length)
    for (const id of ids) { expect(isPlain(id)).toBe(true); expect(isFluency(id)).toBe(false); expect(groupOf(id)).toBe(/^(mo|biz|life|geo|hist|eng|sat|src|it|es|map)\./.test(id) ? 'vocab' : 'core') }
    for (const root of ['mo', 'logic', 'cs', 'sci', 'biz', 'life', 'geo', 'hist', 'eng', 'sat', 'src', 'it', 'es', 'map', 'earth']) expect(isGraphPlaced(root)).toBe(false)
    expect(FOLD_VERSION).toBe(19); expect(titleOf('src.map-cant')).toBe('Sources and short answers: what a map hides'); expect(titleOf('mo.sales-tax')).toBe('Money: sales tax'); expect(titleOf('sci.phys.two-ways')).toBe('Physics: two ways'); expect(titleOf('sci.bio.dna')).toBe('Biology: DNA'); expect(titleOf('biz.cold-email')).toBe('Business: cold email'); expect(titleOf('life.do.cpr')).toBe('Everyday skills: CPR'); expect(titleOf('life.say.no')).toBe('Speaking and people: saying no'); expect(titleOf('geo.rivers')).toBe('Geography: rivers'); expect(titleOf('hist.cold-war')).toBe('History: the Cold War'); expect(titleOf('eng.print')).toBe('Engineering: 3D prints'); expect(titleOf('sat.main')).toBe('SAT: the main idea'); expect(titleOf('it.false-friends')).toBe('Italian: false friends'); expect(titleOf('map.us-south')).toBe('Maps and flags: US South'); expect(titleOf('map.west-africa')).toBe('Maps and flags: West Africa'); expect(titleOf('map.flag-bands')).toBe('Maps and flags: flags in bands'); expect(titleOf('earth.dew')).toBe('Earth and space: the dew point'); expect(titleOf('earth.deep-time')).toBe('Earth and space: deep time'); expect(titlePlain('cs.java.cast')).toBeUndefined()
  })
  it('keep Spanish reading and Spanish apart, whose names start alike', () => {
    for (const { id } of LECTURA.skills) { expect(isSpanish(id)).toBe(false); expect(titleOf(id)).toMatch(/^Spanish reading: /) }
    for (const { id } of SPANISH) { expect(isPlain(id)).toBe(false); expect(titleOf(id)).toMatch(/^Spanish: /) }
    expect(titleOf('es.r.little-words')).toBe('Spanish reading: little words'); expect(isFluency('es.r.gist')).toBe(false)
  })
})

describe('a lesson', () => {
  it('asks five to seven in three kinds or more, the same each time for its name, and nothing twice', () => {
    for (const x of EVERY) for (const s of x.bank.skills) for (const name of ['x', 'y', 'z']) {
      const asks = x.cat.lessonAsks(s.id, name)
      expect(asks).toEqual(x.cat.lessonAsks(s.id, name)); expect(asks.length, s.id).toBeGreaterThanOrEqual(5); expect(asks.length, s.id).toBeLessThanOrEqual(7)
      expect(new Set(asks.map((a) => a.kind)).size, s.id).toBeGreaterThanOrEqual(3)
      expect(new Set(asks.map((a) => JSON.stringify(x.course.face(x.bank.problem(a.skill, a.kind, a.seed))))).size, `${s.id} ${name}`).toBe(asks.length)
      expect(asks.some((a) => ([] as string[]).concat(x.course.whole as string[]).includes(a.kind)), s.id).toBe(true)
    }
  }, 60_000)
  it('makes the card when it goes well, and the skill is known once it’s right on a later day', () => {
    for (const x of EVERY) {
      const w = new World(x), [A, B] = x.bank.skills.map((s) => s.id), end = w.learn(A)
      expect(cleanCount(end)).toBe(askedCount(end)); expect(standing(w.d, A)).toBe('learning'); expect(x.cat.nextLesson(w.d)!.id).toBe(B)
      w.clock = T0 + 40 * DAY
      expect(x.cat.due(w.d, w.today)).toEqual([A])
      w.play(x.sit.startPractice(w.d, w.today, 'p')!)
      expect(standing(w.d, A)).toBe('known')
    }
  }, 60_000)
  it('that goes badly asks the missed ones again, and is back the next day', () => {
    for (const x of EVERY) {
      const w = new World(x), A = x.bank.skills[0].id, end = w.learn(A, () => false)
      expect(end.asks.some((a) => a.how === 'again')).toBe(true); expect(x.cat.shaky(w.d, w.today)).toEqual([A])
      w.clock += DAY
      expect(x.cat.due(w.d, w.today)).toEqual([A])
    }
  }, 60_000)
})

describe('“I know this”', () => {
  it('is three questions, no pick out of four among them, and marks it known; one miss stops it with nothing against it', () => {
    for (const x of EVERY) for (const s of x.bank.skills) {
      const asks = x.cat.checkAsks(s.id, 'x')
      expect(asks).toHaveLength(CHECKS); expect(asks.every((a) => a.kind !== 'choose'), s.id).toBe(true)
      const w = new World(x); w.play(x.sit.startCheck(s.id, 'x')); expect(standing(w.d, s.id)).toBe('known')
      const v = new World(x), end = v.play(x.sit.startCheck(s.id, 'x'), () => false); expect(end.stopped).toBe(true); expect(standing(v.d, s.id)).toBe('new')
    }
  }, 60_000)
})

describe('tries', () => {
  it('something typed gets a second one; a pick shows the answer at once', () => {
    for (const x of EVERY) for (const s of x.bank.skills) for (const k of x.course.kindsOf(s)) {
      const y = x.sit.check(x.sit.typing(on(x, s.id, k, 3), wrongTo(x, on(x, s.id, k, 3))), TOOK)
      expect(y.now.done, `${s.id} ${k}`).toBe(TYPED.includes(k) ? null : 'shown')
    }
  })
  it('a second hex try that starts with the same digit is a new answer', () => {
    const x = PAGES.computers, id = 'cs.how.hex'
    let seen = 0
    for (let seed = 0; seed < 400; seed++) {
      const s = on(x, id, 'word', seed), key = x.sit.problemNow(s).words[0]
      if (!/^\dF$/.test(key)) continue
      seen++
      const once = x.sit.check(x.sit.typing(s, { typed: `${key[0]}E`, picks: [] }), TOOK)
      expect(once.now.misses).toBe(1); expect(x.sit.check(x.sit.typing(once, { typed: key, picks: [] }), TOOK).now.done).toBe('right')
      // The same one again, typed another way, costs nothing.
      expect(x.sit.check(x.sit.typing(once, { typed: `0x${key[0]}e`, picks: [] }), TOOK)).toMatchObject({ now: { misses: 1, done: null } })
    }
    expect(seen).toBeGreaterThan(0)
  })
  it('a picked answer carries the chance of a guess, and a typed one doesn’t', () => {
    const x = PAGES.money, w = new World(x)
    for (const s of x.bank.skills.slice(0, 6)) w.learn(s.id)
    const all = w.events.filter((e) => e.k === 'at') as unknown as { tier: number; c?: number }[]
    for (const e of all) if (e.tier === 1) expect(e.c).toBe(1 / 4); else if (e.tier === 5 || e.tier === 6 || e.tier >= 7) expect(e.c).toBeUndefined()
  })
})

describe('how sure', () => {
  const x = PAGES.thinking, ID = 'logic.sure'
  /** Answers one true-or-false question, right or not, at that much sureness. */
  const say = (w: World, sure: number, right: boolean, seed: number) => {
    const s = on(x, ID, 'sure', seed), p = x.sit.problemNow(s), pick = p.options.findIndex((o) => o.right === right)
    x.sit.next(x.sit.check(x.sit.typing(s, { typed: '', picks: [pick], sure }), TOOK), w.d, w.today).events.slice(0, 1).forEach((ev) => w.record({ ...ev, g: null } as NewEv))
  }
  it('needs both a pick and a number, and logs the number as its step', () => {
    const s = on(x, ID, 'sure', 0), p = x.sit.problemNow(s)
    expect(x.course.ready(p, { typed: '', picks: [0] })).toBe(false); expect(x.course.ready(p, { typed: '', picks: [0], sure: 70 })).toBe(true); expect(x.course.fits(p, { typed: '', picks: [0], sure: 65 })).toBe(false)
    const w = new World(x)
    SURE.forEach((n, i) => say(w, n, true, i))
    expect(w.events.map((e) => (e as { tier: number }).tier)).toEqual(SURE.map((_, i) => SURE_TIER + i))
  })
  it('isn’t kept by “Show me”, whatever was pressed first', () => {
    for (const answer of [{ typed: '', picks: [] }, { typed: '', picks: [0], sure: 90 }, { typed: '', picks: [1], sure: 50 }]) {
      const w = new World(x), shown = x.sit.showMe(x.sit.typing(on(x, ID, 'sure', 2), answer), TOOK)
      x.sit.next(shown, w.d, w.today).events.forEach((ev) => w.record(ev))
      const e = w.events[0] as unknown as { tier: number; resp: string }
      expect(e.tier).toBe(x.course.tier.sure); expect(e.resp).not.toMatch(/%|undefined/); expect(sureness(w.d).every((g) => g.n === 0)).toBe(true)
    }
  })
  it('says how often they were right only once a group has enough answers, in one plain line each', () => {
    const w = new World(x)
    for (let i = 0; i < ENOUGH - 1; i++) say(w, i % 2 ? 90 : 99, i % 5 !== 0, i)
    expect(sureLines(w.d)).toEqual([]); expect(sureness(w.d).at(-1)).toMatchObject({ n: 19, right: 15 })
    say(w, 90, true, 50)
    for (let i = 0; i < 5; i++) say(w, 60, false, i)
    expect(sureLines(w.d)).toEqual(['When you said 90% or 99%, you were right 16 times out of 20.'])
    const v = new World(x)
    for (let i = 0; i < ENOUGH; i++) say(v, 90, i === 0, i)
    expect(sureLines(v.d)).toEqual(['When you said 90% or 99%, you were right 1 time out of 20.'])
  })
})

describe('leaving and coming back', () => {
  const store = () => { const m = new Map<string, string>(); return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k) } }
  it('picks up mid-question on each page apart from the others, and takes nothing that doesn’t fit', () => {
    const s0 = store()
    expect(new Set(EVERY.map((x) => x.sit.KEY)).size).toBe(18)
    for (const x of EVERY) {
      const A = x.bank.skills[0].id, s = x.sit.next(solve(x, x.sit.startLesson(A, 'x')), empty(), 1).s
      x.sit.keep(s0, s); expect(x.sit.resume(s0, A)).toEqual(s); expect(x.sit.halfDone(s0)).toEqual([A])
      for (const bad of ['', '[]', JSON.stringify({ [A]: { s, versions: { [A]: 99 } } }), JSON.stringify({ [A]: { s: { ...s, now: { ...s.now, answer: { typed: '', picks: [99] } } }, versions: { [A]: 1 } } })]) { s0.setItem(x.sit.KEY, bad); expect(x.sit.resume(s0, A), bad).toBeNull() }
    }
  })
})

describe('the rest of the app', () => {
  it('plans the same day, with the same pace, whatever was done here', () => {
    for (const x of EVERY) {
      const w = new World(x)
      w.record({ k: 'mk', skill: 'mm.a1', mark: 'placed' })
      w.record({ k: 'at', skill: 'mm.a1', gen: 'mm.a1@1', seed: 1, tier: 1, prompt: '1 + 1', ans: '2', resp: '2', ok: true, ms: 900, b: -1, g: 3, vis: true, blk: 'practice', inp: 'pad' })
      const plain = w.d, key = sessionKey(plain), later = w.today + 4
      const planned = (d: Derived) => planDay({ d, now: new Date(T0 + 4 * DAY), len: 20, light: false, paused: false, math: true, english: true, words: true, spelling: true, trivia: true }, rng('p'))
      const before = planned(plain)
      w.learn(x.bank.skills[0].id); w.learn(x.bank.skills[1].id, () => false); w.play(x.sit.startPractice(w.d, w.today, 'x')!, () => false)
      expect(sessionKey(w.d)).toBe(key); expect(gapDays(w.d, later)).toBe(gapDays(plain, later))
      expect(planned(w.d).blocks).toEqual(before.blocks); expect(planned(w.d).line).toBe(before.line)
      const others = (d: Derived) => [Object.entries(d.cards), Object.entries(d.skills), Object.entries(d.marks)].map((y) => y.filter(([id]) => !isPlain(id)))
      expect(others(w.d)).toEqual(others(plain))
    }
  })
})
