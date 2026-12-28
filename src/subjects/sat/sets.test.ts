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
import { DEEP, IDEAS, TOP, lately, ideaOf, textOf, answer, answered, areasOf, begin, BLANK, cameOf, drop, elsewhere, eventsOf, finish, goTo, hold, keyOf, later, load, MIX, owe, owed, paceLine, pickSet, questionsOf, showTime, spent, stepAfter, stepKey, stepOf, timeOf, toGoOver, type Sat, type Step } from './sets.ts'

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
  it('has none of a text again while there’s another in its part of the test, whichever question it’s for', () => {
    const { items: shelf } = shelfOf('words'), all = shelf.filter((x) => x.same && x.lesson !== 'sat.notes')
    for (const step of [1, 3] as const) {
      const items: Record<string, { n: number; wrong: number; p: number }> = {}, had = new Set<string>(), again: string[] = []; let before: Question[] = []
      for (let i = 0; i < 24; i++) {
        const qs = pickSet(shelfOf('words'), 'words', step, `text${step}.${i}`, { items, cards: {} }, before), here = qs.map((q) => textOf(q.mark ?? q.from))
        expect(new Set(here).size, here.join()).toBe(TEN)
        // Before this set, or by it.
        for (const [k, q] of qs.entries()) if (q.lesson !== 'sat.notes' && had.has(here[k]) && all.some((x) => x.area === q.area && !had.has(textOf(x.from)) && !here.includes(textOf(x.from)))) again.push(`${i}: ${here[k]}`)
        for (const x of here) had.add(x)
        for (const q of qs) { const k = `${q.gen}:${q.level}`; items[k] = { n: (items[k]?.n ?? 0) + 1, wrong: 0, p: 0.5 } }
        before = qs
      }
      expect(again).toEqual([])
    }
  })
  it('shows a table of notes again only once all of them have been up', () => {
    const items: Record<string, { n: number; wrong: number; p: number }> = {}, up = new Map<string, number>()
    for (let i = 0; i < 30; i++) for (const q of pickSet(shelfOf('words'), 'words', 1, `notes${i}`, { items, cards: {} })) {
      const k = `${q.gen}:${q.level}`; items[k] = { n: (items[k]?.n ?? 0) + 1, wrong: 0, p: 0.5 }
      if (q.lesson === 'sat.notes') { const t = textOf(q.mark ?? q.from); up.set(t, (up.get(t) ?? 0) + 1) }
    }
    expect(up.size).toBe(10); expect(Math.max(...up.values()) - Math.min(...up.values())).toBeLessThanOrEqual(1)
  })
  it('never asks two things in one set that turn on the same idea', () => {
    const froms = new Set(HALVES.flatMap((h) => shelfOf(h).items.map((x) => x.from.replace(/(?:\.types|\.picks|\.pick|-pick)$/, '').replace(/^((?:ma\.\d+|gr)\.[a-z\d]+)\.\d$/, '$1').replace(/^les\./, ''))))
    const named = IDEAS.flatMap((l) => l.split(' ')); expect(named.filter((x) => !froms.has(x))).toEqual([]); expect(new Set(named).size).toBe(named.length)
    expect(ideaOf('les.sat.functions.inside-first.pick')).toBe(ideaOf('ma.12.06.3.types')); expect(ideaOf('new.touches-pick')).toBe(ideaOf('les.sat.quadratics.just-one'))
    for (const half of HALVES) for (let i = 0; i < 200; i++) { const ideas = set(half, 900 + i, (i % 4) as Step).map((q) => ideaOf(q.from)); expect(new Set(ideas).size, ideas.join()).toBe(TEN) }
  })
  it('gives math at the top step seven that turn on an idea, and the others fewer', () => {
    for (const step of [0, 1, 2, 3] as const) for (let i = 0; i < 100; i++) {
      const qs = set('math', 1200 + i, step), deep = qs.filter((q) => q.deep); expect(deep, `step ${step}`).toHaveLength(DEEP[step]); expect(deep.every((q) => q.level === 3)).toBe(true)
      expect(qs.slice(TEN - deep.length).every((q) => q.deep)).toBe(true); expect(new Set(deep.map((q) => q.area)).size).toBeGreaterThanOrEqual(Math.min(deep.length, step === 3 ? 3 : 1))
    }
    expect(DEEP[3]).toBeGreaterThanOrEqual(4)
  })
  it('ends math at the top step with five of the very hardest, and the step below with one', () => {
    expect(TOP).toEqual({ 0: 0, 1: 0, 2: 1, 3: 5 })
    for (const step of [0, 1, 2, 3] as const) for (let i = 0; i < 100; i++) {
      const qs = set('math', 1500 + i, step), top = qs.filter((q) => q.top); expect(top, `step ${step}`).toHaveLength(TOP[step]); expect(top.every((q) => q.deep && q.level === 3)).toBe(true); expect(qs.slice(TEN - top.length).every((q) => q.top)).toBe(true)
      if (step === 3) expect(new Set(top.map((q) => q.area)).size).toBeGreaterThanOrEqual(3)
    }
  })
  it('asks no kind of math that one of the last two sets had, while another at its level is waiting', () => {
    const kinOf = (from: string) => from.replace(/(?:\.types|\.picks|\.pick|-pick)$/, '').replace(/^(ma\.\d+\.\d+)\.\d$/, '$1'), { items: shelf } = shelfOf('math')
    for (const step of [0, 1, 2, 3] as const) {
      const items: Record<string, { n: number; wrong: number; p: number }> = {}, off: string[] = []; let two: Question[][] = [], twice = 0
      for (let i = 0; i < 40; i++) {
        const qs = pickSet(shelfOf('math'), 'math', step, `again${step}.${i}`, { items, cards: {} }, two.flat()), late = new Set(two.flat().map((q) => kinOf(q.from))), ideas = new Set(qs.map((q) => ideaOf(q.from)))
        for (const q of qs) if (late.has(kinOf(q.from))) {
          twice++; const other = shelf.find((x) => x.area === q.area && x.level === q.level && x.deep === q.deep && x.top === q.top && x.types === !!q.typed && !late.has(kinOf(x.from)) && !ideas.has(ideaOf(x.from))); if (other) off.push(`${step}, ${i}: ${q.from} though there’s ${other.from}`)
        }
        for (const q of qs) { const k = `${q.gen}:${q.level}`; items[k] = { n: (items[k]?.n ?? 0) + 1, wrong: 0, p: 0.5 } }
        two = [qs, ...two].slice(0, 2)
      }
      expect(off).toEqual([]); if (step >= 2) expect(twice, `step ${step}`).toBe(0); else expect(twice, `step ${step}`).toBeLessThan(40)
    }
  }, 60_000)
  it('asks nothing written again soon, even once all of it has been met', () => {
    for (const half of HALVES) {
      const items: Record<string, { n: number; wrong: number; p: number }> = {}, last = new Map<string, number>(); let before: Question[] = [], soon = 0
      for (let i = 0; i < 60; i++) {
        const qs = pickSet(shelfOf(half), half, 2, `long${i}`, { items, cards: {} }, before)
        for (const q of qs) { const same = shelfOf(half).byFrom.get(q.from)!.same; if (same) { expect(i - (last.get(q.from) ?? -9), q.from).toBeGreaterThan(1); if (i - (last.get(q.from) ?? -9) < 5) soon++ } last.set(q.from, i); const k = `${q.gen}:${q.level}`; items[k] = { n: (items[k]?.n ?? 0) + 1, wrong: 0, p: 0.5 } }
        before = qs
      }
      expect(soon, half).toBeLessThanOrEqual(12)
    }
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
  it('remembers what the last two sets of a half asked, even one that was dropped for another', () => {
    const box = shop(), [a, b, c] = [1, 2, 3].map((n) => fresh('math', n).s), froms = (...all: Sat[]) => new Set(all.flatMap((s) => s.asks.map((x) => x.from))), had = () => new Set(lately(load(box), 'math').map((x) => x.from))
    hold(box, a); hold(box, answer(a, 'x')); expect(had()).toEqual(froms(a)); finish(box, a); expect(had()).toEqual(froms(a))
    hold(box, b); expect(had()).toEqual(froms(a, b)); hold(box, c); finish(box, c); expect(had()).toEqual(froms(b, c)); expect(lately(load(box), 'words')).toEqual([])
    // What an older version of the app kept: only the sets themselves.
    const old = shop(); old.setItem('sat.sets', JSON.stringify({ going: { math: b }, last: { math: a }, clock: false })); expect(new Set(lately(load(old), 'math').map((x) => x.from))).toEqual(froms(a, b))
    for (const bad of [3, [3], [{ name: 'x' }], [{ name: 'x', asks: [1] }]]) { box.setItem('sat.sets', JSON.stringify({ had: { math: bad } })); expect(load(box)).toEqual({ going: {}, last: {}, clock: false }) }
  })
  it('is dropped, not guessed at, when it can’t be the same', () => {
    const { s } = fresh('math'), shelf = shelfOf('math')
    expect(questionsOf({ ...s, asks: [{ ...s.asks[0], from: 'new.gone' }, ...s.asks.slice(1)] }, shelf)).toBeNull()
    expect(questionsOf({ ...s, asks: [{ ...s.asks[0], gen: `${s.asks[0].gen}1` }, ...s.asks.slice(1)] }, shelf)).toBeNull()
    for (const bad of ['', 'x', 'null', '[]', '{"going":3}', '{"going":{"math":{}}}', JSON.stringify({ going: { math: { ...s, at: 11 }, words: s } }), JSON.stringify({ going: { math: { ...s, given: s.given.slice(1) } } })]) { const box = shop(); box.setItem('sat.sets', bad); expect(load(box), bad).toEqual({ going: {}, last: {}, clock: false }) }
    expect(hold(null, s)).toBe(false); expect(hold({ getItem: () => null, setItem: () => { throw new Error('full') } }, s)).toBe(false)
  })
})

