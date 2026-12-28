// A mixed set: ten questions of one half of the test, mixed the way the test
// mixes them, answered in any order, and looked at only once they're all in.
// Which ten, how hard, what's kept on the device, and what goes in the log.
// The questions are gen/sat/sets'. docs/sat.md.

import type { Derived } from '../../engine/fold.ts'
import { hash32, rng, type Rng } from '../../engine/rng.ts'
import { askItem, HALVES, PACE, SHARE, TEN, type Area, type Half, type Item, type Level, type Question } from '../../gen/sat/sets/kit.ts'
import type { Shelf } from '../../gen/sat/sets/index.ts'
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
/** Made here, and all but the same as one of math's. */
const TWINS: Readonly<Record<string, string>> = { 'new.same-line': 'ma.9.04', 'new.square': 'ma.8.09', 'new.the-angle': 'ma.17.04', 'new.touches': 'ma.11.05', 'les.sat.quadratics.just-one': 'ma.11.05', 'new.two-rows': 'ma.13.01' }
/** The same question asked another way counts as one: "ma.8.11.3.types" and ".picks", or a rule of grammar at two tiers. */
function kin(from: string): string { const x = from.replace(/(?:\.types|\.picks|\.pick|-pick)$/, '').replace(/^((?:ma\.\d+|gr)\.[a-z\d]+|new\.notes-[a-z-]+)\.\d+$/, '$1'); return TWINS[x] ?? x }
/** How often each kind has come up in the sets, as the log has it. */
function timesUp(d: Pick<Derived, 'items'>): ReadonlyMap<string, number> {
  const n = new Map<string, number>()
  for (const [key, { n: times }] of Object.entries(d.items)) { const from = /^sat\.set\.(.+)@/.exec(key)?.[1]; if (from) n.set(kin(from), (n.get(kin(from)) ?? 0) + times) }
  return n
}

