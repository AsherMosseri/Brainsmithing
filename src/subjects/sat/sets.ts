// A mixed set: ten questions of one half of the test, mixed the way the test
// mixes them, answered in any order, and looked at only once they're all in.
// Which ten, how hard, what's kept on the device, and what goes in the log.
// The questions are gen/sat/sets'. docs/sat.md.

import type { Derived } from '../../engine/fold.ts'
import { hash32, rng, type Rng } from '../../engine/rng.ts'
import { askItem, HALVES, PACE, SHARE, TEN, type Area, type Half, type Item, type Level, type Question } from '../../gen/sat/sets/kit.ts'
import type { Shelf } from '../../gen/sat/sets/index.ts'
import { PAIRS } from '../../gen/sat/sets/notes.ts'
import { plainText } from '../../gen/math/alg/expr.ts'
import { numText } from '../../gen/plain/problem.ts'
import { judgeTyped, valueText } from '../../gen/sat/sets/typed.ts'
import { wordsOf } from '../../diagram/say.ts'
import type { Input, NewEv } from '../../sync/events.ts'

// ---------- how hard ----------

/** Where the sets are now. It moves by one after a set, and never says so. */
export type Step = 0 | 1 | 2 | 3
/** How many of the ten are at each level. Even the first leans to the middle and up. */
export const MIX: Readonly<Record<Step, readonly [number, number, number]>> = { 0: [3, 5, 2], 1: [1, 5, 4], 2: [0, 4, 6], 3: [0, 1, 9] }
export const START: Step = 1
/** In the log as a setting, so the next set is as hard on another device. */
export const stepKey = (half: Half): string => `sat.step.${half}`
export const stepOf = (d: Pick<Derived, 'settings'>, half: Half): Step => { const v = d.settings[stepKey(half)]?.val; return v === 0 || v === 1 || v === 2 || v === 3 ? v : START }
/** Eight right or more and the next is harder. Four or fewer and it's easier, unless more than two were left blank: a set that was cut short says nothing of how hard it was. */
export const stepAfter = (step: Step, right: number, blank = 0): Step => (right >= 8 ? Math.min(3, step + 1) : right <= 4 && blank <= 2 ? Math.max(0, step - 1) : step) as Step

// ---------- which ten ----------

