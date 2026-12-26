// Strand E: estimates, the calendar and checks. Most answers here are a number
// close enough (types.ts, NearAnswer): the item says how close before it's
// answered, and the trick as taught always lands inside. The steps end at the
// trick's own estimate, not at the exact value. Dates are worked out by the
// trick (dates.ts) and checked against Date.UTC (verify.ts).
//
// Two of the plan's eighteen aren't here, because neither is a skill that a
// card could honestly bring back: E15 (rough guesses) is a bank with a screen
// of its own (guesses.ts), and E18 (two ways) is what the session screen shows
// under an answered product (ways.ts).

import type { Rng } from '../../engine/rng.ts'
import { DAYS, isLeap, showSpan } from '../answers.ts'
import { add, dec, isInt, mul, norm, sub, type Dec } from '../dec.ts'
import { evaluateFrac, small } from '../expr.ts'
import { frac, fromDec, toDec, type Frac } from '../frac.ts'
import { I, line, make, ones, P, pdec, pnum, S, scaleLine, until } from './build.ts'
import { anchorDate, anchorDay, CENTURY, daysIn, MONTHS, weekday, yearWork } from './dates.ts'
import { CODE, CODE_WORDS, type CodeWord } from './code-words.ts'
import { makeNear, roundTo } from './near.ts'
import type { Problem, Step, Technique, Tier } from './types.ts'

// ---------- helpers ----------

/** Rounded to so many digits that count, a half going up: 389 -> 400, or 390. */
const digits = (n: number, keep: number): number => { const at = 10 ** Math.max(0, String(n).length - keep); return Math.floor(n / at + 0.5) * at }
/** One nonzero digit and then zeros. */
const round = (n: number) => /^[1-9]0*$/.test(String(n))
/** How far an estimate is from the truth, as a part of it. */
const off = (guess: number, truth: number) => Math.abs(guess / truth - 1)
const notFive = (r: Rng, lo: number, hi: number) => until(() => { const n = r.int(lo, hi); return ones(n) % 5 ? n : null })
/** "8 = " or "about 8.3": a number to so many places, saying when it's rounded. */
const about = (x: Frac, places: number): { value: Dec; is: string } => {
  const value = roundTo(x, places), same = fromDec(value)
  return { value, is: same.p === x.p && same.q === x.q ? `= ${S(value)}` : `is about ${S(value)}` }
}

// ---------- E1 Round and estimate ----------

const E1: Technique = {
  id: 'mm.e1', v: 1, strand: 'E', title: 'Round, then multiply', prereqs: ['mm.b2', 'mm.b8'],
  when: 'A rough answer is enough, or you want to check one: round both numbers, then multiply.',
  softTime: [6, 8, 11],
  ranges: ['2-digit times 2-digit, within 10%', '3-digit times 2-digit, within 10%', '3-digit times 3-digit, within 3%'],
  gen(r, tier) {
    const [a, b] = until(() => {
      const a = tier === 1 ? notFive(r, 12, 98) : notFive(r, 112, 987)
      const b = tier < 3 ? notFive(r, 12, 98) : until(() => { const b = r.int(2, 9) * 100 + r.int(-4, 4); return b % 100 ? b : null })
      return ones(a) && off(rounded(a, tier === 3 ? 2 : 1) * rounded(b, 1), a * b) <= (tier === 3 ? 0.02 : 0.08) ? [a, b] : null
    })
    return e1Make(this.id, tier, false, a, b, [-0.5, 0, 0.6][tier - 1])
  },
  decoy(r, tier) { return e1Make(this.id, tier, true, r.int(2, 9) * (tier === 1 ? 10 : 100), r.int(2, 9) * (tier === 3 ? 100 : 10), [-1.6, -1.4, -1.2][tier - 1]) },
  applies: (p) => !round(pnum(p, 'a')) || !round(pnum(p, 'b')),
  steps(p) {
    const a = pnum(p, 'a'), b = pnum(p, 'b'), A = rounded(a, p.tier === 3 ? 2 : 1), B = rounded(b, 1)
    if (!this.applies(p)) return [line(`Both are round already, so just multiply: ${S(a)} × ${S(b)} = ${S(a * b)}`, I(a * b))]
    return [line(`Round both. ${S(a)} is about ${S(A)}, and ${S(b)} is about ${S(B)}.`), line(`${S(A)} × ${S(B)} = ${S(A * B)}`, I(A * B))]
  },
}
const rounded = digits
const e1Make = (id: string, tier: Tier, decoy: boolean, a: number, b: number, hard: number) =>
  makeNear(id, tier, decoy, { a, b }, `About how much is ${S(a)} × ${S(b)}?`, `${a} × ${b}`, frac(a * b), { pct: tier === 3 ? 3 : 10 },
    tier === 3 ? ', so keep two digits when you round.' : '. Rounding each number to one digit gets that close here.', hard)

// ---------- E2 One up, one down ----------

/** Both rounded the plain way, to the nearest ten (or hundred). */
const plainly = (a: number, b: number, unit: number) => Math.round(a / unit) * unit * Math.round(b / unit) * unit
const E2: Technique = {
  id: 'mm.e2', v: 1, strand: 'E', title: 'One up, one down', prereqs: ['mm.e1'],
  when: 'Rounding both would leave you too far off: move one up and the other down, so the errors cancel.',
  softTime: [8, 9, 12],
  ranges: ['Two close 2-digit numbers', 'Two close 3-digit numbers', 'One number about 2 or 3 times the other'],
  gen(r, tier) {
    const unit = tier === 2 ? 100 : 10, step = unit / 10
    const [a, b, k] = until(() => {
      const k = tier === 3 ? r.int(2, 3) : 1, a = tier === 3 ? r.int(16, 48) : r.int(16, 88) * step
      const b = tier === 3 ? k * a + r.int(-4, 4) : a + r.int(-12, 12) * step
      const d = toRound(a, unit), e = toRound(b, unit)
      if (!d || !e || b < 1.5 * unit || b > 10 * unit * k || Math.abs(d) > 4 * step || ones(b / step) === 0) return null
      if (tier < 3 && (Math.sign(d) !== Math.sign(e) || Math.abs(e) > 4 * step || a === b)) return null
      // Starting from the other number has to work just as well.
      const other = (b + e) * (a - e / k)
      return off((a + d) * (b - k * d), a * b) <= 0.02 && (tier === 3 || off(other, a * b) <= 0.025) && off(plainly(a, b, unit), a * b) > 0.05 ? [a, b, k] : null
    })
    return e2Make(this.id, tier, false, a, b, k, [0, 0.3, 0.8][tier - 1])
  },
  decoy(r, tier) {
    // One rounds up and the other down: plain rounding balances itself.
    const unit = tier === 2 ? 100 : 10
    const [a, b] = until(() => {
      const a = r.int(2, 9) * unit - r.int(1, 3) * (unit / 10), b = r.int(2, 9) * unit + r.int(1, 3) * (unit / 10)
      return off(plainly(a, b, unit), a * b) <= 0.02 ? [a, b] : null
    })
    return e2Make(this.id, tier, true, a, b, 1, [-0.5, -0.3, -0.5][tier - 1])
  },
  applies: (p) => off(plainly(pnum(p, 'a'), pnum(p, 'b'), p.tier === 2 ? 100 : 10), pnum(p, 'a') * pnum(p, 'b')) > 0.03,
  steps(p) {
    const a = pnum(p, 'a'), b = pnum(p, 'b'), k = pnum(p, 'k'), unit = p.tier === 2 ? 100 : 10, d = toRound(a, unit)
    const move = (n: number, by: number) => `${S(n)} ${by > 0 ? '+' : '−'} ${Math.abs(by)} = ${S(n + by)}`
    if (!this.applies(p)) {
      const A = a + d, B = b + toRound(b, unit)
      return [line(`${S(a)} rounds up to ${S(A)} and ${S(b)} rounds down to ${S(B)}, so the errors cancel already.`), line(`${S(A)} × ${S(B)} = ${S(A * B)}`, I(A * B))]
    }
    const A = a + d, B = b - k * d
    return [
      line(`Move ${S(a)} ${d > 0 ? 'up' : 'down'} to a round number: ${move(a, d)}`),
      line(`${k === 1 ? `Move ${S(b)} just as far the other way` : `${b} is about ${k === 2 ? 'twice' : 'three times'} as big, so it goes ${k === 2 ? 'twice' : 'three times'} as far, the other way`}: ${move(b, -k * d)}`),
      line(`${S(A)} × ${S(B)} = ${S(A * B)}`, I(A * B)),
    ]
  },
}
const toRound = (n: number, unit: number) => Math.round(n / unit) * unit - n
const e2Make = (id: string, tier: Tier, decoy: boolean, a: number, b: number, k: number, hard: number) =>
  makeNear(id, tier, decoy, { a, b, k }, `About how much is ${S(a)} × ${S(b)}?`, `${a} × ${b}`, frac(a * b), { pct: 3 }, ', so let the errors cancel instead of adding up.', hard)

