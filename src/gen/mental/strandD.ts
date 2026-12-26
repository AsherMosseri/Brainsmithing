// Strand D: 2-digit products, squares and roots. As in strands A to C, each
// technique generates items where the trick applies, decoys where it doesn't
// (or another way is clearly better), and worked steps with the item's own
// numbers. A square is asked as "47²" or "47 × 47", so the trick has to be
// spotted either way; a root is asked in words. Every root item is built from
// its answer, so the root is always exact.
//
// Slips. A line's running value lets diagnose.ts name a line left out or done
// the wrong way (a middle part added instead of taken away). Two more slips
// carry their own wrong answer (Step.slip): an end written with a digit too few
// (41 × 49 as 209), and a carry that got lost (112² as 12,444).

import type { Rng } from '../../engine/rng.ts'
import { dec, norm, type Dec } from '../dec.ts'
import { frac } from '../frac.ts'
import { I, line, make, ones, P, parts, pnum, S, scaleLine, until } from './build.ts'
import type { Problem, Step, Technique, Tier } from './types.ts'

// ---------- helpers ----------

/** "47²" or "47 × 47". `places`: how many of n's digits are after its point (35 and 1 for 3.5). */
function square(id: string, r: Rng, tier: Tier, decoy: boolean, n: number, b: number, places = 0): Problem {
  const x = norm({ n: BigInt(n), s: places })
  return make(id, tier, decoy, { n, ...(places ? { places } : {}) }, r.bool() ? `${S(x)}²` : `${S(x)} × ${S(x)}`, `${P(x)} × ${P(x)}`, norm({ n: BigInt(n) * BigInt(n), s: 2 * places }), 2 * places, b)
}
/** Two different numbers, whichever way round. */
function pair(id: string, r: Rng, tier: Tier, decoy: boolean, n: number, m: number, b: number): Problem {
  const [x, y] = r.bool() ? [n, m] : [m, n]
  return make(id, tier, decoy, { n: x, m: y }, `${S(x)} × ${S(y)}`, `${x} × ${y}`, I(n * m), 0, b)
}
const pick2 = (p: Problem): [number, number] => [pnum(p, 'n'), pnum(p, 'm')]

const tensOf = (n: number) => Math.floor(n / 10)
/** An integer from lo to hi that ends in neither 0 nor 5. */
const uneven = (r: Rng, lo: number, hi: number): number => until(() => { const x = r.int(lo, hi); return x % 5 ? x : null })
/** An integer from lo to hi whose last digit is from a to b. */
const ending = (r: Rng, lo: number, hi: number, a: number, b: number): number =>
  until(() => { const x = r.int(lo, hi); return ones(x) >= a && ones(x) <= b ? x : null })
/** n without the zeros on its end, and how many there were. */
function stripZeros(n: number): [number, number] {
  let z = 0
  while (n % 10 === 0) { n /= 10; z++ }
  return [n, z]
}
const zeros = (z: number) => (z === 1 ? '1 zero' : `${z} zeros`)
const NUMBER_WORDS = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight']
const digits = (k: number) => `${NUMBER_WORDS[k]} digit${k === 1 ? '' : 's'}`

/** Multiply without the end zeros, then put them back. */
function zerosBack(n: number, m: number): Step[] {
  const [a, y] = stripZeros(n), [b, z] = stripZeros(m)
  return [line(`${S(a)} × ${S(b)} = ${S(a * b)}`), line(`Put ${zeros(y + z)} back: ${S(n)} × ${S(m)} = ${S(n * m)}`, I(n * m))]
}

/** n × m with m split by place, biggest first, and a running total. */
function split(n: number, m: number, lead = ''): Step[] {
  const out: Step[] = []
  let acc = 0
  for (const part of parts(I(m))) {
    const x = Number(P(part)), y = n * x
    if (acc === 0) out.push(line(`${lead}${S(n)} × ${S(x)} = ${S(y)}`, I(y)))
    else out.push(line(`${S(n)} × ${S(x)} = ${S(y)}`), line(`${S(acc)} + ${S(y)} = ${S(acc + y)}`, I(acc + y)))
    acc += y
  }
  return out
}

/** n × m by way of the round number next to m: too many taken back, or too few added on. */
function byRound(n: number, m: number, round: number, lead = ''): Step[] {
  const d = Math.abs(round - m), over = round > m
  return [
    line(`${lead}${S(n)} × ${S(round)} = ${S(n * round)}`, I(n * round)),
    line(`${S(m)} is ${d} ${over ? 'below' : 'above'} ${S(round)}, so that’s ${d} × ${S(n)} = ${S(d * n)} too ${over ? 'many' : 'few'}.`),
    line(`${S(n * round)} ${over ? '−' : '+'} ${S(d * n)} = ${S(n * m)}`, I(n * m)),
  ]
}
const nextTen = (n: number) => Math.ceil(n / 10) * 10

/**
 * The end of a product written in two parts: `head` is the front part with its
 * zeros, and `end` goes in the last `width` digits. An end with fewer digits
 * needs zeros in front, and one with more carries into the front part.
 */
function endPart(head: number, end: number, width: number): Step[] {
  const unit = 10 ** width, text = String(end)
  if (end >= unit) {
    const over = Math.floor(end / unit) * unit, rest = end - over
    return [
      { ...line(`${S(end)} has ${digits(text.length)}, so its first one carries: ${S(head)} + ${S(over)} = ${S(head + over)}`, I(head + over)), slip: frac(head + rest) },
      line(`${S(head + over)} + ${rest} = ${S(head + end)}`, I(head + end)),
    ]
  }
  const pad = text.length < width ? [{ ...line(`The end takes ${digits(width)}, so write ${end} as ${text.padStart(width, '0')}.`), slip: frac(BigInt(`${head / unit}${text}`)) }] : []
  return [...pad, line(`${S(head)} + ${end} = ${S(head + end)}`, I(head + end))]
}

/** What goes into the two parts of a product, for D1 and D2: the front times the next number up. */
function frontUp(f: number): Step[] {
  const up = f + 1
  if (f < 13 || ones(up) === 0 || ones(f) === 0) return [line(`The front times the next number up: ${f} × ${up} = ${S(f * up)}`)]
  const [a, b] = [tensOf(up) * 10, ones(up)]
  return [
    line(`The front times the next number up is ${f} × ${up}.`),
    line(`${f} × ${a} + ${f} × ${b} = ${S(f * a)} + ${f * b} = ${S(f * up)}`),
  ]
}