/** How many of the ten each part gets: its share of the test, and chance for what's left over. */
export function areasOf(half: Half, r: Rng): Area[] {
  if (half === 'math') {
    // 3.5, 3.5, 1.5 and 1.5 on average.
    const extra = r.shuffle(SHARE.math.map(([a]) => a)).slice(0, 2)
    return SHARE.math.flatMap(([a, n]) => Array<Area>((n > 20 ? 3 : 1) + (extra.includes(a) ? 1 : 0)).fill(a))
  }
  // 2.8, 2.6, 2.6 and 2.
  const out = r.int(1, 10), without = out <= 2 ? 'craft' : out <= 6 ? 'ideas' : 'rules'
  return SHARE.words.flatMap(([a]) => Array<Area>(a === 'shape' || a === without ? 2 : 3).fill(a))
}
/** The same question asked another way counts as one: "ma.8.11.3.types" and ".picks", or a rule of grammar at two tiers. */
const kin = (from: string): string => from.replace(/(?:\.types|\.picks|\.pick|-pick)$/, '').replace(/^((?:ma\.\d+|gr)\.[a-z\d]+|new\.notes-[a-z-]+|les\.sat\.transitions\.link)\.\d+$/, '$1')
/** Kinds that turn on one idea, a line each. A set never has two from a line: f(g(4)) and f(g(x)) are one thing to know. */
export const IDEAS: readonly string[] = `
  sat.functions.inside-first ma.12.06 new.twice-over
  new.same-line ma.9.04 ma.7.03 sat.linear.never new.every-x
  new.square ma.8.09 new.leaning
  new.crossing ma.8.08 ma.8.04 ma.8.11 sat.functions.go-on sat.functions.rule new.stride new.threaded
  new.at-most new.in-words sat.linear.how-many-times new.after-that
  sat.systems.straight-to-sum new.swapped new.turn-about
  sat.systems.tickets ma.9.05 new.refill
  ma.9.06 new.peak new.in-both ma.8.12
  new.touches new.twice-k new.misses new.one-touch ma.11.05 sat.quadratics.just-one
  new.highest new.arch sat.quadratics.halfway new.three-of new.end-in-a
  ma.11.06 ma.19.08 new.reach sat.quadratics.top sat.shapes.circle-equation new.touching new.across new.axis-touch
  ma.11.08 sat.quadratics.same-as sat.quadratics.larger-root new.a-factor new.two-clues
  new.every-few new.one-step sat.growth.doubling new.every-so
  new.two-roots new.far-apart ma.11.11
  new.left-over new.matched
  new.two-rows new.two-times ma.13.01 sat.growth.read-off sat.growth.which-rule
  new.chain new.undo sat.percents.one-after-another sat.percents.of-of new.back-to-all
  sat.percents.change ma.2.20
  sat.data.fifth-score ma.22.17 new.balance sat.ratios.there-and-back new.pulled new.same-road
  sat.data.chance sat.data.of-those ma.22.08 ma.23.08 new.turned
  new.per-one new.best-line ma.22.10
  sat.shapes.bigger-copy new.stretched sat.ratios.square-units ma.18.10 new.part-of new.dropped
  sat.shapes.ratio sat.shapes.sin-cos ma.20.02 new.tan-area new.to-ninety
  sat.shapes.slice new.wedge new.round-slice
  new.the-angle ma.17.04
  gr.k13 sat.transitions.link
  gr.h07 gr.h08 sat.pronouns.owl sat.pronouns.blocks
  gr.h10 sat.pronouns.like-with-like
  gr.d01 gr.d02 gr.d03 gr.d07 gr.d09
  gr.c05 gr.c06 sat.inside.shells-verb
  gr.c07 gr.c08 gr.c09 sat.inside.navigator
  gr.c12 sat.inside.one-thing
  gr.g16 gr.g18 sat.verbs.reached
  gr.i01 sat.verbs.geese
  gr.g05 sat.verbs.by-the-time
  gr.b08 sat.ends.although
  gr.b09 sat.ends.however`.trim().split('\n').map((l) => l.trim())
const IDEA: ReadonlyMap<string, string> = new Map(IDEAS.flatMap((l) => l.split(' ').map((x, _, all) => [x.replace(/^sat\./, 'les.sat.'), all[0]] as const)))
/** What a kind of question turns on. */
export const ideaOf = (from: string): string => IDEA.get(kin(from)) ?? kin(from)
/** The written text under a question, from its name: two questions on a passage share one, and so do four goals for one table of notes. The rest are their own. */
export const textOf = (mark: string): string => mark.replace(/^(rd\..+)\.\d+$/, '$1').replace(/^new\.notes-[a-z-]+\.(\d+)$/, 'notes.$1')
/** How often each question has come up in the sets, and each kind, and each written text, as the log has it. What the last sets on this device asked is there even if the log isn't up to date. */
function metOf(d: Pick<Derived, 'items'>, before: readonly Pick<Asked, 'from' | 'gen'>[]) {
  const asked = new Map<string, number>(), kinds = new Map<string, number>(), texts = new Map<string, number>(), nameOf = (gen: string) => /^sat\.set\.(.+)@/.exec(gen)?.[1]
  for (const [key, { n }] of Object.entries(d.items)) { const x = nameOf(key); if (x) asked.set(x, (asked.get(x) ?? 0) + n) }
  for (const { gen } of before) { const x = nameOf(gen); if (x && !asked.has(x)) asked.set(x, 1) }
  for (const [x, n] of asked) { kinds.set(kin(x), (kinds.get(kin(x)) ?? 0) + n); texts.set(textOf(x), (texts.get(textOf(x)) ?? 0) + n) }
  return { asked, kinds, texts }
}
/** How many of the ten in math are of the kind that turns on an idea, by step. */
export const DEEP: Readonly<Record<Step, number>> = { 0: 0, 1: 1, 2: 3, 3: 7 }
/** How many of those are at the very top: a letter left in to the end, or two ideas to join. */
export const TOP: Readonly<Record<Step, number>> = { 0: 0, 1: 0, 2: 1, 3: 5 }
/** Which places those get, the very top ones first. No part of the test gets more than two of the top ones, or three in all, and the small parts one. */
function deepOf(areas: readonly Area[], step: Step, r: Rng): { deep: Set<number>; top: Set<number> } {
  const deep = new Set<number>(), n = new Map<Area, number>(), order = r.shuffle(areas.map((_, i) => i)), big = (a: Area) => a === 'algebra' || a === 'advanced'
  const take = (upTo: number, most: number) => { for (const i of order) { const a = areas[i], had = n.get(a) ?? 0; if (deep.size < upTo && !deep.has(i) && had < (big(a) ? most : 1)) { deep.add(i); n.set(a, had + 1) } } }
  take(TOP[step], 2); const top = new Set(deep); take(DEEP[step], DEEP[step] > 5 ? 3 : 2)
  return { deep, top }
}