// ---------- E3 Estimate a quotient or a rate ----------

/** Minutes a trip took, and the whole hours a tenth or so away. */
const TRIPS: readonly (readonly [number, number])[] = [[110, 2], [135, 2], [165, 3], [200, 3], [220, 4], [265, 4], [275, 5], [330, 6]]
const E3: Technique = {
  id: 'mm.e3', v: 1, strand: 'E', title: 'Estimate a quotient or a rate', prereqs: ['mm.e1', 'mm.c1'],
  when: 'Dividing by an awkward number, or finding a speed: round the second number, and move the first one the same way.',
  softTime: [10, 12, 14],
  ranges: ['3-digit numbers divided by 2-digit ones', '4-digit numbers divided by 2-digit ones', 'Speeds, like 148 miles in 2 h 45 min'],
  gen(r, tier) {
    if (tier === 3) {
      const [n, min, h] = until(() => {
        const [min, h] = r.pick(TRIPS), n = Math.round((r.int(24, 68) * min) / 60)
        const g = e3Guess(n, min, 60 * h, 3)
        return tidy(g, h) && off(g.guess, (n * 60) / min) <= 0.035 ? [n, min, h] : null
      })
      return speed(this.id, false, n, min, h, 0.7)
    }
    const [n, d] = until(() => {
      const d = r.pick([18, 22, 27, 33, 36, 44, 46]), n = tier === 1 ? r.int(301, 989) : r.int(1201, 9899)
      const D = digits(d, 1), g = e3Guess(n, d, D, tier)
      return ones(n) && tidy(g, D) && off(g.guess, n / d) <= 0.035 ? [n, d] : null
    })
    return e3Make(this.id, tier, false, n, d, [0.2, 0.5][tier - 1])
  },
  decoy(r, tier) {
    // The second number is round already, so there's nothing to move.
    if (tier === 3) { const h = r.int(2, 5); return speed(this.id, true, r.int(24, 68) * h, 60 * h, h, -0.6) }
    const d = r.int(2, 8) * 10
    return e3Make(this.id, tier, true, d * (tier === 1 ? r.int(11, Math.floor(989 / d)) : r.int(5, 12) * 10 + r.int(1, 9)), d, [-0.7, -0.4][tier - 1])
  },
  applies: (p) => ('min' in p.params ? pnum(p, 'min') % 60 !== 0 : !round(pnum(p, 'd'))),
  steps(p) {
    const rate = 'min' in p.params, n = pnum(p, 'n'), from = rate ? pnum(p, 'min') : pnum(p, 'd'), to = rate ? 60 * pnum(p, 'h') : digits(from, 1)
    const by = rate ? to / 60 : to
    if (!this.applies(p)) return [line(`${rate ? `${by} is a whole number of hours` : `${by} is round already`}, so just divide: ${S(n)} ÷ ${by} = ${S(n / by)}`, I(n / by))]
    const { top, guess } = e3Guess(n, from, to, p.tier), up = to > from, way = up ? 'more' : 'less'
    return [
      line(`Take ${rate ? showSpan(to) : to} instead of ${rate ? showSpan(from) : from}. That’s about a tenth ${way}.`),
      line(`So take about a tenth ${way} than ${S(n)} too: ${S(top)}.`),
      line(`${S(top)} ÷ ${by} ${top % by || guess * by !== top ? 'is about' : '='} ${S(guess)}`, I(guess)),
    ]
  },
}
/** Whether the division the learner is left with rounds without going far. */
const tidy = ({ top, guess }: { top: number; guess: number }, by: number) => off(guess, top / by) <= 0.025
function e3Guess(n: number, from: number, to: number, tier: Tier): { top: number; guess: number } {
  const at = n >= 1000 ? 100 : n >= 200 ? 10 : 5, top = Math.round((to > from ? 1.1 * n : 0.9 * n) / at) * at, by = tier === 3 ? to / 60 : to
  return { top, guess: digits(Math.round(top / by), 2) }
}
const e3Make = (id: string, tier: Tier, decoy: boolean, n: number, d: number, hard: number) =>
  makeNear(id, tier, decoy, { n, d }, `About how much is ${S(n)} ÷ ${d}?`, `${n} ÷ ${d}`, frac(n, d), { pct: 5 }, ', so rounding only the second number isn’t enough.', hard)
const speed = (id: string, decoy: boolean, n: number, min: number, h: number, hard: number) =>
  makeNear(id, 3, decoy, { n, min, h }, `${n} miles in ${showSpan(min)}. About how many miles an hour is that?`, `${n} ÷ ${min} × 60`, frac(n * 60, min), { pct: 5 }, ', so rounding only the time isn’t enough.', hard)

// ---------- E4 Powers of ten ----------

