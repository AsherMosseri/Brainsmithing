// Strand B: multiplication building blocks (Benjamin's left-to-right
// multiplying, plus the shortcuts for particular multipliers). As in strand A,
// each technique generates items where the trick applies, decoys where it
// doesn't (or another way is clearly better), and worked steps with the item's
// own numbers.

import type { Rng } from '../../engine/rng.ts'
import { isInt, mul, norm } from '../dec.ts'
import { cents, I, line, make, ones, P, parts, pdec, pnum, S, scaleLine, tenths, until } from './build.ts'
import type { Problem, Step, Technique, Tier } from './types.ts'

// ---------- helpers ----------

/** "n × m" or "m × n": the trick has to be spotted whichever way round it's asked. */
function times(id: string, r: Rng, tier: Tier, decoy: boolean, n: number, m: number, b: number): Problem {
  const [x, y] = r.bool() ? [n, m] : [m, n]
  return make(id, tier, decoy, { n, m }, `${S(x)} × ${S(y)}`, `${x} × ${y}`, I(n * m), 0, b)
}

/** An integer from lo to hi that doesn't end in 0. */
const notRound = (r: Rng, lo: number, hi: number): number => until(() => { const x = r.int(lo, hi); return ones(x) ? x : null })
/** An even one. */
const evenNotRound = (r: Rng, lo: number, hi: number): number => until(() => { const x = r.int(lo, hi); return ones(x) && x % 2 === 0 ? x : null })
/** An integer from lo to hi whose last digit is from a to b. */
const ending = (r: Rng, lo: number, hi: number, a: number, b: number): number =>
  until(() => { const x = r.int(lo, hi); return ones(x) >= a && ones(x) <= b ? x : null })

/** More than one nonzero digit, so there's something to work out beyond a times-table fact. */
const splits = (n: number) => parts(I(n)).length > 1

/** n without the zeros on its end, and how many there were: 400 -> [4, 2]. */
function stripZeros(n: number): [number, number] {
  let z = 0
  while (n % 10 === 0) { n /= 10; z++ }
  return [n, z]
}
const zeros = (z: number) => (z === 1 ? '1 zero' : `${z} zeros`)

/** Multiply without the end zeros, then put them back. */
function zerosBack(n: number, m: number): Step[] {
  const [a, y] = stripZeros(n), [b, z] = stripZeros(m)
  return [line(`${S(a)} × ${S(b)} = ${S(a * b)}`), line(`Put ${zeros(y + z)} back: ${S(n)} × ${S(m)} = ${S(n * m)}`, I(n * m))]
}

/** Steps for a decoy that is a times-table fact, perhaps with zeros on the end. */
function factOnly(n: number, m: number): Step[] {
  if (stripZeros(n)[1] + stripZeros(m)[1] === 0) return [line(`A times-table fact, so no trick needed: ${n} × ${m} = ${n * m}`, I(n * m))]
  const [fact, back] = zerosBack(n, m)
  return [line(`A times-table fact is enough: ${fact.text}`), back]
}

/** Each place of n times m, biggest first, with a running total. */
function placeByPlace(n: number, m: number): Step[] {
  const out: Step[] = []
  let acc = 0
  for (const part of parts(I(n))) {
    const x = Number(P(part)), y = x * m
    if (acc === 0) out.push(line(`${S(x)} × ${m} = ${S(y)}`, I(y)))
    else out.push(line(`${S(x)} × ${m} = ${S(y)}`), line(`${S(acc)} + ${S(y)} = ${S(acc + y)}`, I(acc + y)))
    acc += y
  }
  return out
}

/** n × m by way of the round number just above n. */
function roundUpTimes(n: number, m: number, lead = ''): Step[] {
  const unit = n % 100 >= 95 ? 100 : 10, round = Math.ceil(n / unit) * unit, over = round - n
  return [
    line(`${lead}${S(round)} × ${m} = ${S(round * m)}`, I(round * m)),
    line(`${S(round)} is ${over} more than ${S(n)}, so that's ${m} × ${over} = ${m * over} too many.`),
    line(`${S(round * m)} − ${m * over} = ${S(n * m)}`, I(n * m)),
  ]
}

/** One nonzero digit, with a zero more on the end for each tier: 40, 600, 8,000. */
const oneDigitRound = (r: Rng, tier: Tier) => r.int(2, 9) * 10 ** tier