/** n² from a round number r: r times the number as far on the other side, plus the distance squared. */
function byDistance(n: number, round: number): Step[] {
  const d = Math.abs(n - round), up = round > n, far = 2 * n - round
  return [
    line(`${S(n)} ${up ? '+' : '−'} ${d} = ${S(round)}, so the other number is ${S(n)} ${up ? '−' : '+'} ${d} = ${S(far)}.`),
    line(`${S(far)} × ${S(round)} = ${S(far * round)}`, I(far * round)),
    line(squareInOne(d)),
    line(`${S(far * round)} + ${S(d * d)} = ${S(n * n)}`, I(n * n)),
  ]
}
/** "37 × 37 = 34 × 40 + 9 = 1,369": a square on the way to a bigger one, by the same method when it isn't a fact. */
function squareInOne(d: number): string {
  if (d <= 12 || d % 10 === 0) return `${d} × ${d} = ${S(d * d)}`
  const unit = d > 100 ? 100 : 10, round = Math.round(d / unit) * unit, e = Math.abs(d - round)
  return `${d} × ${d} = ${2 * d - round} × ${round} + ${S(e * e)} = ${S(d * d)}`
}

/** Two numbers in the same ten whose last digits add to 10. */
const fronts = (a: number, b: number) => tensOf(a) === tensOf(b) && ones(a) + ones(b) === 10
/** Halfway between them is a number ending in 0 or 5. */
const evenly = (a: number, b: number) => (a + b) % 10 === 0
const oneFive = (a: number, b: number) => (a % 10 === 5 && b % 2 === 0) || (b % 10 === 5 && a % 2 === 0)
const EASY = [11, 12, 15, 25]
/** Two 2-digit numbers no quicker way fits: not close together, evenly spaced, near 100, or one ending in 5 beside an even one. */
const plainPair = (a: number, b: number) =>
  tensOf(a) !== tensOf(b) && !evenly(a, b) && !oneFive(a, b) && !EASY.includes(a) && !EASY.includes(b) && Math.min(a, b) < 86

// ---------- D1 Squares ending in 5 ----------

const D1: Technique = {
  id: 'mm.d1', v: 1, strand: 'D', title: 'Squares ending in 5', prereqs: ['mm.b15'],
  when: 'Squaring a number that ends in 5: multiply the front by the next number up, then write 25 after it.',
  softTime: [5, 7, 13],
  ranges: ['Squares of 15 to 125', 'Squares of 135 to 245, and ones like 3.5', 'Squares of 255 to 995'],
  gen(r, tier) {
    if (tier === 2 && r.bool()) return square(this.id, r, tier, false, r.int(1, 12) * 10 + 5, 0.1, 1)
    const f = tier === 1 ? r.int(1, 12) : tier === 2 ? r.int(13, 24) : r.int(25, 99)
    return square(this.id, r, tier, false, f * 10 + 5, [-0.7, 0.1, 0.9][tier - 1])
  },
  decoy(r, tier) {
    // Both end in 5, but the fronts differ.
    const [lo, hi] = [[1, 5], [4, 9], [10, 19]][tier - 1]
    const [a, b] = until(() => { const a = r.int(lo, hi), b = r.int(tier === 3 ? 2 : lo, tier === 3 ? 9 : hi); return a === b ? null : [a * 10 + 5, b * 10 + 5] })
    return pair(this.id, r, tier, true, a, b, [0.1, 0.5, 0.9][tier - 1])
  },
  applies: (p) => p.params.m === undefined,
  steps(p) {
    const n = pnum(p, 'n')
    if (!this.applies(p)) {
      const m = pnum(p, 'm')
      return split(Math.max(n, m), Math.min(n, m), 'The fronts differ, so split: ')
    }
    const f = tensOf(n), whole = line(`Write 25 after it: ${S(n * n)}`, I(n * n))
    if (!p.params.places) return [...frontUp(f), whole]
    const x: Dec = norm({ n: BigInt(n * n), s: 2 })
    return [line(`Leave the point out for now, and use ${n}.`), ...frontUp(f), whole, scaleLine(`Each number has one decimal place, so the answer has two: ${S(x)}`, x)]
  },
}

// ---------- D2 Same front, last digits adding to 10 ----------

const D2: Technique = {
  id: 'mm.d2', v: 1, strand: 'D', title: 'Same front, last digits adding to 10', prereqs: ['mm.d1'],
  when: 'The same front, and last digits that add to 10: multiply the front by the next number up, then multiply the last digits.',
  softTime: [6, 8, 15],
  ranges: ['2-digit pairs like 43 × 47', '3-digit pairs from 101 to 199', '3-digit pairs from 211 to 499'],
  gen(r, tier) {
    const f = tier === 1 ? r.int(1, 9) : tier === 2 ? r.int(10, 19) : r.int(21, 49), a = r.int(1, 4)
    return pair(this.id, r, tier, false, f * 10 + a, f * 10 + 10 - a, [-0.5, 0.2, 1.0][tier - 1])
  },
  decoy(r, tier) {
    // The same front, but the last digits add to 9 or 11.
    const f = tier * 3 - r.int(0, 2)
    const [a, b] = until(() => { const a = r.int(1, 7), b = r.int(1, 7); return a !== b && Math.abs(a + b - 10) === 1 && !oneFive(a, b) ? [a, b] : null })
    return pair(this.id, r, tier, true, f * 10 + a, f * 10 + b, [0.3, 0.6, 0.9][tier - 1])
  },
  applies(p) { return fronts(...pick2(p)) },
  steps(p) {
    const [n, m] = pick2(p), x = ones(n), y = ones(m), f = tensOf(n)
    if (!this.applies(p)) return [line(`The last digits make ${x} + ${y} = ${x + y}, not 10, so split one of them.`), ...split(Math.max(n, m), Math.min(n, m))]
    const head = f * (f + 1) * 100
    return [
      ...frontUp(f),
      line(`That’s hundreds: ${S(f * (f + 1))} × 100 = ${S(head)}`, I(head)),
      line(`The last digits: ${x} × ${y} = ${x * y}`),
      ...endPart(head, x * y, 2),
    ]
  },
}

// ---------- D3 Squares near 50 and 100 ----------

/** The round number a square is near: 50, 100, 500 or 1,000. */
const nearRound = (n: number) => [50, 100, 500, 1000].find((c) => Math.abs(n - c) < 20)

/** 8 to 16 away, most with a carry, and never 81 to 84 or 117 to 119: going to the nearest ten is quicker there (82² is 84 × 80 + 4, and 118² is 120 × 116 + 4). */
const D3_FAR = [34, 36, 37, 38, 39, 42, 58, 61, 62, 63, 64, 66, 86, 87, 88, 89, 92, 108, 111, 112, 113, 114, 116] as const

