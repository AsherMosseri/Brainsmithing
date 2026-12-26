// Strand 24, worked out again from the printed words: sets are filled in and
// counted, statements tried in every row. Test code only.

import { near, valueAt } from './algebra.ts'
import { CHECK_LOGIC } from './logic.ts'
import { coloring, routing, tracing } from './nets.ts'
import { CHECK_PROOFS } from './proofs.ts'
import { calc, frac, tidy, whole, type Checker } from './read.ts'
import { find } from './see.ts'
import { cases, every, lines, pickOne, truth, which, type On } from './words.ts'

const upTo = (n: number, from = 1): number[] => Array.from({ length: n - from + 1 }, (_, i) => from + i)
const ints = (s: string): number[] => (s.match(/\d+/g) ?? []).map(Number)
const isPrime = (x: number): boolean => x > 1 && upTo(x - 1, 2).every((d) => x % d !== 0)

// ---------- 24.01 ----------

const FITS: Readonly<Record<string, (x: number) => boolean>> = {
  'the even numbers': (x) => /[02468]$/.test(String(x)), 'the odd numbers': (x) => /[13579]$/.test(String(x)), 'the primes': isPrime, 'the square numbers': (x) => Number.isInteger(Math.sqrt(x)), 'the factors of 12': (x) => [1, 2, 3, 4, 6, 12].includes(x),
}
const ruleOf = (s: string): ((x: number) => boolean) => {
  const of = /^the multiples of (\d+)$/.exec(s), over = /^the numbers over (\d+)$/.exec(s), under = /^the numbers under (\d+)$/.exec(s)
  if (of) return (x) => Array.from({ length: 50 }, (_, i) => i * Number(of[1])).includes(x)
  return over ? (x) => x > Number(over[1]) : under ? (x) => x < Number(under[1]) : FITS[s]
}
const sets: Checker = (prompt, pic, choices) => {
  const s = tidy(prompt)
  if (pic.startsWith('Two overlapping circles')) {
    const [a, b] = find(pic, /in a box, (\w) and (\w)\./), at = [find(pic, new RegExp(`Only in ${a}: (\\d+)`))[0], find(pic, /In both: (\d+)/)[0], find(pic, new RegExp(`Only in ${b}: (\\d+)`))[0], find(pic, /Outside both: (\d+)/)[0]].map(Number)
    const parts: On[] = [[true, false], [true, true], [false, true], [false, false]].map(([x, y]) => ({ [a.toLowerCase()]: x, [b.toLowerCase()]: y }))
    const what = /(?:How many are in|Which are in) (.+)\?/.exec(s)![1], inIt = parts.flatMap((w, i) => (truth(what, w) ? [at[i]] : []))
    return s.startsWith('The picture’s four parts') ? every(inIt) : whole(inIt.reduce((x, y) => x + y, 0))
  }
  const two = /^(\w) = ([\d, ]+) and (\w) = ([\d, ]+)\. What’s in (.+)\? List every one\.$/.exec(s)
  if (two) { const [, a, xs, b, ys, what] = two, A = ints(xs), B = ints(ys); return every(upTo(40).filter((x) => truth(what, { [a.toLowerCase()]: A.includes(x), [b.toLowerCase()]: B.includes(x) }) && (A.includes(x) || B.includes(x)))) }
  const rules = /^Sort the whole numbers from 1 to (\d+)\. A is (.+?) and B is (.+?)\. What’s in (.+)\? List every one\.$/.exec(s)
  if (rules) { const f = ruleOf(rules[2]), g = ruleOf(rules[3]); return every(upTo(Number(rules[1])).filter((x) => truth(rules[4], { a: f(x), b: g(x) }))) }
  const same = /^Which is always the same set as (.+)\?$/.exec(s)
  if (same) { const ls = [...new Set(same[1].match(/\b[A-Z]\b/g) ?? [])], all = [...new Set([...ls, ...(choices!.join(' ').match(/\b[A-Z]\b/g) ?? [])])].join('').toLowerCase(); return pickOne(choices, (c) => cases(all).every((w) => truth(c, w) === truth(same[1], w))) }
  const n = Number(find(s, /^A set has (\d+) things/)[0]), every_ = upTo(2 ** n - 1, 0).map((x) => x.toString(2).padStart(n, '0'))
  return whole(every_.filter((x) => (s.includes('leave at least one thing out') ? x.includes('0') : s.includes('at least one thing in them') ? x.includes('1') : true)).length)
}

