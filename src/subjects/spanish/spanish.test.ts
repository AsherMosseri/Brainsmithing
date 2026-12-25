// Spanish's page without the page: what a lesson asks, what a try costs here,
// what the log keeps, and that no plan or other subject notices. The rules it
// shares with Java are tested there (subjects/java/java.test.ts).

import { beforeAll, describe, expect, it } from 'vitest'
import { studyDay } from '../../engine/day.ts'
import { empty, FOLD_VERSION, fold, type Derived } from '../../engine/fold.ts'
import { createSchedulers, type Schedulers } from '../../engine/fsrs.ts'
import { rng } from '../../engine/rng.ts'
import { groupOf, isFluency, isGraphPlaced } from '../../engine/subjects.ts'
import { problem, SKILLS } from '../../gen/spanish/index.ts'
import { keyAnswer } from '../../gen/spanish/make.ts'
import { SPANISH, titleSpanish } from '../../gen/spanish/spanish.ts'
import type { NewEv, Stored } from '../../sync/events.ts'
import { eventId, nextTime } from '../../sync/ids.ts'
import { GRAPH } from '../graph.ts'
import { titleOf } from '../items.ts'
import { CHECKS, clean, standing } from '../lessons/catalog.ts'
import { askedCount, cleanCount, type Took } from '../lessons/sitting.ts'
import { gapDays, planDay } from '../mental/plan.ts'
import { sessionKey } from '../mental/runner.ts'
import { SPANISH_COURSE, spanishCatalog as cat, spanishSittings as sit, type Sitting } from './course.ts'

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
  next(s: Sitting): Sitting { const to = sit.next(s, this.d, this.today), [at] = to.events.map((ev) => this.record(ev)); if (to.fix) this.record({ k: 'fx', ref: at.id, fix: to.fix }); return to.s }
  play(s: Sitting, right: (s: Sitting) => boolean = () => true): Sitting {
    for (let i = 0; !s.over; i++) { expect(i).toBeLessThan(40); s = this.next(right(s) ? solved(s) : missed(s)) }
    return s
  }
  learn(id: string) { this.record({ k: 'mk', skill: id, mark: 'started' }); return this.play(sit.startLesson(id, `l${id}`)) }
  answers() { return this.events.filter((e) => e.k === 'at') }
}
const solved = (s: Sitting): Sitting => sit.check(sit.typing(s, keyAnswer(sit.problemNow(s))), TOOK)
/** Plainly wrong, in the shape of the question. */
const wrong = (s: Sitting): Sitting => {
  const p = sit.problemNow(s)
  return sit.typing(s, p.kind === 'means' ? { typed: '', pick: p.choices.findIndex((c) => c !== p.key) } : p.kind === 'order' ? { typed: '', order: p.words.map((_, i) => i) } : { typed: 'zzz qqq xxx' })
}
const missed = (s: Sitting): Sitting => { const x = sit.check(wrong(s), TOOK); expect(x.now.done, sit.problemNow(s).key).toBe('shown'); return x }
/** A lesson standing on a sentence to say. */
const at = (id: string, en: string): Sitting => { const s = sit.startLesson(id, 'x'); for (let seed = 0; seed < 200; seed++) if (problem(id, 'say', seed).en.startsWith(en)) return { ...s, asks: [{ skill: id, kind: 'say', seed, how: 'lesson' }], at: 0, now: { ...s.now, answer: { typed: '' } } }; throw new Error(en) }
const type = (s: Sitting, typed: string) => sit.check(sit.typing(s, { typed }), TOOK)

describe('the skills in the log', () => {
  it('sit where languages always had a place, and change nothing about how a log is read', () => {
    for (const s of SKILLS) { expect(s.id.startsWith(SPANISH)).toBe(true); expect(groupOf(s.id)).toBe('core'); expect(isFluency(s.id)).toBe(false) }
    expect(isGraphPlaced('es')).toBe(false); expect(FOLD_VERSION).toBe(14)
    expect(titleOf('es.g.two-pasts')).toBe('Spanish: two pasts'); expect(titleSpanish('mm.a1')).toBeUndefined()
  })
})