const D3: Technique = {
  id: 'mm.d3', v: 3, strand: 'D', title: 'Squares near 50 and 100', prereqs: ['mm.a7', 'mm.b15'],
  when: 'Squaring a number near 50 or 100: change the hundreds by how far away it is, then add that distance squared.',
  softTime: [7, 10, 13],
  ranges: ['Within 9 of 50 or 100', '8 to 16 away from 50 or 100', 'Within 19 of 500 or 1,000'],
  gen(r, tier) {
    if (tier === 2) return square(this.id, r, tier, false, r.pick(D3_FAR), 0.3)
    const c = r.pick(tier === 3 ? [500, 1000] : [50, 100]), d = tier === 1 ? uneven(r, 1, 9) : uneven(r, 2, 19)
    return square(this.id, r, tier, false, c + (r.bool() ? d : -d), tier === 1 ? -0.3 : 0.6)
  },
  decoy(r, tier) {
    // Ends in 5, so its own trick is quicker still.
    return square(this.id, r, tier, true, r.pick(tier === 1 ? [45, 55, 95, 105] : tier === 2 ? [35, 65, 85, 115] : [485, 495, 505, 515, 985, 995, 1005, 1015]), [-0.6, -0.4, 0.8][tier - 1])
  },
  applies: (p) => pnum(p, 'n') % 5 !== 0 && nearRound(pnum(p, 'n')) !== undefined,
  steps(p) {
    const n = pnum(p, 'n')
    if (!this.applies(p)) return [line(`${S(n)} ends in 5, so use its own trick.`), ...frontUp(tensOf(n)), line(`Write 25 after it: ${S(n * n)}`, I(n * n))]
    const c = nearRound(n)!, d = Math.abs(n - c), up = n > c, width = c >= 500 ? 3 : 2, unit = 10 ** width
    // Near 50 the middle part is once the distance in hundreds; near 100 it's twice, and one of those is in n × 100 already.
    const half = c === 50 || c === 500, start = half ? c * c : n * c, head = start + (up ? d : -d) * unit
    return [
      line(half ? `${c} × ${c} = ${S(start)}` : `${S(n)} × ${S(c)} = ${S(start)}`, I(start)),
      line(`${S(n)} is ${d} ${up ? 'above' : 'below'} ${S(c)}, so ${up ? 'add' : 'take away'} ${d} ${unit === 100 ? 'hundred' : 'thousand'}${d === 1 ? '' : 's'}: ${S(start)} ${up ? '+' : '−'} ${S(d * unit)} = ${S(head)}`, I(head)),
      line(`The distance squared: ${d} × ${d} = ${d * d}`),
      ...endPart(head, d * d, width),
    ]
  },
}

// ---------- D4 The square next door ----------

const D4: Technique = {
  id: 'mm.d4', v: 1, strand: 'D', title: 'The square next door', prereqs: ['mm.a7', 'mm.d1'],
  when: 'Squaring a number one away from an easy square: add both numbers going up, or take both away going down.',
  softTime: [6, 8, 11],
  ranges: ['Next to a ten, like 41 or 39', 'Next to a 5, like 36 or 34', '3-digit numbers next to a ten'],
  gen(r, tier) {
    const c = tier === 1 ? r.int(2, 12) * 10 : tier === 2 ? r.int(1, 12) * 10 + 5 : r.bool() ? r.int(13, 25) * 10 : r.int(6, 19) * 50
    return square(this.id, r, tier, false, c + (r.bool() ? 1 : -1), [-0.4, 0.2, 0.7][tier - 1])
  },
  decoy(r, tier) {
    // Two or three away, and close to 50, 100, 500 or 1,000: that way is shorter.
    const c = r.pick(tier === 1 ? [50] : tier === 2 ? [50, 100] : [500, 1000]), d = r.int(2, 3)
    return square(this.id, r, tier, true, c + (r.bool() ? d : -d), [-0.3, -0.2, 0.4][tier - 1])
  },
  applies: (p) => [1, 4].includes(pnum(p, 'n') % 5),
  steps(p) {
    const n = pnum(p, 'n')
    if (!this.applies(p)) return D3.steps(p)
    const up = n % 5 === 1, c = up ? n - 1 : n + 1, start = c * c, sign = up ? '+' : '−', step = up ? 1 : -1, mid = start + step * c
    return [
      line(`${S(n)} is next to ${S(c)}, and ${S(c)} × ${S(c)} = ${S(start)}`, I(start)),
      line(`${up ? 'Add' : 'Take away'} ${S(c)}: ${S(start)} ${sign} ${S(c)} = ${S(mid)}`, I(mid)),
      line(`Then ${S(n)}: ${S(mid)} ${sign} ${S(n)} = ${S(n * n)}`, I(n * n)),
    ]
  },
}

// ---------- D5 Any 2-digit square ----------

const D5: Technique = {
  id: 'mm.d5', v: 1, strand: 'D', title: 'Any 2-digit square', prereqs: ['mm.b8'],
  when: 'Squaring any 2-digit number: go up and down by the same amount to reach a ten, multiply, then add that amount squared.',
  softTime: [8, 10, 12],
  ranges: ['Squares of 11 to 39', 'Squares of 41 to 69', 'Squares of 71 to 99'],
  gen(r, tier) { return square(this.id, r, tier, false, uneven(r, [11, 41, 71][tier - 1], [39, 69, 99][tier - 1]), [0, 0.4, 0.7][tier - 1]) },
  decoy(r, tier) {
    // Ends in 0 or 5.
    return square(this.id, r, tier, true, r.int([3, 8, 14][tier - 1], [7, 13, 19][tier - 1]) * 5, [-0.9, -0.8, -0.7][tier - 1])
  },
  applies: (p) => pnum(p, 'n') % 5 !== 0,
  steps(p) {
    const n = pnum(p, 'n')
    if (this.applies(p)) return byDistance(n, Math.round(n / 10) * 10)
    return n % 10 ? [line(`${n} ends in 5, so use its own trick.`), ...frontUp(tensOf(n)), line(`Write 25 after it: ${S(n * n)}`, I(n * n))] : zerosBack(n, n)
  },
}

// ---------- D6 The same distance from a round number ----------

const D6: Technique = {
  id: 'mm.d6', v: 2, strand: 'D', title: 'Same distance from a round number', prereqs: ['mm.a7', 'mm.d1'],
  when: 'Two numbers the same distance from an easy one, like 47 and 53: square the middle, then take the distance squared away.',
  softTime: [6, 9, 11],
  ranges: ['Around a ten, like 47 × 53', 'Around a number ending in 5, like 28 × 42', '3-digit pairs, like 193 × 207'],
  gen(r, tier) {
    const [c, d] = until(() => {
      const c = tier === 1 ? r.int(2, 9) * 10 : tier === 2 ? r.int(2, 9) * 10 + 5 : r.pick([100, 110, 120, 130, 140, 150, 200, 250, 300, 400, 500, 600, 700, 800, 900, 1000])
      const d = tier === 2 ? r.int(6, 9) : tier === 1 ? uneven(r, 1, 9) : uneven(r, 2, 12)
      // Times 101 is a hundred of the other number and one more.
      return c - d === 101 || c + d === 101 ? null : [c, d]
    })
    return pair(this.id, r, tier, false, c - d, c + d, [-0.3, 0.4, 0.6][tier - 1])
  },
  decoy(r, tier) {
    // Nothing easy halfway, and one of them is just under a round number.
    const [n, m] = tier === 3 ? [ending(r, 113, 187, 2, 7), 99] : until(() => {
      const n = ending(r, tier === 1 ? 13 : 42, tier === 1 ? 37 : 77, 2, 7), m = r.int(tier === 1 ? 1 : 4, tier === 1 ? 4 : 7) * 10 + 9
      return tensOf(n) === tensOf(m) ? null : [n, m]
    })
    return pair(this.id, r, tier, true, n, m, [0, 0.4, 0.2][tier - 1])
  },
  applies(p) { const [n, m] = pick2(p); return evenly(n, m) && Math.abs(n - m) <= 24 },
  steps(p) {
    const [a, b] = pick2(p)
    if (!this.applies(p)) {
      const [n, m] = ones(b) === 9 ? [a, b] : [b, a]
      return byRound(n, m, nextTen(m), 'Nothing easy is halfway, so round: ')
    }
    const c = (a + b) / 2, d = Math.abs(a - b) / 2
    return [
      line(`Halfway is ${S(c)}, and both are ${d} away.`),
      line(`${S(c)} × ${S(c)} = ${S(c * c)}`, I(c * c)),
      line(`The distance squared: ${d} × ${d} = ${d * d}`),
      line(`${S(c * c)} − ${d * d} = ${S(a * b)}`, I(a * b)),
    ]
  },
}

