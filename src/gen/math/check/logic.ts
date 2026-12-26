// Statements about whole numbers, about lists and about everyday rules, worked
// out again by trying every case: strand 24's converses, quantifiers, and odd
// and even. Test code only.

import { exactly, valueAt } from './algebra.ts'
import { frac, tidy, whole, type Checker } from './read.ts'
import { find } from './see.ts'
import { every, pickOne, which } from './words.ts'

const upTo = (n: number, from = 1): number[] => Array.from({ length: n - from + 1 }, (_, i) => from + i)
const isPrime = (x: number): boolean => { if (x < 2) return false; for (let d = 2; d * d <= x; d++) if (x % d === 0) return false; return true }
type Test = (x: number) => boolean

/** What a kind of number is, from its name, for one or for several. */
function kind(name: string): Test {
  const s = name.replace(/\.$/, ''), read = (re: RegExp) => re.exec(s)?.slice(1).map(Number)
  const both = read(/^(?:a )?multiples? of both (\d+) and (\d+)$/), mult = read(/^(?:a )?multiples? of (\d+)$/), end = read(/^(?:a )?numbers? that ends? in (\d)(?: or (\d))?$/), over = read(/^(?:numbers )?over (\d+)$/), under = read(/^(?:numbers )?under (\d+)$/)
  if (both) return (x) => both.every((k) => (x / k) % 1 === 0)
  if (mult) return (x) => (x / mult[0]) % 1 === 0
  if (end) return (x) => end.includes(Number(String(x).at(-1)))
  if (over) return (x) => x > over[0]
  if (under) return (x) => x < under[0]
  switch (s) {
    case 'even': case 'even numbers': return (x) => '02468'.includes(String(x).at(-1)!)
    case 'odd': case 'odd numbers': return (x) => '13579'.includes(String(x).at(-1)!)
    case 'a square number': case 'square numbers': return (x) => upTo(x).some((k) => k * k === x)
    case 'a prime over 2': case 'primes over 2': return (x) => x > 2 && isPrime(x)
    case 'prime': return isPrime
    case 'one more than an odd number': return (x) => (x - 1) % 2 === 1
    case 'a number whose digits add up to a multiple of 9': return (x) => { let t = 0; for (const d of String(x)) t += Number(d); return t % 9 === 0 }
  }
  throw new Error(`no kind of number called "${s}"`)
}
/** "is even", "doesn’t end in 5", "have digits that add up to a multiple of 9": what's said of a number, or of what it takes. */
function does(s: string): Test {
  const [, no, rest] = /^(isn’t |doesn’t |is |be |being |are )?(.+)$/.exec(s.replace(/\.$/, ''))!, end = /^end(?:s|ing)? (in .+)$/.exec(rest), nine = /^(?:has|have|having) digits that (add up .+)$/.exec(rest)
  const f = kind(end ? `a number that ends ${end[1]}` : nine ? `a number whose digits ${nine[1]}` : rest)
  return no?.includes('n’t') ? (x) => !f(x) : f
}
const part = (s: string): Test => does(/^n (.+)$/.exec(s)![1])
/** A statement as something true or false of each number. */
function claim(s: string): Test {
  const t = s.replace(/\.$/, ''), arrow = (a: Test, b: Test): Test => (x) => (a(x) ? b(x) : true)
  const cond = /^If (.+), then (.+)$/.exec(t), only = /^(n .+) only if (.+)$/.exec(t), both = /^(n .+) if and only if (.+)$/.exec(t), all = /^All (.+?) ((?:are|(?<!that )end) .+)$/.exec(t), none = /^No number (.+) without (.+)$/.exec(t)
  if (cond) return arrow(part(cond[1]), part(cond[2]))
  if (both) { const [a, b] = [part(both[1]), part(both[2])]; return (x) => a(x) === b(x) }
  if (only) return arrow(part(only[1]), part(only[2]))
  if (all) return arrow(kind(all[1]), does(all[2]))
  if (none) return arrow(does(none[1]), does(none[2]))
  throw new Error(`no statement: ${s}`)
}
const MANY = upTo(1200), always = (f: Test): boolean => MANY.every(f)
/** The two parts of "If a, then b." */
const parts = (s: string): [string, string] => { const m = /^If (.+), then (.+)\.$/.exec(s)!; return [m[1], m[2]] }