describe('a lesson', () => {
  it('climbs to two whole sentences, asks five or six, the same each time for its name, and no sentence twice', () => {
    for (const s of SKILLS) for (const name of ['x', 'y', 'z']) {
      const asks = cat.lessonAsks(s.id, name)
      expect(asks).toEqual(cat.lessonAsks(s.id, name))
      expect(asks.length, s.id).toBeGreaterThanOrEqual(5); expect(asks.length, s.id).toBeLessThanOrEqual(6)
      expect(asks.slice(-2).map((a) => a.kind), s.id).toEqual(['say', 'say'])
      expect(new Set(asks.map((a) => problem(a.skill, a.kind, a.seed).whole)).size, `${s.id} ${name}`).toBe(asks.length)
    }
  }, 60_000)
  it('makes the skill’s card when it goes well, and it’s known once it’s right on a later day', () => {
    const w = new World(), end = w.learn(A)
    expect(cleanCount(end)).toBe(askedCount(end)); expect(standing(w.d, A)).toBe('learning'); expect(cat.nextLesson(w.d)!.id).toBe(B)
    expect(w.answers().filter((e) => e.k === 'at' && e.g !== null)).toHaveLength(1)
    w.clock = T0 + 40 * DAY
    expect(cat.due(w.d, w.today)).toEqual([A])
    w.play(sit.startPractice(w.d, w.today, 'p')!)
    expect(standing(w.d, A)).toBe('known')
  })
  it('asks a missed one again at the end, with another sentence', () => {
    for (const s of SKILLS) {
      let st: Sitting = sit.startLesson(s.id, 'x')
      while (!st.over) st = sit.next(st.asks[st.at].how === 'lesson' ? sit.showMe(st, TOOK) : solved(st), empty(), 1).s
      const faces = st.asks.map((a) => `${a.kind} ${problem(a.skill, a.kind, a.seed).whole}`)
      expect(new Set(faces).size, s.id).toBe(faces.length); expect(st.asks.some((a) => a.how === 'again')).toBe(true)
    }
  }, 60_000)
  it('that goes badly is back the next day', () => {
    const w = new World()
    w.record({ k: 'mk', skill: A, mark: 'started' })
    w.play(sit.startLesson(A, 'x'), () => false)
    expect(cat.shaky(w.d, w.today)).toEqual([A])
    w.clock += DAY
    expect(cat.due(w.d, w.today)).toEqual([A])
  })
})

describe('“I know this”', () => {
  it('is three to type, no sentence twice, and marks it known', () => {
    for (const s of SKILLS) for (const name of ['x', 'y']) { const asks = cat.checkAsks(s.id, name); expect(asks).toHaveLength(CHECKS); expect(asks.every((a) => a.kind !== 'means' && a.kind !== 'order')).toBe(true); expect(new Set(asks.map((a) => problem(a.skill, a.kind, a.seed).whole)).size, s.id).toBe(CHECKS) }
    const w = new World()
    w.play(sit.startCheck(A, 'x'))
    expect(standing(w.d, A)).toBe('known')
    const v = new World(), end = v.play(sit.startCheck(A, 'x'), () => false)
    expect(end).toMatchObject({ over: true, stopped: true, at: 0 }); expect(standing(v.d, A)).toBe('new')
  }, 60_000)
})