// ---------- B1 Times tables to 12 ----------

/** Which factor to build from: the one with the shortest route from a fact people keep (×10, ×5, doubles). */
const ROUTES = [10, 11, 12, 9, 2, 5, 4, 3, 6, 7, 8] as const
function rebuildFact(a: number, b: number): Step[] {
  const k = ROUTES.find((x) => x === a || x === b)!, n = k === a ? b : a
  const v = (x: number) => I(x * n)
  // `from` times n, then the few more (or fewer) that are left.
  const from = (x: number): Step[] => {
    const rest = Math.abs(k - x)
    const first = line(`${x} × ${n} = ${x * n}`, v(x))
    const more = rest === 1 ? [] : [line(`${rest} × ${n} = ${rest * n}`)]
    return [first, ...more, line(`${x * n} ${k > x ? '+' : '−'} ${rest * n} = ${k * n}`, v(k))]
  }
  if (k === 10) return [line(`${n} with a zero on the end: 10 × ${n} = ${k * n}`, v(10))]
  if (k === 2) return [line(`Double ${n} = ${2 * n}`, v(2))]
  if (k === 4) return [line(`Double ${n} = ${2 * n}`, v(2)), scaleLine(`Double ${2 * n} = ${4 * n}`, v(4))]
  if (k === 5) return [line(`10 × ${n} = ${10 * n}`, v(10)), scaleLine(`Half of ${10 * n} = ${5 * n}`, v(5))]
  if (k === 3) return from(2)
  if (k === 6 || k === 7) return from(5)
  return from(10)
}

// No decoy: a times-table fact is recalled, and recall always applies.
const B1: Technique = {
  id: 'mm.b1', v: 1, strand: 'B', title: 'Times tables to 12', prereqs: [],
  when: 'Any two numbers up to 12: know it by heart, or build it from a fact you do know.',
  softTime: [2, 2, 3],
  ranges: ['Tables of 2, 3, 4, 5 and 10', 'Tables of 6, 7, 8 and 9', 'Tables of 11 and 12, and the hardest facts'],
  gen(r, tier) {
    const [n, m] = tier === 1 ? [r.pick([2, 3, 4, 5, 10]), r.int(2, 9)]
      : tier === 2 ? [r.int(6, 9), r.int(2, 9)]
        : r.bool(0.75) ? [r.int(11, 12), r.int(3, 12)] : [r.int(7, 9), r.int(7, 9)]
    return times(this.id, r, tier, false, n, m, [-2.4, -1.6, -1.2][tier - 1])
  },
  applies: () => true,
  steps: (p) => rebuildFact(pnum(p, 'n'), pnum(p, 'm')),
}

// ---------- B2 Tens, hundreds and thousands ----------

const B2: Technique = {
  id: 'mm.b2', v: 1, strand: 'B', title: 'Tens, hundreds and thousands', prereqs: ['mm.b1'],
  when: 'Multiplying whole numbers that end in zeros: multiply without the zeros, then put them all back.',
  softTime: [3, 4, 5],
  ranges: ['2-digit numbers times 10, 100 or 1,000', 'Multiples of ten, like 30 × 40', 'Hundreds and thousands times tens or hundreds'],
  gen(r, tier) {
    const [n, m] = tier === 1 ? [notRound(r, 11, 99), r.pick([10, 100, 1000])]
      : tier === 2 ? [r.int(2, 9) * 10, r.int(2, 9) * r.pick([1, 10])]
        : [r.int(2, 9) * r.pick([100, 1000]), r.int(2, 9) * r.pick([10, 100])]
    return times(this.id, r, tier, false, n, m, [-2.0, -1.5, -0.9][tier - 1])
  },
  decoy(r, tier) {
    // A decimal: a zero written on its end changes nothing, so the digits have to move.
    const n = tier === 1 ? tenths(notRound(r, 11, 99)) : cents(notRound(r, 101, 999))
    const m = tier === 1 ? 10 : tier === 2 ? r.pick([10, 100]) : r.pick([100, 1000])
    const value = mul(n, I(m))
    return make(this.id, tier, true, { n: P(n), m }, `${S(n)} × ${S(m)}`, `${P(n)} × ${m}`, value, norm(value).s, [-1.4, -1.0, -0.8][tier - 1])
  },
  applies: (p) => isInt(pdec(p, 'n')),
  steps(p) {
    const n = pdec(p, 'n'), m = pnum(p, 'm')
    if (!this.applies(p)) {
      const places = stripZeros(m)[1], value = mul(n, I(m))
      return [line(`A zero on the end of a decimal changes nothing, so move each digit ${places} ${places === 1 ? 'place' : 'places'} left.`), line(`${S(n)} × ${S(m)} = ${S(value)}`, value)]
    }
    const [k, z] = stripZeros(m), whole = pnum(p, 'n')
    if (k === 1) return [line(`Put ${zeros(z)} on the end of ${whole}: ${S(whole * m)}`, I(whole * m))]
    return zerosBack(whole, m)
  },
}

