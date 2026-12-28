import 'fake-indexeddb/auto'
import { IDBFactory } from 'fake-indexeddb'
import { beforeAll, describe, expect, it } from 'vitest'
import { createSchedulers } from '../../engine/fsrs.ts'
import { rng } from '../../engine/rng.ts'
import { loadHalf, shelfOf } from '../../gen/sat/sets/index.ts'
import { askItem, HALVES, SHARE, TEN, type Area, type Half, type Question } from '../../gen/sat/sets/kit.ts'
import { valueText } from '../../gen/sat/sets/typed.ts'
import { openLocal } from '../../sync/local.ts'
import { EventStore } from '../../sync/store.ts'
import { GRAPH } from '../graph.ts'
import { answer, answered, areasOf, begin, BLANK, cameOf, drop, eventsOf, finish, goTo, hold, later, load, MIX, paceLine, pickSet, questionsOf, showTime, spent, stepAfter, stepKey, stepOf, timeOf, toGoOver, type Sat, type Step } from './sets.ts'

beforeAll(async () => { await loadHalf('words'); await loadHalf('math') })
const NEW = { items: {}, cards: {} }
const set = (half: Half, n: number, step: Step = 1, d: Parameters<typeof pickSet>[4] = NEW): Question[] => pickSet(shelfOf(half), half, step, `s${n}`, d)
const fresh = (half: Half, n = 1): { s: Sat; qs: Question[] } => { const qs = set(half, n); return { s: begin(half, 1, `s${n}`, qs, false), qs } }
const right = (q: Question): string => (q.typed ? valueText(q.typed.value).split(', or ')[0] : q.options.find((o) => o.right)!.text)
const wrong = (q: Question): string => (q.typed ? '123456.5' : q.options.find((o) => !o.right)!.text)
/** The first `n` right, and the rest wrong. */
const done = (half: Half, n: number): { s: Sat; qs: Question[] } => { const { s, qs } = fresh(half); return { s: { ...s, given: qs.map((q, i) => (i < n ? right(q) : wrong(q))) }, qs } }
const shop = () => { const m = new Map<string, string>(); return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => { m.set(k, v) } } }
const newStore = async () => EventStore.open({ local: await openLocal('a', new IDBFactory()), sch: await createSchedulers(), graph: GRAPH, random: rng('sets').next })

describe('which ten', () => {
  it('gives each part of the test its share, over many sets', () => {
    for (const half of HALVES) {
      const n = new Map<Area, number>(), r = rng('share')
      for (let i = 0; i < 2000; i++) { const all = areasOf(half, r); expect(all).toHaveLength(TEN); for (const a of all) n.set(a, (n.get(a) ?? 0) + 1) }
      for (const [a, share] of SHARE[half]) expect(Math.abs((n.get(a) ?? 0) / 200 - share), a).toBeLessThan(1.5)
    }
  })
  it('never asks a thing twice, or two on one text, and a quarter of math is typed', () => {
    for (const half of HALVES) for (let i = 0; i < 150; i++) {
      const qs = set(half, i, (i % 4) as Step), typed = qs.filter((q) => q.typed).length, texts = qs.map((q) => shelfOf(half).byFrom.get(q.from)!.of).filter(Boolean)
      expect(qs).toHaveLength(TEN); expect(new Set(qs.map((q) => q.from.replace(/\.(?:pick|picks|types)$|-pick$/, ''))).size).toBe(TEN); expect(new Set(texts).size).toBe(texts.length)
      if (half === 'words') expect(typed).toBe(0); else { expect(typed).toBeGreaterThanOrEqual(2); expect(typed).toBeLessThanOrEqual(3) }
    }
  })
  it('spreads over the lessons: seven of them or more in a set', () => {
    for (const half of HALVES) { let all = 0; for (let i = 0; i < 100; i++) all += new Set(set(half, i).map((q) => q.lesson)).size; expect(all / 100, half).toBeGreaterThan(6.5) }
  })
  it('leans to the middle and the upper end, more so a step up', () => {
    const mean = (half: Half, step: Step) => { let t = 0; for (let i = 0; i < 80; i++) for (const q of set(half, i, step)) t += q.level; return t / 800 }
    for (const half of HALVES) { const all = ([0, 1, 2, 3] as const).map((s) => mean(half, s)); for (let i = 1; i < 4; i++) expect(all[i], `${half} ${i}`).toBeGreaterThan(all[i - 1]); expect(all[1]).toBeGreaterThan(2.1); expect(all[3]).toBeGreaterThan(2.7) }
    for (const m of Object.values(MIX)) expect(m[0] + m[1] + m[2]).toBe(TEN)
  })
  it('goes from easy to hard in math, and part by part in reading and writing', () => {
    for (let i = 0; i < 60; i++) {
      const math = set('math', i).map((q) => q.level); expect(math).toEqual([...math].sort())
      const words = set('words', i), order = SHARE.words.map(([a]) => a), at = words.map((q) => order.indexOf(q.area)); expect(at).toEqual([...at].sort())
      const rules = words.filter((q) => q.area === 'rules').map((q) => q.level); expect(rules).toEqual([...rules].sort())
      for (const a of ['craft', 'ideas', 'shape']) { const l = words.filter((q) => q.area === a).map((q) => q.lesson); expect(l.filter((x, k) => x !== l[k - 1]).length, l.join()).toBe(new Set(l).size) }
    }
  })
  it('leaves what’s been met for last', () => {
    // Nine sets in a row, each of which remembers the ones before.
    const items: Record<string, { n: number; wrong: number; p: number }> = {}, had = new Set<string>(); let again = 0
    for (let i = 0; i < 9; i++) for (const q of set('words', 500 + i, 2, { items, cards: {} })) { const k = `${q.gen}:${q.level}`; if (had.has(k)) again++; had.add(k); items[k] = { n: 1, wrong: 0, p: 0.5 } }
    expect(again).toBeLessThanOrEqual(2)
  })
})