describe('the app closed at a bad moment, or open twice', () => {
  it('knows which answers aren’t in the log yet, until they all are', () => {
    const box = shop(), { s } = done('math', 7), next = { ...s, name: 'another' }
    expect(owed(box)).toEqual([]); finish(box, s); owe(box, s, 0); expect(owed(box)).toEqual([{ s, from: 0 }]); owe(box, s, 6); expect(owed(box)).toEqual([{ s, from: 6 }])
    owe(box, next, null); expect(owed(box)).toHaveLength(1); owe(box, s, null); expect(owed(box)).toEqual([])
    // Another set has been finished since: the one before it can't be made again.
    owe(box, s, 3); finish(box, next); expect(owed(box)).toEqual([])
    for (const bad of ['', 'null', '{"math":{"name":"another","from":-1}}', '{"math":3}']) { box.setItem('sat.sets.owed', bad); expect(owed(box), bad).toEqual([]) }
    expect(() => owe(null, s, 1)).not.toThrow()
  })
  it('knows a set that was finished, or another that was begun, in a second window', () => {
    const box = shop(), { s } = fresh('math'), next = { ...s, name: 'another' }
    expect(elsewhere(box, s)).toBeNull(); hold(box, s); expect(elsewhere(box, s)).toBeNull(); hold(box, next); expect(elsewhere(box, s)).toBe('other'); finish(box, s); expect(elsewhere(box, s)).toBe('done')
    expect(elsewhere(null, s)).toBeNull()
  })
  it('drops a question that this version of the app would ask in other words or with other numbers', () => {
    const { s } = fresh('math'); expect(questionsOf(s, shelfOf('math'))).not.toBeNull(); expect(questionsOf({ ...s, asks: [{ ...s.asks[0], sum: s.asks[0].sum + 1 }, ...s.asks.slice(1)] }, shelfOf('math'))).toBeNull()
  })
})

describe('how it went', () => {
  it('gives an answer its unit as it’s written', () => {
    for (const x of shelfOf('math').items) if (x.types) for (let i = 0; i < 8; i++) { const k = keyOf(askItem(x, i * 77 + 1)); expect(k, x.from).not.toMatch(/\d\$|\d[a-z]|, or .*%/); expect(k).not.toBe('') }
    const at = (from: string) => keyOf(askItem(shelfOf('math').byFrom.get(from)!, 11))
    expect(at('les.sat.percents.before')).toBe('$80'); expect(at('les.sat.shapes.leg')).toBe('24 feet'); expect(at('new.chain')).toBe('37.5%'); expect(at('ma.2.20.3.types')).toBe('$94.50'); expect(at('new.crossing')).toBe('7/4, or 1.75'); expect(at('new.the-angle')).toBe('106°')
  })
  it('makes nothing easier for a set that was cut short', () => { expect(stepAfter(2, 1, 9)).toBe(2); expect(stepAfter(2, 4, 2)).toBe(1); expect(stepAfter(2, 8, 2)).toBe(3) })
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