const ten = (n: number) => `10${small(n)}`
/** x tenths, written as a front number: 18 -> "1.8", 30 -> "3". */
const front = (tenths: number) => S(norm({ n: BigInt(tenths), s: 1 }))
const E4: Technique = {
  id: 'mm.e4', v: 1, strand: 'E', title: 'Powers of ten', prereqs: ['mm.b2', 'mm.a13'],
  when: 'Very big or very small numbers: work with the front numbers and the powers of ten apart.',
  softTime: [6, 11, 13],
  ranges: ['Numbers like 340,000 as 3.4 × a power of ten', 'Multiplying two of them', 'Dividing them, and numbers less than 1'],
  gen(r, tier) {
    const it = (params: Problem['params'], prompt: string, expr: string, value: Dec, b: number) => make(this.id, tier, false, params, prompt, expr, value, value.s, b)
    if (tier === 1 || (tier === 3 && r.bool(0.4))) {
      const tenths = until(() => { const x = r.int(11, 99); return x % 10 ? x : null }), n = tier === 1 ? r.int(3, 7) : -r.int(2, 6)
      const plain = P(toDec(evaluateFrac(`${front(tenths)} × ${ten(n)}`)))
      if (tier === 1 && r.bool()) return it({ tenths, n, ask: 'plain' }, `Write ${front(tenths)} × ${ten(n)} as a plain number.`, `${front(tenths)} × ${ten(n)}`, dec(plain), -0.7)
      return it({ tenths, n, ask: 'power' }, `${S(dec(plain))} = ${front(tenths)} × 10ⁿ. What is n?`, `log10(${plain} ÷ ${front(tenths)})`, I(n), tier === 1 ? -0.7 : 0.4)
    }
    // Built so that the front number always comes out past 10, or under 1, and has to be put right.
    const divide = tier === 3, [x, y, p, q] = until(() => {
      const y = r.int(2, 9), k = r.int(2, 9), p = r.int(divide ? 7 : 3, divide ? 12 : 8), q = r.int(2, divide ? 5 : 8)
      return y * k > 10 && (y * k) % 10 ? [divide ? y * k : k * 10, y * 10, p, q] : null
    })
    const lead = divide ? (100 * x) / y : (x * y) / 100, n = divide ? p - q - 1 : p + q + 1
    const sum = divide ? `(${front(x)} × ${ten(p)}) ÷ (${front(y)} × ${ten(q)})` : `(${front(x)} × ${ten(p)}) × (${front(y)} × ${ten(q)})`
    // `lead` is the answer's front number in tenths.
    const params = { x, y, p, q, lead, n }
    if (r.bool()) return it({ ...params, ask: 'power' }, `${sum} = ${front(lead)} × 10ⁿ. What is n?`, `log10(${sum} ÷ ${front(lead)})`, I(n), [0, 0.4, 0.7][tier - 1])
    return it({ ...params, ask: 'front' }, `${sum} = ? × ${ten(n)}. What number is the question mark?`, `${sum} ÷ ${ten(n)}`, dec(front(lead)), [0, 0.5, 0.8][tier - 1])
  },
  decoy(r, tier) {
    const a = r.int(2, 9), b = r.int(2, 9), [i, j] = tier === 1 ? [1, 1] : tier === 2 ? [2, 1] : [2, 2], n = a * 10 ** i, m = b * 10 ** j
    return make(this.id, tier, true, { a, b, i, j }, `${S(n)} × ${S(m)}`, `${n} × ${m}`, I(n * m), 0, [-1.6, -1.4, -1.2][tier - 1])
  },
  applies: (p) => 'ask' in p.params,
  steps(p) {
    if (!this.applies(p)) {
      const a = pnum(p, 'a'), b = pnum(p, 'b'), i = pnum(p, 'i'), j = pnum(p, 'j')
      return [line('Few enough zeros to write out, so there’s no need for powers.'), line(`${a} × ${b} = ${a * b}, then ${i + j} zeros: ${S(a * b * 10 ** (i + j))}`, I(a * b * 10 ** (i + j)))]
    }
    const n = pnum(p, 'n'), ask = p.params.ask
    if ('tenths' in p.params) {
      const t = front(pnum(p, 'tenths')), far = Math.abs(n)
      if (ask === 'plain') return [line(`The power is ${n}, so the point moves ${n} places to the right.`), line(`Write zeros in the empty places. ${t} becomes ${S(I(pnum(p, 'tenths') * 10 ** (n - 1)))}.`, I(pnum(p, 'tenths') * 10 ** (n - 1)))]
      return [line(`Count the places from the point in ${t} to the point in the full number: ${far}.`), line(n > 0 ? `The full number is bigger, so n is ${n}.` : `The full number is smaller, less than 1, so the power is negative: n is ${S(n)}.`, I(n))]
    }
    const x = pnum(p, 'x'), y = pnum(p, 'y'), a = pnum(p, 'p'), b = pnum(p, 'q'), lead = pnum(p, 'lead'), divide = p.tier === 3
    const powers = divide ? `Take the powers away: ${a} − ${b} = ${a - b}` : `Add the powers: ${a} + ${b} = ${a + b}`, mid = divide ? a - b : a + b
    const raw = divide ? front((10 * x) / y) : front((x * y) / 10), fronts = `${divide ? 'Divide' : 'Multiply'} the front numbers: ${front(x)} ${divide ? '÷' : '×'} ${front(y)} = ${raw}`
    if (ask === 'power') return [
      line(powers, I(mid)), line(fronts),
      line(divide ? `${raw} is less than 1, so it takes one ten from the power: ${mid} − 1 = ${n}` : `${raw} is past 10, so it gives one ten to the power: ${mid} + 1 = ${n}`, I(n)),
    ]
    return [
      line(`${powers}. The answer has ${ten(n)}, one ${divide ? 'less' : 'more'}.`), line(fronts, dec(raw)),
      scaleLine(divide ? `Taking one from the power puts ten times as much in front: ${raw} × 10 = ${front(lead)}` : `Giving one to the power leaves a tenth as much in front: ${raw} ÷ 10 = ${front(lead)}`, dec(front(lead))),
    ]
  },
}

// ---------- E5 Powers of 2 ----------

const two = (n: number) => `2${small(n)}`
const BIG = ['', 'thousand', 'million', 'billion'] as const
/** 2ⁿ, worked up from the nearest one worth knowing by heart. */
function twoLines(n: number): Step[] {
  if (n > 10) return [line(`Know one by heart: ${two(10)} = 1,024`, I(1024)), scaleLine(`What’s left is ${two(n - 10)} = ${2 ** (n - 10)}, and ${2 ** (n - 10)} × 1,024 = ${S(2 ** n)}`, I(2 ** n))]
  const out: Step[] = []
  if (n > 7) {
    out.push(line(`${n === 10 ? 'This is the one to know by heart' : 'Start from the one to know by heart'}: ${two(10)} = 1,024`, I(1024)))
    for (let k = 9; k >= n; k--) out.push(scaleLine(`Half of ${S(2 ** (k + 1))} = ${2 ** k}, which is ${two(k)}.`, I(2 ** k)))
    return out
  }
  const from = n > 5 ? 5 : 2
  out.push(line(`Start from ${two(from)} = ${2 ** from}`, I(2 ** from)))
  for (let k = from + 1; k <= n; k++) out.push(scaleLine(`Double ${2 ** (k - 1)} = ${2 ** k}, which is ${two(k)}.`, I(2 ** k)))
  return out
}
const E5: Technique = {
  id: 'mm.e5', v: 1, strand: 'E', title: 'Powers of 2', prereqs: ['mm.a3', 'mm.e4'],
  when: 'Anything that doubles again and again, like computer memory: know 2¹⁰ = 1,024 and build from it.',
  softTime: [5, 10, 10],
  ranges: ['Up to 2 to the 10th', '2 to the 11th up to the 16th', 'Up to 2 to the 39th, in millions or billions'],
  gen(r, tier) {
    const sum = r.bool(0.6) ? (total: number) => { const i = r.int(2, total - 2); return { i, j: total - i } } : () => null
    if (tier === 3) {
      const n = until(() => { const n = r.int(14, 39); return n % 10 > 0 ? n : null }), k = Math.floor(n / 10), s = sum(n)
      const it = s ? `${two(s.i)} × ${two(s.j)}` : two(n)
      return makeNear(this.id, tier, false, { n, ...s }, `About how many ${BIG[k]} is ${it}?`, `${it} ÷ ${1000 ** k}`, evaluateFrac(`${two(n)} ÷ ${1000 ** k}`), { pct: 10 }, ', because 1,024 isn’t quite a thousand.', 0.5)
    }
    const n = tier === 1 ? r.int(4, 10) : r.int(11, 16), s = sum(n), b = [-0.6, 0.3][tier - 1]
    if (s) return make(this.id, tier, false, { n, ...s }, `How much is ${two(s.i)} × ${two(s.j)}?`, `${two(s.i)} × ${two(s.j)}`, I(2 ** n), 0, b)
    if (r.bool()) return make(this.id, tier, false, { n }, `How much is ${two(n)}?`, two(n), I(2 ** n), 0, b)
    const k = r.int(2, Math.min(9, n - 2))
    return make(this.id, tier, false, { n, k }, `How much is ${two(n)} ÷ ${two(k)}?`, `${two(n)} ÷ ${two(k)}`, I(2 ** (n - k)), 0, b)
  },
  decoy(r, tier) {
    // Not a power of 2: no doubling to use.
    const [base, n] = r.pick([[[3, 2], [5, 2], [3, 3], [7, 2]], [[3, 3], [5, 3], [3, 4], [6, 3]], [[3, 5], [5, 4], [7, 3], [9, 3]]][tier - 1])
    return make(this.id, tier, true, { base, n }, `How much is ${base}${small(n)}?`, `${base}${small(n)}`, I(base ** n), 0, [-1.2, -0.3, 0.2][tier - 1])
  },
  applies: (p) => !('base' in p.params),
  steps(p) {
    const n = pnum(p, 'n')
    if (!this.applies(p)) {
      const base = pnum(p, 'base'), out: Step[] = [line(`${base} isn’t 2, so there’s no doubling. Multiply: ${base} × ${base} = ${base ** 2}`, I(base ** 2))]
      for (let k = 3; k <= n; k++) out.push(scaleLine(`${base ** (k - 1)} × ${base} = ${base ** k}`, I(base ** k)))
      return out
    }
    const add = 'i' in p.params ? [line(`Add the powers: ${pnum(p, 'i')} + ${pnum(p, 'j')} = ${n}, so it’s ${two(n)}.`)] : []
    if ('k' in p.params) { const k = pnum(p, 'k'); return [line(`Take the powers away: ${n} − ${k} = ${n - k}, so it’s ${two(n - k)}.`), ...twoLines(n - k)] }
    if (p.tier < 3) return [...add, ...twoLines(n)]
    const k = Math.floor(n / 10), left = n % 10
    return [...add, line(`${two(10)} is about a thousand${k > 1 ? `, so ${two(10 * k)} is about a ${BIG[k]}` : ''}.`), line(`What’s left is ${two(left)} = ${2 ** left}, so about ${2 ** left} ${BIG[k]}.`, I(2 ** left))]
  },
}