/** For each time a text has been read, and past any difference in level: it waits until every other has been read as often. */
const READ = 1000
/** What counts against a question, for a place in the set. In math, a kind the last sets had waits for every other at its level, whatever lesson it's from, and doesn't make a set easier or harder. */
const COST: Readonly<Record<Half, { level: number; deep: number; lesson: number; often: number; idea: number; kind: number }>> = { words: { level: 100, deep: 200, lesson: 30, often: 25, idea: 70, kind: 0 }, math: { level: 2000, deep: 4000, lesson: 30, often: 250, idea: 300, kind: 400 } }
/** How often math is dealt again, with other places typed, to have no kind the last sets had. */
const DEALS = 12
/** Ten to ask. A written text the learner has met waits until all the others have been read, and a kind that's been up least goes before the rest. So does a lesson that isn't in the set yet. `before` is what the last two sets on this device asked. */
export function pickSet(shelf: Pick<Shelf, 'items'>, half: Half, step: Step, name: string, d: Pick<Derived, 'items' | 'cards'>, before: readonly Pick<Asked, 'from' | 'gen'>[] = []): Question[] {
  const lately = new Set(before.map((a) => kin(a.from))), again = (qs: readonly Question[]) => qs.filter((q) => lately.has(kin(q.from))).length
  let best = deal(shelf, half, step, name, d, before)
  for (let k = 1; k < DEALS && half === 'math' && again(best); k++) { const other = deal(shelf, half, step, `${name}~${k}`, d, before); if (again(other) < again(best)) best = other }
  return best
}
function deal({ items }: Pick<Shelf, 'items'>, half: Half, step: Step, name: string, d: Pick<Derived, 'items' | 'cards'>, before: readonly Pick<Asked, 'from' | 'gen'>[]): Question[] {
  const r = rng(`sat.set:${name}`), areas = areasOf(half, r), { deep, top } = half === 'math' ? deepOf(areas, step, r) : { deep: new Set<number>(), top: new Set<number>() }, by = COST[half], lately = new Set(before.map((a) => kin(a.from)))
  // The deep ones are all at the top level, so they come out of its share.
  const rest = r.shuffle(MIX[step].flatMap((n, i) => Array<Level>(i === 2 ? n - deep.size : n).fill((i + 1) as Level))), levels = areas.map((_, i): Level => (deep.has(i) ? 3 : rest.pop()!))
  // A quarter of the test's math is typed.
  const typed = new Set(half === 'math' ? r.shuffle(areas.map((_, i) => i)).slice(0, r.int(2, 3)) : [])
  const had = new Set<string>(), here = new Set<string>(), times = new Map<string, number>(), met = metOf(d, before), most = 1 + Math.max(0, ...met.kinds.values()), out: Question[] = []
  const last = new Set(before.map((a) => ideaOf(a.from))), lastTexts = new Set(before.map((a) => textOf(a.gen.replace(/^sat\.set\.|@.*$/g, '')))), read = (text: string) => met.texts.get(text) ?? 0, markOf = (q: Question) => q.mark ?? q.from
  // There are few notes and hundreds of sentences to link. The notes wait for each other alone, or there'd be none for months.
  const notes = Math.min(...items.flatMap((x) => (x.lesson === 'sat.notes' && x.same ? [read(textOf(x.from))] : [])), ...PAIRS.map((_, i) => read(`notes.${i}`))), reads = (mark: string, x: Item) => read(textOf(mark)) - (x.lesson === 'sat.notes' ? notes : 0)
  /** Made from many sentences or tables, and how often the one read least has been. */
  const dry = new Map<string, number>()
  areas.forEach((area, i) => {
    const cost = (x: Item): number => {
      const often = (met.kinds.get(kin(x.from)) ?? 0) / most, base = Math.abs(x.level - levels[i]) * by.level + (Number((x.deep === true) !== deep.has(i)) + Number((x.top === true) !== top.has(i))) * by.deep + (times.get(x.lesson) ?? 0) * by.lesson
      if (!x.same) return base + often * by.often + (last.has(ideaOf(x.from)) ? by.idea : 0) + (lately.has(kin(x.from)) ? by.kind : 0) + (dry.get(x.from) ?? 0) * READ
      // One that's written is the same every time.
      const n = Math.max(reads(x.from, x), x.met === true && d.cards[x.lesson] !== undefined ? 1 : 0)
      return base + n * READ + (met.asked.has(x.from) ? 150 : 0) + (lastTexts.has(textOf(x.from)) ? 60 : 0)
    }
    const all = items.filter((x) => x.area === area && x.types === typed.has(i) && !had.has(ideaOf(x.from)) && !(x.same && here.has(textOf(x.from)))).map((x) => [x, cost(x)] as const)
    for (;;) {
      if (!all.length) throw new Error(`nothing to ask: ${area}`)
      const least = Math.min(...all.map(([, c]) => c)), at = all.indexOf(r.pick(all.filter(([, c]) => c === least))), x = all[at][0]
      let q = askItem(x, r.int(1, 1e9))
      // One sentence or table of many: many tries for one that hasn't been read, or else for the one read least.
      if (!x.same && half === 'words') {
        const wait = (y: Question) => (here.has(textOf(markOf(y))) ? 1e6 : reads(markOf(y), x) * 10 + (met.asked.has(markOf(y)) ? 1 : 0) + (lastTexts.has(textOf(markOf(y))) ? 5 : 0))
        for (let k = 0; k < 60 && q.mark && wait(q); k++) { const y = askItem(x, r.int(1, 1e9)); if (wait(y) < wait(q)) q = y }
        const n = reads(markOf(q), x)
        if (n > (dry.get(x.from) ?? 0)) { all[at] = [x, all[at][1] + (n - (dry.get(x.from) ?? 0)) * READ]; dry.set(x.from, n); continue }
      }
      had.add(ideaOf(x.from)); here.add(textOf(markOf(q))); times.set(x.lesson, (times.get(x.lesson) ?? 0) + 1); out.push(q)
      return
    }
  })
  return inOrder(half, out)
}
/** As the test has them. Math goes from easy to hard, whatever it's about. Reading and writing goes part by part, like with like and easy to hard, and the rules of grammar only easy to hard. */
function inOrder(half: Half, all: readonly Question[]): Question[] {
  const areas = SHARE[half].map(([a]) => a), least = (q: Question) => Math.min(...all.filter((x) => x.lesson === q.lesson).map((x) => x.level))
  const by = (a: Question, b: Question): number => (half === 'math' ? a.level - b.level || Number(a.deep ?? 0) - Number(b.deep ?? 0) || Number(a.top ?? 0) - Number(b.top ?? 0)
    : areas.indexOf(a.area) - areas.indexOf(b.area) || (a.area === 'rules' ? a.level - b.level : least(a) - least(b) || a.lesson.localeCompare(b.lesson) || a.level - b.level))
  return [...all].sort(by)
}