/** Ten to ask. What the learner has met is left for last, what's been up least goes before the rest, and so does a lesson that isn't in the set yet. `before` is what the sets on this device just asked. */
export function pickSet({ items }: Pick<Shelf, 'items'>, half: Half, step: Step, name: string, d: Pick<Derived, 'items' | 'cards'>, before: readonly Pick<Asked, 'from'>[] = []): Question[] {
  const r = rng(`sat.set:${name}`), areas = areasOf(half, r), levels = r.shuffle(MIX[step].flatMap((n, i) => Array<Level>(n).fill((i + 1) as Level)))
  // A quarter of the test's math is typed.
  const typed = new Set(half === 'math' ? r.shuffle(areas.map((_, i) => i)).slice(0, r.int(2, 3)) : [])
  const had = new Set<string>(), of = new Set<string>(), times = new Map<string, number>(), up = timesUp(d), most = 1 + Math.max(0, ...up.values()), out: Question[] = []
  const froms = new Set(before.map((a) => a.from)), kinds = new Set([...froms].map(kin)), texts = new Set(items.filter((x) => x.of && froms.has(x.from)).map((x) => x.of))
  const seen = (gen: string, level: Level) => d.items[`${gen}:${level}`] !== undefined
  areas.forEach((area, i) => {
    let best: Item[] = [], least = Infinity
    for (const x of items) {
      if (x.area !== area || x.types !== typed.has(i) || had.has(kin(x.from)) || (x.of && of.has(x.of))) continue
      // One that's written is the same every time, so it had better be new. The rest have new numbers, and take turns.
      const met = x.same ? seen(askItem(x, 1).gen, x.level) || (x.met === true && d.cards[x.lesson] !== undefined) : false
      const often = (up.get(kin(x.from)) ?? 0) / most, just = kinds.has(kin(x.from)) || texts.has(x.of)
      const cost = Math.abs(x.level - levels[i]) * 100 + (met ? 150 : 0) + (times.get(x.lesson) ?? 0) * 30 + often * (x.same ? 60 : 25) + (just ? (x.same ? 60 : 25) : 0)
      if (cost < least) { least = cost; best = [x] } else if (cost === least) best.push(x)
    }
    if (!best.length) throw new Error(`nothing to ask: ${area}`)
    const x = r.pick(best); had.add(kin(x.from)); if (x.of) of.add(x.of); times.set(x.lesson, (times.get(x.lesson) ?? 0) + 1)
    // One sentence of many: many tries for one that hasn't been up.
    let q = askItem(x, r.int(1, 1e9))
    for (let k = 0; k < 40 && !x.same && q.mark && seen(q.gen, x.level); k++) q = askItem(x, r.int(1, 1e9))
    out.push(q)
  })
  return inOrder(half, out)
}
/** As the test has them. Math goes from easy to hard, whatever it's about. Reading and writing goes part by part, like with like and easy to hard, and the rules of grammar only easy to hard. */
function inOrder(half: Half, all: readonly Question[]): Question[] {
  const areas = SHARE[half].map(([a]) => a), least = (q: Question) => Math.min(...all.filter((x) => x.lesson === q.lesson).map((x) => x.level))
  const by = (a: Question, b: Question): number => (half === 'math' ? a.level - b.level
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
const HARD: Readonly<Record<Level, number>> = { 1: -0.3, 2: 0.4, 3: 1.1 }
export const BLANK = 'left blank'
/** One answer each, and where the next set starts if that has moved. None is a review (`g` is null): a lesson comes back when it's due, whatever happens here. */
export function eventsOf(s: Sat, questions: readonly Question[], inp: Input): NewEv[] {
  const came = questions.map((q, i) => cameOf(q, s.given[i])), to = stepAfter(s.step, came.filter((c) => c.right).length, came.filter((c) => c.blank).length)
  return [
    ...questions.map((q, i): NewEv => ({ k: 'at', skill: q.lesson, gen: q.gen, seed: q.seed, tier: q.level, prompt: printOf(q), ans: flat(q, keyOf(q)).slice(0, 400), resp: (flat(q, s.given[i].trim()) || BLANK).slice(0, 400), ok: came[i].right, ms: s.ms[i], b: HARD[q.level], ...(q.typed ? {} : { c: 0.25 }), g: null, vis: !s.away[i], blk: 'set', inp })),
    ...(to === s.step ? [] : [{ k: 'st', key: stepKey(s.half), val: to } as NewEv]),
  ]
}

// ---------- kept on this device ----------

const KEY = 'sat.sets'
type Shop = Pick<Storage, 'getItem' | 'setItem'>
/** The set that's going and the last one that's done, for each half. */
interface Kept { going: Partial<Record<Half, Sat>>; last: Partial<Record<Half, Sat>>; /** "Show the time", as it was left. */ clock: boolean }
const list = (x: unknown, is: (y: unknown) => boolean): boolean => Array.isArray(x) && x.length === TEN && x.every(is)
/** What comes off the device could be anything. */
function isSat(x: unknown, half: Half): x is Sat {
  const s = x as Partial<Sat> | null
  return !!s && s.half === half && typeof s.name === 'string' && [0, 1, 2, 3].includes(s.step as number) && Number.isInteger(s.at) && s.at! >= 0 && s.at! <= TEN && typeof s.clock === 'boolean'
    && list(s.asks, (a) => { const q = a as Partial<Asked> | null; return !!q && typeof q.from === 'string' && Number.isInteger(q.seed) && typeof q.gen === 'string' && Number.isInteger(q.sum) })
    && list(s.given, (g) => typeof g === 'string') && list(s.back, (b) => typeof b === 'boolean') && list(s.away, (b) => typeof b === 'boolean') && list(s.ms, (n) => Number.isFinite(n))
}
export function load(shop: Shop | null): Kept {
  const out: Kept = { going: {}, last: {}, clock: false }
  try {
    const all = JSON.parse(shop?.getItem(KEY) ?? '{}') as Partial<Kept> | null
    for (const k of ['going', 'last'] as const) for (const h of HALVES) { const s = all?.[k]?.[h]; if (isSat(s, h)) out[k][h] = s }
    out.clock = all?.clock === true
  } catch { /* It starts empty. */ }
  return out
}
const store = (shop: Shop | null, all: Kept): boolean => { try { if (!shop) return false; shop.setItem(KEY, JSON.stringify(all)); return true } catch { return false } }
/** Whether it was kept. */
export const hold = (shop: Shop | null, s: Sat): boolean => { const all = load(shop); return store(shop, { ...all, going: { ...all.going, [s.half]: s } }) }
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