describe('a set while it’s going', () => {
  it('can be answered in any order, and changed', () => {
    let { s, qs } = fresh('math')
    s = goTo(s, 6); s = answer(s, 'a'); s = answer(s, 'b'); s = later(s); s = goTo(s, 0); s = answer(s, ' ')
    expect(s.given[6]).toBe('b'); expect(s.back[6]).toBe(true); expect(answered(s)).toBe(1); s = later(goTo(s, 6)); expect(s.back.some(Boolean)).toBe(false)
    expect(goTo(s, -1).at).toBe(0); expect(goTo(s, 99).at).toBe(TEN); expect(qs).toHaveLength(TEN); qs = []
  })
  it('counts the time each question was up, and none on the list', () => {
    let { s } = fresh('math')
    s = spent(s, 1000.4, false); s = spent(goTo(s, 3), 500, true); s = spent(goTo(s, TEN), 9999, false)
    expect(timeOf(s)).toBe(1500); expect(s.away.map(Number).join('')).toBe('0001000000')
    expect(paceLine({ ...s, ms: s.ms.map(() => 84_000) })).toBe('It took about 14 minutes. The test gives about 16 for ten like these.'); expect(paceLine({ ...s, ms: s.ms.map(() => 0), half: 'words' })).toBe('It took under a minute. The test gives about 12 for ten like these.')
  })
  it('is the same ten after a reload, and stays apart from the other half’s', () => {
    const box = shop()
    for (const half of HALVES) { const { s, qs } = fresh(half), was = later(answer(goTo(s, 4), right(qs[4]))); expect(hold(box, was)).toBe(true); expect(load(box).going[half]).toEqual(was) }
    for (const half of HALVES) { const kept = load(box).going[half]!; expect(questionsOf(kept, shelfOf(half))).toEqual(fresh(half).qs) }
    const { s } = done('math', 7); finish(box, s); expect(load(box).going.math).toBeUndefined(); expect(load(box).last.math).toEqual(s); expect(load(box).going.words).toBeDefined()
    showTime(box, true); expect(load(box).clock).toBe(true); expect(load(box).last.math).toEqual(s); hold(box, s); expect(load(box).clock).toBe(true)
    drop(box, 'last', 'math'); expect(load(box).last.math).toBeUndefined(); expect(load(box).going.math).toEqual(s)
  })
  it('is dropped, not guessed at, when it can’t be the same', () => {
    const { s } = fresh('math'), shelf = shelfOf('math')
    expect(questionsOf({ ...s, asks: [{ ...s.asks[0], from: 'new.gone' }, ...s.asks.slice(1)] }, shelf)).toBeNull()
    expect(questionsOf({ ...s, asks: [{ ...s.asks[0], gen: `${s.asks[0].gen}1` }, ...s.asks.slice(1)] }, shelf)).toBeNull()
    for (const bad of ['', 'x', 'null', '[]', '{"going":3}', '{"going":{"math":{}}}', JSON.stringify({ going: { math: { ...s, at: 11 }, words: s } }), JSON.stringify({ going: { math: { ...s, given: s.given.slice(1) } } })]) { const box = shop(); box.setItem('sat.sets', bad); expect(load(box), bad).toEqual({ going: {}, last: {}, clock: false }) }
    expect(hold(null, s)).toBe(false); expect(hold({ getItem: () => null, setItem: () => { throw new Error('full') } }, s)).toBe(false)
  })
})