// ---------- a set while it's going ----------

export interface Asked { from: string; seed: number; gen: string; /** Of all its words and its answer (`sumOf`). */ sum: number }
export interface Sat {
  half: Half
  name: string
  step: Step
  asks: readonly Asked[]
  /** What was typed, or the words of the choice. Empty while there's nothing. */
  given: readonly string[]
  /** "Come back to this". */
  back: readonly boolean[]
  /** How long each was on the screen, and whether that says anything: not once the page was left. */
  ms: readonly number[]
  away: readonly boolean[]
  /** The question that's up, or TEN for the list of them all. */
  at: number
  /** "Show the time". */
  clock: boolean
}
export const begin = (half: Half, step: Step, name: string, questions: readonly Question[], clock: boolean): Sat => {
  const all = <T,>(x: T): T[] => questions.map(() => x)
  return { half, name, step, asks: questions.map((q) => ({ from: q.from, seed: q.seed, gen: q.gen, sum: sumOf(q) })), given: all(''), back: all(false), ms: all(0), away: all(false), at: 0, clock }
}
const put = <T,>(list: readonly T[], i: number, x: T): T[] => list.map((y, k) => (k === i ? x : y))
export const answer = (s: Sat, given: string): Sat => ({ ...s, given: put(s.given, s.at, given) })
/** Marked, or not any more. */
export const later = (s: Sat): Sat => ({ ...s, back: put(s.back, s.at, !s.back[s.at]) })
export const goTo = (s: Sat, at: number): Sat => ({ ...s, at: Math.max(0, Math.min(s.asks.length, at)) })
/** Time spent on the one that's up. Time with the page left doesn't count. */
export const spent = (s: Sat, ms: number, away: boolean): Sat => (s.at >= s.asks.length ? s : { ...s, ms: put(s.ms, s.at, s.ms[s.at] + Math.max(0, Math.round(ms))), away: away ? put(s.away, s.at, true) : s.away })
export const isAnswered = (s: Sat, i: number): boolean => s.given[i].trim() !== ''
export const answered = (s: Sat): number => s.given.filter((_, i) => isAnswered(s, i)).length
export const timeOf = (s: Sat): number => s.ms.reduce((t, x) => t + x, 0)

