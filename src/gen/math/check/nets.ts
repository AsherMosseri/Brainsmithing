// Strand 24's networks, worked out again from the picture's words by trying
// everything: every path, every tree, every coloring. Test code only.

import { feq, tidy, whole, type Checker } from './read.ts'
import { find } from './see.ts'
import { every, pickOne, which } from './words.ts'

type Edge = readonly [a: string, b: string, cost: number]
const edges = (pic: string): Edge[] => [...find(pic, /Its lines[^:]*: (.+)\.$/)[0].matchAll(/(\w) to (\w)(?:, (\d+))?(, drawn thick)?/g)].map((m) => [m[1], m[2], Number(m[3] ?? 1)] as const)
const names = (pic: string): string[] => find(pic, /places: (.+?)\. Its lines/)[0].match(/\b[A-Z]\b/g)!
const ints = (s: string): number[] => (s.match(/\d+/g) ?? []).map(Number)
const SAID = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight']
const num = (s: string): number => (SAID.includes(s.toLowerCase()) ? SAID.indexOf(s.toLowerCase()) : Number(s))

// ---------- tracing ----------

/** Places from which every line can be walked exactly once, found by walking. */
function startsOf(at: readonly string[], es: readonly (readonly [string, string])[]): string[] {
  const used = es.map(() => false), dead = new Set<string>()
  const walk = (x: string, left: number): boolean => {
    if (!left) return true
    const key = `${x}${used.map(Number).join('')}`
    if (dead.has(key)) return false
    for (const [i, [a, b]] of es.entries()) if (!used[i] && (a === x || b === x)) { used[i] = true; const ok = walk(a === x ? b : a, left - 1); used[i] = false; if (ok) return true }
    dead.add(key)
    return false
  }
  return at.filter((x) => { dead.clear(); return walk(x, es.length) })
}
/** The fewest strokes: one more than the lines that have to be added for one stroke to do. */
function strokes(at: readonly string[], es: readonly (readonly [string, string])[]): number {
  let layer: (readonly [string, string])[][] = [[...es]]
  for (let k = 1; k < 5; k++) {
    if (layer.some((x) => startsOf(at, x).length)) return k
    // Adding a line between two places that have an odd number is the only way it can help.
    layer = layer.flatMap((x) => { const bad = at.filter((a) => x.filter((e) => e.includes(a)).length % 2); return bad.slice(1, 2).map((b): (readonly [string, string])[] => [...x, [bad[0], b]]) })
  }
  throw new Error('too many strokes')
}
/** Whether lines can give each place its number, two places joined as often as you like: join the two that want the most. */
function canBe(ds: number[]): boolean { const d = [...ds]; for (;;) { d.sort((a, b) => b - a); if (d[0] === 0) return true; if (d[1] === 0) return false; d[0]--; d[1]-- } }

export const tracing: Checker = (prompt, pic, choices) => {
  const s = tidy(prompt)
  if (s.startsWith('Each list says')) return every(which(s, (x) => canBe(x.match(/[a-z]+/gi)!.filter((w) => w !== 'and').map(num))))
  if (s.startsWith('A map has')) { const [n] = find(s, /^A map has (\w+)/), ds = ints(s); if (ds.length !== num(n)) throw new Error('not one each'); let t = 0; for (const d of ds) for (let i = 0; i < d; i++) t += 0.5; return whole(t) }
  const at = names(pic), es = edges(pic).map(([a, b]) => [a, b] as const)
  if (s.startsWith('How many lines meet')) return whole(es.filter((e) => e.includes(find(s, /at (\w)\?/)[0])).length)
  if (s.startsWith('Can you trace')) return startsOf(at, es).length > 0
  if (s.startsWith('At how many places')) return whole(at.filter((a) => es.flat().filter((x) => x === a).length % 2 === 1).length)
  if (s.startsWith('You draw this')) return whole(strokes(at, es))
  const ok = startsOf(at, es)
  return pickOne(choices, (c) => (c === 'Anywhere' ? ok.length === at.length : ok.length < at.length && [...ok].sort().join(' or ') === c.replace(' only', '')))
}

// ---------- routes and trees ----------

