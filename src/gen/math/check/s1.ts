// Independent answers for strand 1, from the prompt's words alone: brute
// force and direct arithmetic, never the generator's way.

import { calc, missing, numbers, read, whole, type Checker } from './read.ts'
import { STORIES } from './story.ts'

const range = (lo: number, hi: number) => Array.from({ length: Math.max(0, hi - lo + 1) }, (_, i) => lo + i)
const factors = (n: number) => range(1, n).filter((k) => n % k === 0)
const prime = (n: number) => factors(n).length === 2
const PLACE: Record<string, number> = { ten: 10, hundred: 100, thousand: 1000, 'ten thousand': 10_000 }
/** The nearest multiple, found by measuring the distance to the two around it. */
const nearest = (x: number, u: number) => { const lo = x - (x % u), hi = lo + u; return x - lo < hi - x ? lo : hi }
const leading = (x: number) => nearest(x, 10 ** (String(x).length - 1))
/** How often a prime divides. */
const often = (n: number, p: number): number => (n % p ? 0 : 1 + often(n / p, p))
const primeFactors = (n: number) => factors(n).filter(prime)

export const CHECK_S1: Record<string, Checker> = {
  'ma.s1.01': (p) => read(p, [
    [/^How much is the (\d) worth in (\d+)\?$/, (k, x) => whole(Number(k + '0'.repeat(x.length - 1 - x.indexOf(k))))],
    [/^Round (\d+) to the nearest (ten|hundred|thousand|ten thousand)\.$/, (x, place) => whole(nearest(Number(x), PLACE[place]))],
  ]),
  'ma.s1.02': (p) => read(p, [
    [/^Which is (?:bigger|biggest): (.+)\?$/, (xs) => whole(Math.max(...numbers(xs)))],
    [/^Which is (?:smaller|smallest): (.+)\?$/, (xs) => whole(Math.min(...numbers(xs)))],
    [/^Which number is in the middle when these are in order: (.+)\?$/, (xs) => { const all = numbers(xs); return whole(all.find((x) => all.filter((y) => y < x).length === (all.length - 1) / 2)!) }],
  ]),
  'ma.s1.03': calc,
  'ma.s1.04': (p) => (p.includes('?') ? missing(p.split('. ')[0]) : calc(p)),
  'ma.s1.05': calc,
  'ma.s1.06': (p) => read(p, [
    [/^What is the remainder of (\d+) ÷ (\d+)\?$/, (x, k) => { let left = Number(x); while (left >= Number(k)) left -= Number(k); return whole(left) }],
    [/^(\d+) ÷ (\d+) is what whole number, with (\d+) left over\?$/, (x, k, rem) => calc(`(${x} − ${rem}) ÷ ${k}`)],
  ]),
  'ma.s1.07': STORIES['ma.s1.07'].check,
  'ma.s1.08': calc,
  'ma.s1.09': (p) => read(p, [
    [/^How many factors does (\d+) have, counting 1 and \1\?$/, (x) => whole(factors(Number(x)).length)],
    [/^What is the smallest prime number bigger than (\d+)\?$/, (x) => whole(range(Number(x) + 1, 2 * Number(x)).find(prime)!)],
    [/^What is the smallest multiple of (\d+) that is bigger than (\d+)\?$/, (k, x) => whole(range(Number(x) + 1, Number(x) + Number(k)).find((y) => y % Number(k) === 0)!)],
    [/^What is the biggest factor of (\d+), not counting \1 itself\?$/, (x) => whole(factors(Number(x)).at(-2)!)],
    [/^How many prime numbers are there between (\d+) and (\d+)\?$/, (lo, hi) => whole(range(Number(lo) + 1, Number(hi) - 1).filter(prime).length)],
  ]),
  'ma.s1.10': (p) => read(p, [
    [/^Is (\d+) divisible by (\d+)\?$/, (x, k) => Number(x) % Number(k) === 0],
    [/^What is the smallest digit that makes (\d*_\d*) divisible by (\d+)\?$/, (shown, k) => whole(range(0, 9).find((x) => Number(shown.replace('_', `${x}`)) % Number(k) === 0)!)],
  ]),
  'ma.s1.11': (p) => read(p, [
    [/^(\d+ = [\d ×]+ × \?), all primes\. What prime is missing\?$/, (eq) => { const x = missing(eq); if (!prime(Number(x.p))) throw new Error('not prime'); return x }],
    [/^What is the biggest prime factor of (\d+)\?$/, (x) => whole(primeFactors(Number(x)).at(-1)!)],
    [/^Write (\d+) as a product of primes\. How many times is (\d+) in it\?$/, (x, q) => whole(often(Number(x), Number(q)))],
    [/^Write (\d+) as a product of primes\. How many primes are in it, counting repeats\?$/, (x) => whole(primeFactors(Number(x)).reduce((s, q) => s + often(Number(x), q), 0))],
  ]),
  'ma.s1.12': (p) => read(p, [
    [/^What is the greatest common factor of (\d+) and (\d+)\?$/, (a, b) => whole(factors(Number(a)).filter((k) => Number(b) % k === 0).at(-1)!)],
    [/^What is the least common multiple of (.+)\?$/, (xs) => { const all = numbers(xs); let m = 1; while (all.some((x) => m % x)) m++; return whole(m) }],
  ]),
  'ma.s1.13': (p) => read(p, [
    [/^Estimate (\d+) ([+−]) (\d+): round each number to the nearest ten first\.$/, (a, o, b) => calc(`${nearest(Number(a), 10)} ${o} ${nearest(Number(b), 10)}`)],
    [/^Estimate (\d+) ([×÷]) (\d+): round each number to its biggest place first\.$/, (a, o, b) => calc(`${leading(Number(a))} ${o} ${leading(Number(b))}`)],
  ]),
  'ma.s1.14': (p) => read(p, [
    [/^(.+), … What number comes next\?$/, (xs) => whole(next(numbers(xs)))],
    [/^(.+), … What is the (\d+)th number in this pattern\?$/, (xs, m) => { const all = numbers(xs); while (all.length < Number(m)) all.push(next(all)); return whole(all[Number(m) - 1]) }],
    [/^([\d, ?]+)\. What number is missing\?$/, (xs) => {
      const parts = xs.split(', '), at = parts.indexOf('?')
      // Try every number until the jumps are all the same.
      const fits = (x: number) => { const all = parts.map((y, i) => (i === at ? x : Number(y))); return all.slice(2).every((y, i) => y - all[i + 1] === all[i + 1] - all[i]) }
      return whole(range(0, 1000).find(fits)!)
    }],
  ]),
  'ma.s1.15': STORIES['ma.s1.15'].check,
}

/** The next number under the one simple rule that fits: the same jump, the same multiplier, or jumps that grow evenly. */
function next(xs: number[]): number {
  const jumps = xs.slice(1).map((x, i) => x - xs[i])
  if (jumps.every((j) => j === jumps[0])) return xs.at(-1)! + jumps[0]
  const times = xs[1] / xs[0]
  if (xs.slice(1).every((x, i) => x === xs[i] * times)) return xs.at(-1)! * times
  const grow = jumps[1] - jumps[0]
  if (jumps.slice(1).every((j, i) => j - jumps[i] === grow)) return xs.at(-1)! + jumps.at(-1)! + grow
  throw new Error(`no rule fits ${xs.join(', ')}`)
}