describe('tries', () => {
  it('a miss shows the answer at once, with what differs marked', () => {
    const s = type(at('es.g.preterite', 'I talked with'), 'Ayer hablo con mi maestro')
    expect(s.now).toMatchObject({ misses: 1, done: 'shown' }); expect(s.now.near).toBeUndefined()
    expect(s.now.said!.diff!.typed.filter(([, off]) => off).map(([w]) => w)).toEqual(['hablo']); expect(s.now.said!.diff!.right.filter(([, off]) => off).map(([w]) => w)).toEqual(['hablé'])
    expect(sit.comesBack(s)).toBe(true)
  })
  it('a missing accent is right with a note, unless it makes another word', () => {
    const s = type(at('es.g.present', 'My sister works'), 'mi hermana trabaja los sabados')
    expect(s.now).toMatchObject({ misses: 0, done: 'right' }); expect(s.now.printed.join(' ')).toContain('sábados')
    expect(clean(sit.next(s, empty(), 1).s.went[0])).toBe(true)
    expect(type(at('es.g.preterite', 'Who won'), '¿Quién gano el partido?').now.done).toBe('shown')
  })
  it('one the page doesn’t know shows a model and costs nothing the first time; the next one counts', () => {
    let s = type(at('es.g.yo', 'I put my phone'), 'guardo mi celular en mi bolsa')
    expect(s.now).toMatchObject({ misses: 0, done: null, slipped: true, model: true }); expect(s.now.said!.v).toBe('unsure'); expect(s.now.said!.say[0]).toContain('Pongo')
    const right = solved(s)
    expect(right.now).toMatchObject({ misses: 0, done: 'right' }); expect(sit.comesBack(right)).toBe(false)
    s = type(s, 'guardo mi celular en mi maleta')
    expect(s.now).toMatchObject({ misses: 1, done: 'shown' })
  })
  it('“I was right” about one the page doesn’t know ends it, right, and the log says so', () => {
    const w = new World()
    w.learn('es.g.yo'); w.clock = T0 + 40 * DAY
    const base = at('es.g.yo', 'I put my phone'), s = sit.claimed(type({ ...base, mode: 'practice', skill: null, asks: [{ ...base.asks[0], how: 'review' }] }, 'guardo mi celular en mi bolsa'), TOOK)
    expect(s.now).toMatchObject({ done: 'right', fix: 'right' }); expect(sit.comesBack(s)).toBe(false)
    w.next(s)
    expect(w.answers().at(-1)).toMatchObject({ ok: true, g: 3, resp: 'guardo mi celular en mi bolsa' }); expect(w.events.at(-1)).toMatchObject({ k: 'fx', fix: 'right' })
    expect(sit.claimed(base, TOOK)).toBe(base)
  })
  it('grades a due one: Good alone, Hard with a model or a hint, Hard when only the rest was off, Again when its point was missed', () => {
    const grade = (id: string, en: string, how: (s: Sitting) => Sitting) => {
      const w = new World()
      w.learn(id); w.clock = T0 + 40 * DAY
      const base = at(id, en)
      w.next(how({ ...base, mode: 'practice', skill: null, asks: [{ ...base.asks[0], how: 'review' }] }))
      return w.answers().at(-1)
    }
    const P = ['es.g.preterite', 'We ate at'] as const
    expect(grade(...P, solved)).toMatchObject({ g: 3, ok: true, blk: 'review' })
    expect(grade(...P, (s) => solved(sit.hint(s)))).toMatchObject({ g: 2, ok: true, hint: true })
    expect(grade(...P, (s) => solved(type(s, 'cenamos en el restaurante de mi tía')))).toMatchObject({ g: 2, ok: true })
    expect(grade(...P, (s) => type(s, 'comimos en la casa de mis tía'))).toMatchObject({ g: 2, ok: false })
    expect(grade(...P, (s) => type(s, 'comemos en la casa de mi tía'))).toMatchObject({ g: 1, ok: false })
    expect(grade(...P, (s) => sit.showMe(s, TOOK))).toMatchObject({ g: 1, ok: false })
  })
  it('a typing slip is let go once, and the same answer twice is one try', () => {
    let s = type(at('es.g.have-to', 'My sister has to'), 'Mi hermana tiene que trabjar mañana')
    expect(s.now).toMatchObject({ misses: 0, done: null, slipped: true }); expect(s.now.said!.v).toBe('slip')
    expect(sit.check(s, TOOK)).toBe(s)
    s = type(s, 'Mi hermana tiene que trabajer mañana')
    expect(s.now).toMatchObject({ misses: 1, done: 'shown' })
  })
  it('need something typed, every word placed, a choice made, or the sentence changed', () => {
    for (const kind of ['means', 'form', 'order', 'change', 'fix', 'say'] as const) {
      const p = problem('es.g.preterite', kind, 0)
      expect(sit.ready(p, SPANISH_COURSE.blank(p)), kind).toBe(false); expect(sit.ready(p, keyAnswer(p)), kind).toBe(true)
    }
    const f = problem('es.g.preterite', 'fix', 0)
    expect(sit.ready(f, { typed: f.shown.toUpperCase() })).toBe(false)
  })
})

describe('leaving and coming back', () => {
  const store = () => { const m = new Map<string, string>(); return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k) } }
  it('picks up mid-question, apart from Java’s, and takes nothing that doesn’t fit', () => {
    const s0 = store(), s = sit.typing(sit.next(solved(sit.startLesson(A, 'x')), empty(), 1).s, { typed: 'a medias' })
    sit.keep(s0, s)
    expect(sit.KEY).toBe('spanish.sittings'); expect(sit.resume(s0, A)).toEqual(s); expect(sit.halfDone(s0)).toEqual([A])
    for (const bad of ['', '[]', '{"check":1}', JSON.stringify({ [A]: { s, versions: { [A]: 99 } } }), JSON.stringify({ [A]: { s: { ...s, now: { ...s.now, answer: {} } }, versions: { [A]: 1 } } })]) { s0.setItem(sit.KEY, bad); expect(sit.resume(s0, A), bad).toBeNull() }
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
    w.learn(A); w.play(sit.startPractice(w.d, w.today, 'x')!, () => false)
    expect(sessionKey(w.d)).toBe(key); expect(gapDays(w.d, later)).toBe(gapDays(plain, later))
    expect(planned(w.d).blocks).toEqual(before.blocks); expect(planned(w.d).line).toBe(before.line)
    const others = (d: Derived) => [Object.entries(d.cards), Object.entries(d.skills), Object.entries(d.marks)].map((x) => x.filter(([id]) => !id.startsWith(SPANISH)))
    expect(others(w.d)).toEqual(others(plain))
  })
})