// ---------- B3 Times 5 ----------

const B3: Technique = {
  id: 'mm.b3', v: 1, strand: 'B', title: 'Times 5', prereqs: ['mm.a3', 'mm.b2'],
  when: 'Multiplying by 5: take ten times the number, then halve it.',
  softTime: [4, 5, 8],
  ranges: ['Even 2-digit numbers times 5', 'Odd 2-digit numbers times 5', '3-digit numbers times 5'],
  gen(r, tier) {
    const n = tier === 1 ? evenNotRound(r, 12, 98) : tier === 2 ? r.int(6, 49) * 2 + 1 : notRound(r, 101, 999)
    return times(this.id, r, tier, false, n, 5, [-1.4, -0.9, -0.1][tier - 1])
  },
  decoy(r, tier) { return times(this.id, r, tier, true, oneDigitRound(r, tier), 5, -1.8) },
  applies: (p) => splits(pnum(p, 'n')),
  steps(p) {
    const n = pnum(p, 'n')
    if (!this.applies(p)) return factOnly(n, 5)
    return [line(`${S(n)} × 10 = ${S(n * 10)}`, I(n * 10)), scaleLine(`Half of ${S(n * 10)} = ${S(n * 5)}`, I(n * 5))]
  },
}

// ---------- B4 Times 4 and 8 ----------

const B4: Technique = {
  id: 'mm.b4', v: 1, strand: 'B', title: 'Times 4 and 8', prereqs: ['mm.a3', 'mm.b2'],
  when: 'Multiplying by 4 or 8: double twice for 4, three times for 8.',
  softTime: [4, 6, 9],
  ranges: ['Numbers under 50 times 4', 'Numbers over 50 times 4, or under 50 times 8', 'Numbers over 50 times 8, or 3-digit numbers times 4'],
  gen(r, tier) {
    const [n, m] = tier === 1 ? [notRound(r, 13, 49), 4]
      : tier === 2 ? (r.bool() ? [notRound(r, 51, 99), 4] : [notRound(r, 13, 49), 8])
        : r.bool() ? [notRound(r, 51, 99), 8] : [notRound(r, 101, 499), 4]
    return times(this.id, r, tier, false, n, m, [-1.3, -0.5, 0.2][tier - 1])
  },
  decoy(r, tier) { return times(this.id, r, tier, true, oneDigitRound(r, tier), r.pick([4, 8]), -1.6) },
  applies: (p) => splits(pnum(p, 'n')),
  steps(p) {
    const n = pnum(p, 'n'), m = pnum(p, 'm')
    if (!this.applies(p)) return factOnly(n, m)
    const out = [line(`Double ${S(n)} = ${S(2 * n)}`, I(2 * n))]
    for (let k = 4; k <= m; k *= 2) out.push(scaleLine(`Double ${S((k / 2) * n)} = ${S(k * n)}`, I(k * n)))
    return out
  },
}

// ---------- B5 Times 9 and 99 ----------