// ---------- 24.02 ----------

/** Everyone, as which groups each one is in, from how many are in each part. */
const count = (parts: readonly (readonly [string, number])[], ok: (at: string) => boolean): number => parts.reduce((s, [at, n]) => s + (ok(at) ? n : 0), 0)
const overlap: Checker = (prompt) => {
  const s = tidy(prompt), n = ints(s)
  if (s.startsWith('Look at the whole numbers')) {
    const [, top, a, b] = n, not = s.includes('not multiples')
    return whole(upTo(top).filter((x) => { const hit = x % a === 0 || x % b === 0; return not ? !hit : hit }).length)
  }
  if (s.startsWith('In a list of')) {
    const [a, b, c, ab, ac, bc, all] = n, parts: [string, number][] = [['abc', all], ['ab', ab - all], ['ac', ac - all], ['bc', bc - all], ['a', a - ab - ac + all], ['b', b - ab - bc + all], ['c', c - ac - bc + all]]
    if (parts.some(([, k]) => k < 0)) throw new Error(`can't be: ${s}`)
    return whole(count(parts, () => true))
  }
  if (/What is the (greatest|smallest) number that could/.test(s)) { const [all, a, b] = n, can = upTo(all, 0).filter((c) => c <= a && c <= b && a + b - c <= all); return whole(s.includes('greatest') ? can.at(-1)! : can[0]) }
  if (/ Another \d+ .*neither/.test(s)) { const [all, a, b, z] = n, hit = upTo(all, 0).filter((c) => c <= a && c <= b && (a - c) + (b - c) + c + z === all); if (hit.length !== 1) throw new Error('not one'); return whole(hit[0]) }
  const [a, b, c] = n, [, x, y] = /^Of some \w+, \d+ (.+?), \d+ (.+?), and \d+ \w+ both\. /.exec(s)!, parts: [string, number][] = [['a', a - c], ['ab', c], ['b', b - c]]
  if (/at least one\?$/.test(s)) return whole(count(parts, () => true))
  const [, yes, no] = /How many (.+?) but don’t (.+?)\?$/.exec(s)!
  if ([x, y].sort().join() !== [yes, no].sort().join()) throw new Error(`other groups: ${s}`)
  return whole(count(parts, (at) => at === (yes === x ? 'a' : 'b')))
}

// ---------- 24.03 ----------

const tables: Checker = (prompt, pic, choices) => {
  const s = tidy(prompt), quoted = /“(.+?)”/.exec(s)?.[1]
  const one = /^p is (true|false) and q is (true|false)\. Is “(.+)” true\?$/.exec(s)
  if (one) return truth(one[3], { p: one[1] === 'true', q: one[2] === 'true' })
  if (s.startsWith('In which rows')) { const rows = [...pic.matchAll(/(\d): ([TF]), ([TF])\./g)]; return every(rows.filter((r) => truth(quoted!, { p: r[2] === 'T', q: r[3] === 'T' })).map((r) => Number(r[1]))) }
  if (s.startsWith('Each of p, q and r')) return whole(cases('pqr').filter((w) => truth(quoted!, w)).length)
  if (s.startsWith('Which is true in exactly')) return pickOne(choices, (c) => cases('pq').every((w) => truth(c, w) === truth(quoted!, w)))
  if (lines(s).length !== 4) throw new Error(`no table question: ${s}`)
  return every(which(s, (x) => cases('pq').every((w) => truth(x, w))))
}

// ---------- 24.07 ----------