// ---------- 24.04 ----------

/** Each everyday part beside its opposite. */
const OTHER: readonly (readonly [string, string])[] = [
  ['it rained', 'it didn’t rain'], ['the path is wet', 'the path is dry'], ['the library is open', 'the library is closed'], ['its sign is lit', 'its sign is dark'], ['the battery is dead', 'the battery still works'], ['the lamp is off', 'the lamp is on'], ['the bell rang', 'the bell hasn’t rung'], ['the hall is full', 'the hall isn’t full'],
  ['the oven is on', 'the oven is off'], ['its door is warm', 'its door is cool'], ['the gate is locked', 'the gate is unlocked'], ['the red light is on', 'the red light is off'], ['the file is saved', 'the file isn’t saved'], ['its name is in the list', 'its name isn’t in the list'], ['the train is late', 'the train is on time'], ['the platform is crowded', 'the platform isn’t crowded'],
]
const conditionals: Checker = (prompt, _, choices) => {
  const s = tidy(prompt), given = /(If n .+?\.) (?=Which|Is its|What is|\(1\))/.exec(s)?.[1]
  const name = /Which is its (\w+)\?$/.exec(s)?.[1]
  if (name && given) {
    const [a, b] = parts(given), no = (x: string) => x.replace(/^n is /, 'n isn’t ').replace(/^n ends /, 'n doesn’t end '), want = name === 'converse' ? `If ${b}, then ${a}.` : name === 'inverse' ? `If ${no(a)}, then ${no(b)}.` : `If ${no(b)}, then ${no(a)}.`
    return pickOne(choices, (c) => c === want)
  }
  if (/^This is true/.test(s) && given) {
    const [a, b] = parts(given), back = claim(`If ${b}, then ${a}.`)
    if (!always(claim(given))) throw new Error(`not true: ${given}`)
    // The converse and the inverse are true or false together.
    return s.includes('smallest n') ? whole(MANY.find((x) => !back(x))!) : always(back)
  }
  if (s.startsWith('Here is a statement about')) { const f = claim(given!); return every(which(s, (x) => { const g = claim(x); return MANY.every((n) => f(n) === g(n)) })) }
  if (s.startsWith('“If and only if”')) return every(which(s, (x) => always(claim(x))))
  const need = /^Think of a whole number from 1 up\. To (.+), is it enough to (.+), or is it needed, or both\?$/.exec(s)
  if (need) { const [b, a] = [does(need[1]), does(need[2])], e = MANY.every((x) => !a(x) || b(x)), n = MANY.every((x) => !b(x) || a(x)); return pickOne(choices, (c) => c === (e && n ? 'Both enough and needed' : e ? 'Enough, but not needed' : n ? 'Needed, but not enough' : 'Neither one')) }
  const [p, q, now] = find(s, /^The rule always holds: if (.+), (.+)\. Right now, (.+)\. What follows\?$/), says = (x: string, w: readonly [boolean, boolean]): boolean => { const i = [p, q].findIndex((y) => y === x), pair = OTHER.find((o) => o.includes(x))!; if (i >= 0) return w[i]; const twin = pair.find((y) => y !== x)!; return !w[[p, q].indexOf(twin)] }
  const worlds = ([[true, true], [true, false], [false, true], [false, false]] as const).filter(([a, b]) => (a ? b : true)).filter((w) => says(now, w)), about = OTHER.find((o) => o.includes(now))!.includes(p) ? 1 : 0
  return pickOne(choices, (c) => { if (c === 'The rule must be false') return false; if (c.startsWith('Nothing certain')) return new Set(worlds.map((w) => w[about])).size > 1; return worlds.every((w) => says(c[0].toLowerCase() + c.slice(1), w)) })
}

// ---------- 24.05 ----------