// ---------- E6 Estimate a square root ----------

const nearestRoot = (n: number) => Math.round(Math.sqrt(n))
/** √n to 12 places, by whole numbers only. */
function rootOf(n: number): Frac {
  const x = BigInt(n) * 10n ** 24n
  let v = BigInt(Math.floor(Math.sqrt(n) * 1e6)) * 10n ** 6n
  for (let i = 0; i < 6; i++) v = (v + x / v) / 2n
  while (v * v > x) v--
  while ((v + 1n) * (v + 1n) <= x) v++
  return frac(v, 10n ** 12n)
}
const E6: Technique = {
  id: 'mm.e6', v: 1, strand: 'E', title: 'Estimate a square root', prereqs: ['mm.d5', 'mm.c8'],
  when: 'The square root of a number that isn’t a perfect square: start from the nearest one that is.',
  softTime: [12, 14, 17],
  ranges: ['Square roots of 7 to 63', 'Square roots of 65 to 156', 'Square roots of 157 to 420'],
  gen(r, tier) {
    const n = until(() => { const n = r.int([7, 65, 157][tier - 1], [63, 156, 420][tier - 1]); return Number.isInteger(Math.sqrt(n)) ? null : n })
    return e6Make(this.id, tier, false, n, [0.3, 0.6, 1.0][tier - 1])
  },
  decoy(r, tier) { return e6Make(this.id, tier, true, (tier === 1 ? r.int(3, 8) : tier === 2 ? r.int(8, 12) : r.int(13, 20)) ** 2, [-1.6, -1.2, -0.4][tier - 1]) },
  applies: (p) => nearestRoot(pnum(p, 'n')) ** 2 !== pnum(p, 'n'),
  steps(p) {
    const n = pnum(p, 'n'), a = nearestRoot(n), gap = n - a * a, more = gap > 0
    if (!this.applies(p)) return [line(`${a} × ${a} = ${n}, a perfect square, so the root is exactly ${a}.`, I(a))]
    const part = about(frac(Math.abs(gap), 2 * a), 2), end = more ? add(I(a), part.value) : sub(I(a), part.value)
    return [
      line(`The nearest perfect square is ${a}² = ${a * a}, so start from ${a}.`, I(a)),
      line(`${n} is ${Math.abs(gap)} ${more ? 'more' : 'less'}. Divide that by twice ${a}: ${Math.abs(gap)} ÷ ${2 * a} ${part.is}.`),
      line(`${a} ${more ? '+' : '−'} ${S(part.value)} = ${S(end)}`, end),
    ]
  },
}
const e6Make = (id: string, tier: Tier, decoy: boolean, n: number, hard: number) =>
  makeNear(id, tier, decoy, { n }, `About how much is √${n}?`, `√${n}`, rootOf(n), { by: dec('0.05') }, ', and this estimate never misses by more.', hard, 2)

// ---------- E7 The rule of 72 ----------

const GROWERS = ['A savings account', 'An investment', 'A town', 'A city’s population', 'A club’s membership', 'A video channel', 'The number of users', 'A herd of deer'] as const
/** An irrational truth, near enough to exact to compare with. */
const real = (x: number): Frac => frac(BigInt(Math.round(x * 1e10)), 10n ** 10n)
const E7: Technique = {
  id: 'mm.e7', v: 1, strand: 'E', title: 'The rule of 72', prereqs: ['mm.c1'],
  when: 'Something grows by the same percent every year: divide 72 by the percent for the years it takes to double.',
  softTime: [6, 7, 9],
  ranges: ['Years to double', 'The percent, from the years to double', 'Years to grow 4 or 8 times, or to halve'],
  gen(r, tier) {
    const why = ', because the rule itself is a little off.'
    if (tier === 2) {
      const who = r.pick(GROWERS), y = r.pick([4, 5, 6, 7, 8, 9, 10, 12, 14, 15, 18, 20, 24, 30, 36])
      return makeNear(this.id, tier, false, { y }, `${who} doubled in ${y} years. About what percent a year is that?`, `(2 to the power 1/${y} − 1) × 100`, real((2 ** (1 / y) - 1) * 100), { pct: 10 }, why, 0.1, 1)
    }
    const [p, times] = until(() => {
      const p = r.pick([2, 3, 4, 5, 6, 7, 8, 9, 10, 12]), times = tier === 1 ? 2 : r.pick([4, 8, 0.5])
      return times === 0.5 ? (off(72 / p, Math.log(2) / -Math.log(1 - p / 100)) <= 0.09 && 72 % p === 0 ? [p, times] : null) : tier === 3 && 72 % p ? null : [p, times]
    })
    const who = r.pick(GROWERS), n = Math.log(times) / Math.log(1 + (times < 1 ? -p : p) / 100)
    const prompt = times === 0.5 ? `${who} shrinks ${p}% a year. About how many years until it’s half the size?`
      : `${who} grows ${p}% a year. About how many years until it ${times === 2 ? 'doubles' : `is ${times} times as big`}?`
    return makeNear(this.id, tier, false, { p, times: String(times) }, prompt, times < 1 ? `ln(0.5) ÷ ln(${P(sub(I(1), mul(I(p), dec('0.01'))))})` : `ln(${times}) ÷ ln(${P(add(I(1), mul(I(p), dec('0.01'))))})`, real(n), { pct: 10 }, why, tier === 1 ? -0.4 : 0.6, 1)
  },
  decoy(r, tier) {
    // The same amount each year isn't a percent, so nothing doubles twice as fast.
    const add = r.int(2, 9) * 10 ** (tier === 1 ? 1 : 2) / (tier === 3 ? 4 : 1), y = r.int(3, 20)
    return make(this.id, tier, true, { add, y }, `You have $${S(add * y)} and add $${S(add)} every year. In how many years have you got double?`, `${add * y} ÷ ${add}`, I(y), 0, [-0.8, -0.6, -0.4][tier - 1])
  },
  applies: (p) => !('add' in p.params),
  steps(p) {
    if (!this.applies(p)) {
      const more = pnum(p, 'add'), y = pnum(p, 'y')
      return [line('It’s the same dollars each year, not a percent, so 72 has nothing to do with it.'), line(`You need $${S(more * y)} more, at $${S(more)} a year: ${S(more * y)} ÷ ${S(more)} = ${y}`, I(y))]
    }
    const by = 'y' in p.params ? pnum(p, 'y') : pnum(p, 'p'), one = about(frac(72, by), 1), text = `72 ÷ ${by} ${one.is}`
    if ('y' in p.params) return [line('It works the other way round too: 72 divided by the years gives the percent.'), line(text, one.value)]
    const times = p.params.times
    if (times === '2') return [line(`Use the percent as a plain number: ${by}.`), line(text, one.value)]
    if (times === '0.5') return [line('Halving takes about as long as doubling would.'), line(text, one.value)]
    const n = times === '4' ? 2 : 3, end = mul(one.value, I(n))
    return [line(`To double: ${text} years.`, one.value), scaleLine(`${times} times is ${n} doublings: ${n} × ${S(one.value)} = ${S(end)}`, end)]
  },
}

// ---------- E8 Counting doublings ----------