// ---------- D7 Numbers near 100 or 1,000 ----------

/** 100 or 1,000, when both numbers are within 20 of it. */
const base = (a: number, b: number) => [100, 1000].find((c) => Math.abs(a - c) <= 20 && Math.abs(b - c) <= 20)

const D7: Technique = {
  id: 'mm.d7', v: 2, strand: 'D', title: 'Numbers near 100 or 1,000', prereqs: ['mm.a7', 'mm.b15'],
  when: 'Two numbers both close to 100 or 1,000: change one by the other’s distance, then deal with the two distances multiplied.',
  softTime: [8, 10, 12],
  ranges: ['Both a little under 100', 'Both over 100, or under it with a carry', 'One on each side of 100, or both near 1,000'],
  gen(r, tier) {
    const [a, b] = until(() => {
      const kind = tier === 1 ? 'under' : tier === 2 ? r.pick(['over', 'carry']) : r.pick(['sides', 'thousand'])
      const s = r.pick([-1, 1])
      const [a, b] = kind === 'under' ? [100 - r.int(2, 11), 100 - r.int(2, 11)]
        : kind === 'over' ? [100 + r.int(2, 14), 100 + r.int(2, 14)]
          : kind === 'carry' ? [100 - r.int(13, 18), 100 - r.int(6, 8)] // never both in the 80s, where the same ten is quicker, nor by 91, which is times 90 and one more
            : kind === 'sides' ? [100 + r.int(2, 12), 100 - r.int(2, 12)]
              : [1000 + s * r.int(2, 12), 1000 + s * r.int(2, 12)]
      const rest = Math.abs((a % 100 > 50 ? 100 - (a % 100) : a % 100) * (b % 100 > 50 ? 100 - (b % 100) : b % 100))
      if (a === b || a % 10 === 0 || b % 10 === 0 || fronts(a, b) || evenly(a, b)) return null
      return (kind === 'under' && rest >= 100) || (kind === 'carry' && rest < 100) ? null : [a, b]
    })
    return pair(this.id, r, tier, false, a, b, [0, 0.4, 0.7][tier - 1])
  },
  decoy(r, tier) {
    // Only one of them is close: use the round number, then fix it.
    const d = r.int(2, 4), m = tier === 1 ? 100 - d : tier === 2 ? 100 + d : r.bool() ? 1000 - d : 1000 + d
    return pair(this.id, r, tier, true, ending(r, 23, 67, 1, 7), m, [-0.3, -0.3, 0][tier - 1])
  },
  applies(p) { return base(...pick2(p)) !== undefined },
  steps(p) {
    const [a, b] = pick2(p), c = base(a, b)
    if (c === undefined) return byRound(Math.min(a, b), Math.max(a, b), Math.max(a, b) > 500 ? 1000 : 100, 'Only one is close, so use the round number: ')
    const x = a - c, y = b - c, unit = c === 100 ? 'hundred' : 'thousand', dx = Math.abs(x), dy = Math.abs(y)
    const start = a * c, head = start + y * c, end = dx * dy
    const out = [
      line(`${S(a)} × ${S(c)} = ${S(start)}`, I(start)),
      line(`${S(b)} is ${dy} ${y > 0 ? 'above' : 'below'} ${S(c)}, so ${y > 0 ? 'add' : 'take away'} ${dy} ${unit}s: ${S(start)} ${y > 0 ? '+' : '−'} ${S(dy * c)} = ${S(head)}`, I(head)),
      line(`The two distances: ${dx} × ${dy} = ${end}`),
    ]
    if (x * y > 0) return [...out, ...endPart(head, end, c === 100 ? 2 : 3)]
    return [...out, line(`One is above and one below, so take that away: ${S(head)} − ${end} = ${S(a * b)}`, I(a * b))]
  },
}

// ---------- D8 Two numbers in the same ten ----------

const D8: Technique = {
  id: 'mm.d8', v: 1, strand: 'D', title: 'Two numbers in the same ten', prereqs: ['mm.b8'],
  when: 'Two numbers in the same ten, like 43 and 48: work out 51 × 40, then add 3 × 8.',
  softTime: [8, 10, 12],
  ranges: ['Pairs in the teens, 20s or 30s', 'Pairs in the 40s or 50s', 'Pairs in the 60s, 70s or 80s'],
  gen(r, tier) {
    const z = r.pick(tier === 1 ? [10, 20, 30] : tier === 2 ? [40, 50] : [60, 70, 80])
    const [a, b] = until(() => {
      const a = z + r.int(1, 8), b = z + r.int(1, 8)
      return a === b || fronts(a, b) || oneFive(a, b) || EASY.includes(a) || EASY.includes(b) ? null : [a, b]
    })
    return pair(this.id, r, tier, false, a, b, [0, 0.4, 0.7][tier - 1])
  },
  decoy(r, tier) {
    const z = r.pick(tier === 1 ? [20, 30] : tier === 2 ? [40, 50] : [60, 70, 80]), a = r.int(1, 4)
    return pair(this.id, r, tier, true, z + a, z + 10 - a, [-0.6, -0.5, -0.4][tier - 1])
  },
  applies(p) { const [n, m] = pick2(p); return tensOf(n) === tensOf(m) && !fronts(n, m) },
  steps(p) {
    const [n, m] = pick2(p)
    if (!this.applies(p)) return [line(`The last digits add to 10, so there’s a shorter way.`), ...D2.steps(p)]
    const z = tensOf(n) * 10, x = ones(n), y = ones(m)
    return [
      line(`Move the ${y} over: ${n} + ${y} = ${n + y}, which leaves ${z}.`),
      line(`${n + y} × ${z} = ${S((n + y) * z)}`, I((n + y) * z)),
      line(`The last digits: ${x} × ${y} = ${x * y}`),
      line(`${S((n + y) * z)} + ${x * y} = ${S(n * m)}`, I(n * m)),
    ]
  },
}