/** Whether a statement about every or some of a few things holds, given which of them have it. */
function quantified(s: string, has: readonly boolean[]): boolean {
  if (/^Every/.test(s)) return has.every(Boolean)
  if (/^No/.test(s)) return !has.some(Boolean)
  if (/^At least one .*isn’t/.test(s)) return has.some((x) => !x)
  if (/^At least one/.test(s)) return has.some(Boolean)
  if (/^Most of them aren’t/.test(s)) return has.filter((x) => !x).length * 2 > has.length
  if (/^Most of them are/.test(s)) return has.filter(Boolean).length * 2 > has.length
  throw new Error(`no quantifier in "${s}"`)
}
const bits = (n: number): boolean[][] => upTo(2 ** n - 1, 0).map((i) => upTo(n - 1, 0).map((k) => Boolean((i >> k) & 1)))
/** The same for two at once: who does what, as a table. */
function paired(s: string, does: readonly boolean[][]): boolean {
  if (/^For every \w+, there’s an? \w+ the \w+ /.test(s)) return does.every((row) => row.some((x) => !x))
  const [, who, what] = /^(Every|At least one) \w+ .+? (at least one|every|no) \w+\.$/.exec(s)!, one = (row: readonly boolean[]) => (what === 'every' ? row.every(Boolean) : what === 'no' ? !row.some(Boolean) : row.some(Boolean))
  return who === 'Every' ? does.every(one) : does.some(one)
}
const relation = (t: string): ((x: number, y: number) => boolean) => {
  const [, l, op, r] = /^(.+) ([=<>≤≥]) (.+)$/.exec(t)!, at = (e: string, x: number, y: number) => Number(exactly(valueAt(e, { x: frac(x), y: frac(y) })).p)
  return (x, y) => { const a = at(l, x, y), b = at(r, x, y); return op === '=' ? a === b : op === '<' ? a < b : op === '>' ? a > b : op === '≤' ? a <= b : a >= b }
}
const some: Checker = (prompt, _, choices) => {
  const s = tidy(prompt), said = /^Someone says: “(.+)” Which is true exactly when that’s false\?$/.exec(s)?.[1]
  if (said && choices!.some((c) => c.startsWith('Most'))) return pickOne(choices, (c) => [2, 3, 4].every((n) => bits(n).every((w) => quantified(c, w) !== quantified(said, w))))
  if (said) return pickOne(choices, (c) => bits(4).concat(bits(6).filter((_x, i) => i % 5 === 0)).every((w) => { const rows = w.length === 4 ? [w.slice(0, 2), w.slice(2)] : [w.slice(0, 3), w.slice(3)]; return paired(c, rows) !== paired(said, rows) }))
  if (s.startsWith('Look at the numbers')) { const xs = find(s, /^Look at the numbers (.+?)\./)[0].match(/\d+/g)!.map(Number); return every(which(s, (x) => { const [, how, k] = /^(Every one is|At least one is|None is|At least one isn’t) (.+)\.$/.exec(x)!, f = xs.map(kind(k)); return how === 'Every one is' ? f.every(Boolean) : how === 'None is' ? !f.some(Boolean) : how === 'At least one is' ? f.some(Boolean) : !f.every(Boolean) })) }
  const wrong = /^Someone claims that (.+) is prime for every/.exec(s)
  if (wrong) return whole(upTo(200).find((n) => !isPrime(Number(exactly(valueAt(wrong[1], { n: frac(n) }), 1n).p)))!)
  const hi = Number(/from 1 to (\d+), and they can be the same/.exec(s)?.[1] ?? 5), ds = upTo(hi)
  if (s.includes('For how many values of x')) { const f = relation(find(s, /is there a y with (.+)\?$/)[0]); return whole(ds.filter((x) => ds.some((y) => f(x, y))).length) }
  return every(which(s, (c) => {
    const each = /^For every x there’s a y with (.+)\.$/.exec(c), one = /^There’s one y that has (.+) for every x\.$/.exec(c), all = /^Every x and every y have (.+)\.$/.exec(c), any = /^There’s an x and a y with (.+)\.$/.exec(c), f = relation((each ?? one ?? all ?? any)![1])
    if (each) return ds.every((x) => ds.some((y) => f(x, y)))
    if (one) return ds.some((y) => ds.every((x) => f(x, y)))
    return all ? ds.every((x) => ds.every((y) => f(x, y))) : ds.some((x) => ds.some((y) => f(x, y)))
  }))
}