const E8: Technique = {
  id: 'mm.e8', v: 1, strand: 'E', title: 'Count the doublings', prereqs: ['mm.e7'],
  when: 'Money that grows by a percent for many years: count how many times it doubles.',
  softTime: [10, 12, 15],
  ranges: ['One or two doublings', 'Three or four doublings', 'A half doubling left over'],
  gen(r, tier) {
    const [n, p, y, halves] = until(() => {
      const p = r.pick([3, 4, 6, 8, 9, 12]), halves = tier === 1 ? r.pick([2, 4]) : tier === 2 ? r.pick([6, 8]) : r.pick([3, 5]), y = (halves * 36) / p
      const n = r.int(1, tier === 2 ? 12 : 19) * (tier === 1 ? 50 : 100)
      return Number.isInteger(y) && y <= 72 && off(grown(halves), (1 + p / 100) ** y) <= 0.08 ? [n, p, y, halves] : null
    })
    const expr = `${n} × ${P(add(I(1), mul(I(p), dec('0.01'))))}${small(y)}`
    return makeNear(this.id, tier, false, { n, p, y, halves }, `$${S(n)} grows ${p}% a year for ${y} years. About how many dollars is it then?`, expr, evaluateFrac(expr), { pct: 10 }, ', because every doubling is a little rough.', [0, 0.4, 0.9][tier - 1], 0)
  },
  decoy(r, tier) {
    const n = r.int(2, 19) * 50, more = r.int(2, 9) * (tier === 1 ? 5 : 10), y = r.int(4, 24)
    return make(this.id, tier, true, { n, more, y }, `$${S(n)} goes up by $${more} every year for ${y} years. How many dollars is it then?`, `${n} + ${y} × ${more}`, I(n + y * more), 0, [-0.7, -0.4, -0.3][tier - 1])
  },
  applies: (p) => 'halves' in p.params,
  steps(p) {
    const n = pnum(p, 'n'), y = pnum(p, 'y')
    if (!this.applies(p)) {
      const more = pnum(p, 'more')
      return [line(`The same $${more} every year isn’t a percent, so nothing doubles.`), line(`${y} × ${more} = ${S(y * more)}`, I(y * more)), line(`${S(n)} + ${S(y * more)} = ${S(n + y * more)}`, I(n + y * more))]
    }
    const rate = pnum(p, 'p'), halves = pnum(p, 'halves'), whole = Math.floor(halves / 2), each = 72 / rate
    const out = [line(`To double: 72 ÷ ${rate} = ${each} years.`), line(`${y} ÷ ${each} = ${halves / 2}, so it doubles ${whole === 1 ? 'once' : whole === 2 ? 'twice' : `${whole} times`}${halves % 2 ? ', and half of another' : ''}.`)]
    let v = n
    for (let i = 0; i < whole; i++) { v *= 2; out.push((i ? scaleLine : line)(`Double ${S(v / 2)} = ${S(v)}`, I(v))) }
    if (halves % 2) out.push(scaleLine(`Half a doubling is about 1.4 times: ${S(v)} × 1.4 = ${S((v * 14) / 10)}`, I((v * 14) / 10)))
    return out
  },
}
const grown = (halves: number) => 2 ** Math.floor(halves / 2) * (halves % 2 ? 1.4 : 1)

// ---------- E9 Units ----------

interface Swap { ask: (n: string) => string; expr: (n: string) => string; lines: (n: Dec) => Step[] }
const half = (d: Dec) => mul(d, dec('0.5')), tenth = (d: Dec) => mul(d, dec('0.1'))
const halfAndTenth = (n: Dec): Step[] => { const h = half(n), t = tenth(n); return [line(`Half of ${S(n)} = ${S(h)}`, h), line(`A tenth of ${S(n)} is ${S(t)}, and ${S(h)} + ${S(t)} = ${S(add(h, t))}`, add(h, t))] }
const SWAPS: Record<string, Swap> = {
  'in-cm': { ask: (n) => `About how many centimeters is ${n} inches?`, expr: (n) => `${n} × 2.54`, lines: (n) => { const h = half(n), d = mul(n, I(2)); return [line(`An inch is about 2 and a half centimeters. Double ${S(n)} = ${S(d)}`, d), line(`Half of ${S(n)} is ${S(h)}, and ${S(d)} + ${S(h)} = ${S(add(d, h))}`, add(d, h))] } },
  'kg-lb': { ask: (n) => `About how many pounds is ${n} kilograms?`, expr: (n) => `${n} ÷ 0.45359237`, lines: (n) => { const d = mul(n, I(2)), t = tenth(d); return [line(`Double ${S(n)} = ${S(d)}`, d), line(`Add a tenth of that: ${S(d)} + ${S(t)} = ${S(add(d, t))}`, add(d, t))] } },
  'mi-km': { ask: (n) => `About how many kilometers is ${n} miles?`, expr: (n) => `${n} × 1.609344`, lines: (n) => [line(`Start with ${S(n)}: a kilometer is shorter, so there are more of them.`, n), line(`Add half: ${S(n)} + ${S(half(n))} = ${S(add(n, half(n)))}`, add(n, half(n))), line(`Add a tenth of ${S(n)}: ${S(add(n, half(n)))} + ${S(tenth(n))} = ${S(mul(n, dec('1.6')))}`, mul(n, dec('1.6')))] },
  'cm-in': { ask: (n) => `About how many inches is ${n} centimeters?`, expr: (n) => `${n} ÷ 2.54`, lines: (n) => [line(`Ten centimeters is about 4 inches. ${S(n)} ÷ 10 = ${S(tenth(n))}`, tenth(n)), scaleLine(`${S(tenth(n))} × 4 = ${S(mul(tenth(n), I(4)))}`, mul(tenth(n), I(4)))] },
  'lb-kg': { ask: (n) => `About how many kilograms is ${n} pounds?`, expr: (n) => `${n} × 0.45359237`, lines: (n) => { const h = half(n), t = tenth(h); return [line(`Half of ${S(n)} = ${S(h)}`, h), line(`Take off a tenth of that: ${S(h)} − ${S(t)} = ${S(sub(h, t))}`, sub(h, t))] } },
  'km-mi': { ask: (n) => `About how many miles is ${n} kilometers?`, expr: (n) => `${n} ÷ 1.609344`, lines: halfAndTenth },
  'c-f': { ask: (n) => `About what is ${n} °C in Fahrenheit?`, expr: (n) => `${n} × 9 ÷ 5 + 32`, lines: (n) => { const d = mul(n, I(2)), t = tenth(d), m = sub(d, t); return [line(`Double ${S(n)} = ${S(d)}`, d), line(`Take off a tenth of that: ${S(d)} − ${S(t)} = ${S(m)}`, m), line(`Add 32: ${S(m)} + 32 = ${S(add(m, I(32)))}`, add(m, I(32)))] } },
  'f-c': { ask: (n) => `About what is ${n} °F in Celsius?`, expr: (n) => `(${n} − 32) × 5 ÷ 9`, lines: (n) => { const x = sub(n, I(32)), h = half(x), t = tenth(h); return [line(`Take off 32: ${S(n)} − 32 = ${S(x)}`, x), scaleLine(`Half of ${S(x)} = ${S(h)}`, h), line(`Add a tenth of that: ${S(h)} + ${S(t)} = ${S(add(h, t))}`, add(h, t))] } },
}
const SAME: readonly { ask: (n: number) => string; k: number; tier: Tier; why: string }[] = [
  { ask: (n) => `How many inches is ${n} feet?`, k: 12, tier: 1, why: 'A foot is exactly 12 inches' }, { ask: (n) => `How many centimeters is ${n} meters?`, k: 100, tier: 1, why: 'A meter is exactly 100 centimeters' },
  { ask: (n) => `How many ounces is ${n} pounds?`, k: 16, tier: 2, why: 'A pound is exactly 16 ounces' }, { ask: (n) => `How many meters is ${n} kilometers?`, k: 1000, tier: 2, why: 'A kilometer is exactly 1,000 meters' },
  { ask: (n) => `How many grams is ${n} kilograms?`, k: 1000, tier: 3, why: 'A kilogram is exactly 1,000 grams' }, { ask: (n) => `How many minutes is ${n} hours?`, k: 60, tier: 3, why: 'An hour is exactly 60 minutes' },
]
const E9: Technique = {
  id: 'mm.e9', v: 2, strand: 'E', title: 'Miles, kilos and degrees', prereqs: ['mm.a3', 'mm.b2'],
  when: 'Going between US and metric units in your head: halves, doubles and tenths get close.',
  softTime: [9, 9, 12],
  ranges: ['Inches, miles and kilograms into the other units', 'Centimeters, kilometers and pounds back again', 'Fahrenheit and Celsius'],
  gen(r, tier) {
    const how = r.pick([['in-cm', 'kg-lb', 'mi-km'], ['cm-in', 'lb-kg', 'km-mi'], ['c-f', 'f-c']][tier - 1])
    const n = how === 'c-f' ? r.int(2, 42) : how === 'f-c' ? r.int(20, 52) * 2 : r.bool() ? r.int(3, 49) * 2 : r.int(5, 24) * 10
    const { ask, expr } = SWAPS[how], b = [0, 0.2, 0.5][tier - 1]
    return makeNear(this.id, tier, false, { how, n }, ask(String(n)), expr(String(n)), evaluateFrac(expr(String(n))), tier === 3 ? { by: I(1), unit: 'degree' } : { pct: 5 }, tier === 3 ? ', which is close enough to know what to wear.' : ', since halves and tenths are only near the true amounts.', b, tier === 3 ? 1 : undefined)
  },
  decoy(r, tier) {
    const which = SAME.findIndex((x, i) => x.tier === tier && (r.bool() || SAME[i + 1]?.tier !== tier)), n = r.int(2, 9), { ask, k } = SAME[which]
    return make(this.id, tier, true, { which, n }, ask(n), `${n} × ${k}`, I(n * k), 0, [-1.2, -0.9, -1.0][tier - 1])
  },
  applies: (p) => 'how' in p.params,
  steps(p) {
    const n = pnum(p, 'n')
    if (!this.applies(p)) { const { k, why } = SAME[pnum(p, 'which')]; return [line(`${why}, so there’s nothing to estimate: ${n} × ${S(k)} = ${S(n * k)}`, I(n * k))] }
    return SWAPS[String(p.params.how)].lines(I(n))
  },
}