// ---------- D9 Split and add ----------

/** Multipliers made of two 1-digit numbers, the bigger first so the second product is by the smaller. */
const FACTORS: ReadonlyMap<number, readonly [number, number]> = new Map([
  [14, [7, 2]], [16, [8, 2]], [18, [9, 2]], [21, [7, 3]], [24, [8, 3]], [27, [9, 3]], [28, [7, 4]], [32, [8, 4]], [35, [7, 5]], [36, [9, 4]],
  [42, [7, 6]], [45, [9, 5]], [48, [8, 6]], [49, [7, 7]], [54, [9, 6]], [56, [8, 7]], [63, [9, 7]], [64, [8, 8]], [72, [9, 8]], [81, [9, 9]],
])

/** The number to split: the one whose last digit is smaller. */
const toSplit = (a: number, b: number): [n: number, m: number] => (ones(b) < ones(a) || (ones(a) === ones(b) && b < a) ? [a, b] : [b, a])
/** One number from each part of 13 to 96, for D9 and D10: both small, one of each, or both over 50. */
const twoSizes = (r: Rng, tier: Tier): [number, number, number, number] => (tier === 1 ? [13, 49, 13, 49] : tier === 3 ? [51, 97, 51, 97] : r.bool() ? [13, 49, 51, 97] : [51, 97, 13, 49])

const D9: Technique = {
  id: 'mm.d9', v: 2, strand: 'D', title: 'Which number to split', prereqs: ['mm.b15'],
  when: 'Two 2-digit numbers no shortcut fits: split the one with the smaller last digit, multiply by each part, then add.',
  softTime: [11, 13, 16],
  ranges: ['Both numbers under 50', 'One number under 50 and one over', 'Both numbers over 50'],
  gen(r, tier) {
    const [a, b] = until(() => {
      const [p, q, s, t] = twoSizes(r, tier), a = ending(r, p, q, 1, 6), b = ending(r, s, t, 1, 6)
      // Times 96 is a hundred of the other number, less 4 of it.
      return plainPair(a, b) && !FACTORS.has(a) && !FACTORS.has(b) && Math.max(a, b) < 96 ? [a, b] : null
    })
    return pair(this.id, r, tier, false, a, b, [0.4, 0.8, 1.2][tier - 1])
  },
  decoy(r, tier) {
    // One is just under a ten, so rounding up is quicker.
    const [a, b] = until(() => { const [p, q, s, t] = twoSizes(r, tier), a = ending(r, p, q, 2, 6), b = ending(r, s, t, 9, 9); return plainPair(a, b) ? [a, b] : null })
    return pair(this.id, r, tier, true, a, b, [0.1, 0.5, 0.9][tier - 1])
  },
  applies(p) { return pick2(p).every((x) => ones(x) >= 1 && ones(x) <= 6) },
  steps(p) {
    const [a, b] = pick2(p)
    if (!this.applies(p)) { const [n, m] = ones(b) > ones(a) ? [a, b] : [b, a]; return byRound(n, m, nextTen(m), `${m} is nearly ${nextTen(m)}, so round up: `) }
    const [n, m] = toSplit(a, b)
    return split(n, m, ones(a) === ones(b) ? `Split ${m}: ` : `${m} has the smaller last digit, so split it: `)
  },
}

// ---------- D10 Round up and take back ----------

const D10: Technique = {
  id: 'mm.d10', v: 2, strand: 'D', title: 'Round up, then take back (2-digit pairs)', prereqs: ['mm.b9', 'mm.b15'],
  when: 'Two 2-digit numbers when one ends in 7, 8 or 9: multiply by the next ten, then take the extra back.',
  softTime: [9, 12, 16],
  ranges: ['Both under 50, one ending in 9', 'One over 50, one ending in 8 or 9', 'Both over 50, one ending in 7, 8 or 9'],
  gen(r, tier) {
    // The other never ends in 1: 41 × 38 is just 40 × 38 and one more 38.
    const [a, b] = until(() => { const [p, q, s, t] = twoSizes(r, tier), a = ending(r, p, q, 2, 6), b = ending(r, s, t, [9, 8, 7][tier - 1], 9); return plainPair(a, b) ? [a, b] : null })
    return pair(this.id, r, tier, false, a, b, [0.2, 0.7, 1.2][tier - 1])
  },
  decoy(r, tier) {
    // Nothing near the next ten: split one and add.
    const [a, b] = until(() => { const [p, q, s, t] = twoSizes(r, tier), a = ending(r, p, q, 1, 3), b = ending(r, s, t, 1, 3); return plainPair(a, b) ? [a, b] : null })
    return pair(this.id, r, tier, true, a, b, [0.2, 0.6, 1.0][tier - 1])
  },
  applies(p) { return pick2(p).some((x) => ones(x) >= 7) },
  steps(p) {
    const [a, b] = pick2(p)
    if (!this.applies(p)) { const [n, m] = toSplit(a, b); return split(n, m, 'Neither is close to the next ten, so split: ') }
    const [n, m] = ones(b) > ones(a) ? [a, b] : [b, a]
    return byRound(n, m, nextTen(m))
  },
}

// ---------- D11 By factors ----------

/** Which factor goes first: one that makes the first product round, or else the bigger. */
function factorOrder(n: number, m: number): readonly [number, number] {
  const [f, g] = FACTORS.get(m)!
  return (n * f) % 10 !== 0 && (n * g) % 10 === 0 ? [g, f] : [f, g]
}
/** The number to break up: the bigger one that breaks. */
const toBreak = (a: number, b: number): [n: number, m: number] => (FACTORS.has(b) && (!FACTORS.has(a) || b > a) ? [a, b] : [b, a])

const D11: Technique = {
  id: 'mm.d11', v: 3, strand: 'D', title: 'Use factors (2-digit pairs)', prereqs: ['mm.b13'],
  when: 'Two 2-digit numbers when one is in the times tables (42 is 7 × 6): multiply by one factor, then the other.',
  softTime: [10, 12, 15],
  ranges: ['Numbers under 50 times 28, 35, 36, 42 or 45', 'Numbers under 50 times 54, 56, 63 or 64', 'Numbers over 50 times 42 to 72'],
  gen(r, tier) {
    const [n, m] = until(() => {
      const m = r.pick(tier === 1 ? [28, 35, 36, 42, 45] : tier === 2 ? [54, 56, 63, 64] : [42, 45, 54, 56, 63, 64, 72])
      const n = ending(r, tier === 3 ? 51 : 13, tier === 3 ? 95 : 47, 2, 7) // by a number ending in 1, splitting is quicker: 57 × 81 is 57 × 80 + 57; by 96 or 97, going from 100 is
      return plainPair(n, m) && !FACTORS.has(n) ? [n, m] : null
    })
    return pair(this.id, r, tier, false, n, m, [0.4, 0.8, 1.2][tier - 1])
  },
  decoy(r, tier) {
    // Two primes: neither breaks into smaller numbers.
    const small = [13, 23, 31, 37, 41, 43, 47], big = [53, 61, 67, 71, 73, 83]
    const [a, b] = until(() => { const a = r.pick(tier === 3 ? big : small), b = r.pick(tier === 1 ? small : big); return plainPair(a, b) ? [a, b] : null })
    return pair(this.id, r, tier, true, a, b, [0.5, 0.8, 1.2][tier - 1])
  },
  applies(p) { return pick2(p).some((x) => FACTORS.has(x)) },
  steps(p) {
    const [a, b] = pick2(p)
    if (!this.applies(p)) { const [n, m] = toSplit(a, b); return split(n, m, 'Neither one breaks up, so split: ') }
    const [n, m] = toBreak(a, b), [f, g] = factorOrder(n, m)
    return [line(`${m} is ${f} × ${g}, so ${n} × ${f} = ${S(n * f)}`, I(n * f)), scaleLine(`${S(n * f)} × ${g} = ${S(n * m)}`, I(n * m))]
  },
}

