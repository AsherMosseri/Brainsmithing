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
import { askedCount, cleanCount, isWaiting, placeOf, type Took } from '../lessons/sitting.ts'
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
const missed = (s: Sitting): Sitting => { const y = sit.check(wrong(s), TOOK), x = isWaiting(y) ? sit.own(y, false, TOOK) : y.now.done === 'shown' ? y : sit.showMe(s, TOOK); expect(x.now.done, sit.problemNow(s).key).toBe('shown'); return x }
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
  it('sets aside one that may be right, with no model to copy, and asks another in its place', () => {
    const w = new World()
    let s = type(sit.startCheck('es.g.yo', 'x'), 'algo que nadie sabe leer')
    expect(s.now).toMatchObject({ done: 'aside', said: null, misses: 0, printed: [] }); expect(sit.lastOne(s)).toBe(false)
    // Neither a yes nor the model typed out gets past it.
    expect(sit.own(s, true, TOOK)).toBe(s); expect(solved(s).now.done).toBe('aside')
    const was = sit.problemNow(s).whole
    s = w.next(s)
    expect(w.events).toEqual([]); expect(s.asks).toHaveLength(CHECKS + 1); expect(placeOf(s)).toEqual([1, CHECKS]); expect(s.asks.at(-1)).toMatchObject({ how: 'check', skill: 'es.g.yo' })
    expect(new Set(s.asks.map((a) => problem(a.skill, a.kind, a.seed).whole)).size).toBe(CHECKS + 1); expect(sit.problemNow(s).whole).not.toBe(was)
    s = w.play(s)
    expect(s.stopped).toBeUndefined(); expect(standing(w.d, 'es.g.yo')).toBe('known'); expect(w.answers()).toHaveLength(CHECKS)
  })
  it('is never known by answers the page can’t tell about, and stops after a few, with nothing against it', () => {
    for (const k of SKILLS) {
      const w = new World()
      let s = sit.startCheck(k.id, 'x'), n = 0
      // In a gap, words that aren't the verb it's after are only said to be that: it's filled in right here.
      while (!s.over) { const x = type(s, 'algo que nadie sabe leer'); if (x.now.done === 'aside') n++; s = w.next(x.now.done ? x : solved(x)); expect(s.went.length).toBeLessThan(10) }
      expect(s.stopped, k.id).toBe(true); expect(n).toBe(CHECKS + 1); expect(w.events.filter((e) => e.k !== 'at' || !e.ok || e.g !== null), k.id).toEqual([])
      expect(s.asks.every((a) => a.kind !== 'means' && a.kind !== 'order'), k.id).toBe(true); expect(new Set(s.asks.map((a) => problem(a.skill, a.kind, a.seed).whole)).size, k.id).toBe(s.asks.length)
    }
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
  it('one that may be right shows a model and waits for a yes or a no, every time, and the page never counts it itself', () => {
    const s = type(at('es.g.yo', 'I put my phone'), 'guardo mi celular en mi bolsa')
    expect(s.now).toMatchObject({ misses: 0, done: null }); expect(isWaiting(s)).toBe(true)
    expect(s.now.said!.v).toBe('unsure'); expect(s.now.said!.diff!.right.map(([w]) => w).join(' ')).toContain('Pongo mi celular'); expect(s.now.said!.diff!.typed.some(([, off]) => off)).toBe(true)
    // Nothing else moves it: not typing the model out, not another check, a hint, or "Show me".
    for (const x of [sit.typing(s, keyAnswer(sit.problemNow(s))), sit.check(s, TOOK), sit.hint(s), sit.showMe(s, TOOK)]) expect(x).toBe(s)
    const yes = sit.own(s, true, TOOK), no = sit.own(s, false, TOOK)
    expect(yes.now).toMatchObject({ misses: 0, done: 'right' }); expect(sit.comesBack(yes)).toBe(false)
    expect(no.now).toMatchObject({ misses: 1, done: 'shown' }); expect(no.now.said).toMatchObject({ v: 'miss', diff: s.now.said!.diff }); expect(sit.comesBack(no)).toBe(true)
    expect(sit.own(yes, false, TOOK)).toBe(yes); const fresh = at('es.g.yo', 'I put my phone'); expect(sit.own(fresh, true, TOOK)).toBe(fresh)
    // After a slip was let go, one that may be right still isn't the page's to count.
    const slip = type(at('es.g.have-to', 'My sister has to'), 'Mi hermana tiene que trabjar mañana'), then = type(slip, 'Mi hermana trabaja mañana sin falta')
    expect(slip.now.slipped).toBe(true); expect(then.now).toMatchObject({ misses: 0, done: null }); expect(isWaiting(then)).toBe(true)
  })
  it('a lesson isn’t gone well on a yes alone: one sentence has to be written that the page knows', () => {
    const w = new World()
    w.record({ k: 'mk', skill: 'es.g.yo', mark: 'started' })
    let s = sit.startLesson('es.g.yo', 'x')
    while (!s.over) { const p = sit.problemNow(s); s = w.next(p.kind === 'say' ? sit.own(type(s, 'algo que nadie sabe leer'), true, TOOK) : solved(s)) }
    expect(cleanCount(s)).toBe(askedCount(s)); expect(w.answers().at(-1)).toMatchObject({ g: 1, hint: true })
  })
  it('a choice carries the chance of a guess in the log, and nothing else does', () => {
    const w = new World(); for (const s of SKILLS.slice(0, 16)) w.learn(s.id)
    const all = w.answers().map((e) => e as { tier: number; c?: number })
    const means = all.filter((e) => e.tier === 1)
    expect(means.length).toBeGreaterThan(3); for (const e of means) expect([1 / 2, 1 / 3]).toContain(e.c)
    expect(all.filter((e) => e.tier !== 1 && e.c !== undefined)).toEqual([])
  })
  it('grades a due one: Good alone, Hard with a hint or by their own word, Hard when only the rest was off, Again when its point was missed', () => {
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
    expect(grade(...P, (s) => sit.own(type(s, 'cenamos en el restaurante de mi tía'), true, TOOK))).toMatchObject({ g: 2, ok: true, hint: true, resp: 'cenamos en el restaurante de mi tía' })
    expect(grade(...P, (s) => sit.own(type(s, 'cenamos en el restaurante de mi tía'), false, TOOK))).toMatchObject({ g: 1, ok: false })
    expect(grade(...P, (s) => type(s, 'comimos en la casa de mis tía'))).toMatchObject({ g: 2, ok: false })
    expect(grade(...P, (s) => type(s, 'comemos en la casa de mi tía'))).toMatchObject({ g: 1, ok: false })
    expect(grade(...P, (s) => sit.showMe(s, TOOK))).toMatchObject({ g: 1, ok: false })
  })
  it('a typing slip is let go once, and the same answer twice is one try', () => {
    let s = type(at('es.g.have-to', 'My sister has to'), 'Mi hermana tiene que trabjar mañana')
    expect(s.now).toMatchObject({ misses: 0, done: null, slipped: true }); expect(s.now.said!.v).toBe('slip')
    expect(sit.check(s, TOOK)).toBe(s)
    // Nor is it another answer for a space, a period or a capital more.
    for (const same of ['mi hermana tiene que trabjar mañana', ' Mi hermana tiene que trabjar mañana. ', 'Mi hermana tiene  que trabjar mañana 🙂']) { const x = type(s, same); expect(x.now.misses, same).toBe(0); expect(x.now.said, same).toEqual(s.now.said) }
    s = type(s, 'Mi hermana tiene que trabajer mañana')
    expect(s.now).toMatchObject({ misses: 1, done: 'shown' })
  })
  it('need something typed, every word placed, a choice made, or the sentence changed', () => {
    for (const kind of ['means', 'form', 'order', 'change', 'fix', 'say'] as const) {
      const p = problem('es.g.preterite', kind, 0)
      expect(sit.ready(p, SPANISH_COURSE.blank(p)), kind).toBe(false); expect(sit.ready(p, keyAnswer(p)), kind).toBe(true)
    }
    const f = problem('es.g.preterite', 'fix', 0), y = problem('es.g.preterite', 'say', 0)
    for (const nothing of ['', ' ', '.', '¿?', '…', '🙂', '\u200b', '-']) expect(sit.ready(y, { typed: nothing }), nothing).toBe(false)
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