const B5: Technique = {
  id: 'mm.b5', v: 1, strand: 'B', title: 'Times 9 and 99', prereqs: ['mm.a2', 'mm.a7', 'mm.b2'],
  when: 'Multiplying by 9 or 99: take ten or a hundred times the number, then take the number away once.',
  softTime: [6, 8, 11],
  ranges: ['Numbers under 50 times 9', 'Numbers over 50 times 9, or 2-digit numbers times 99', '3-digit numbers times 9 or 99'],
  gen(r, tier) {
    const [n, m] = tier === 1 ? [notRound(r, 12, 49), 9]
      : tier === 2 ? (r.bool() ? [notRound(r, 51, 98), 9] : [notRound(r, 12, 98), 99])
        : [notRound(r, 101, 899), r.pick([9, 9, 99])]
    return times(this.id, r, tier, false, n, m, [-0.9, -0.4, 0.3][tier - 1] + (tier === 3 && m === 99 ? 0.4 : 0))
  },
  decoy(r, tier) {
    const [n, m] = tier === 3 ? [r.int(2, 9) * 10, 90] : [oneDigitRound(r, tier), 9]
    return times(this.id, r, tier, true, n, m, -1.5)
  },
  applies: (p) => splits(pnum(p, 'n')),
  steps(p) {
    const n = pnum(p, 'n'), m = pnum(p, 'm')
    if (!this.applies(p)) return factOnly(n, m)
    const up = (m + 1) * n
    return [line(`${S(n)} × ${m + 1} = ${S(up)}`, I(up)), line(`Take ${S(n)} away once: ${S(up)} − ${S(n)} = ${S(m * n)}`, I(m * n))]
  },
}

// ---------- B6 Times 11 ----------

const digitSum2 = (n: number) => Math.floor(n / 10) + ones(n)

const B6: Technique = {
  id: 'mm.b6', v: 1, strand: 'B', title: 'Times 11', prereqs: ['mm.a1', 'mm.b2'],
  when: 'Multiplying a 2-digit number by 11: put the sum of its digits between them.',
  softTime: [3, 5, 7],
  ranges: ['2-digit numbers times 11, no carry', '2-digit numbers times 11, with a carry', '2-digit numbers times 110, with a carry'],
  gen(r, tier) {
    const n = until(() => { const x = notRound(r, 12, 99); return (digitSum2(x) >= 10) === (tier !== 1) ? x : null })
    return times(this.id, r, tier, false, n, tier === 3 ? 110 : 11, [-1.5, -0.9, -0.3][tier - 1])
  },
  decoy(r, tier) { return times(this.id, r, tier, true, r.int(2, 9), tier === 3 ? 110 : 11, [-2.2, -2.2, -1.8][tier - 1]) },
  applies: (p) => pnum(p, 'n') >= 10,
  steps(p) {
    const n = pnum(p, 'n'), m = pnum(p, 'm')
    if (!this.applies(p)) return factOnly(n, m)
    const a = Math.floor(n / 10), b = ones(n), s = a + b, e = 11 * n
    const out = [line(`${a} + ${b} = ${s}`)]
    if (s < 10) out.push(line(`Put the ${s} between the ${a} and the ${b}: ${e}`, I(e)))
    else {
      const flat = a * 100 + (s - 10) * 10 + b
      out.push(line(`Put the ${s - 10} between the ${a} and the ${b}: ${flat}`, I(flat)), line(`Carry the 1 to the front: ${flat} + 100 = ${S(e)}`, I(e)))
    }
    if (m === 110) out.push(scaleLine(`For 110, put 1 zero on the end of ${S(e)}: ${S(e * 10)}`, I(e * 10)))
    return out
  },
}

// ---------- B7 Times 12 ----------

const B7: Technique = {
  id: 'mm.b7', v: 1, strand: 'B', title: 'Times 12', prereqs: ['mm.a3', 'mm.a5', 'mm.b2'],
  when: 'Multiplying by 12: add ten times the number and double the number.',
  softTime: [6, 8, 11],
  ranges: ['Numbers under 50 times 12', 'Numbers over 50 times 12', '3-digit numbers times 12'],
  gen(r, tier) {
    const n = tier === 1 ? notRound(r, 13, 49) : tier === 2 ? notRound(r, 51, 99) : notRound(r, 101, 499)
    return times(this.id, r, tier, false, n, 12, [-0.8, -0.2, 0.5][tier - 1])
  },
  decoy(r, tier) { return times(this.id, r, tier, true, r.int(3, 9) * 10 ** (tier - 1), 12, [-1.6, -1.3, -1.2][tier - 1]) },
  applies: (p) => splits(pnum(p, 'n')),
  steps(p) {
    const n = pnum(p, 'n')
    if (!this.applies(p)) return factOnly(n, 12)
    return [
      line(`${S(n)} × 10 = ${S(10 * n)}`, I(10 * n)),
      line(`Double ${S(n)} = ${S(2 * n)}`),
      line(`${S(10 * n)} + ${S(2 * n)} = ${S(12 * n)}`, I(12 * n)),
    ]
  },
}

