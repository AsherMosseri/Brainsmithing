// Independent answers for strand 2, from the prompt's words alone.

import { fadd, fcmp, fdiv, fmul, frac, type Frac } from '../../frac.ts'
import { calc, missing, read, whole, type Checker } from './read.ts'
import { STORIES } from './story.ts'

const wanted = ', as a (?:mixed number|fraction) in lowest terms$'
const sum = (p: string) => read(p, [[new RegExp(`^(.+)${wanted}`), (e) => calc(e)]])
/** A number between two neighbors, rounded by which one is nearer (halfway goes up). */
function nearest(x: Frac, unit: Frac): Frac {
  const k = fdiv(x, unit), lo = frac(k.p / k.q), hi = fadd(lo, frac(1))
  const below = fdiv(fadd(k, frac(-lo.p, lo.q)), frac(1))
  return fmul(fcmp(below, frac(1, 2)) >= 0 ? hi : lo, unit)
}
const UNIT: Record<string, Frac> = { tenth: frac(1, 10), hundredth: frac(1, 100), thousandth: frac(1, 1000) }
/** The fraction with the smallest bottom whose decimal starts with these digits and keeps repeating them. */
function fromDigits(shown: string): Frac {
  const [w, tail] = shown.split('.')
  for (let q = 1; q <= 99; q++) {
    // The top is pinned down by the digits shown; then long division has to print them all.
    const near = Math.round(Number(shown) * q)
    let left = near - Number(w) * q
    if (left < 0 || left >= q) continue
    let digits = ''
    // Two more digits than shown, following the repeat.
    while (digits.length < tail.length) { left *= 10; digits += Math.floor(left / q); left %= q }
    if (digits === tail && left > 0) return frac(near, q)
  }
  throw new Error(`no fraction for ${shown}`)
}

export const CHECK_S2: Record<string, Checker> = {
  'ma.s2.02': (p) => missing(p.split('. ')[0]),
  'ma.s2.03': (p) => read(p, [[/^Write (\d+)\/(\d+) in lowest terms\.$/, (a, b) => {
    // The first bottom, counting up, that gives the same value.
    for (let q = 1; q <= Number(b); q++) if ((Number(a) * q) % Number(b) === 0) return frac((Number(a) * q) / Number(b), q)
    throw new Error('none')
  }]]),
  'ma.s2.04': (p) => read(p, [[/^Which is bigger, (\S+) or (\S+)\?$/, (x, y) => (fcmp(calc(x), calc(y)) > 0 ? calc(x) : calc(y))]]),
  'ma.s2.05': (p) => read(p, [[/^Write (.+) as a (?:fraction|mixed number|mixed number in lowest terms)\.$/, (x) => calc(x)]]),
  'ma.s2.06': sum,
  'ma.s2.07': sum,
  'ma.s2.08': sum,
  'ma.s2.09': sum,
  'ma.s2.11': sum,
  'ma.s2.12': STORIES['ma.s2.12'].check,
  'ma.s2.13': (p) => read(p, [
    [/^Which is bigger, (\S+) or (\S+)\?$/, (x, y) => (fcmp(calc(x), calc(y)) > 0 ? calc(x) : calc(y))],
    [/^How much is the (\d) worth in (\d+)\.(\d+), as a decimal\?$/, (k, _w, tail) => fdiv(whole(Number(k)), whole(10 ** (tail.indexOf(k) + 1)))],
    [/^Round (\S+) to the nearest (\w+), as a decimal\.$/, (x, u) => nearest(calc(x), UNIT[u])],
  ]),
  'ma.s2.14': calc,
  'ma.s2.15': calc,
  'ma.s2.16': calc,
  'ma.s2.17': (p) => read(p, [[/^(.+) as a decimal(?:, cut off after 4 places)?$/, (x) => calc(x)]]),
  'ma.s2.18': (p) => read(p, [
    [/^Write (\S+%) as a (?:decimal|fraction in lowest terms)\.$/, (x) => calc(x)],
    [/^(\S+) is what percent\?$/, (x) => calc(`${x} × 100`)],
  ]),
  'ma.s2.19': (p) => read(p, [
    [/^What is (\d+)% of (\d+)\?$/, (q, w) => calc(`${q}% of ${w}`)],
    [/^What percent of (\d+) is (\d+)\?$/, (w, x) => calc(`100 × ${x} ÷ ${w}`)],
    [/^(\d+) is (\d+)% of what number\?$/, (x, q) => calc(`${x} ÷ ${q}%`)],
  ]),
  'ma.s2.20': STORIES['ma.s2.20'].check,
  'ma.s2.21': STORIES['ma.s2.21'].check,
  'ma.s2.22': (p) => read(p, [[/^(\d+\.\d+)… as a fraction in lowest terms$/, (x) => fromDigits(x)]]),
}