// ---------- 24.08 ----------

const SAID = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve']
const value = (e: string, n: number, k = 0): bigint => exactly(valueAt(e, { n: frac(n), k: frac(k) }), 1n).p
const shared = (a: bigint, b: bigint): bigint => (b ? shared(b, a % b) : a)
/** What shows that each puzzle can't be done, by a few words of the puzzle. */
const SHOWS: readonly (readonly [string, string])[] = [
  ['light switches', 'The number that’s on is always even'], ['checkerboard. Dominoes', 'Each domino covers one square of each color'], ['plus or a minus', 'Changing a sign never changes odd to even'], ['shake hands', 'The handshakes counted by everyone add up to an even number'], ['A path on square paper', 'Each move switches the color of the square, as on a checkerboard'],
  ['Three whole numbers', 'One even number makes the whole product even'], ['A machine shows the number', 'Both buttons keep an even number even'], ['coins are heads', 'The number of tails always stays odd'],
]
const parity: Checker = (prompt, _, choices) => {
  const s = tidy(prompt), one = /^The number n is (odd|even) and k is (odd|even)\. Is (.+) always even\?$/.exec(s)
  if (one) return upTo(5).every((i) => upTo(5).every((j) => value(one[3], 2 * i + Number(one[1] === 'odd'), 2 * j + Number(one[2] === 'odd')) % 2n === 0n))
  if (s.startsWith('Here n and k')) return every(which(s, (e) => upTo(8).every((n) => upTo(8).every((k) => value(e.replace(/\.$/, ''), n, k) % 2n === 0n))))
  const big = /always divides (.+)\?$/.exec(s)
  if (big) return frac(upTo(60).map((n) => value(big[1], n)).reduce(shared))
  if (s.endsWith('What shows it?')) { const hits = SHOWS.filter(([w]) => s.includes(w)); if (hits.length !== 1) throw new Error(`${hits.length} puzzles`); return pickOne(choices, (c) => c === hits[0][1]) }
  const cards = /^There are (\w+) cards on a table, and (\w+) of them (?:is|are) face up\. Each move turns over exactly (\w+) cards\./.exec(s)
  if (cards) {
    // Every arrangement of the cards, not only how many are up.
    const [n, up, k] = cards.slice(1).map((w) => SAID.indexOf(w)), full = 2 ** n - 1, moves = upTo(full).filter((x) => x.toString(2).replace(/0/g, '').length === k), seen = new Set([2 ** up - 1]), todo = [2 ** up - 1]
    for (const at of todo) { if (at === full) return true; for (const m of moves) if (!seen.has(at ^ m)) { seen.add(at ^ m); todo.push(at ^ m) } }
    return false
  }
  const odds = /^Someone picks (\w+) odd numbers.+ add up to (\d+)\?$/.exec(s)
  if (odds) { const n = SAID.indexOf(odds[1]), t = Number(odds[2]); let sums = new Set([0]); for (let i = 0; i < n; i++) sums = new Set([...sums].flatMap((x) => upTo(t).filter((d) => d % 2 === 1 && x + d <= t).map((d) => x + d))); return sums.has(t) }
  const [jump, n, at] = find(s, /Each jump is (\d+) to the right or \d+ to the left\. After (\w+) jumps it’s at (\d+)\./), N = SAID.indexOf(n), hits = upTo(N, 0).filter((r) => { let x = 0; for (let i = 0; i < N; i++) x += i < r ? Number(jump) : -Number(jump); return x === Number(at) })
  if (hits.length !== 1) throw new Error('not one number of jumps')
  return whole(hits[0])
}

export const CHECK_LOGIC: Readonly<Record<string, Checker>> = { 'ma.s24.04': conditionals, 'ma.s24.05': some, 'ma.s24.08': parity }