// ---------- E10 A month to a year, an hour's pay to a year ----------

/** Dollars, with cents only when there are some. */
const usd = (d: Dec) => (isInt(d) ? S(d) : S(d, 2))
const E10: Technique = {
  id: 'mm.e10', v: 1, strand: 'E', title: 'What it comes to in a year', prereqs: ['mm.b7', 'mm.a12'],
  when: 'A monthly price: times 10, plus double. An hourly wage: double it and add three zeros.',
  softTime: [7, 6, 10],
  ranges: ['Whole dollars a month', 'Pay by the hour, full time', 'Prices like $14.99 a month, and yearly pay by the hour'],
  gen(r, tier) {
    if (tier === 2) {
      const h = r.int(24, 130), pay = norm({ n: BigInt(h * 5), s: 1 })
      return makeNear(this.id, tier, false, { pay: P(pay) }, `$${usd(pay)} an hour, 40 hours a week. About how many dollars a year is that?`, `${P(pay)} × 40 × 52`, fromDec(mul(pay, I(2080))), { pct: 5 }, ', because a year is about 2,000 working hours.', -0.1)
    }
    if (tier === 3 && r.bool()) {
      const y = r.int(12, 65) * 2000
      return makeNear(this.id, tier, false, { year: y }, `$${S(y)} a year, 40 hours a week. About how many dollars an hour is that?`, `${y} ÷ 40 ÷ 52`, frac(y, 2080), { pct: 5 }, ', because a year is about 2,000 working hours.', 0.2)
    }
    const each = tier === 1 ? I(until(() => { const n = r.int(13, 98); return ones(n) ? n : null })) : norm({ n: BigInt(r.int(5, 89) * 100 + 99), s: 2 }), all = mul(each, I(12))
    return make(this.id, tier, false, { each: P(each), months: 12 }, `$${usd(each)} a month. How many dollars is that in a year?`, `${P(each)} × 12`, all, tier === 1 ? 0 : 2, [-0.6, 0, 0.5][tier - 1])
  },
  decoy(r, tier) {
    const each = until(() => { const n = r.int(12, tier === 1 ? 60 : 98); return ones(n) ? n : null }), months = 10
    return make(this.id, tier, true, { each: String(each), months }, `$${each} a month. How many dollars is that in ${months} months?`, `${each} × ${months}`, I(each * months), 0, [-1.6, -1.5, -1.4][tier - 1])
  },
  applies: (p) => p.params.months !== 10,
  steps(p) {
    if ('pay' in p.params) {
      const pay = pdec(p, 'pay'), d = mul(pay, I(2)), y = mul(d, I(1000))
      return [line(`40 hours for 50 weeks is 40 × 50 = 2,000 hours.`), line(`Double the pay: 2 × ${usd(pay)} = ${S(d)}`, d), scaleLine(`Times a thousand: ${S(d)} × 1,000 = ${S(y)}`, y)]
    }
    if ('year' in p.params) {
      const y = pnum(p, 'year')
      return [line('A year of full-time work is about 2,000 hours.'), line(`Drop three zeros: ${S(y)} ÷ 1,000 = ${y / 1000}`, I(y / 1000)), scaleLine(`Half of ${y / 1000} = ${y / 2000}`, I(y / 2000))]
    }
    const each = pdec(p, 'each'), tenOf = mul(each, I(10)), twoOf = mul(each, I(2)), all = mul(each, I(12))
    if (!this.applies(p)) return [line(`Ten months is only times ten: ${S(each)} × 10 = ${S(tenOf)}`, tenOf)]
    if (!isInt(each)) {
      const up = add(each, dec('0.01')), much = mul(up, I(12))
      return [line(`Round up to $${S(up)}, a cent more a month.`), line(`${S(up)} × 10 = ${S(mul(up, I(10)))}, and ${S(up)} × 2 = ${S(mul(up, I(2)))}. Together, ${S(mul(up, I(10)))} + ${S(mul(up, I(2)))} = ${S(much)}`, much), line(`Take back 12 cents: ${S(much)} − 0.12 = ${S(all, 2)}`, all)]
    }
    return [line(`Ten months: ${S(each)} × 10 = ${S(tenOf)}`, tenOf), line(`Two more months: ${S(each)} × 2 = ${S(twoOf)}`), line(`${S(tenOf)} + ${S(twoOf)} = ${S(all)}`, all)]
  },
}

// ---------- E11 From one time to another ----------