/** The same ten again, from their names and seeds. Null when this version of the app hasn't one of them, or asks it another way. */
export function questionsOf(s: Sat, { byFrom }: Pick<Shelf, 'byFrom'>): Question[] | null {
  const all = s.asks.map((a) => { const x = byFrom.get(a.from); if (!x) return null; try { const q = askItem(x, a.seed); return q.gen === a.gen && sumOf(q) === a.sum ? q : null } catch { return null } })
  return all.every((q) => q !== null) ? all : null
}

// ---------- how it went ----------

export interface Came { right: boolean; blank: boolean; note: string }
export function cameOf(q: Question, given: string): Came {
  if (!given.trim()) return { right: false, blank: true, note: '' }
  if (q.typed) return { ...judgeTyped(q.typed, given), blank: false }
  const o = q.options.find((x) => x.text === given)
  return { right: o?.right === true, blank: false, note: o && !o.right ? (o.why ?? '') : '' }
}
/** The lessons with something missed, the most missed first, each once. */
export function toGoOver(questions: readonly Question[], came: readonly Came[]): string[] {
  const missed = new Map<string, number>()
  questions.forEach((q, i) => { if (!came[i].right) missed.set(q.lesson, (missed.get(q.lesson) ?? 0) + 1) })
  return [...missed].sort((a, b) => b[1] - a[1]).map(([id]) => id)
}
/** "It took 14 minutes. The test’s own pace is about 16 for ten." Said once, and only where the time was shown. */
export function paceLine(s: Sat): string {
  const m = Math.round(timeOf(s) / 60_000)
  return `It took ${m < 1 ? 'under a minute' : m === 1 ? 'about a minute' : `about ${m} minutes`}. The test gives about ${PACE[s.half]} for ten like these.`
}
/** "$80", "37.5%", "24 feet", "7/2, or 3.5". Money and percents are said as decimals alone. */
export function keyOf(q: Question): string {
  if (!q.typed) return q.options.find((o) => o.right)!.text
  const { value, unit } = q.typed, x = Number(value.p) / Number(value.q), text = valueText(value)
  if (value.q === 1n) return unit === '°' ? `${text}°` : numText({ value: x, unit, places: 0 })
  if (unit === '%') return `${text.split(', or ').at(-1)}%`
  if (unit === '$' || /\bin dollars\b/.test(q.ask)) return numText({ value: x, unit: '$', places: 2 })
  return unit === '°' ? `${text}°` : unit ? `${text} ${unit}` : text
}
/** The same for as long as a question asks the same thing and wants the same answer, whatever the order of its choices. */
const sumOf = (q: Question): number => hash32([printOf(q, Infinity), ...q.options.map((o) => o.text).sort(), keyOf(q)].join('\n'))
/** Its algebra in plain letters, as the log has all of math. */
const flat = (q: Question, s: string): string => (q.drawn ? plainText(s) : s).replace(/^% /, '')
/** A question as the log has it. */
export function printOf(q: Question, most = 400): string {
  const ask = flat(q, q.ask), about = [...q.text.map((t) => flat(q, t)), ...(q.rows ?? []).map((r) => r.filter(Boolean).join(': ')), ...(q.code ?? []), ...(q.chart ? [wordsOf({ diagram: q.chart })] : [])].join(' / '), room = most - ask.length - 3
  return (about ? `${about.length > room ? `${about.slice(0, room - 1).trimEnd()}…` : about} / ${ask}` : ask).slice(0, most)
}
const HARD: Readonly<Record<Level, number>> = { 1: -0.3, 2: 0.4, 3: 1.1 }, DEEPEST = 1.8, TOPMOST = 2.4
export const BLANK = 'left blank'
/** One answer each, and where the next set starts if that has moved. None is a review (`g` is null): a lesson comes back when it's due, whatever happens here. */
export function eventsOf(s: Sat, questions: readonly Question[], inp: Input): NewEv[] {
  const came = questions.map((q, i) => cameOf(q, s.given[i])), to = stepAfter(s.step, came.filter((c) => c.right).length, came.filter((c) => c.blank).length)
  return [
    ...questions.map((q, i): NewEv => ({ k: 'at', skill: q.lesson, gen: q.gen, seed: q.seed, tier: q.level, prompt: printOf(q), ans: flat(q, keyOf(q)).slice(0, 400), resp: (flat(q, s.given[i].trim()) || BLANK).slice(0, 400), ok: came[i].right, ms: s.ms[i], b: q.top ? TOPMOST : q.deep ? DEEPEST : HARD[q.level], ...(q.typed ? {} : { c: 0.25 }), g: null, vis: !s.away[i], blk: 'set', inp })),
    ...(to === s.step ? [] : [{ k: 'st', key: stepKey(s.half), val: to } as NewEv]),
  ]
}