// ---------- D12 Crosswise, as a check (optional) ----------

/** The three parts of ab × cd: ones, the two crosswise products added, tens. */
const cross = (x: number, y: number) => { const a = tensOf(x), b = ones(x), c = tensOf(y), d = ones(y); return { a, b, c, d, ones: b * d, mid: a * d + b * c, tens: a * c } }

// No decoy: the question is whether a product is right, and the check always answers it.
const D12: Technique = {
  id: 'mm.d12', v: 1, strand: 'D', title: 'Check a product crosswise', prereqs: ['mm.b15'],
  when: 'Optional. Checking a product of two 2-digit numbers: build it from the right, one digit at a time, and compare.',
  softTime: [12, 15, 18],
  ranges: ['Products of numbers with digits from 1 to 4', 'Products of numbers from 21 to 69', 'Products of numbers over 60'],
  gen(r, tier) {
    const num = () => (tier === 1 ? r.int(1, 4) * 10 + r.int(1, 4) : ending(r, tier === 2 ? 21 : 61, tier === 2 ? 69 : 99, 1, 9))
    const yes = r.bool()
    const [x, y, claimed] = until(() => {
      const x = num(), y = num(), k = cross(x, y), all = x * y
      if (x === y) return null
      if (yes) return [x, y, all]
      // A no is a real slip with the right last digit and the right size: a lost carry, or one crosswise product left out.
      const lost = [10 * Math.floor(k.ones / 10), 100 * Math.floor((k.mid + Math.floor(k.ones / 10)) / 10), 10 * k.a * k.d, 10 * k.b * k.c]
      const claim = all - r.pick(lost)
      return claim < all && String(claim).length === String(all).length ? [x, y, claim] : null
    })
    // A claimed product of the right size divides by the real one only when they're equal.
    return { tech: this.id, tier, decoy: false, params: { n: x, m: y, product: claimed }, prompt: `Is ${x} × ${y} equal to ${S(claimed)}?`, expr: `${claimed} ÷ (${x} × ${y})`, answer: { kind: 'yesno', value: yes }, b: [-0.1, 0.3, 0.6][tier - 1] }
  },
  applies: () => true,
  steps(p) {
    const [x, y] = pick2(p), claimed = pnum(p, 'product'), k = cross(x, y), all = x * y
    const put = (total: number) => (total >= 10 ? `Write ${ones(total)}, carry ${tensOf(total)}.` : `Write ${total}.`)
    const c1 = tensOf(k.ones), mid = k.mid + c1, c2 = tensOf(mid), top = k.tens + c2
    return [
      line(`The ones: ${k.b} × ${k.d} = ${k.ones}. ${put(k.ones)}`),
      line(`Crosswise: ${k.a} × ${k.d} + ${k.b} × ${k.c} = ${k.mid}${c1 ? `, and the ${c1} makes ${mid}` : ''}. ${put(mid)}`),
      line(`The tens: ${k.a} × ${k.c} = ${k.tens}${c2 ? `, and the ${c2} makes ${top}` : ''}. Write ${top}.`),
      line(all === claimed ? `That reads ${S(all)}, so yes.` : `That reads ${S(all)}, not ${S(claimed)}, so no.`),
    ]
  },
}

// ---------- D13 3-digit squares ----------

const toHundred = (n: number) => Math.round(n / 100) * 100

const D13: Technique = {
  id: 'mm.d13', v: 2, strand: 'D', title: '3-digit squares', prereqs: ['mm.b12', 'mm.d5'],
  when: 'Squaring a 3-digit number: go up and down by the same amount to reach a hundred, multiply, then add that amount squared.',
  softTime: [12, 16, 24],
  ranges: ['Within 12 of a hundred', '13 to 24 away from a hundred', '26 to 48 away from a hundred'],
  gen(r, tier) {
    const n = until(() => {
      const d = uneven(r, [2, 13, 26][tier - 1], [12, 24, 48][tier - 1]), n = r.int(1, 10) * 100 + (r.bool() ? d : -d)
      return n > 100 && n < 1000 && nearRound(n) === undefined ? n : null
    })
    return square(this.id, r, tier, false, n, [0.8, 1.2, 1.7][tier - 1])
  },
  decoy(r, tier) {
    // Ends in 0: a 2-digit square, with two zeros to put back.
    return square(this.id, r, tier, true, uneven(r, [11, 21, 41][tier - 1], [19, 39, 99][tier - 1]) * 10, [0.2, 0.4, 0.8][tier - 1])
  },
  applies: (p) => pnum(p, 'n') % 10 !== 0,
  steps(p) {
    const n = pnum(p, 'n')
    if (this.applies(p)) return byDistance(n, toHundred(n))
    const k = n / 10
    return [line(`Leave the zeros off: ${squareInOne(k)}`), line(`Put 2 zeros back: ${S(n * n)}`, I(n * n))]
  },
}

// ---------- D14 3-digit times 2-digit ----------