/** Every way from one place to another that visits nowhere twice, by its length. */
function* walks(es: readonly Edge[], at: string, to: string, seen: readonly string[] = [at], far = 0): Generator<number> {
  if (at === to) { yield far; return }
  for (const [a, b, c] of es) { const next = a === at ? b : b === at ? a : null; if (next && !seen.includes(next)) yield* walks(es, next, to, [...seen, next], far + c) }
}
const allJoined = (at: readonly string[], es: readonly Edge[]): boolean => { const seen = [at[0]]; for (let i = 0; i < seen.length; i++) for (const [a, b] of es) for (const [x, y] of [[a, b], [b, a]]) if (x === seen[i] && !seen.includes(y)) seen.push(y); return seen.length === at.length }
/** Every set of n − 1 lines that joins everything. */
function trees(at: readonly string[], es: readonly Edge[]): Edge[][] {
  const out: Edge[][] = [], go = (i: number, got: Edge[]) => { if (got.length === at.length - 1) { if (allJoined(at, got)) out.push(got); return } if (i === es.length) return; go(i + 1, [...got, es[i]]); go(i + 1, got) }
  go(0, [])
  return out
}
const cost = (es: readonly Edge[]): number => es.reduce((s, e) => s + e[2], 0)
export const routing: Checker = (prompt, pic, choices) => {
  const s = tidy(prompt), n = ints(s)
  if (s.includes(', joined by as few ')) { let k = 1, lines = 0; while (k < n[0]) { k++; lines++ } return whole(lines) }
  if (s.startsWith('A network has')) return whole(n[1] - (n[0] - 1))
  const at = names(pic), es = edges(pic), least = (xs: readonly Edge[], a: string, b: string) => Math.min(...walks(xs, a, b))
  if (/How many miles is it from/.test(s)) { const by = find(s, /is it from (.+)\?$/)[0].split(' to '); return whole(by.slice(1).reduce((t, b, i) => t + es.find((e) => e.includes(by[i]) && e.includes(b))![2], 0)) }
  const shut = /The road from (\w) to (\w) is closed/.exec(s), way = /shortest way from (\w) to (\w)/.exec(s)
  if (way) return whole(least(shut ? es.filter((e) => !(e.includes(shut[1]) && e.includes(shut[2]))) : es, way[1], way[2]))
  if (/least it can cost/.test(s)) return whole(Math.min(...trees(at, es).map(cost)))
  // The next line is in the cheapest tree, and every line in it that's cheaper has been taken.
  const best = trees(at, es).reduce((a, b) => (cost(b) < cost(a) ? b : a)).sort((a, b) => a[2] - b[2]), took = [...find(s, /you’ve taken (.+)\. Which/)[0].matchAll(/(\w) to (\w)/g)].map((m) => m[1] + m[2])
  if (best.slice(0, took.length).some(([a, b]) => !took.includes(a + b))) throw new Error('not the cheapest so far')
  const [a, b] = best[took.length]
  return pickOne(choices, (c) => c === `${a} to ${b}`)
}

// ---------- coloring ----------

/** Every coloring of the places that works, one by one. */
function* colored(at: readonly string[], es: readonly Edge[], k: number): Generator<Record<string, number>> {
  for (let i = 0; i < k ** at.length; i++) { const c = Object.fromEntries(at.map((a, j) => [a, Math.floor(i / k ** j) % k])); if (es.every(([a, b]) => c[a] !== c[b])) yield c }
}
const enough = (at: readonly string[], es: readonly Edge[]): number => { for (let k = 1; ; k++) for (const c of colored(at, es, k)) if (c) return k }
const HUES = ['red', 'blue', 'green', 'yellow']
export const coloring: Checker = (prompt, pic, choices) => {
  const s = tidy(prompt)
  if (s.startsWith('There are')) { const list = find(s, /The pairs that [a-z ]+? are ((?:[A-Z]{2}\b(?:, | and |, and )?)+)\. What/)[0].match(/\b[A-Z]{2}\b/g)!, [from, to] = find(s, /, (\w) to (\w)\. Two/), at = [...'ABCDEFGHI'].filter((x) => x >= from && x <= to); return whole(enough(at, list.map((p) => [p[0], p[1], 1] as const))) }
  const at = names(pic), es = edges(pic)
  if (s.startsWith('Color it with')) { const of: Record<string, string> = {}; for (const m of s.matchAll(/(red|blue|green) for ((?:[A-Z](?:, | and )?)+)/g)) for (const x of m[2].match(/[A-Z]/g)!) of[x] = m[1]; if (Object.keys(of).length !== at.length) throw new Error('not all colored'); return whole(es.filter(([a, b]) => of[a] === of[b]).length) }
  const k = /^You have (\w+) colors/.exec(s)
  if (k && s.includes('In how many ways')) { let c = 0; for (const x of colored(at, es, num(k[1]))) if (x) c++; return whole(c) }
  if (k) { const [who] = find(s, /How many colors can (\w) be/), near = es.filter((e) => e.includes(who)).map(([a, b]) => (a === who ? b : a)), of = Object.fromEntries([...s.matchAll(/(\w) is (red|blue|green)/g)].map((m) => [m[1], m[2]])); return whole(num(k[1]) - new Set(near.map((x) => { if (!of[x]) throw new Error('one isn’t colored'); return of[x] })).size) }
  if (s.startsWith('Joined places')) return whole(enough(at, es))
  const [a, b, c] = find(s, /(\w) is red and (\w) is blue\. What color is (\w)\?/), can = new Set([...colored(at, es, 3)].filter((x) => x[a] === 0 && x[b] === 1).map((x) => HUES[x[c]]))
  if (!can.size) throw new Error('no coloring')
  return pickOne(choices, (x) => (can.size > 1 ? x.startsWith('It could') : can.has(x.toLowerCase())))
}
export { feq }