// ---------- B8 2-digit times 1-digit ----------

const B8: Technique = {
  id: 'mm.b8', v: 1, strand: 'B', title: 'Multiplying left to right', prereqs: ['mm.b1', 'mm.b2', 'mm.a5'],
  when: 'Multiplying a 2-digit number by a 1-digit number: multiply the tens first, then the ones, and add.',
  softTime: [5, 7, 9],
  ranges: ['Numbers under 40 times 3, 4 or 5', 'Numbers over 40 times 3 to 6', 'Numbers over 40 times 7, 8 or 9'],
  gen(r, tier) { return b8Pick(this.id, r, tier, false) },
  decoy(r, tier) { return b8Pick(this.id, r, tier, true) },
  applies: (p) => ones(pnum(p, 'n')) >= 1 && ones(pnum(p, 'n')) <= 7,
  steps(p) {
    const n = pnum(p, 'n'), m = pnum(p, 'm')
    return this.applies(p) ? placeByPlace(n, m) : roundUpTimes(n, m, 'Quicker to round: ')
  },
}
function b8Pick(id: string, r: Rng, tier: Tier, decoy: boolean): Problem {
  const [a, b] = decoy ? [9, 9] : [1, 7]
  const n = tier === 1 ? ending(r, 13, 39, a, b) : ending(r, 41, 99, a, b)
  const m = tier === 1 ? r.int(3, 5) : tier === 2 ? r.int(3, 6) : r.int(7, 9)
  return times(id, r, tier, decoy, n, m, decoy ? [-0.9, -0.7, -0.3][tier - 1] : [-1.1, -0.5, 0][tier - 1])
}

// ---------- B9 Round and adjust ----------

const B9: Technique = {
  id: 'mm.b9', v: 1, strand: 'B', title: 'Round up, then take back (multiplying)', prereqs: ['mm.a7', 'mm.b8'],
  when: 'Multiplying a number just under a round one (29, 48, 298): use the round number, then take back the extra.',
  softTime: [5, 6, 8],
  ranges: ['Numbers ending in 9, times 3 to 6', 'Numbers ending in 8 or 9, times 3 to 9', '3-digit numbers just under a hundred, times 3 to 9'],
  gen(r, tier) {
    const n = tier === 1 ? r.int(1, 9) * 10 + 9 : tier === 2 ? r.int(1, 8) * 10 + r.int(8, 9) : r.int(2, 9) * 100 - r.int(1, 3)
    return times(this.id, r, tier, false, n, tier === 1 ? r.int(3, 6) : r.int(3, 9), [-0.9, -0.5, 0][tier - 1])
  },
  decoy(r, tier) {
    const n = tier === 3 ? r.int(2, 8) * 100 + r.int(1, 3) : r.int(2, 8) * 10 + r.int(1, 3)
    return times(this.id, r, tier, true, n, tier === 1 ? r.int(3, 6) : r.int(3, 9), [-1.2, -0.9, -0.7][tier - 1])
  },
  applies(p) {
    const n = pnum(p, 'n')
    return n >= 100 ? n % 100 >= 97 : ones(n) >= 8
  },
  steps(p) {
    const n = pnum(p, 'n'), m = pnum(p, 'm')
    return this.applies(p) ? roundUpTimes(n, m) : placeByPlace(n, m)
  },
}

// ---------- B10 Times 25 and 50 ----------