const D14: Technique = {
  id: 'mm.d14', v: 3, strand: 'D', title: '3-digit times 2-digit', prereqs: ['mm.b12', 'mm.d9'],
  when: 'Multiplying a 3-digit number by a 2-digit one: split the 2-digit number, multiply by its tens, then its ones, and add.',
  softTime: [13, 18, 24],
  ranges: ['3-digit numbers with a zero, times 13 to 46', 'Numbers up to 489 times 21 to 46', 'Numbers over 500 times 51 to 94'],
  gen(r, tier) {
    const n = until(() => {
      const x = tier === 3 ? r.int(511, 989) : r.int(111, 489), k = parts(I(x)).length
      // 201 × 34 is 200 × 34 and one more 34, and with 150, 250 or 125, halving and doubling is quicker.
      return k === (tier === 1 ? 2 : 3) && x % 100 < 95 && x % 100 !== 1 && x % 50 && x % 125 ? x : null
    })
    const m = until(() => { const m = ending(r, [13, 21, 51][tier - 1], [46, 46, 94][tier - 1], 1, 6); return EASY.includes(m) || m % 5 === 0 ? null : m })
    return pair(this.id, r, tier, false, n, m, [0.6, 1.1, 1.7][tier - 1])
  },
  decoy(r, tier) {
    // Just under a hundred.
    const n = r.int([2, 4, 7][tier - 1], [4, 6, 9][tier - 1]) * 100 - r.int(1, tier === 1 ? 2 : 3)
    return pair(this.id, r, tier, true, n, ending(r, [13, 21, 51][tier - 1], [46, 46, 94][tier - 1], 1, 6), [0.4, 0.7, 1.1][tier - 1])
  },
  applies(p) { return Math.max(...pick2(p)) % 100 < 95 },
  steps(p) {
    const [a, b] = pick2(p), n = Math.max(a, b), m = Math.min(a, b), up = Math.ceil(n / 100) * 100
    return this.applies(p) ? split(n, m) : byRound(m, n, up, `${n} is nearly ${S(up)}, so round up: `)
  },
}

// ---------- D15 Cubes ----------

const cubed = (n: number) => n * n * n
/** "42³" or "42 × 42 × 42". */
function cube(id: string, r: Rng, tier: Tier, decoy: boolean, n: number, b: number): Problem {
  return make(id, tier, decoy, { n }, r.bool() ? `${n}³` : `${n} × ${n} × ${n}`, `${n} × ${n} × ${n}`, I(cubed(n)), 0, b)
}

const D15: Technique = {
  id: 'mm.d15', v: 2, strand: 'D', title: 'Cubes', prereqs: ['mm.b12', 'mm.d5', 'mm.d8'],
  when: 'Optional. Cubing a number: multiply it by the nearest ten and by the number as far the other way, then make up the difference.',
  softTime: [12, 24, 32],
  ranges: ['Cubes of 3 to 19', 'Cubes of 21 to 49', 'Cubes of 51 to 99, within 3 of a ten'],
  gen(r, tier) {
    const n = until(() => { const n = r.int([3, 21, 51][tier - 1], [19, 49, 99][tier - 1]), u = ones(n); return u && (tier < 3 || u <= 3 || u >= 7) ? n : null })
    return cube(this.id, r, tier, false, n, [0.2, 1.3, 2.0][tier - 1])
  },
  decoy(r, tier) { return cube(this.id, r, tier, true, r.int([2, 5, 2][tier - 1], [5, 9, 5][tier - 1]) * (tier === 3 ? 100 : 10), [-0.7, -0.3, -0.1][tier - 1]) },
  applies: (p) => ones(pnum(p, 'n')) !== 0,
  steps(p) {
    const n = pnum(p, 'n'), all = I(cubed(n))
    if (!this.applies(p)) {
      const [k, z] = stripZeros(n)
      return [line(`Cube the front: ${k} × ${k} × ${k} = ${cubed(k)}`), line(`Each ${n} brings ${zeros(z)}, so put ${3 * z} zeros back: ${S(cubed(n))}`, all)]
    }
    if (n <= 12) return [line(`${n} × ${n} = ${n * n}`, I(n * n)), scaleLine(`${n * n} × ${n} = ${S(cubed(n))}`, all)]
    // 45 is as near to 40 as to 50, and Math.round takes 50.
    const round = Math.round(n / 10) * 10, d = Math.abs(n - round), far = 2 * n - round, up = round > n, two = n * far, three = two * round
    return [
      line(`${n} ${up ? '+' : '−'} ${d} = ${round}, so the other number is ${n} ${up ? '−' : '+'} ${d} = ${far}.`),
      line(`${n} × ${far} = ${S(two)}`, I(two)),
      scaleLine(`${S(two)} × ${round} = ${S(three)}`, I(three)),
      line(`The distance squared, times your number: ${d} × ${d} × ${n} = ${S(d * d * n)}`),
      line(`${S(three)} + ${S(d * d * n)} = ${S(cubed(n))}`, all),
    ]
  },
}

// ---------- D16 Square roots of perfect squares ----------

/** A root item: `n` is the root's digits, `places` how many come after its point, `power` 2 or 3. */
function root(id: string, tier: Tier, decoy: boolean, power: 2 | 3, n: number, b: number, places = 0): Problem {
  const all = dec(BigInt(n) ** BigInt(power)), of = norm({ n: all.n, s: power * places }), value = norm({ n: BigInt(n), s: places })
  // Divided by its root (twice, for a cube), it has to come back to the root.
  return make(id, tier, decoy, { n, ...(places ? { places } : {}) }, `${power === 2 ? 'Square' : 'Cube'} root of ${S(of)}`, `${P(of)}${` ÷ ${P(value)}`.repeat(power - 1)}`, value, places, b)
}
/** The point put back at the end of a decimal's root. */
const pointBack = (n: number, power: 2 | 3): Step => {
  const value = norm({ n: BigInt(n), s: 1 })
  return scaleLine(`${power === 2 ? 'Two' : 'Three'} decimal places in the number make one in the root: ${S(value)}`, value)
}
/** Take the zeros off, find the root of the front, and put a zero back for every two or three. */
function rootOfRound(n: number, power: 2 | 3): Step[] {
  const [k, z] = stripZeros(n)
  return [
    line(`Leave the zeros off: ${Array.from({ length: power }, () => k).join(' × ')} = ${S(k ** power)}`),
    line(`Every ${NUMBER_WORDS[power]} zeros in the number make one in the root${z > 1 ? `, so ${z} here` : ''}: ${S(n)}`, I(n)),
  ]
}

const D16: Technique = {
  id: 'mm.d16', v: 1, strand: 'D', title: 'Square roots of perfect squares', prereqs: ['mm.d1'],
  when: 'The square root of a number you know is a perfect square: the front gives the tens, and the last digit leaves two choices.',
  softTime: [8, 10, 12],
  ranges: ['Roots from 11 to 59', 'Roots from 51 to 99', 'Decimals, like the root of 13.69'],
  gen(r, tier) {
    const n = until(() => { const n = r.int([11, 51, 11][tier - 1], [59, 99, 99][tier - 1]); return ones(n) ? n : null })
    return root(this.id, tier, false, 2, n, [0.1, 0.4, 0.7][tier - 1], tier === 3 ? 1 : 0)
  },
  decoy(r, tier) { return root(this.id, tier, true, 2, r.int([2, 6, 2][tier - 1], [6, 9, 9][tier - 1]) * (tier === 3 ? 100 : 10), [-1.0, -0.8, -0.6][tier - 1]) },
  applies: (p) => ones(pnum(p, 'n')) !== 0,
  steps(p) {
    const n = pnum(p, 'n')
    if (!this.applies(p)) return rootOfRound(n, 2)
    const all = n * n, t = tensOf(n) * 10, u = ones(n), other = t + 10 - u, mid = t + 5, point = p.params.places === 1
    const out = point ? [line(`Leave the point out for now: ${S(all)}.`)] : []
    out.push(line(`${t} × ${t} = ${S(t * t)} and ${t + 10} × ${t + 10} = ${S((t + 10) ** 2)}, so it’s between ${t} and ${t + 10}.`))
    if (u === 5) out.push(line(`It ends in 5, so its root does too: ${n}`, I(n)))
    else {
      // The choice left over is the running value, so stopping at the wrong one can be named. There's no wrong way to go here, hence scaleLine.
      out.push(line(`It ends in ${ones(all)}, so its root ends in ${Math.min(u, 10 - u)} or ${Math.max(u, 10 - u)}: ${Math.min(n, other)} or ${Math.max(n, other)}.`, I(other)))
      out.push(scaleLine(`${mid} × ${mid} = ${S(mid * mid)}, and ${S(all)} is ${n > mid ? 'more' : 'less'}, so it’s ${n}, not ${other}.`, I(n)))
    }
    return point ? [...out, pointBack(n, 2)] : out
  },
}