const NOON = 720, DAY = 1440
/** Minutes after midnight as a 12-hour clock shows them, with noon and midnight by name. */
const clock = (t: number): string => {
  const m = ((t % DAY) + DAY) % DAY, h = Math.floor(m / 60)
  return m === NOON ? 'noon' : m === 0 ? 'midnight' : `${h % 12 || 12}:${String(m % 60).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`
}
const at24 = (t: number) => `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`
const E11: Technique = {
  id: 'mm.e11', v: 1, strand: 'E', title: 'From one time to another', prereqs: ['mm.a9'],
  when: 'How long something lasts when it runs past noon or midnight: go to the next full hour, then count hours.',
  softTime: [12, 13, 17],
  ranges: ['Past noon, on the five minutes', 'Past midnight, on the five minutes', 'Any minute, past noon or midnight or both'],
  gen(r, tier) {
    const [from, to] = until(() => {
      const five = (lo: number, hi: number) => (tier < 3 ? r.int(lo / 5, hi / 5) * 5 : r.int(lo, hi))
      const night = tier === 2 || (tier === 3 && r.bool()), from = night ? five(NOON + (tier === 3 && r.bool() ? -240 : 300), DAY - 65) : five(360, NOON - 5)
      const to = night ? DAY + five(65, 500) : five(NOON + 65, NOON + 420), whole = Math.floor(to / 60) - Math.ceil(from / 60)
      return from % 60 && to % 60 && (to - from) % 60 && whole >= 1 && to - from < DAY ? [from, to] : null
    })
    return e11Make(this.id, tier, false, from, to, [0, 0.3, 0.8][tier - 1])
  },
  decoy(r, tier) {
    // The same side of noon, and more minutes at the end than at the start: just take away.
    const [from, to] = until(() => {
      const base = r.bool() ? 0 : NOON, step = tier === 3 ? 1 : 5, h = r.int(1, 8), k = r.int(1, 11 - h), m = r.int(1, 50 / step) * step, e = r.int(1, 55 / step) * step
      return e > m ? [base + 60 * h + m, base + 60 * (h + k) + e] : null
    })
    return e11Make(this.id, tier, true, from, to, [-0.8, -0.7, -0.4][tier - 1])
  },
  applies: (p) => Math.floor(pnum(p, 'from') / NOON) !== Math.floor(pnum(p, 'to') / NOON),
  steps(p) {
    const from = pnum(p, 'from'), to = pnum(p, 'to')
    if (!this.applies(p)) {
      const [h1, m1, h2, m2] = [Math.floor(from / 60) % 12, from % 60, Math.floor(to / 60) % 12, to % 60]
      return [line('It’s all on one side of noon, and the minutes don’t run past the hour, so take away.'), line(`Hours: ${h2} − ${h1} = ${h2 - h1}. Minutes: ${m2} − ${m1} = ${m2 - m1}. That’s ${showSpan(to - from)}.`)]
    }
    const a = Math.ceil(from / 60) * 60, b = Math.floor(to / 60) * 60, first = a - from, last = to - b, hours = (b - a) / 60, sum = first + last
    const stops = [a, ...[NOON, DAY, DAY + NOON].filter((x) => x > a && x < b), b]
    // "4 h to noon and 2 h more"
    const legs = stops.slice(1).map((x, i) => `${(x - stops[i]) / 60} h ${x === b && stops.length > 2 ? 'more' : `to ${clock(x)}`}`)
    const from12 = clock(a), start = from12[0].toUpperCase() + from12.slice(1)
    return [
      line(`${clock(from)} to ${clock(a)} is ${first} min.`),
      line(`${start} to ${clock(b)} is ${hours} h${legs.length > 1 ? `: ${legs.slice(0, -1).join(', ')} and ${legs.at(-1)}` : ''}.`),
      line(`${clock(b)[0].toUpperCase()}${clock(b).slice(1)} to ${clock(to)} is ${last} min.`),
      line(`Minutes: ${first} + ${last} = ${sum}${sum > 60 ? `, which is ${showSpan(sum)}` : ''}. In all, ${showSpan(to - from)}.`),
    ]
  },
}
function e11Make(id: string, tier: Tier, decoy: boolean, from: number, to: number, b: number): Problem {
  const late = to >= DAY
  return { tech: id, tier, decoy, params: { from, to }, prompt: `How long is it from ${clock(from)} to ${clock(to)}?`, expr: late ? `(${at24(to - DAY)} + 24:00) − ${at24(from)}` : `${at24(to)} − ${at24(from)}`, answer: { kind: 'span', value: to - from }, b }
}

// ---------- E12 to E14 The weekday of a date ----------

const said = (m: number, d: number) => `${MONTHS[m - 1]} ${d}`
const isoOf = (y: number, m: number, d: number) => `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`
const dayItem = (tech: string, tier: Tier, decoy: boolean, params: Problem['params'], prompt: string, [y, m, d]: [number, number, number], b: number): Problem =>
  ({ tech, tier, decoy, params, prompt, expr: isoOf(y, m, d), answer: { kind: 'day', value: weekday(y, m, d) }, b })
/** A day of the month that isn't the anchor itself. */
const dayOf = (r: Rng, y: number, m: number) => until(() => { const d = r.int(1, daysIn(y, m)); return d !== anchorDate(y, m) ? d : null })

/** From one date to another in its month, taking out the 7s. */
function countLines(start: number, from: number, to: number, m: number): Step[] {
  const gap = Math.abs(to - from), rest = gap % 7, later = to > from, end = DAYS[(((start + to - from) % 7) + 7) % 7]
  const far = `${said(m, to)} is ${gap} day${gap === 1 ? '' : 's'} ${later ? 'later' : 'earlier'}`
  if (!rest) return [line(`${far}, which is whole weeks, so it’s the same day: ${end}.`)]
  const went = `${rest} day${rest === 1 ? '' : 's'} ${later ? 'after' : 'before'} ${DAYS[start]} is ${end}.`
  return gap < 7 ? [line(`${far}.`), line(went)] : [line(`${far}. Take out the 7s: ${gap} − ${gap - rest} = ${rest}`), line(went)]
}
function fromAnchor(y: number, m: number, d: number): Step[] {
  const a = anchorDate(y, m), day = anchorDay(y)
  return [line(`${said(m, a)} is an anchor date${m <= 2 ? ` ${isLeap(y) ? 'in a leap year' : 'in an ordinary year'}` : ''}, so it’s a ${DAYS[day]}.`), ...countLines(day, a, d, m)]
}
/** The year's anchor day by "odd + 11". */
function yearLines(y: number): Step[] {
  const yy = y % 100, base = Math.floor(y / 100) * 100, w = yearWork(yy), day = CENTURY[base]
  const out = [line(yy % 2 ? `${yy} is odd, so add 11: ${yy} + 11 = ${w.first}` : `The last two digits are ${String(yy).padStart(2, '0')}, which is even, so leave it.`), line(`Half of ${w.first} = ${w.half}`)]
  if (w.half % 2) out.push(line(`${w.half} is odd, so add 11: ${w.half} + 11 = ${w.second}`))
  if (!w.left) return [...out, line(`${w.second} is whole 7s, so ${y}’s anchor day is ${DAYS[day]}, where the ${base}s start.`)]
  if (w.second > 7) out.push(line(`Take out the 7s: ${w.second} − ${w.second - w.left} = ${w.left}`))
  return [...out, line(`7 − ${w.left} = ${w.on}, and the ${base}s start from ${DAYS[day]}. Count on ${w.on}: ${y}’s anchor day is ${DAYS[anchorDay(y)]}.`)]
}
/** A decoy for all three: a weekday in the same month is given, so count from that. */
function knownDate(id: string, r: Rng, tier: Tier, y: number, b: number): Problem {
  const m = r.int(1, 12), from = r.int(1, 14), to = r.int(from + 6, daysIn(y, m))
  return dayItem(id, tier, true, { y, m, d: to, from }, `${said(m, from)}, ${y} falls on a ${DAYS[weekday(y, m, from)]}. What weekday does ${said(m, to)}, ${y} fall on?`, [y, m, to], b)
}
const dateSteps = (p: Problem, year: boolean): Step[] => {
  const y = pnum(p, 'y'), m = pnum(p, 'm'), d = pnum(p, 'd')
  if ('from' in p.params) return [line('You have a day in that month already, so there’s no anchor to find.'), ...countLines(weekday(y, m, pnum(p, 'from')), pnum(p, 'from'), d, m)]
  return [...(year ? yearLines(y) : []), ...fromAnchor(y, m, d)]
}

const E12: Technique = {
  id: 'mm.e12', v: 1, strand: 'E', title: 'The weekday of a date this year', prereqs: ['mm.b1'],
  when: 'Any date in a year whose anchor day you know: go to the anchor date in its month, then count.',
  softTime: [12, 14, 16],
  ranges: ['Even months, from April to December', 'March, and the odd months to November', 'Any month, January and February most of all'],
  gen(r, tier) {
    // The year and its anchor day are in the question, so nothing here asks what year it is now.
    const y = r.int(2025, 2036), m = tier === 1 ? r.pick([4, 6, 8, 10, 12]) : tier === 2 ? r.pick([3, 5, 7, 9, 11]) : r.bool(0.6) ? r.int(1, 2) : r.int(3, 12), d = dayOf(r, y, m)
    return dayItem(this.id, tier, false, { y, m, d }, `The anchor day for ${y} is ${DAYS[anchorDay(y)]}. What weekday does ${said(m, d)}, ${y} fall on?`, [y, m, d], [0, 0.3, 0.6][tier - 1])
  },
  decoy(r, tier) { return knownDate(this.id, r, tier, r.int(2025, 2036), [-0.6, -0.5, -0.4][tier - 1]) },
  applies: (p) => !('from' in p.params),
  steps: (p) => dateSteps(p, false),
}