const B10: Technique = {
  id: 'mm.b10', v: 1, strand: 'B', title: 'Times 25 and 50', prereqs: ['mm.a3', 'mm.b2'],
  when: 'Multiplying by 50 or 25: take a hundred times the number, then halve it once for 50, twice for 25.',
  softTime: [5, 6, 9],
  ranges: ['Even numbers times 50', 'Odd numbers times 50, or multiples of 4 times 25', 'Other 2-digit numbers times 25'],
  gen(r, tier) {
    const [n, m] = tier === 1 ? [evenNotRound(r, 12, 98), 50]
      : tier === 2 ? (r.bool() ? [r.int(6, 49) * 2 + 1, 50] : [until(() => { const x = r.int(3, 24) * 4; return ones(x) ? x : null }), 25])
        : [until(() => { const x = notRound(r, 13, 99); return x % 4 ? x : null }), 25]
    return times(this.id, r, tier, false, n, m, [-1.0, -0.5, 0.2][tier - 1])
  },
  decoy(r, tier) {
    const [n, m] = tier === 3 ? [r.int(2, 9) * 10, 500] : [oneDigitRound(r, tier), 50]
    return times(this.id, r, tier, true, n, m, [-1.5, -1.4, -1.2][tier - 1])
  },
  applies: (p) => splits(pnum(p, 'n')),
  steps(p) {
    const n = pnum(p, 'n'), m = pnum(p, 'm')
    if (!this.applies(p)) return factOnly(n, m)
    const out = [line(`${n} × 100 = ${S(100 * n)}`, I(100 * n)), scaleLine(`Half of ${S(100 * n)} = ${S(50 * n)}`, I(50 * n))]
    if (m === 25) out.push(scaleLine(`Half of ${S(50 * n)} = ${S(25 * n)}`, I(25 * n)))
    return out
  },
}

// ---------- B11 Times 15 ----------

const B11: Technique = {
  id: 'mm.b11', v: 1, strand: 'B', title: 'Times 15', prereqs: ['mm.a3', 'mm.a5', 'mm.b2'],
  when: 'Multiplying by 15: take ten times the number, then add half of that.',
  softTime: [6, 8, 11],
  ranges: ['Even 2-digit numbers times 15', 'Odd 2-digit numbers times 15', '3-digit numbers times 15'],
  gen(r, tier) {
    const n = tier === 1 ? evenNotRound(r, 12, 98) : tier === 2 ? r.int(6, 49) * 2 + 1 : notRound(r, 101, 499)
    return times(this.id, r, tier, false, n, 15, [-0.7, -0.1, 0.6][tier - 1])
  },
  decoy(r, tier) {
    // Times 20 looks alike, but it is only a double and a zero.
    const n = tier === 1 ? evenNotRound(r, 12, 98) : tier === 2 ? r.int(6, 49) * 2 + 1 : notRound(r, 101, 499)
    return times(this.id, r, tier, true, n, 20, [-1.4, -1.1, -0.6][tier - 1])
  },
  applies: (p) => pnum(p, 'm') === 15,
  steps(p) {
    const n = pnum(p, 'n'), m = pnum(p, 'm')
    if (!this.applies(p)) return [line(`Double ${S(n)} = ${S(2 * n)}, with no half to add this time.`), line(`Put 1 zero on the end: ${S(n)} × ${m} = ${S(m * n)}`, I(m * n))]
    return [
      line(`${S(n)} × 10 = ${S(10 * n)}`, I(10 * n)),
      line(`Half of ${S(10 * n)} = ${S(5 * n)}`),
      line(`${S(10 * n)} + ${S(5 * n)} = ${S(15 * n)}`, I(15 * n)),
    ]
  },
}

// ---------- B12 3-digit times 1-digit ----------

const B12: Technique = {
  id: 'mm.b12', v: 1, strand: 'B', title: 'Multiplying 3-digit numbers left to right', prereqs: ['mm.a5', 'mm.b8'],
  when: 'Multiplying a 3-digit number by a 1-digit number: hundreds, then tens, then ones, adding as you go.',
  softTime: [7, 10, 13],
  ranges: ['3-digit numbers with a zero, times 3 to 6', '3-digit numbers times 3, 4 or 5', '3-digit numbers times 6 to 9'],
  gen(r, tier) {
    const n = until(() => {
      const x = r.int(111, 989), k = parts(I(x)).length
      return x % 100 < 95 && k === (tier === 1 ? 2 : 3) ? x : null
    })
    return times(this.id, r, tier, false, n, tier === 1 ? r.int(3, 6) : tier === 2 ? r.int(3, 5) : r.int(6, 9), [-0.6, 0.1, 0.6][tier - 1])
  },
  decoy(r, tier) {
    return times(this.id, r, tier, true, r.int(2, 9) * 100 - r.int(1, 2), tier === 3 ? r.int(6, 9) : r.int(3, 5), [-0.4, -0.4, -0.1][tier - 1])
  },
  applies: (p) => pnum(p, 'n') % 100 < 95,
  steps(p) {
    const n = pnum(p, 'n'), m = pnum(p, 'm')
    return this.applies(p) ? placeByPlace(n, m) : roundUpTimes(n, m, 'Quicker to round: ')
  },
}

