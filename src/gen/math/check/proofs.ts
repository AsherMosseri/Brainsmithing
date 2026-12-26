// Proofs, pigeonholes and steps counted, for strand 24. A broken proof and a
// missing reason were read from the printed page and judged again: what's here
// is that second reading, by a few words of each. The rest is tried and
// counted. Test code only.

import { near, valueAt } from './algebra.ts'
import { frac, tidy, whole, type Checker } from './read.ts'
import { find } from './see.ts'
import { every, lines, pickOne } from './words.ts'

const upTo = (n: number, from = 1): number[] => Array.from({ length: n - from + 1 }, (_, i) => from + i)
const SAID = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten']
const plain = (s: string): string => s.replace(/`/g, '').replace(/\^2/g, '²')

/** Which line fails first, for each broken proof. */
const FAILS: readonly (readonly [string, number])[] = [
  ['Let a and b be the same number', 4], ['two odd numbers always add up', 1], ['the number 15 is a multiple of 6', 3], ['3 = −3', 4], ['n² + n + 11 is prime', 4], ['marbles in any bag', 5], ['if n² is even, then n is even. (1)', 4], ['path up a hill', 4],
  ['x² = 4x has one solution', 2], ['Claim: 5 = 7', 3], ['every prime is odd', 3], ['if 6 divides a product', 3], ['goes up 20% and then down', 3], ['Two sides of a triangle', 3], ['Let a be bigger than b', 2], ['Not every bird', 3],
]
/** What carries each argument. */
const RESTS: readonly (readonly [string, string])[] = [
  ['Let n be odd.', 'An odd number is one more than an even one'], ['n(n + 1) is always even', 'One of any two numbers in a row is even'], ['a biggest whole number, N', 'There’s no biggest whole number'], ['Suppose √2 is a/b', 'In lowest terms, a and b can’t share a factor of 2'], ['Why is it true for 3', 'It’s true for 1, so for 2, and so for 3'],
  ['Take 2k and 2j, where', 'Any two even numbers add up to an even number'], ['supposes that n is odd and shows', 'The contrapositive says the same as the claim'], ['gives a single number that breaks it', 'Yes: “every” is false if one number breaks it'], ['prove that x ≤ y', 'If they differed, one of the two would be false'], ['finitely many primes', 'Dividing by any of them leaves 1'],
]
const only = <T,>(xs: readonly T[], what: string): T => { if (xs.length !== 1) throw new Error(`${xs.length} readings of ${what}`); return xs[0] }

/** The opposite of a part, as it can be said. */
const NOT: Readonly<Record<string, string>> = {
  'n is even': 'n is odd', 'n is odd': 'n is even', 'a and b are both odd': 'at least one of a and b is even', 'x or y is over 5': 'x and y are both 5 or less', 'x isn’t 3': 'x is 3', 'n is a multiple of 3': 'n isn’t a multiple of 3', 'x or y is 0': 'neither x nor y is 0', 'at least one of a and b is even': 'a and b are both odd',
}
const proofs: Checker = (prompt, _, choices) => {
  const s = tidy(prompt), claim = /^Here the letters are whole numbers\. The claim is this\. If (.+), then (.+?)\. To prove it (.+), what do you write first\?$/.exec(s)
  if (claim) { const [, p, q, how] = claim, want = how === 'directly' ? `Suppose ${p}.` : how === 'by its contrapositive' ? `Suppose ${NOT[q]}.` : `Suppose ${p}, and ${NOT[q]}.`; return pickOne(choices, (c) => plain(c) === want) }
  const chain = /^Someone shows that a claim is true for (\d+)\. .+ it’s true for k \+ (\d+)\. Which of (.+) does that prove/.exec(s)
  if (chain) { const known = new Set([Number(chain[1])]); for (let k = 0; k < 200; k++) if (known.has(k)) known.add(k + Number(chain[2])); return every(chain[3].match(/\d+/g)!.map(Number).filter((x) => known.has(x))) }
  const sum = /^To prove (\d+) \+ (\d+) \+ (\d+) \+ … \+ (.+) = (.+) by induction/.exec(s)
  // What's added is how much the total for k + 1 is more than the total for k.
  if (sum) return (answer) => upTo(8).every((k) => near(valueAt(answer, { k: frac(k) }), valueAt(sum[5], { n: frac(k + 1) }) - valueAt(sum[5], { n: frac(k) }))) && [1, 2, 3].every((i) => near(valueAt(sum[5], { n: frac(i) }), valueAt(upTo(i).map((j) => sum[j]).join(' + '))))
  const from = /induction that (.+) > (.+) for every whole number n from some/.exec(s)
  if (from) { const put = (e: string, n: number) => valueAt(e.replace(/²/g, '^2').replace(/(\d)?n/g, (_x, d: string | undefined) => `${d ?? ''}(${n})`)), ok = (n: number) => put(from[1], n) > put(from[2], n); return whole(upTo(40).find((n) => upTo(n + 12, n).every(ok))!) }
  if (s.endsWith('Which line goes wrong first?')) { const [, at] = only(FAILS.filter(([w]) => s.includes(w)), s); if (at > lines(s).length) throw new Error('no such line'); return whole(at) }
  const [, right] = only(RESTS.filter(([w]) => s.includes(w)), s)
  return pickOne(choices, (c) => plain(c) === right)
}

// ---------- 24.11 ----------

/** How many kinds there are, from the story. */
const kinds = (s: string): number => (s.includes('days') || s.includes('day of the week') ? 7 : Number(find(s, /(\d+) (?:months|letters|states|colors|sides|suits|hours)/)[0]))
/** The most that can be taken with no kind reaching k: added one at a time. */
function most(room: readonly number[], k: number): number { const has = room.map(() => 0); let n = 0; for (let grew = true; grew;) { grew = false; for (const i of has.keys()) if (has[i] < k - 1 && has[i] < room[i]) { has[i]++; n++; grew = true } } return n }
const holes: Checker = (prompt) => {
  const s = tidy(prompt)
  const pairs = /from 1 to (\d+)\. .+ certain that two of them (add up to (\d+)|are next to each other)\?$/.exec(s)
  if (pairs) {
    const n = Number(pairs[1]), clash = (a: number, b: number) => (pairs[3] ? a + b === Number(pairs[3]) : Math.abs(a - b) === 1), left = new Set(upTo(n)), took: number[] = []
    // Taking the number that clashes with the fewest left is best where nobody clashes with more than two.
    while (left.size) { const x = [...left].sort((a, b) => [...left].filter((y) => clash(a, y)).length - [...left].filter((y) => clash(b, y)).length || a - b)[0]; took.push(x); left.delete(x); for (const y of [...left]) if (clash(x, y)) left.delete(y) }
    return whole(took.length + 1)
  }
  const diff = /multiple of (\d+)\?$/.exec(s)
  if (diff && s.startsWith('You pick any')) { const d = Number(diff[1]), took: number[] = []; for (const x of upTo(500)) if (took.every((y) => (x - y) % d)) took.push(x); return whole(took.length + 1) }
  const bag = /^A bag has (\d+) (\w+), (\d+) (\w+) and (\d+) (\w+) tiles/.exec(s)
  if (bag) { const has = [bag[1], bag[3], bag[5]].map(Number), one = /certain of a (\w+) one\?/.exec(s)?.[1], k = /certain of (\w+) of one color/.exec(s)?.[1]; if (one) { const i = [bag[2], bag[4], bag[6]].indexOf(one); let n = 0; has.forEach((h, j) => { if (j !== i) n += h }); return whole(n + 1) } return whole(most(has, SAID.indexOf(k!)) + 1) }
  // The digit tickets are told by their digits, 0 to 9.
  const n = s.includes('last digit') ? 10 : kinds(s), room = Array.from({ length: n }, () => (s.includes('13 cards in each') ? 13 : 10_000)), there = /(?:There are|You pull out|You make|You get) (\d+) \w+\. (Is it certain|At least how many)/.exec(s)
  if (there?.[2] === 'Is it certain') return Number(there[1]) > most(room, 2)
  if (there) { let k = 1; while (most(room, k + 1) < Number(there[1])) k++; return whole(k) }
  const k = /(?:certain that|sure of) (\w+)(?: of them| that)/.exec(s)![1]
  return whole(most(room, SAID.indexOf(k)) + 1)
}

// ---------- 24.16 ----------

const work: Checker = (prompt, _, choices) => {
  const s = tidy(prompt), n = (s.match(/\d+/g) ?? []).map(Number)
  if (s.includes('one after another from the start')) { const looks = (at: number) => { let k = 0; for (let i = 1; i <= n[0]; i++) { k++; if (i === at) break } return k }, all = upTo(n[0]).map(looks); return s.includes('unlucky') ? whole(Math.max(...all)) : frac(all.reduce((a, b) => a + b, 0), all.length) }
  if (s.startsWith('The time a program takes grows')) { const [a, t, b] = n, up = s.includes('square') ? 2 : s.includes('cube') ? 3 : 1; return frac(BigInt(t) * BigInt(b) ** BigInt(up), BigInt(a) ** BigInt(up)) }
  if (s.includes('which half to keep')) { let x = n[0], k = 0; while (x > 1) { x /= 2; k++ } return whole(k * (s.includes('two looks') ? 2 : 1)) }
  if (s.includes('once for each pair')) { let c = 0; for (let i = 0; i < n[0]; i++) for (let j = i + 1; j < n[0]; j++) c++; return whole(c) }
  if (/How many lines are printed\?$/.test(s)) { let c = 0; if (s.startsWith('A loop counts i')) for (let i = 1; i <= n[1]; i++) for (let j = 0; j < i; j++) c++; else for (let i = 0; i < n[0]; i++) { for (const k of n.slice(1)) c += k } return whole(c) }
  if (s.startsWith('Four programs')) {
    const N = { 'a million': 1e6, 'a hundred thousand': 1e5, 'ten million': 1e7, 'a billion': 1e9 }[find(s, /The list has (.+?)\./)[0]]!, big = s.includes('takes the most')
    // Their logs, since 2 to the millionth has no room as a number.
    const size = (t: string): number => { const x = t.replace(/`/g, ''), p = /^(\d*)n(?:\^(\d))?$/.exec(x), e = /^(\d)\^n$/.exec(x); return x === '8' ? Math.log(8) : x === 'log_2(n)' ? Math.log(Math.log2(N)) : x === '5n + 1000' ? Math.log(5 * N + 1000) : e ? N * Math.log(Number(e[1])) : Math.log(Number(p![1] || 1)) + Number(p![2] ?? 1) * Math.log(N) }
    return pickOne(choices, (c) => choices!.every((d) => d === c || (big ? size(c) > size(d) : size(c) < size(d))))
  }
  const race = /^One program takes (\d+)n steps .+ Another takes (\d*)n²\./.exec(s)
  if (race) { let k = 1; while (Number(race[2] || 1) * (k + 1) ** 2 < Number(race[1]) * (k + 1)) k++; return whole(k) }
  if (s.includes('tries every order') || s.includes('put') && s.includes('songs in order')) { let t = 1; for (let i = n[0]; i > 0; i--) t *= i; return whole(t) }
  if (s.startsWith('A program tries every group')) { let t = 1; for (let i = 0; i < n[0]; i++) t += t; return whole(t) }
  const [each, start, more] = find(s, /takes (twice|three times) as long for each thing added.+? it takes (\d+) minutes?\. .+ with (\w+) more\?$/)
  let t = Number(start)
  for (let i = 0; i < SAID.indexOf(more); i++) t = each === 'twice' ? t + t : t + t + t
  return whole(t)
}

export const CHECK_PROOFS: Readonly<Record<string, Checker>> = { 'ma.s24.06': proofs, 'ma.s24.11': holes, 'ma.s24.16': work }