// ---------- D17 Cube roots of perfect cubes ----------

const D17: Technique = {
  id: 'mm.d17', v: 1, strand: 'D', title: 'Cube roots of perfect cubes', prereqs: ['mm.d16'],
  when: 'The cube root of a number you know is a perfect cube: the thousands give the tens, and the last digit gives the ones.',
  softTime: [8, 10, 12],
  ranges: ['Roots from 11 to 59', 'Roots from 51 to 99', 'Decimals, like the root of 74.088'],
  gen(r, tier) {
    const n = until(() => { const n = r.int([11, 51, 11][tier - 1], [59, 99, 99][tier - 1]); return ones(n) ? n : null })
    return root(this.id, tier, false, 3, n, [0.3, 0.5, 0.8][tier - 1], tier === 3 ? 1 : 0)
  },
  decoy(r, tier) { return root(this.id, tier, true, 3, r.int([2, 5, 2][tier - 1], [5, 9, 9][tier - 1]) * (tier === 3 ? 100 : 10), [-0.8, -0.6, -0.4][tier - 1]) },
  applies: (p) => ones(pnum(p, 'n')) !== 0,
  steps(p) {
    const n = pnum(p, 'n')
    if (!this.applies(p)) return rootOfRound(n, 3)
    const all = cubed(n), t = tensOf(n), u = ones(n), last = ones(all), point = p.params.places === 1, k = Math.floor(all / 1000)
    const sum = `${10 * t} + ${u} = ${n}`
    return [
      ...(point ? [line(`Leave the point out for now: ${S(all)}.`)] : []),
      line(`Look at the thousands: ${k}.`),
      line(`${t} × ${t} × ${t} = ${cubed(t)} and ${t + 1} × ${t + 1} × ${t + 1} = ${S(cubed(t + 1))}, so it’s between ${10 * t} and ${10 * t + 10}.`, I(10 * t)),
      last === u ? scaleLine(`It ends in ${last}, and so does its root: ${sum}`, I(n))
        : { ...scaleLine(`It ends in ${last}, and ${last} swaps with ${u}, so its root ends in ${u}: ${sum}`, I(n)), slip: point ? frac(10 * t + last, 10) : frac(10 * t + last) },
      ...(point ? [pointBack(n, 3)] : []),
    ]
  },
}

// ---------- D18 Bigger still (optional) ----------

const D18: Technique = {
  id: 'mm.d18', v: 1, strand: 'D', title: '4-digit squares and 3-digit pairs', prereqs: ['mm.d13', 'mm.d14'],
  when: 'Optional. 4-digit squares go by the nearest thousand. For two 3-digit numbers, split one by its hundreds, tens and ones.',
  softTime: [20, 28, 45],
  ranges: ['4-digit squares within 12 of a thousand', '3-digit times 3-digit, one with a zero in it', 'Any 3-digit pair, and more 4-digit squares'],
  gen(r, tier) {
    if (tier === 1 || (tier === 3 && r.bool())) {
      const d = tier === 1 ? uneven(r, 2, 12) : uneven(r, 13, 99)
      return square(this.id, r, tier, false, until(() => { const n = r.int(2, 10) * 1000 + (r.bool() ? d : -d); return n < 10_000 ? n : null }), tier === 1 ? 1.2 : 2.3)
    }
    const three = (zero: boolean) => until(() => { const x = r.int(112, 889), k = parts(I(x)).length; return k === (zero ? 2 : 3) && x % 100 < 95 && x % 5 ? x : null })
    const [a, b] = until(() => { const a = three(false), b = three(tier === 2); return a === b ? null : [a, b] })
    return pair(this.id, r, tier, false, a, b, tier === 2 ? 1.8 : 2.6)
  },
  decoy(r, tier) {
    if (tier === 1) return square(this.id, r, tier, true, uneven(r, 11, 99) * 100, 0.6)
    // One of them is a single digit with zeros.
    return pair(this.id, r, tier, true, until(() => { const x = r.int(112, 889); return x % 5 ? x : null }), r.int(2, 9) * 100, tier === 2 ? 0.5 : 0.7)
  },
  applies(p) {
    const [a, b] = [pnum(p, 'n'), p.params.m === undefined ? pnum(p, 'n') : pnum(p, 'm')].map((x) => stripZeros(x)[0])
    return Math.max(a, b) >= 100 && Math.min(a, b) >= 10
  },
  steps(p) {
    const n = pnum(p, 'n')
    if (p.params.m === undefined) {
      if (this.applies(p)) return byDistance(n, Math.round(n / 1000) * 1000)
      return [line(`Leave the zeros off: ${squareInOne(n / 100)}`), line(`Put 4 zeros back: ${S(n * n)}`, I(n * n))]
    }
    const m = pnum(p, 'm')
    if (!this.applies(p)) return zerosBack(n, m)
    // Split the one with fewer parts, or else the smaller digits.
    const work = (x: number) => parts(I(x)).length * 100 + String(x).split('').reduce((s, d) => s + Number(d), 0)
    const [keep, cut] = work(m) <= work(n) ? [n, m] : [m, n]
    return split(keep, cut, `Split ${cut}: `)
  },
}

// ---------- D19 Mixed round ----------

/** The tricks strand D's "pick your method" round (D19) draws from, once each is in use: the ways to work out a product or a square. */
export const MIX_D = ['mm.d1', 'mm.d2', 'mm.d3', 'mm.d4', 'mm.d5', 'mm.d6', 'mm.d7', 'mm.d8', 'mm.d9', 'mm.d10', 'mm.d11'] as const
/** Tricks nothing else builds on, worth offering but not needed. */
export const OPTIONAL_D = ['mm.d12', 'mm.d15', 'mm.d18'] as const

export const STRAND_D: readonly Technique[] = [D1, D2, D3, D4, D5, D6, D7, D8, D9, D10, D11, D12, D13, D14, D15, D16, D17, D18]