// ---------- B13 Use factors ----------

/** Multipliers worth breaking up, smaller factor first so the first product stays small. */
const FACTORS: ReadonlyMap<number, readonly [number, number]> = new Map([
  [14, [2, 7]], [16, [2, 8]], [18, [2, 9]], [21, [3, 7]], [24, [3, 8]], [27, [3, 9]], [28, [4, 7]], [32, [4, 8]], [36, [4, 9]],
])

const B13: Technique = {
  id: 'mm.b13', v: 1, strand: 'B', title: 'Use factors', prereqs: ['mm.a3', 'mm.b12'],
  when: 'Multiplying by a number that is two small ones multiplied (14 is 2 × 7): use one, then the other.',
  softTime: [8, 10, 14],
  ranges: ['Numbers under 50 times 14, 16 or 18', 'Small 2-digit numbers times 21 to 36', 'Numbers over 50 times 14 to 36'],
  gen(r, tier) {
    const [n, m] = until(() => {
      const m = r.pick(tier === 1 ? [14, 16, 18] : tier === 2 ? [21, 24, 27, 28, 32, 36] : [...FACTORS.keys()])
      const n = ending(r, tier === 3 ? 51 : 13, tier === 3 ? 97 : 47, 1, 7) // 8s and 9s round better
      // Under 50, the first product keeps to 2 digits.
      return tier === 3 || n * FACTORS.get(m)![0] < 100 ? [n, m] : null
    })
    return times(this.id, r, tier, false, n, m, [-0.1, 0.3, 0.9][tier - 1])
  },
  decoy(r, tier) {
    // Two primes: neither breaks into smaller factors.
    const n = r.pick(tier === 3 ? [53, 61, 67, 71, 73, 83, 97] : [23, 31, 37, 41, 43, 47])
    return times(this.id, r, tier, true, n, tier === 1 ? 13 : r.pick([13, 17]), [0, 0.3, 0.7][tier - 1])
  },
  applies: (p) => FACTORS.has(pnum(p, 'm')),
  steps(p) {
    const n = pnum(p, 'n'), m = pnum(p, 'm')
    if (!this.applies(p)) {
      const [ten, ...rest] = splitBoth(n, m)
      return [line(`${m} has no smaller factors, so split it: ${ten.text}`, ten.value), ...rest]
    }
    const [f, g] = FACTORS.get(m)!
    return [line(`${m} is ${f} × ${g}, so ${n} × ${f} = ${S(n * f)}`, I(n * f)), scaleLine(`${S(n * f)} × ${g} = ${S(n * m)}`, I(n * m))]
  },
}

/** n × m with m split into its tens and its ones. */
function splitBoth(n: number, m: number): Step[] {
  const lo = ones(m), hi = m - lo
  return [
    line(`${n} × ${hi} = ${S(n * hi)}`, I(n * hi)),
    line(`${n} × ${lo} = ${S(n * lo)}`),
    line(`${S(n * hi)} + ${S(n * lo)} = ${S(n * m)}`, I(n * m)),
  ]
}

// ---------- B14 Halve and double ----------