const E13: Technique = {
  id: 'mm.e13', v: 1, strand: 'E', title: 'The weekday of any date, 2000 to 2099', prereqs: ['mm.e12', 'mm.a3'],
  when: 'Any date from 2000 to 2099: work out the year’s anchor day from its last two digits, then count from there.',
  softTime: [15, 24, 27],
  ranges: ['The anchor day of a year', 'Dates from 2001 to 2049', 'Dates from 2050 to 2099'],
  gen(r, tier) {
    if (tier === 1) {
      const y = r.int(2001, 2099)
      return dayItem(this.id, tier, false, { y }, `What is the anchor day for ${y}?`, [y, 4, 4], 0.2)
    }
    const y = tier === 2 ? r.int(2001, 2049) : r.int(2050, 2099), m = r.int(1, 12), d = dayOf(r, y, m)
    return dayItem(this.id, tier, false, { y, m, d }, `What weekday does ${said(m, d)}, ${y} fall on?`, [y, m, d], [0.2, 0.9, 1.1][tier - 1])
  },
  decoy(r, tier) { return knownDate(this.id, r, tier, r.int(2037, 2099), [-0.6, -0.5, -0.4][tier - 1]) },
  applies: (p) => !('from' in p.params),
  steps(p) { return 'm' in p.params ? dateSteps(p, true) : yearLines(pnum(p, 'y')) },
}

const E14: Technique = {
  id: 'mm.e14', v: 1, strand: 'E', title: 'Weekdays in other centuries', prereqs: ['mm.e13'],
  when: 'Optional. A date from 1800 to 2199: the same as for this century, counting from a different day.',
  softTime: [25, 25, 28],
  ranges: ['Dates in the 1900s', 'Dates in the 1800s', 'Dates in the 2100s, and years ending in 00'],
  gen(r, tier) {
    const y = tier === 1 ? r.int(1901, 1999) : tier === 2 ? r.int(1801, 1899) : r.bool(0.7) ? r.int(2101, 2199) : r.pick([1800, 1900, 2100])
    const m = y % 100 ? r.int(1, 12) : r.int(1, 3), d = dayOf(r, y, m)
    return dayItem(this.id, tier, false, { y, m, d }, `What weekday does ${said(m, d)}, ${y} fall on?`, [y, m, d], [1.0, 1.1, 1.3][tier - 1])
  },
  decoy(r, tier) { return knownDate(this.id, r, tier, tier === 1 ? r.int(1901, 1999) : tier === 2 ? r.int(1801, 1899) : r.int(2101, 2199), [-0.6, -0.5, -0.4][tier - 1]) },
  applies: (p) => !('from' in p.params),
  steps: (p) => dateSteps(p, true),
}

// ---------- E16 Check a product ----------

/** Digits added until one is left: 47 -> 11 -> 2. */
const root9 = (n: number): number => (n % 9) || 9
// No decoy: the question is whether an answer can be right, and the checks always have something to say.
const E16: Technique = {
  id: 'mm.e16', v: 1, strand: 'E', title: 'Check a product', prereqs: ['mm.a14', 'mm.e1'],
  when: 'Someone gives you the answer to a multiplication: check its last digit, its digit sums and its size.',
  softTime: [10, 14, 17],
  ranges: ['Wrong ones caught by the last digit', 'Wrong ones caught by digit sums', '3-digit times 2-digit, caught any way'],
  gen(r, tier) {
    const yes = r.bool()
    const [a, b, says] = until(() => {
      const a = tier === 3 ? notFive(r, 112, 989) : notFive(r, 12, 98), b = notFive(r, 12, 98), n = a * b
      if (off(digits(a, 1) * digits(b, 1), n) > 0.25) return null
      if (yes) return [a, b, n]
      const how = tier === 3 ? r.pick(['last', 'nines', 'size'] as const) : tier === 1 ? 'last' : 'nines'
      const s = String(n)
      const says = how === 'last' ? n + r.pick([-3, -2, -1, 1, 2, 3])
        // The last digit stays right, and so does the size.
        : how === 'nines' ? n + 10 * r.pick([-7, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 7])
          // Two digits swapped keep the digit sum, so only the size gives it away.
          : Number(s[1] + s[0] + s.slice(2))
      if (says < 100 || says % (a * b) === 0 || n % says === 0 || String(says).length !== s.length) return null
      return caughtBy(a, b, says) === how ? [a, b, says] : null
    })
    return { tech: this.id, tier, decoy: false, params: { a, b, says }, prompt: `Can ${S(a)} × ${b} = ${S(says)} be right?`, expr: `${a} × ${b} ÷ ${says}`, answer: { kind: 'yesno', value: yes }, b: [-0.2, 0.3, 0.7][tier - 1] }
  },
  applies: () => true,
  steps(p) {
    const a = pnum(p, 'a'), b = pnum(p, 'b'), says = pnum(p, 'says'), by = caughtBy(a, b, says)
    const last = ones(a) * ones(b), out = [line(`Last digit: ${ones(a)} × ${ones(b)} = ${last}, so it should end in ${ones(last)}. ${by === 'last' ? `It ends in ${ones(says)}, so no.` : 'It does.'}`)]
    if (by === 'last') return out
    const x = root9(a), y = root9(b)
    out.push(line(`Digit sums, down to one digit: ${S(a)} gives ${x} and ${b} gives ${y}.`))
    out.push(line(`${x} × ${y} = ${x * y}${x * y > 9 ? `, which gives ${root9(x * y)}` : ''}. ${S(says)} gives ${root9(says)}${by === 'nines' ? ', so no.' : ' too.'}`))
    if (by === 'nines') return out
    const A = digits(a, 1), B = digits(b, 1)
    out.push(line(`Size: about ${S(A)} × ${B} = ${S(A * B)}. ${by === 'size' ? `${S(says)} is nowhere near, so no.` : 'That’s close, so it passes all three: yes.'}`))
    return out
  },
}
/** The first of the three checks that a wrong product fails, or null. */
function caughtBy(a: number, b: number, says: number): 'last' | 'nines' | 'size' | null {
  if (ones(says) !== ones(a * b)) return 'last'
  if (says % 9 !== (a * b) % 9) return 'nines'
  return off(says, digits(a, 1) * digits(b, 1)) > 0.45 ? 'size' : null
}

// ---------- E17 A code for remembering numbers ----------

const codeOf = (w: CodeWord) => w.sounds.map((s) => CODE[s]).join('')
// No decoy: it's a list to know, and every word goes through it.
const E17: Technique = {
  id: 'mm.e17', v: 1, strand: 'E', title: 'A code for remembering numbers', prereqs: ['mm.e5'],
  when: 'Optional. A number you want to remember: its digits stand for sounds, and the sounds make a word.',
  softTime: [8, 11, 15],
  ranges: ['Words that make 2-digit numbers', 'Words that make 3-digit numbers', 'Two words, one after the other'],
  gen(r, tier) {
    const words = tier === 3 ? r.shuffle(CODE_WORDS.filter((w) => w.sounds.length === 2)).slice(0, 2) : [r.pick(CODE_WORDS.filter((w) => w.sounds.length === tier + 1))]
    const code = words.map(codeOf).join('')
    return make(this.id, tier, false, { words: words.map((w) => w.word) }, tier === 3 ? `In the number code, what number is “${words[0].word}”, then “${words[1].word}”?` : `In the number code, what number is “${words[0].word}”?`, code, dec(code), 0, [-0.2, 0.3, 0.6][tier - 1])
  },
  applies: () => true,
  steps(p) {
    const words = (p.params.words as string[]).map((x) => CODE_WORDS.find((w) => w.word === x)!), sounds = words.flatMap((w) => w.sounds), code = sounds.map((s) => CODE[s]).join('')
    return [line(`Keep the consonant sounds and drop the rest: ${sounds.join(', ')}.`), line(`Give each its digit: ${sounds.map((s) => `${s} is ${CODE[s]}`).join(', ')}. That makes ${S(dec(code))}.`, dec(code))]
  },
}

export const STRAND_E: readonly Technique[] = [E1, E2, E3, E4, E5, E6, E7, E8, E9, E10, E11, E12, E13, E14, E16, E17]