// ---------- kept on this device ----------

const KEY = 'sat.sets'
type Shop = Pick<Storage, 'getItem' | 'setItem'>
/** The set that's going and the last one that's done, for each half. */
interface Kept { going: Partial<Record<Half, Sat>>; last: Partial<Record<Half, Sat>>; /** "Show the time", as it was left. */ clock: boolean; /** What the last two sets begun here asked, the newest first: a kind doesn't come up again while there's another. */ had?: Partial<Record<Half, readonly Had[]>> }
interface Had { name: string; asks: readonly Pick<Asked, 'from' | 'gen'>[] }
const HAD = 2
const list = (x: unknown, is: (y: unknown) => boolean): boolean => Array.isArray(x) && x.length === TEN && x.every(is)
/** What comes off the device could be anything. */
function isSat(x: unknown, half: Half): x is Sat {
  const s = x as Partial<Sat> | null
  return !!s && s.half === half && typeof s.name === 'string' && [0, 1, 2, 3].includes(s.step as number) && Number.isInteger(s.at) && s.at! >= 0 && s.at! <= TEN && typeof s.clock === 'boolean'
    && list(s.asks, (a) => { const q = a as Partial<Asked> | null; return !!q && typeof q.from === 'string' && Number.isInteger(q.seed) && typeof q.gen === 'string' && Number.isInteger(q.sum) })
    && list(s.given, (g) => typeof g === 'string') && list(s.back, (b) => typeof b === 'boolean') && list(s.away, (b) => typeof b === 'boolean') && list(s.ms, (n) => Number.isFinite(n))
}
const isHad = (x: unknown): x is Had => { const h = x as Partial<Had> | null; return !!h && typeof h.name === 'string' && list(h.asks, (a) => { const q = a as Partial<Asked> | null; return !!q && typeof q.from === 'string' && typeof q.gen === 'string' }) }
export function load(shop: Shop | null): Kept {
  const out: Kept = { going: {}, last: {}, clock: false }
  try {
    const all = JSON.parse(shop?.getItem(KEY) ?? '{}') as Partial<Kept> | null
    for (const k of ['going', 'last'] as const) for (const h of HALVES) { const s = all?.[k]?.[h]; if (isSat(s, h)) out[k][h] = s }
    out.clock = all?.clock === true
    for (const h of HALVES) { const x: unknown = all?.had?.[h]; if (Array.isArray(x) && x.length && x.every(isHad)) out.had = { ...out.had, [h]: x.slice(0, HAD) } }
  } catch { /* It starts empty. */ }
  return out
}
const store = (shop: Shop | null, all: Kept): boolean => { try { if (!shop) return false; shop.setItem(KEY, JSON.stringify(all)); return true } catch { return false } }
/** Whether it was kept. */
export const hold = (shop: Shop | null, s: Sat): boolean => { const all = load(shop); return store(shop, { ...all, going: { ...all.going, [s.half]: s }, had: { ...all.had, [s.half]: noted(all.had?.[s.half] ?? [], s) } }) }
/** With this one at the front, if it's new. */
const noted = (had: readonly Had[], { name, asks }: Sat): readonly Had[] => (had.some((x) => x.name === name) ? had : [{ name, asks: asks.map(({ from, gen }) => ({ from, gen })) }, ...had].slice(0, HAD))
/** What the last two sets of a half asked here, for the next one. */
export const lately = ({ going, last, had }: Kept, half: Half): Pick<Asked, 'from' | 'gen'>[] => [...(had?.[half] ?? []).flatMap((x) => x.asks), ...going[half]?.asks ?? [], ...last[half]?.asks ?? []]
/** It's done: not going any more, and the last one of its half. */
export function finish(shop: Shop | null, s: Sat): boolean { const all = load(shop), going = { ...all.going }; delete going[s.half]; return store(shop, { ...all, going, last: { ...all.last, [s.half]: s } }) }
/** One this version of the app can't ask any more. */
export function drop(shop: Shop | null, k: 'going' | 'last', half: Half): void { const all = load(shop), some = { ...all[k] }; delete some[half]; store(shop, { ...all, [k]: some }) }
export const showTime = (shop: Shop | null, clock: boolean): void => { store(shop, { ...load(shop), clock }) }
/** The app open twice: whether this set was finished in the other window, or another one of its half is going there. */
export function elsewhere(shop: Shop | null, s: Sat): 'done' | 'other' | null {
  const { going, last } = load(shop), there = going[s.half]
  return last[s.half]?.name === s.name ? 'done' : there && there.name !== s.name ? 'other' : null
}

// ---------- what's still to go in the log ----------

const OWED = 'sat.sets.owed'
type Owed = Partial<Record<Half, { name: string; from: number }>>
const owing = (shop: Shop | null): Owed => { try { return (JSON.parse(shop?.getItem(OWED) ?? '{}') as Owed | null) ?? {} } catch { return {} } }
/** Its events from this one on aren't in the log yet; null once they all are. The app can be closed in the middle of writing them. */
export function owe(shop: Shop | null, { half, name }: Pick<Sat, 'half' | 'name'>, from: number | null): void {
  const all = owing(shop)
  if (from !== null) all[half] = { name, from }; else if (all[half]?.name === name) delete all[half]
  try { shop?.setItem(OWED, JSON.stringify(all)) } catch { /* Then a page that's closed too soon loses them, as it would have. */ }
}
/** Sets that are done, and where in their events the log stops. */
export function owed(shop: Shop | null): { s: Sat; from: number }[] {
  const all = owing(shop), { last } = load(shop)
  return HALVES.flatMap((h) => { const s = last[h], x = all[h]; return s && x && x.name === s.name && Number.isInteger(x.from) && x.from >= 0 ? [{ s, from: x.from }] : [] })
}