/** What's left after going down or up by n until it's from 0 to n − 1. */
const left = (a: number, n: number): number => { while (a >= n) a -= n; while (a < 0) a += n; return a }
const mods: Checker = (prompt) => {
  const s = tidy(prompt), n = ints(s)
  const sum = /^What is \((\d+) ([+×]) (\d+)\) mod (\d+)\?$/.exec(s), pow = /^What is (\d+)(?:\^(\d+)|([²³])) mod (\d+)\?$/.exec(s), one = /^What is (−?)(\d+) mod (\d+)\?/.exec(s), solve = /^What x from 0 to (\d+) makes (\d+)x is the same as (\d+) mod (\d+)\?$/.exec(s)
  if (sum) { const [a, b, k] = [sum[1], sum[3], sum[4]].map(Number); return whole(left(sum[2] === '+' ? a + b : a * b, k)) }
  if (pow) { let x = 1n; for (let i = 0; i < Number(pow[2] ?? (pow[3] === '²' ? 2 : 3)); i++) x *= BigInt(pow[1]); return whole(Number(x % BigInt(pow[4]))) }
  if (one) return whole(left(one[1] ? -Number(one[2]) : Number(one[2]), Number(one[3])))
  if (solve) { const [, a, b, k] = solve.slice(1).map(Number), hits = upTo(k - 1, 0).filter((x) => left(a * x, k) === b); if (hits.length !== 1) throw new Error('not one x'); return whole(hits[0]) }
  if (s.startsWith('Which of')) { const [k, b] = [n.at(-1)!, n.at(-2)!]; return every(n.slice(0, -2).filter((x) => (x - b) % k === 0)) }
  const ds = find(s, /^A ticket’s number is ([\d ]+) and then/)[0].split(' ').map(Number), k = Number(find(s, /has to be 0 mod (\d+)/)[0]), three = s.includes('three times each')
  const so = ds.flatMap((d, i) => (three && [0, 2, 4].includes(i) ? [d, d, d] : [d])).reduce((x, y) => x + y, 0), ok = upTo(9, 0).filter((c) => Number.isInteger((so + c) / k))
  if (ok.length !== 1) throw new Error(`${ok.length} digits fit: ${s}`)
  return whole(ok[0])
}

// ---------- 24.09 ----------

/** A number as its digits' worth, a digit at a time from the left. */
const from = (d: string, b: number): number => { let v = 0; for (const c of d) { const x = '0123456789ABCDEF'.indexOf(c); if (x < 0 || x >= b) throw new Error(`${c} isn't a digit in base ${b}`); v = v * b + x } return v }
/** In a base, by dividing again and again. */
const to = (x: number, b: number): string => { let out = ''; for (; x > 0; x = Math.floor(x / b)) out = '0123456789ABCDEF'[x % b] + out; return out }
const NTH = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth']
const bases: Checker = (prompt) => {
  const s = prompt.replace(/,(?=\d{3})/g, ''), w = /^The number (\d+) is written in base (\d+)/.exec(s), t = /^What is (\d+) in base (\d+)\?$/.exec(s), place = /^In base (\d+), how much is a 1 worth in the (\w+) place/.exec(s), hex = /the base 16 number (\w+) in base 10/.exec(s), sum = /^These are in base 2\. What is (\d+) \+ (\d+), in base 2\?$/.exec(s), any = /^In some base, the number (\d+) is worth (\d+)\./.exec(s)
  if (w) return whole(from(w[1], Number(w[2])))
  if (t) return whole(Number(to(Number(t[1]), Number(t[2]))))
  if (place) return whole(from(`1${'0'.repeat(NTH.indexOf(place[2]))}`, Number(place[1])))
  if (hex) return whole(from(hex[1], 16))
  if (sum) return whole(Number(to(from(sum[1], 2) + from(sum[2], 2), 2)))
  if (!any) throw new Error(`no base question: ${s}`)
  const top = Math.max(...[...any[1]].map(Number)), hits = upTo(16, 2).filter((b) => b > top && from(any[1], b) === Number(any[2]))
  if (hits.length !== 1) throw new Error('not one base')
  return whole(hits[0])
}

// ---------- 24.10 ----------

/** The biggest number that divides both, by trying each one down from the smaller. */
const shares = (a: number, b: number): number => upTo(Math.min(a, b)).findLast((k) => a % k === 0 && b % k === 0)!
const euclid: Checker = (prompt) => {
  const s = tidy(prompt), [a, b] = ints(s.replace(/^On a number line you start at 0\. /, ''))
  if (s.startsWith('The greatest common factor of') && s.includes('smaller number')) return whole(left(a, b))
  if (s.startsWith('On a number line')) { for (let x = 1; ; x++) for (let k = 0; k <= b; k++) if ((k * a - x) % b === 0) return whole(x) }
  if (s.includes('least common multiple')) { if (Number(find(s, / is (\d+)\. What/)[0]) !== shares(a, b)) throw new Error('not their factor'); let k = a; while (k % b) k += a; return whole(k) }
  if (/^What is \d+\/\d+ as a fraction/.test(s)) return frac(a, b)
  if (!/^Use remainders\. |^A floor is .+ square tiles/.test(s)) throw new Error(`nothing to share: ${s}`)
  return whole(shares(a, b))
}