const B14: Technique = {
  id: 'mm.b14', v: 1, strand: 'B', title: 'Halve one, double the other', prereqs: ['mm.a3', 'mm.b8'],
  when: 'An even number times one ending in 5: halve the even one and double the other to make it round.',
  softTime: [5, 8, 10],
  ranges: ['Even teens times numbers ending in 5', 'Even numbers under 50 times numbers ending in 5', 'Halving and doubling twice, like 16 × 75'],
  gen(r, tier) {
    const n = tier === 3 ? r.pick([12, 16, 24, 28, 32, 36, 44, 48]) : b14Even(r, tier)
    const m = tier === 3 ? r.pick([75, 125, 175, 225]) : r.int(3, 9) * 10 + 5
    return times(this.id, r, tier, false, n, m, [-0.7, -0.1, 0.4][tier - 1])
  },
  decoy(r, tier) {
    // The other number is round already, so doubling it gains nothing.
    return times(this.id, r, tier, true, b14Even(r, tier), r.int(3, 9) * (tier === 3 ? 100 : 10), [-1.0, -0.6, -0.4][tier - 1])
  },
  applies: (p) => pnum(p, 'n') % 2 === 0 && ones(pnum(p, 'm')) === 5,
  steps(p) {
    let n = pnum(p, 'n'), m = pnum(p, 'm')
    if (!this.applies(p)) {
      const [fact, back] = zerosBack(n, m)
      return [line(`${S(m)} is round already, so ${fact.text}`), back]
    }
    const out: Step[] = []
    // 75, 125, 175 and 225 need doubling twice to end in two zeros.
    for (let k = m % 50 === 25 && n % 4 === 0 ? 2 : 1; k > 0; k--) {
      out.push(line(`Half of ${n} is ${n / 2}, and double ${m} is ${2 * m}.`))
      n /= 2
      m *= 2
    }
    return [...out, line(`${n} × ${m} = ${S(n * m)}`, I(n * m))]
  },
}
const b14Even = (r: Rng, tier: Tier) => (tier === 1 ? r.pick([12, 14, 16, 18]) : evenNotRound(r, 22, 48))

// ---------- B15 Split one number ----------

const B15: Technique = {
  id: 'mm.b15', v: 1, strand: 'B', title: 'Split one number', prereqs: ['mm.a5', 'mm.b8'],
  when: 'Multiplying two 2-digit numbers: split one into tens and ones, multiply by each part, then add.',
  softTime: [10, 13, 17],
  ranges: ['Numbers under 40 times 13, 14, 16 or 17', '2-digit numbers times 21 to 44', 'Two numbers over 50'],
  gen(r, tier) {
    const n = tier === 1 ? ending(r, 21, 39, 1, 7) : tier === 2 ? ending(r, 21, 79, 1, 7) : ending(r, 51, 97, 1, 7)
    const m = tier === 1 ? r.pick([13, 14, 16, 17]) : tier === 2 ? ending(r, 21, 44, 1, 4) : ending(r, 52, 87, 2, 7)
    return b15Make(this.id, tier, false, n, m, [0.2, 0.7, 1.2][tier - 1])
  },
  decoy(r, tier) {
    const n = tier === 1 ? ending(r, 21, 39, 1, 7) : tier === 2 ? ending(r, 21, 79, 1, 7) : ending(r, 51, 97, 1, 7)
    const m = tier === 1 ? 19 : tier === 2 ? r.int(2, 4) * 10 + 9 : r.int(5, 8) * 10 + 9
    return b15Make(this.id, tier, true, n, m, [0, 0.4, 0.8][tier - 1])
  },
  applies: (p) => ones(pnum(p, 'm')) >= 1 && ones(pnum(p, 'm')) <= 7,
  steps(p) {
    const n = pnum(p, 'n'), m = pnum(p, 'm')
    if (this.applies(p)) return splitBoth(n, m)
    return [
      line(`Quicker to round: ${n} × ${m + 1} = ${S(n * (m + 1))}`, I(n * (m + 1))),
      line(`That's one ${n} too many: ${S(n * (m + 1))} − ${n} = ${S(n * m)}`, I(n * m)),
    ]
  },
}
/** The number to split comes second, as the explanation has it. */
function b15Make(id: string, tier: Tier, decoy: boolean, n: number, m: number, b: number): Problem {
  return make(id, tier, decoy, { n, m }, `${n} × ${m}`, `${n} × ${m}`, I(n * m), 0, b)
}

// ---------- B16 Mixed round ----------

/** The tricks strand B's "pick your method" round (B16) draws from, once each is in use: every one is a way to multiply. */
export const MIX_B = ['mm.b1', 'mm.b2', 'mm.b3', 'mm.b4', 'mm.b5', 'mm.b6', 'mm.b7', 'mm.b8', 'mm.b9', 'mm.b10', 'mm.b11', 'mm.b12', 'mm.b13', 'mm.b14', 'mm.b15'] as const

export const STRAND_B: readonly Technique[] = [B1, B2, B3, B4, B5, B6, B7, B8, B9, B10, B11, B12, B13, B14, B15]