describe('how it went', () => {
  it('says what each mistake was, and which lessons to go over', () => {
    for (const half of HALVES) {
      const { s, qs } = done(half, 6), came = qs.map((q, i) => cameOf(q, s.given[i]))
      expect(came.map((c) => c.right)).toEqual([...Array(6).fill(true), ...Array(4).fill(false)]); for (const [i, c] of came.entries()) if (!c.right && !qs[i].typed) expect(c.note).not.toBe('')
      const over = toGoOver(qs, came); expect(new Set(over)).toEqual(new Set(qs.slice(6).map((q) => q.lesson))); expect(new Set(over).size).toBe(over.length)
    }
    expect(cameOf(fresh('math').qs[0], '  ')).toEqual({ right: false, blank: true, note: '' })
  })
  it('moves the next one by a step at most, and only at the ends', () => {
    expect([0, 4, 5, 7, 8, 10].map((n) => stepAfter(1, n))).toEqual([0, 0, 1, 1, 2, 2]); expect(stepAfter(3, 10)).toBe(3); expect(stepAfter(0, 0)).toBe(0)
  })
  it('goes in the log as ten answers that schedule nothing, whatever cards there are', async () => {
    const store = await newStore(), { s, qs } = done('math', 8), id = qs[9].lesson
    // A lesson that’s done, and due another day.
    await store.record({ k: 'at', skill: id, gen: 'x@1', seed: 1, tier: 1, prompt: 'p', ans: 'a', resp: 'a', ok: true, ms: 1, b: 0, g: 3, blk: 'lesson' })
    const cards = structuredClone(store.derived.cards), firsts = structuredClone(store.derived.firsts), marks = structuredClone(store.derived.marks), evs = eventsOf({ ...s, given: [...s.given.slice(0, 9), ''] }, qs, 'kbd')
    expect(evs).toHaveLength(TEN + 1)
    for (const [i, e] of evs.slice(0, TEN).entries()) { if (e.k !== 'at') throw new Error(e.k); expect(e).toMatchObject({ g: null, blk: 'set', ok: i < 8, tier: qs[i].level, skill: qs[i].lesson }); expect(e.prompt.length).toBeLessThanOrEqual(400); expect(e.prompt.endsWith(qs[i].ask.slice(-12).replace(/`/g, '')) || qs[i].drawn, e.prompt).toBeTruthy(); expect(e.ans).not.toBe(''); expect(e.prompt + e.ans + e.resp).not.toContain('`') }
    expect(evs[9]).toMatchObject({ resp: BLANK, ok: false }); expect(evs[TEN]).toEqual({ k: 'st', key: stepKey('math'), val: 2 })
    expect(stepOf(store.derived, 'math')).toBe(1); for (const e of evs) await store.record(e)
    expect(store.derived.cards).toEqual(cards); expect(store.derived.firsts).toEqual(firsts); expect(store.derived.marks).toEqual(marks)
    expect(stepOf(store.derived, 'math')).toBe(2); expect(stepOf(store.derived, 'words')).toBe(1)
    // What’s been met is known from the log, so another device knows it too.
    for (const q of qs) expect(store.derived.items[`${q.gen}:${q.level}`], q.gen).toBeDefined()
  })
  it('writes no step where none is taken', () => { const { s, qs } = done('words', 6); expect(eventsOf(s, qs, 'kbd')).toHaveLength(TEN) })
  it('can name every question again from its place on the shelf', () => { for (const q of set('words', 3)) expect(askItem(shelfOf('words').byFrom.get(q.from)!, q.seed)).toEqual(q) })
})