// ---------- 24.12 ----------

/** Every way to climb, move by move. */
const ways = (n: number, by: readonly number[]): number => (n === 0 ? 1 : by.reduce((t, k) => t + (n >= k ? ways(n - k, by) : 0), 0))
const SAID = ['zero', 'one', 'two', 'three', 'four', 'five']
const again: Checker = (prompt) => {
  const s = tidy(prompt), rule = /a\(n\) = (.+?)\. What is a\((\d+)\)\?$/.exec(s)
  if (rule) {
    const at: number[] = [NaN, ...[...s.matchAll(/a\([12]\) = (−?\d+)/g)].map((m) => Number(m[1].replace('−', '-')))]
    while (at.length <= Number(rule[2])) { const e = rule[1].replace(/(\d*)a\(n − (\d)\)/g, (_, k: string, back: string) => `(${k || 1} × ${at[at.length - Number(back)]})`), v = calc(e); at.push(Number(v.p) / Number(v.q)) }
    return whole(at[Number(rule[2])])
  }
  const same = /^In ([\d, ]+), each number is (\w+)(?: times)? the one before, plus the same amount\./.exec(s)
  if (same) { const xs = ints(same[1]), k = same[2] === 'twice' ? 2 : SAID.indexOf(same[2]), gaps = xs.slice(1).map((x, i) => x - k * xs[i]); if (new Set(gaps).size !== 1) throw new Error('not the same amount'); return whole(gaps[0]) }
  const up = /^You go up (\d+) stairs, taking (.+?) at a time/.exec(s)
  if (up) return whole(ways(Number(up[1]), up[2].match(/[a-z]+/g)!.filter((x) => x !== 'or').map((x) => SAID.indexOf(x))))
  if (/is the same after every|it’s the same after every/.test(s)) { const [kept, more] = ints(s); for (let x = 1; ; x++) if ((x * kept) / 100 + more === x) return whole(x) }
  const seq = /^A sequence goes ([\d, ]+) and so on\. .+ What expression in n/.exec(s)
  if (seq) { const xs = ints(seq[1]); return (answer) => xs.every((x, i) => near(valueAt(answer.replace(/n/g, `(${i + 1})`)), valueAt(String(x)))) }
  const n = ints(s).at(-1)!, lines_ = /^(?:Straight lines|A sheet of paper that goes on forever)/.test(s)
  // Lines y = kx + k² have no two crossings alike: count them, or count the pieces from them (one more than the lines and the crossings).
  if (lines_) { const seen = new Set<string>(); for (let i = 1; i <= n; i++) for (let j = i + 1; j <= n; j++) seen.add(`${-(i + j)} ${-i * j}`); if (seen.size !== (n * (n - 1)) / 2) throw new Error('three meet'); return whole(s.startsWith('A sheet') ? 1 + n + seen.size : seen.size) }
  let c = 0
  if (s.startsWith('Friends come to a meeting')) { for (let i = 0; i < n; i++) for (let j = 0; j < i; j++) c++; return whole(c) }
  if (!s.startsWith('A pattern of dots')) throw new Error(`no recurrence: ${s}`)
  for (let i = 0, odd = 1; i < n; i++, odd += 2) c += odd
  return whole(c)
}

export const CHECK_S24: Readonly<Record<string, Checker>> = { ...CHECK_LOGIC, ...CHECK_PROOFS, 'ma.s24.01': sets, 'ma.s24.02': overlap, 'ma.s24.03': tables, 'ma.s24.07': mods, 'ma.s24.09': bases, 'ma.s24.10': euclid, 'ma.s24.12': again, 'ma.s24.13': tracing, 'ma.s24.14': routing, 'ma.s24.15': coloring }
