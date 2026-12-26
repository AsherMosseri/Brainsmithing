// Strand C: dividing, fractions and percents. As in strands A and B, each
// technique generates items where the trick applies, decoys where it doesn't
// (or another way is clearly better), and worked steps with the item's own
// numbers. A fraction in a prompt or a step is written tight ("3/4") and is one
// number; ÷ is the operation. Every item is built from its answer.

import type { Rng } from '../../engine/rng.ts'
import { add, dec, isInt, mul, norm, type Dec } from '../dec.ts'
import { cutOff, fadd, fcmp, fdiv, fmul, frac, fsub, toDec } from '../frac.ts'
import { fracLine, I, line, make, makeFrac, ones, P, parts, pdec, pnum, S, scaleLine, until } from './build.ts'
import type { Problem, Step, Technique, Tier } from './types.ts'

// ---------- helpers ----------

const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a)
/** An integer from lo to hi that doesn't end in 0. */
const notRound = (r: Rng, lo: number, hi: number): number => until(() => { const x = r.int(lo, hi); return ones(x) ? x : null })
/** More than one nonzero digit: a quotient like this is never just a times-table fact. */
const splits = (n: number) => parts(I(n)).length > 1
/** Read backwards, a times-table fact with a zero more for each tier: 42 ÷ 7, 420 ÷ 7, 4,200 ÷ 7. */
const roundQuotient = (r: Rng, tier: Tier) => r.int(2, 9) * 10 ** (tier - 1)
const digitsOf = (n: number) => String(n).split('').map(Number)
const digitSum = (n: number) => digitsOf(n).reduce((s, d) => s + d, 0)
/** The value of a/b as an exact decimal (only for bottoms made of 2s and 5s). */
const over = (a: number, b: number): Dec => toDec(frac(a, b))
const fr = (a: number, b: number) => `${S(a)}/${S(b)}`

/** "n ÷ d", saying so when the answer is a decimal. */
function divide(id: string, tier: Tier, decoy: boolean, n: number, d: number, b: number): Problem {
  const value = over(n, d), whole = isInt(value)
  return make(id, tier, decoy, { n, d }, `${S(n)} ÷ ${d}${whole ? '' : ' as a decimal'}`, `${n} ÷ ${d}`, value, value.s, b)
}

/** A division that is a times-table fact read backwards, perhaps with zeros on the end. */
function factBack(n: number, d: number): Step[] {
  const q = n / d
  let k = q, zeros = 0
  while (k % 10 === 0) { k /= 10; zeros++ }
  if (!zeros) return [line(`A times-table fact read backwards: ${k} × ${d} = ${n}, so ${n} ÷ ${d} = ${k}`, I(k))]
  return [line(`A times-table fact is enough: ${S(k * d)} ÷ ${d} = ${k}`), line(`Put ${zeros === 1 ? '1 zero' : `${zeros} zeros`} back: ${S(n)} ÷ ${d} = ${S(q)}`, I(q))]
}

/** n ÷ d one place of the answer at a time, biggest first. */
function leftToRight(n: number, d: number, lead = ''): Step[] {
  const out: Step[] = []
  let left = n, acc = 0
  for (const part of parts(I(n / d))) {
    const q = Number(P(part)), take = q * d
    const fact = `${S(take)} ÷ ${d} = ${S(q)}`
    if (acc === 0) out.push(line(`${lead}${fact}`, I(q)))
    else out.push(line(`${fact}, and ${S(acc)} + ${S(q)} = ${S(acc + q)}`, I(acc + q)))
    acc += q
    if (left - take > 0) out.push(line(`${S(left)} − ${S(take)} = ${S(left - take)} still to divide.`))
    left -= take
  }
  return out
}

/** Factors to divide out one after another: small enough to spot, big enough to be quick. */
function stages(k: number): number[] {
  if (k <= 10) return k > 1 ? [k] : []
  for (let f = 10; f > 1; f--) if (k % f === 0) return [f, ...stages(k / f)]
  return [k]
}
/** Take a/b to lowest terms, a common factor at a time. */
function simplifyLines(a: number, b: number): Step[] {
  const out: Step[] = [], value = frac(a, b)
  for (const f of stages(gcd(a, b))) {
    out.push(fracLine(`${S(a)} and ${S(b)} both divide by ${f}: ${fr(a, b)} = ${fr(a / f, b / f)}`, value))
    a /= f
    b /= f
  }
  return out
}

/** A fraction in lowest terms with a bottom from lo to hi, less than 1. */
function lowest(r: Rng, lo: number, hi: number): [number, number] {
  return until(() => { const b = r.int(lo, hi), a = r.int(1, b - 1); return gcd(a, b) === 1 ? [a, b] : null })
}

const pct = (p: number, n: Dec): Dec => norm(mul(mul(I(p), n), dec('0.01')))
/** Cents show as 4.50, whole amounts as 4. */
const M = (d: Dec) => (isInt(d) ? S(d) : d.s <= 2 ? S(d, 2) : S(d))

/** p% of n from 10%, 5% and 1%, with a running total. */
function percentLines(p: number, n: Dec, show: (d: Dec) => string = S): Step[] {
  const t = Math.floor(p / 10), five = p % 10 >= 5, rest = p % 10 - (five ? 5 : 0)
  const ten = pct(10, n), one = pct(1, n), out: Step[] = []
  let acc: Dec | null = null
  /** A line whose own amount joins the total: the start of it, or one more line to add it on. */
  const put = (text: string, v: Dec) => {
    if (acc === null) { out.push(line(text, v)); acc = v; return }
    const total: Dec = add(acc, v)
    out.push(line(text), line(`${show(acc)} + ${show(v)} = ${show(total)}`, total))
    acc = total
  }
  if (t || five) {
    put(`10% of ${show(n)} = ${show(ten)}`, ten)
    if (t > 1) { acc = pct(10 * t, n); out.push(scaleLine(`${t} × ${show(ten)} = ${show(acc)}, which is ${10 * t}%`, acc)) }
  }
  if (five) {
    const text = `Half of ${show(ten)} = ${show(pct(5, n))}, which is 5%`
    if (t) put(text, pct(5, n))
    else { acc = pct(5, n); out.push(scaleLine(text, acc)) }
  }
  if (rest) put(rest === 1 ? `1% of ${show(n)} = ${show(one)}` : `1% of ${show(n)} is ${show(one)}, so ${rest}% is ${rest} × ${show(one)} = ${show(pct(rest, n))}`, pct(rest, n))
  return out
}

/** 25%, 50% and 75% as quarters and halves. */
function quarterLines(p: number, n: Dec, show: (d: Dec) => string = S): Step[] {
  if (p === 50) return [line(`50% is a half. Half of ${show(n)} = ${show(pct(50, n))}`, pct(50, n))]
  const q = pct(25, n), quarter = line(`${p === 25 ? '25% is a quarter' : '75% is three quarters, and one quarter'}: ${show(n)} ÷ 4 = ${show(q)}`, q)
  return p === 25 ? [quarter] : [quarter, scaleLine(`${show(q)} × 3 = ${show(pct(75, n))}`, pct(75, n))]
}

// ---------- C1 Divide left to right ----------

const C1: Technique = {
  id: 'mm.c1', v: 1, strand: 'C', title: 'Dividing left to right', prereqs: ['mm.b1', 'mm.b8'],
  when: 'Dividing by a 1-digit number: take out the biggest round multiple you can, then divide what is left.',
  softTime: [6, 8, 12],
  ranges: ['Numbers under 200 divided by 3, 6 or 7', '3-digit numbers over 200 divided by 3, 6 or 7', 'Numbers with a 3-digit answer'],
  gen(r, tier) {
    const [n, d] = until(() => {
      const d = r.pick([3, 6, 7]), q = tier === 3 ? r.int(111, 399) : notRound(r, 12, 98), n = q * d
      if (tier === 3) return parts(I(q)).length === 3 ? [n, d] : null
      return (tier === 1 ? n < 200 : n > 200) ? [n, d] : null
    })
    return divide(this.id, tier, false, n, d, [-0.7, -0.1, 0.6][tier - 1])
  },
  decoy(r, tier) { const d = r.pick([3, 6, 7]); return divide(this.id, tier, true, roundQuotient(r, tier) * d, d, [-1.8, -1.5, -1.2][tier - 1]) },
  applies: (p) => splits(pnum(p, 'n') / pnum(p, 'd')),
  steps(p) {
    const n = pnum(p, 'n'), d = pnum(p, 'd')
    return this.applies(p) ? leftToRight(n, d) : factBack(n, d)
  },
}

// ---------- C2 Does it divide evenly? ----------

// No decoy: the question is whether a number divides evenly, and each check always answers it.
const C2: Technique = {
  id: 'mm.c2', v: 1, strand: 'C', title: 'Does it divide evenly?', prereqs: ['mm.a14', 'mm.b1'],
  when: 'Checking whether a number divides evenly by a small one, without dividing: look at its digits.',
  softTime: [5, 7, 10],
  ranges: ['3-digit numbers by 3 or 9', '3-digit numbers by 4 or 6', '4-digit numbers by 8 or 11'],
  gen(r, tier) {
    const d = tier === 1 ? r.pick([3, 9]) : tier === 2 ? r.pick([4, 6]) : r.pick([8, 11])
    const yes = r.bool(), [lo, hi] = tier === 3 ? [1001, 9999] : [101, 999]
    const n = until(() => {
      const n = r.int(lo, hi)
      if (ones(n) === 0 || (n % d === 0) !== yes) return null
      if (yes) return n
      // A no is a near miss: a multiple of 3 for 9, even for 4, one half of the check for 6, a multiple of 4 for 8.
      const near = d === 9 ? n % 3 === 0 : d === 4 ? n % 2 === 0 : d === 6 ? n % 2 === 0 || n % 3 === 0 : d === 8 ? n % 4 === 0 : true
      return near ? n : null
    })
    return { tech: this.id, tier, decoy: false, params: { n, d }, prompt: `Is ${S(n)} divisible by ${d}?`, expr: `${n} ÷ ${d}`, answer: { kind: 'yesno', value: yes }, b: [-1.0, -0.6, 0][tier - 1] }
  },
  applies: () => true,
  steps(p) {
    const n = pnum(p, 'n'), d = pnum(p, 'd'), yes = n % d === 0
    const so = `so ${S(n)} ${yes ? 'divides' : 'doesn’t divide'} evenly by ${d}.`
    const sum = digitSum(n), adding = `Add the digits: ${digitsOf(n).join(' + ')} = ${sum}`
    const is = (x: number, k: number, yesWord = 'is') => `${x} ${x % k === 0 ? yesWord : 'isn’t'} a multiple of ${k}`
    if (d === 3 || d === 9) return [line(adding), line(`${is(sum, d)}, ${so}`)]
    if (d === 4) return [line(`Only the last two digits matter: ${n % 100}.`), line(`${is(n % 100, 4)}, ${so}`)]
    if (d === 6) {
      if (n % 2) return [line(`6 needs an even number that also divides by 3. ${n} is odd, ${so}`)]
      return [line(`It’s even, so it divides by 2. Now check 3.`), line(adding), line(`${is(sum, 3)}, ${so}`)]
    }
    if (d === 8) {
      const last = n % 1000, half = last / 2, quarter = half / 2
      return [line(`Only the last three digits matter: ${last}.`), line(`Half of ${last} = ${half}`), line(`Half of ${half} = ${quarter}`), line(`${quarter} is ${quarter % 2 ? 'odd' : 'even'}, ${so}`)]
    }
    const ds = digitsOf(n), turn = ds.reduce((t, x, i) => (i % 2 ? t - x : t + x), 0)
    return [
      line(`Take the digits in turn, minus then plus: ${ds.map((x, i) => (i === 0 ? `${x}` : `${i % 2 ? '−' : '+'} ${x}`)).join(' ')} = ${S(turn)}`),
      line(`${turn === 0 ? '0 counts as a multiple of 11' : `${S(turn)} ${turn % 11 === 0 ? 'is' : 'isn’t'} a multiple of 11`}, ${so}`),
    ]
  },
}

// ---------- C3 Dividing by 5 and 25 ----------

const C3: Technique = {
  id: 'mm.c3', v: 1, strand: 'C', title: 'Dividing by 5 and 25', prereqs: ['mm.a3', 'mm.b4'],
  when: 'Dividing by 5: double, then divide by 10. For 25, double twice, then divide by 100.',
  softTime: [4, 5, 9],
  ranges: ['3-digit numbers ending in 5, divided by 5', '2-digit numbers divided by 5, with a decimal answer', '3-digit and 4-digit numbers divided by 25'],
  gen(r, tier) {
    const [n, d] = tier === 1 ? [r.int(5, 49) * 10 + 5 + (r.bool() ? 0 : 500), 5]
      : tier === 2 ? [until(() => { const x = r.int(11, 99); return x % 5 ? x : null }), 5]
        : r.bool(0.6) ? [notRound(r, 13, 98) * 25, 25] : [until(() => { const x = r.int(11, 60) * 10; return x % 25 ? x : null }), 25]
    return divide(this.id, tier, false, n, d, [-0.9, -0.7, 0.2][tier - 1])
  },
  decoy(r, tier) { return divide(this.id, tier, true, roundQuotient(r, tier) * 5, 5, [-2.0, -1.7, -1.4][tier - 1]) },
  // Times 100 clears the decimals: a quotient like 7.4 still has two digits to find.
  applies: (p) => splits((pnum(p, 'n') * 100) / pnum(p, 'd')),
  steps(p) {
    const n = pnum(p, 'n'), d = pnum(p, 'd')
    if (!this.applies(p)) return factBack(n, d)
    const out = [line(`Double ${S(n)} = ${S(2 * n)}`, I(2 * n))]
    if (d === 25) out.push(scaleLine(`Double ${S(2 * n)} = ${S(4 * n)}`, I(4 * n)))
    const top = d === 25 ? 4 * n : 2 * n, ten = d === 25 ? 100 : 10, value = over(top, ten)
    return [...out, scaleLine(`${S(top)} ÷ ${ten} = ${S(value)}`, value)]
  },
}

// ---------- C4 Dividing by 4 and 8 ----------

const C4: Technique = {
  id: 'mm.c4', v: 1, strand: 'C', title: 'Dividing by 4 and 8', prereqs: ['mm.a3', 'mm.c1'],
  when: 'Dividing by 4 or 8: halve twice for 4, three times for 8.',
  softTime: [4, 6, 9],
  ranges: ['Numbers under 250 divided by 4', 'Numbers over 250 divided by 4, or numbers divided by 8', '3-digit answers by 4, or bigger numbers by 8'],
  gen(r, tier) {
    const [q, d] = tier === 1 ? [notRound(r, 13, 62), 4]
      : tier === 2 ? (r.bool() ? [notRound(r, 63, 99), 4] : [notRound(r, 13, 49), 8])
        : r.bool() ? [notRound(r, 51, 124), 8] : [notRound(r, 101, 249), 4]
    return divide(this.id, tier, false, q * d, d, [-1.0, -0.3, 0.4][tier - 1])
  },
  decoy(r, tier) { const d = r.pick([4, 8]); return divide(this.id, tier, true, roundQuotient(r, tier) * d, d, [-1.8, -1.6, -1.3][tier - 1]) },
  applies: (p) => splits(pnum(p, 'n') / pnum(p, 'd')),
  steps(p) {
    const n = pnum(p, 'n'), d = pnum(p, 'd')
    if (!this.applies(p)) return factBack(n, d)
    const out = [line(`Half of ${S(n)} = ${S(n / 2)}`, I(n / 2))]
    for (let k = 4; k <= d; k *= 2) out.push(scaleLine(`Half of ${S((2 * n) / k)} = ${S(n / k)}`, I(n / k)))
    return out
  },
}

// ---------- C5 Simplify, then divide ----------

const C5: Technique = {
  id: 'mm.c5', v: 1, strand: 'C', title: 'Shrink both, then divide', prereqs: ['mm.b2', 'mm.c1'],
  when: 'Dividing by a 2-digit number: change both numbers the same way, by dropping zeros, halving or doubling.',
  softTime: [6, 9, 10],
  ranges: ['Both numbers ending in zero', 'Dividing by 12, 14, 16 or 18', 'Dividing by 15, 35 or 45'],
  gen(r, tier) {
    const d = tier === 1 ? r.int(3, 9) * 10 : tier === 2 ? r.pick([12, 14, 16, 18]) : r.pick([15, 35, 45])
    return divide(this.id, tier, false, notRound(r, tier === 3 ? 4 : 12, tier === 3 ? 29 : 35) * d, d, [-0.4, 0.3, 0.5][tier - 1])
  },
  decoy(r, tier) {
    // A prime: nothing to take out of it, so build the answer up instead.
    const d = r.pick(tier === 1 ? [13] : tier === 2 ? [13, 17] : [17, 19, 23])
    return divide(this.id, tier, true, r.int(11, 19) * d, d, [0.4, 0.6, 0.9][tier - 1])
  },
  applies: (p) => pnum(p, 'd') % 2 === 0 || pnum(p, 'd') % 5 === 0,
  steps(p) {
    let n = pnum(p, 'n'), d = pnum(p, 'd')
    if (!this.applies(p)) return leftToRight(n, d, `${d} has no smaller factors, so start from ten of them: `)
    const q = n / d, out: Step[] = []
    const same = (how: string, a: number, b: number) => { out.push(line(`${how}: ${S(n)} ÷ ${S(d)} is the same as ${S(a)} ÷ ${S(b)}.`)); n = a; d = b }
    if (d % 10 === 5) same('Double both', 2 * n, 2 * d)
    if (d % 10 === 0) same('Drop a zero from both', n / 10, d / 10)
    else same('Halve both', n / 2, d / 2)
    return [...out, line(`${S(n)} ÷ ${d} = ${q}`, I(q))]
  },
}

// ---------- C6 Dividing by 9 ----------

const C6: Technique = {
  id: 'mm.c6', v: 1, strand: 'C', title: 'Dividing by 9', prereqs: ['mm.a5', 'mm.c1'],
  when: 'Dividing a number by 9: running sums of its digits, written side by side, are nearly the answer.',
  softTime: [7, 10, 13],
  ranges: ['3-digit numbers whose digits add to 9', '3-digit numbers whose digits add to 18', '4-digit numbers whose digits add to 9 or 18'],
  gen(r, tier) {
    const n = until(() => {
      const n = 9 * (tier === 3 ? r.int(112, 1110) : r.int(12, 110)), s = digitSum(n)
      if (ones(n) === 0 || !splits(n / 9)) return null
      return (tier === 1 ? s === 9 : tier === 2 ? s === 18 : s <= 18) ? n : null
    })
    return divide(this.id, tier, false, n, 9, [-0.4, 0.2, 0.7][tier - 1])
  },
  decoy(r, tier) { return divide(this.id, tier, true, roundQuotient(r, tier) * 9, 9, [-1.7, -1.4, -1.2][tier - 1]) },
  applies: (p) => splits(pnum(p, 'n') / 9),
  steps(p) {
    const n = pnum(p, 'n')
    if (!this.applies(p)) return factBack(n, 9)
    const ds = digitsOf(n), sums = ds.map((_, i) => ds.slice(0, i + 1).reduce((s, d) => s + d, 0))
    const total = sums.pop()!, places = sums.map((s, i) => s * 10 ** (sums.length - 1 - i))
    const near = places.reduce((s, x) => s + x, 0), nines = total / 9
    return [
      line(`Running sums of the digits, stopping before the last: ${sums.join(', ')}.`),
      line(`Each in its own place: ${places.map((x) => S(x)).join(' + ')} = ${S(near)}`, I(near)),
      line(`All the digits: ${ds.join(' + ')} = ${total}, which holds ${nines === 1 ? 'one more 9' : 'two more 9s'}.`),
      line(`${S(near)} + ${nines} = ${S(n / 9)}`, I(n / 9)),
    ]
  },
}

// ---------- C7 A fraction of a number ----------

const C7: Technique = {
  id: 'mm.c7', v: 1, strand: 'C', title: 'A fraction of a number', prereqs: ['mm.c1'],
  when: 'Taking a fraction of a number the bottom goes into: divide by the bottom, then multiply by the top.',
  softTime: [5, 7, 9],
  ranges: ['Thirds to sixths of times-table numbers', 'Thirds to ninths of numbers up to 200', 'Thirds to ninths of 3-digit numbers'],
  gen(r, tier) {
    const [a, d] = until(() => { const [a, d] = lowest(r, 3, tier === 1 ? 6 : 9); return a > 1 ? [a, d] : null })
    const k = tier === 1 ? r.int(3, 12) : tier === 2 ? r.int(11, Math.floor(200 / d)) : until(() => { const k = r.int(21, 99); return k * d > 200 && ones(k) ? k : null })
    return c7Make(this.id, tier, false, a, d, d * k, [-1.2, -0.5, 0.2][tier - 1])
  },
  decoy(r, tier) {
    // The bottom doesn't go in evenly, so dividing first makes a mess; multiply first.
    const [a, d, n] = until(() => {
      const [a, d] = lowest(r, 4, tier === 3 ? 8 : 5), n = tier === 1 ? r.int(6, 20) : r.int(11, 50)
      return a > 1 && [4, 5, 8].includes(d) && (tier === 3) === (d === 8) && n % d ? [a, d, n] : null
    })
    return c7Make(this.id, tier, true, a, d, n, [-0.2, 0.2, 0.7][tier - 1])
  },
  applies: (p) => pnum(p, 'n') % pnum(p, 'd') === 0,
  steps(p) {
    const a = pnum(p, 'a'), d = pnum(p, 'd'), n = pnum(p, 'n'), value = over(a * n, d)
    if (!this.applies(p)) return [
      line(`${d} doesn’t go into ${n} evenly, so multiply first: ${n} × ${a} = ${n * a}`, I(n * a)),
      scaleLine(`${n * a} ÷ ${d} = ${S(value)}`, value),
    ]
    return [line(`${S(n)} ÷ ${d} = ${S(n / d)}`, I(n / d)), scaleLine(`${S(n / d)} × ${a} = ${S(value)}`, value)]
  },
}
function c7Make(id: string, tier: Tier, decoy: boolean, a: number, d: number, n: number, b: number): Problem {
  const value = over(a * n, d)
  return make(id, tier, decoy, { a, d, n }, `${a}/${d} of ${S(n)}${isInt(value) ? '' : ' as a decimal'}`, `${a} × ${n} ÷ ${d}`, value, value.s, b)
}

// ---------- C8 Fractions as decimals ----------

/** What each bottom is multiplied by to reach 10, 100 or 1,000. */
const TO_TENS: ReadonlyMap<number, number> = new Map([[2, 5], [4, 25], [5, 2], [8, 125], [10, 1], [20, 5], [25, 4], [40, 25], [50, 2], [125, 8], [200, 5]])
/** a/d by scaling its bottom to 10, 100 or 1,000, taking any wholes out first. */
function decimalLines(a: number, d: number): Step[] {
  const whole = Math.floor(a / d), rest = a % d, k = TO_TENS.get(d)!, value = over(rest, d)
  const scaled = `${rest}/${d} = ${fr(rest * k, d * k)} = ${S(value)}`
  if (!whole) return [line(`Multiply top and bottom by ${k}: ${scaled}`, value)]
  return [line(`Take the wholes out first: ${a}/${d} is ${whole} and ${rest}/${d}.`), line(`Multiply top and bottom by ${k}: ${scaled}`, value), line(`${whole} + ${S(value)} = ${S(over(a, d))}`, over(a, d))]
}
function toDecimal(id: string, tier: Tier, decoy: boolean, a: number, d: number, b: number): Problem {
  const value = over(a, d)
  return make(id, tier, decoy, { a, d }, `${a}/${d} as a decimal`, `${a} ÷ ${d}`, value, value.s, b)
}

const C8: Technique = {
  id: 'mm.c8', v: 1, strand: 'C', title: 'Fractions as decimals', prereqs: ['mm.b10', 'mm.c4'],
  when: 'Turning a fraction into a decimal when its bottom goes into 10, 100 or 1,000: scale it up to one of those.',
  softTime: [5, 8, 10],
  ranges: ['Bottoms of 4, 5, 20, 25 and 50', 'Eighths, and fractions bigger than 1', 'Bottoms of 40, 125 and 200'],
  gen(r, tier) {
    const [a, d] = until(() => {
      const d = r.pick(tier === 1 ? [4, 5, 20, 25, 25, 50, 50] : tier === 2 ? [4, 5, 8, 8] : [40, 125, 200])
      const a = r.int(tier === 2 && d !== 8 ? d + 1 : 1, tier === 2 ? 5 * d - 1 : d - 1)
      return gcd(a, d) === 1 ? [a, d] : null
    })
    return toDecimal(this.id, tier, false, a, d, [-1.0, -0.2, 0.6][tier - 1])
  },
  decoy(r, tier) {
    // The bottom has a 3 or a 7 in it, so it won't scale until the fraction is simplified.
    const plainOnes: [number, number][][] = [[[1, 2], [1, 4], [3, 4]], [[3, 4], [1, 5], [2, 5], [3, 5], [4, 5]], [[1, 8], [3, 8], [5, 8], [7, 8]]]
    const [a, d] = r.pick(plainOnes[tier - 1])
    const k = tier === 1 ? r.pick([3, 6, 9]) : r.pick([3, 6, 7])
    return toDecimal(this.id, tier, true, a * k, d * k, [-1.0, -0.4, 0.3][tier - 1])
  },
  applies: (p) => TO_TENS.has(pnum(p, 'd')),
  steps(p) {
    const a = pnum(p, 'a'), d = pnum(p, 'd')
    if (this.applies(p)) return decimalLines(a, d)
    const k = gcd(a, d)
    return [line(`${d} won’t scale to 100 or 1,000, so simplify first: ${a}/${d} = ${a / k}/${d / k}`), ...decimalLines(a / k, d / k)]
  },
}

// ---------- C9 Simplifying fractions ----------

const C9: Technique = {
  id: 'mm.c9', v: 1, strand: 'C', title: 'Simplifying fractions', prereqs: ['mm.c2', 'mm.c5'],
  when: 'Writing a fraction in lowest terms: divide the top and the bottom by the same number until nothing goes into both.',
  softTime: [6, 8, 12],
  ranges: ['Common factors from 2 to 5', 'Common factors from 6 to 10', 'Common factors from 12 to 24, in two steps'],
  gen(r, tier) {
    const [a, b] = lowest(r, 2, tier === 3 ? 9 : 12)
    const k = tier === 1 ? r.int(2, 5) : tier === 2 ? r.int(6, 10) : r.pick([12, 14, 15, 18, 21, 24])
    return c9Make(this.id, tier, false, a * k, b * k, [-0.9, -0.3, 0.4][tier - 1])
  },
  decoy(r, tier) {
    // In lowest terms already, though neither number is prime.
    const composite = (n: number) => [2, 3, 5, 7].some((k) => n > k && n % k === 0)
    const [a, b] = until(() => { const x = lowest(r, tier === 1 ? 9 : 20, tier === 1 ? 25 : tier === 2 ? 36 : 49); return x.every(composite) ? x : null })
    return c9Make(this.id, tier, true, a, b, [-0.6, -0.3, 0][tier - 1])
  },
  applies: (p) => gcd(pnum(p, 'a'), pnum(p, 'b')) > 1,
  steps(p) {
    const a = pnum(p, 'a'), b = pnum(p, 'b')
    return this.applies(p) ? simplifyLines(a, b) : [fracLine(`No number bigger than 1 goes into both ${a} and ${b}, so it stays ${a}/${b}.`, frac(a, b))]
  },
}
const c9Make = (id: string, tier: Tier, decoy: boolean, a: number, b: number, d: number) =>
  makeFrac(id, tier, decoy, { a, b }, `${a}/${b} in lowest terms`, `${a} ÷ ${b}`, frac(a, b), d)

// ---------- C10 Ninths and elevenths ----------

const PLACES = 4

const C10: Technique = {
  id: 'mm.c10', v: 1, strand: 'C', title: 'Ninths and elevenths', prereqs: ['mm.b1', 'mm.c8'],
  when: 'A fraction with 9, 11, 33 or 99 on the bottom: its decimal repeats, and the top tells you what.',
  softTime: [5, 8, 9],
  ranges: ['Ninths, like 5/9 or 23/9', 'Elevenths, like 4/11 or 26/11', 'Bottoms of 33 and 99'],
  gen(r, tier) {
    const [a, d] = until(() => {
      const d = tier === 1 ? 9 : tier === 2 ? 11 : r.pick([33, 99, 99]), a = r.int(1, [8, 6, 1][tier - 1] * d - 1)
      return gcd(a, d) === 1 ? [a, d] : null
    })
    return make(this.id, tier, false, { a, d }, `${a}/${d} as a decimal, cut off after ${PLACES} places`, `${a} ÷ ${d}`, cutOff(frac(a, d), PLACES), PLACES, [-0.7, 0, 0.2][tier - 1], true)
  },
  decoy(r, tier) {
    // A bottom made of 2s and 5s: the decimal ends, so there's no repeating part to find.
    const [a, d] = until(() => { const [a, d] = r.pick([[r.int(1, 7), 8], [r.int(1, 19), 20], [r.int(1, 24), 25]] as const); return gcd(a, d) === 1 ? [a, d] : null })
    return toDecimal(this.id, tier, true, a, d, -0.7)
  },
  applies: (p) => 99 % pnum(p, 'd') === 0,
  steps(p) {
    const a = pnum(p, 'a'), d = pnum(p, 'd')
    if (!this.applies(p)) return [line(`${d} is made of 2s and 5s, so this decimal ends.`), ...decimalLines(a, d)]
    const whole = Math.floor(a / d), top = a % d, value = cutOff(frac(top, d), PLACES), all = cutOff(frac(a, d), PLACES)
    const out = whole ? [line(`Take the wholes out first: ${a}/${d} is ${whole} and ${top}/${d}.`)] : []
    if (d === 9) out.push(line(`In ninths the top repeats, here ${top}, so it starts ${S(value, PLACES)}.`, value))
    else {
      const k = 99 / d, pair = String(top * k).padStart(2, '0')
      out.push(line(k === 1 ? `Over 99, the top is the pair that repeats: ${top}` : `${d} × ${k} = 99, so multiply the top by ${k} too: ${k} × ${top} = ${top * k}`))
      if (top * k < 10) out.push(line(`The pair needs two digits, so write ${top * k} as ${pair}.`))
      out.push(line(`The pair ${pair} repeats, so it starts ${S(value, PLACES)}.`, value))
    }
    if (whole) out.push(line(`Put the ${whole} back: ${whole} + ${S(value, PLACES)} = ${S(all, PLACES)}`, all))
    return out
  },
}

// ---------- C11 Adding and subtracting fractions ----------

const C11: Technique = {
  id: 'mm.c11', v: 1, strand: 'C', title: 'Adding and subtracting fractions', prereqs: ['mm.b1', 'mm.c9'],
  when: 'Adding or subtracting fractions with different bottoms: give them the same bottom, then work with the tops.',
  softTime: [8, 11, 15],
  ranges: ['One bottom goes into the other', 'Bottoms up to 7 that share no factor', 'Bottoms up to 12 that share a factor'],
  gen(r, tier) {
    const [a, b, c, d, op] = until(() => {
      const [a, b] = lowest(r, 2, tier === 1 ? 12 : tier === 2 ? 7 : 12), [c, d] = lowest(r, 2, tier === 1 ? 12 : tier === 2 ? 7 : 12)
      const g = gcd(b, d), nested = b % d === 0 || d % b === 0
      if (b === d || (tier === 1 ? !nested : tier === 2 ? g > 1 : nested || g === 1)) return null
      return c11Fits(r, a, b, c, d)
    })
    return c11Make(this.id, tier, false, a, b, c, d, op, [-0.4, 0.3, 0.8][tier - 1])
  },
  decoy(r, tier) {
    // The same bottom already.
    const [a, b, c, d, op] = until(() => { const [a, b] = lowest(r, tier === 1 ? 5 : 7, tier === 3 ? 25 : 13), [c, d] = lowest(r, b, b); return a === c ? null : c11Fits(r, a, b, c, d) })
    return c11Make(this.id, tier, true, a, b, c, d, op, [-1.4, -1.2, -1.0][tier - 1])
  },
  applies: (p) => pnum(p, 'b') !== pnum(p, 'd'),
  steps(p) {
    const a = pnum(p, 'a'), b = pnum(p, 'b'), c = pnum(p, 'c'), d = pnum(p, 'd'), plus = p.params.op === '+'
    const L = (b * d) / gcd(b, d), x = (a * L) / b, y = (c * L) / d, top = plus ? x + y : x - y
    const out: Step[] = []
    if (b !== d) {
      const changes = [[a, b, x], [c, d, y]].filter(([, q]) => q !== L).map(([t, q, u]) => `${t}/${q} = ${u}/${L}`)
      // Tops and bottoms added (or taken away) straight across, the usual slip.
      const [st, sb] = plus ? [a + c, b + d] : [a - c, b - d]
      out.push(fracLine(`Give both the bottom ${L}: ${changes.join(' and ')}`, undefined, st > 0 && sb > 0 ? frac(st, sb) : undefined))
    }
    out.push(fracLine(`${b === d ? 'The bottoms match, so just work with the tops' : 'Now the tops'}: ${x} ${plus ? '+' : '−'} ${y} = ${top}, which makes ${top}/${L}.`, frac(top, L)))
    return [...out, ...simplifyLines(top, L)]
  },
}
/** An operation whose result is between 0 and 1, or null when neither one's is. */
function c11Fits(r: Rng, a: number, b: number, c: number, d: number): [number, number, number, number, '+' | '−'] | null {
  if (r.bool()) return a * d + c * b < b * d ? [a, b, c, d, '+'] : null
  return a * d > c * b ? [a, b, c, d, '−'] : null
}
function c11Make(id: string, tier: Tier, decoy: boolean, a: number, b: number, c: number, d: number, op: '+' | '−', difficulty: number): Problem {
  const value = (op === '+' ? fadd : fsub)(frac(a, b), frac(c, d))
  return makeFrac(id, tier, decoy, { a, b, c, d, op }, `${a}/${b} ${op} ${c}/${d} as a fraction`, `${a} ÷ ${b} ${op} ${c} ÷ ${d}`, value, difficulty)
}

// ---------- C12 Comparing fractions ----------

const C12: Technique = {
  id: 'mm.c12', v: 1, strand: 'C', title: 'Comparing fractions', prereqs: ['mm.b1', 'mm.c9'],
  when: 'Deciding which of two fractions is bigger: multiply each top by the other bottom and compare.',
  softTime: [6, 7, 9],
  ranges: ['Bottoms up to 8', 'Bottoms from 5 to 12, close together', 'Bottoms from 7 to 16, very close together'],
  gen(r, tier) {
    const [lo, hi, near] = [[2, 8, 12], [5, 12, 6], [7, 16, 3]][tier - 1]
    const [a, b, c, d] = until(() => {
      const [a, b] = lowest(r, lo, hi), [c, d] = lowest(r, lo, hi), gap = Math.abs(a * d - c * b)
      return a !== c && b !== d && gap >= 1 && gap <= near ? [a, b, c, d] : null
    })
    return c12Make(this.id, tier, false, a, b, c, d, [-1.0, -0.5, 0][tier - 1])
  },
  decoy(r, tier) {
    // The same top or the same bottom: compare the parts that differ.
    const [lo, hi] = [[3, 9], [5, 14], [9, 25]][tier - 1]
    const [a, b, c, d] = until(() => {
      const [a, b] = lowest(r, lo, hi), [c, d] = r.bool() ? [a, r.int(lo, hi)] : [r.int(1, b - 1), b]
      return c < d && gcd(c, d) === 1 && (a === c) !== (b === d) ? [a, b, c, d] : null
    })
    return c12Make(this.id, tier, true, a, b, c, d, [-1.6, -1.5, -1.4][tier - 1])
  },
  applies: (p) => p.params.a !== p.params.c && p.params.b !== p.params.d,
  steps(p) {
    const a = pnum(p, 'a'), b = pnum(p, 'b'), c = pnum(p, 'c'), d = pnum(p, 'd')
    const x = a * d, y = c * b, first = x > y, win = first ? `${a}/${b}` : `${c}/${d}`, value = first ? frac(a, b) : frac(c, d)
    if (a === c) return [fracLine(`The tops match. A smaller bottom means bigger pieces, so ${win} is bigger.`, value)]
    if (b === d) return [fracLine(`The bottoms match, so the bigger top wins: ${win}.`, value)]
    return [
      fracLine(`For ${a}/${b}, its top times the other bottom: ${a} × ${d} = ${x}`),
      fracLine(`For ${c}/${d}, its top times the other bottom: ${c} × ${b} = ${y}`),
      fracLine(`${Math.max(x, y)} is more than ${Math.min(x, y)}, so ${win} is bigger.`, value),
    ]
  },
}
function c12Make(id: string, tier: Tier, decoy: boolean, a: number, b: number, c: number, d: number, difficulty: number): Problem {
  const x = frac(a, b), y = frac(c, d)
  return makeFrac(id, tier, decoy, { a, b, c, d }, `Which is bigger, ${a}/${b} or ${c}/${d}?`, `max(${a} ÷ ${b}, ${c} ÷ ${d})`, fcmp(x, y) > 0 ? x : y, difficulty)
}

// ---------- C13 Multiplying fractions ----------

/** a/b × c/d: cancel across, then multiply across. */
function cancelLines(a: number, b: number, c: number, d: number): Step[] {
  const out: Step[] = [], value = fmul(frac(a, b), frac(c, d))
  const cancel = (top: number, bottom: number): [number, number] => {
    const g = gcd(top, bottom)
    if (g > 1) out.push(fracLine(`${top} on top and ${bottom} below both divide by ${g}, leaving ${top / g} and ${bottom / g}.`))
    return [top / g, bottom / g]
  }
  const [a2, d2] = cancel(a, d), [c2, b2] = cancel(c, b)
  const none = out.length === 0
  return [...out, fracLine(`${none ? 'Nothing cancels, so multiply straight across' : 'Multiply across'}: ${a2}/${b2} × ${c2}/${d2} = ${a2 * c2}/${b2 * d2}`, value)]
}
const crossCancels = (a: number, b: number, c: number, d: number) => Number(gcd(a, d) > 1) + Number(gcd(c, b) > 1)

const C13: Technique = {
  id: 'mm.c13', v: 1, strand: 'C', title: 'Multiplying fractions', prereqs: ['mm.c7', 'mm.c9'],
  when: 'Multiplying two fractions: cancel any top against any bottom first, then multiply across.',
  softTime: [7, 9, 12],
  ranges: ['Bottoms up to 9, one pair cancels', 'Bottoms up to 12, both pairs cancel', 'Bottoms from 10 to 28, both pairs cancel'],
  gen(r, tier) {
    const [lo, hi, want] = [[2, 9, 1], [3, 12, 2], [10, 28, 2]][tier - 1]
    const [a, b, c, d] = until(() => { const x = [...lowest(r, lo, hi), ...lowest(r, lo, hi)] as [number, number, number, number]; return crossCancels(...x) === want ? x : null })
    return c13Make(this.id, tier, false, a, b, c, d, [-0.7, -0.1, 0.5][tier - 1])
  },
  decoy(r, tier) {
    const [a, b, c, d] = until(() => { const x = [...lowest(r, 2, tier === 1 ? 5 : 9), ...lowest(r, 2, tier === 3 ? 12 : 7)] as [number, number, number, number]; return crossCancels(...x) === 0 ? x : null })
    return c13Make(this.id, tier, true, a, b, c, d, [-1.3, -1.0, -0.7][tier - 1])
  },
  applies: (p) => crossCancels(pnum(p, 'a'), pnum(p, 'b'), pnum(p, 'c'), pnum(p, 'd')) > 0,
  steps: (p) => cancelLines(pnum(p, 'a'), pnum(p, 'b'), pnum(p, 'c'), pnum(p, 'd')),
}
const c13Make = (id: string, tier: Tier, decoy: boolean, a: number, b: number, c: number, d: number, difficulty: number) =>
  makeFrac(id, tier, decoy, { a, b, c, d }, `${a}/${b} × ${c}/${d} as a fraction`, `(${a} ÷ ${b}) × (${c} ÷ ${d})`, fmul(frac(a, b), frac(c, d)), difficulty)

// ---------- C14 Dividing fractions ----------

const C14: Technique = {
  id: 'mm.c14', v: 1, strand: 'C', title: 'Dividing fractions', prereqs: ['mm.c13'],
  when: 'Dividing by a fraction: flip the second one, then multiply.',
  softTime: [8, 11, 14],
  ranges: ['Bottoms up to 6', 'Bottoms up to 9, with something to cancel', 'Bottoms from 8 to 21, with something to cancel'],
  gen(r, tier) {
    const [lo, hi] = [[2, 6], [3, 9], [8, 21]][tier - 1]
    const [a, b, c, d] = until(() => {
      const [a, b] = lowest(r, lo, hi), [c, d] = lowest(r, lo, hi)
      return b !== d && !(a === c) && fdiv(frac(a, b), frac(c, d)).q > 1n && (tier === 1 || crossCancels(a, b, d, c) > 0) ? [a, b, c, d] : null
    })
    return c14Make(this.id, tier, false, a, b, c, d, [-0.3, 0.3, 0.8][tier - 1])
  },
  decoy(r, tier) {
    // The same bottom: just divide the tops, with nothing to flip.
    const [a, b, c] = until(() => { const [a, b] = lowest(r, 5, [9, 13, 25][tier - 1]), [c] = lowest(r, b, b); return a % c ? [a, b, c] : null })
    return c14Make(this.id, tier, true, a, b, c, b, [-0.9, -0.7, -0.5][tier - 1])
  },
  applies: (p) => pnum(p, 'b') !== pnum(p, 'd'),
  steps(p) {
    const a = pnum(p, 'a'), b = pnum(p, 'b'), c = pnum(p, 'c'), d = pnum(p, 'd')
    if (b === d) return [fracLine(`The bottoms match, so just divide the tops: ${a} ÷ ${c} = ${a}/${c}`, frac(a, c)), ...simplifyLines(a, c)]
    return [
      fracLine(`Flip the second and multiply: ${a}/${b} ÷ ${c}/${d} = ${a}/${b} × ${d}/${c}`, undefined, fmul(frac(a, b), frac(c, d))),
      ...cancelLines(a, b, d, c),
    ]
  },
}
const c14Make = (id: string, tier: Tier, decoy: boolean, a: number, b: number, c: number, d: number, difficulty: number) =>
  makeFrac(id, tier, decoy, { a, b, c, d }, `${a}/${b} ÷ ${c}/${d} as a fraction`, `(${a} ÷ ${b}) ÷ (${c} ÷ ${d})`, fdiv(frac(a, b), frac(c, d)), difficulty)

// ---------- C15 Percents and fractions ----------

const C15: Technique = {
  id: 'mm.c15', v: 1, strand: 'C', title: 'Percents and fractions', prereqs: ['mm.c8', 'mm.c9'],
  when: 'Swapping between a percent and a fraction: a percent is a fraction with 100 on the bottom.',
  softTime: [6, 8, 11],
  ranges: ['Multiples of 5%, and bottoms of 4 to 25', 'Other whole percents, and bottoms of 25 and 50', 'Half percents, eighths and fortieths'],
  gen(r, tier) {
    if (r.bool()) {
      const half = until(() => { // twice the percent, so 37.5% is 75
        const h = tier === 1 ? r.int(1, 19) * 10 : tier === 2 ? r.int(2, 98) * 2 : 5 * (2 * r.int(0, 27) + 1)
        return h !== 200 && gcd(h, 200) > 2 && (tier !== 2 || h % 10) ? h : null
      })
      return percentToFraction(this.id, tier, false, half, [-0.8, -0.2, 0.7][tier - 1])
    }
    const [a, d] = until(() => {
      const d = r.pick(tier === 1 ? [4, 5, 10, 20, 25] : tier === 2 ? [25, 50] : [8, 40]), a = r.int(tier === 2 && d === 25 ? 11 : 1, (tier === 3 && d === 8 ? 3 : 1) * d - 1)
      return gcd(a, d) === 1 ? [a, d] : null
    })
    return fractionToPercent(this.id, tier, false, a, d, [-1.0, -0.6, 0.5][tier - 1])
  },
  decoy(r, tier) {
    // Hundredths already: there's nothing to simplify or scale.
    const p = until(() => { const p = tier === 3 ? r.int(101, 199) : r.int(3, 99); return gcd(p, 100) === 1 ? p : null })
    return r.bool() ? percentToFraction(this.id, tier, true, 2 * p, -1.4) : fractionToPercent(this.id, tier, true, p, 100, -1.8)
  },
  applies: (p) => ('half' in p.params ? gcd(pnum(p, 'half'), 200) > 2 : pnum(p, 'd') !== 100),
  steps(p) {
    if ('half' in p.params) {
      const half = pnum(p, 'half'), value = frac(half, 200)
      if (!this.applies(p)) return [fracLine(`Put it over 100: ${half / 2}/100. Nothing goes into both, so it stays.`, value)]
      if (half % 2) return [fracLine(`Double ${S(over(half, 2))} and 100 to lose the half: ${half}/200`, value), ...simplifyLines(half, 200)]
      return [fracLine(`Put it over 100: ${half / 2}/100`, value), ...simplifyLines(half / 2, 100)]
    }
    const a = pnum(p, 'a'), d = pnum(p, 'd'), each = over(100, d), value = mul(I(a), each)
    if (!this.applies(p)) return [line(`It’s out of 100 already, so the top is the percent: ${a}`, value)]
    const one = line(`1/${d} is 100 ÷ ${d} = ${S(each)} percent`, each)
    return a === 1 ? [one] : [one, scaleLine(`${a} × ${S(each)} = ${S(value)} percent`, value)]
  },
}
const percentToFraction = (id: string, tier: Tier, decoy: boolean, half: number, b: number) =>
  makeFrac(id, tier, decoy, { half }, `${S(over(half, 2))}% as a fraction`, `${P(over(half, 2))} ÷ 100`, frac(half, 200), b)
function fractionToPercent(id: string, tier: Tier, decoy: boolean, a: number, d: number, b: number): Problem {
  const value = over(100 * a, d)
  return make(id, tier, decoy, { a, d }, `${a}/${d} as a percent`, `${a} ÷ ${d} × 100`, value, value.s, b)
}

// ---------- C16 Percents from 10%, 5% and 1% ----------

const HANDY = [25, 50, 75]

const C16: Technique = {
  id: 'mm.c16', v: 1, strand: 'C', title: 'Percents from 10%, 5% and 1%', prereqs: ['mm.a5', 'mm.c7'],
  when: 'Finding a percent of a number: start from 10%, halve it for 5%, use 1% for the rest, and add.',
  softTime: [5, 8, 11],
  ranges: ['5%, 20%, 30% and 40%', '15%, 35%, 45%, 60% and 70%', 'Percents like 3%, 12% and 21%'],
  gen(r, tier) {
    const p = r.pick(tier === 1 ? [5, 20, 30, 40] : tier === 2 ? [15, 35, 45, 60, 70] : [2, 3, 6, 11, 12, 21, 22, 31])
    const n = tier === 1 ? r.int(2, 30) * 20 : tier === 2 ? r.int(2, 25) * 20 : r.int(2, 16) * 50
    return percentOf(this.id, tier, false, p, n, [-0.8, 0, 0.6][tier - 1])
  },
  decoy(r, tier) { return percentOf(this.id, tier, true, r.pick(tier === 1 ? [25, 50] : HANDY), r.int(2, 24) * (tier === 3 ? 20 : 4), [-1.4, -1.1, -0.8][tier - 1]) },
  applies: (p) => !HANDY.includes(pnum(p, 'p')),
  steps(p) { return (this.applies(p) ? percentLines : quarterLines)(pnum(p, 'p'), I(pnum(p, 'n'))) },
}
function percentOf(id: string, tier: Tier, decoy: boolean, p: number, n: number, b: number): Problem {
  const value = pct(p, I(n))
  return make(id, tier, decoy, { p, n }, `${p}% of ${S(n)}${isInt(value) ? '' : ' as a decimal'}`, `${p} ÷ 100 × ${n}`, value, value.s, b)
}

// ---------- C17 Tips ----------

const C17: Technique = {
  id: 'mm.c17', v: 1, strand: 'C', title: 'Working out a tip', prereqs: ['mm.a12', 'mm.c16'],
  when: 'A tip on a bill: 10% is the bill with its point moved one place. Double it for 20%, add half for 15%.',
  softTime: [5, 9, 13],
  ranges: ['20% tips', '15% tips', '18% tips'],
  gen(r, tier) {
    const p = [20, 15, 18][tier - 1]
    return tipOn(this.id, tier, false, p, until(() => { const c = p === 15 ? r.int(60, 400) * 20 : r.int(24, 180) * 50; return c % 1000 ? c : null }), [-0.7, 0, 0.7][tier - 1])
  },
  decoy(r, tier) {
    // 10% is one move and 25% is a quarter: neither is built from two parts.
    return tipOn(this.id, tier, true, tier === 1 ? 10 : 25, tier === 1 ? notRound(r, 101, 899) * 10 : r.int(6, 40) * (tier === 2 ? 200 : 20) + 800, [-1.5, -0.9, -0.2][tier - 1])
  },
  applies: (p) => [15, 18, 20].includes(pnum(p, 'p')),
  steps(p) {
    const n = pdec(p, 'bill'), rate = pnum(p, 'p'), at = (x: number) => pct(x, n)
    if (rate === 25) return [line(`25% is a quarter, so halve twice. Half of ${M(n)} = ${M(at(50))}`, at(50)), scaleLine(`Half of ${M(at(50))} = ${M(at(25))}`, at(25))]
    const ten = line(`Move the point one place: 10% of ${M(n)} = ${M(at(10))}`, at(10))
    if (rate === 10) return [ten]
    if (rate === 15) return [ten, line(`Half of ${M(at(10))} = ${M(at(5))}, which is 5%`), line(`${M(at(10))} + ${M(at(5))} = ${M(at(15))}`, at(15))]
    const twenty = scaleLine(`Double ${M(at(10))} = ${M(at(20))}, which is 20%`, at(20))
    if (rate === 20) return [ten, twenty]
    return [ten, twenty, line(`A tenth of ${M(at(20))} is ${M(at(2))}, which is 2%.`), line(`${M(at(20))} − ${M(at(2))} = ${M(at(18))}`, at(18))]
  },
}
function tipOn(id: string, tier: Tier, decoy: boolean, p: number, billCents: number, b: number): Problem {
  const bill = norm({ n: BigInt(billCents), s: 2 })
  return make(id, tier, decoy, { p, bill: P(bill) }, `${p}% tip on $${M(bill)}`, `${p} ÷ 100 × ${P(bill)}`, pct(p, bill), 2, b)
}

// ---------- C18 Swap the percent ----------

/** Numbers that are easy as a percent, and how to take each one. */
const EASY = [20, 25, 50, 75, 125, 250]
function easyPercent(p: number, n: number): Step[] {
  const d = I(n)
  if (HANDY.includes(p)) return quarterLines(p, d)
  if (p === 20) return [line(`10% of ${n} = ${S(pct(10, d))}`, pct(10, d)), scaleLine(`Double ${S(pct(10, d))} = ${S(pct(20, d))}`, pct(20, d))]
  if (p === 125) return [line(`100% of ${n} = ${n}`, d), line(`25% is a quarter: ${n} ÷ 4 = ${n / 4}`), line(`${n} + ${n / 4} = ${n + n / 4}`, I(n + n / 4))]
  return [line(`200% is double. Double ${n} = ${2 * n}`, I(2 * n)), line(`50% is a half. Half of ${n} = ${n / 2}`), line(`${2 * n} + ${n / 2} = ${2 * n + n / 2}`, I(2 * n + n / 2))]
}

const C18: Technique = {
  id: 'mm.c18', v: 1, strand: 'C', title: 'Swap the percent', prereqs: ['mm.c15', 'mm.c16'],
  when: 'An awkward percent of an easy number like 25 or 50: swap the two, because 16% of 25 is 25% of 16.',
  softTime: [4, 6, 9],
  ranges: ['Percents of 25 and 50', 'Percents of 20, and more of 25 and 50', 'Percents of 75, 125 and 250'],
  gen(r, tier) {
    const n = r.pick(tier === 1 ? [25, 50] : tier === 2 ? [20, 20, 25, 50] : [75, 125, 250])
    const p = until(() => {
      const p = tier === 1 ? r.int(6, 49) * 2 : tier === 2 ? r.int(11, 99) : r.int(3, 24) * 4
      if (ones(p) === 0 || EASY.includes(p) || p === 15 || (n !== 20 && n !== 50 && p % 4)) return null
      return p
    })
    return percentOf(this.id, tier, false, p, n, [-0.8, -0.3, 0.4][tier - 1])
  },
  decoy(r, tier) {
    // The percent is the easy one already.
    const p = r.pick(tier === 1 ? [25, 50] : HANDY)
    return percentOf(this.id, tier, true, p, until(() => { const n = r.int(3, tier === 3 ? 60 : 24) * 4; return ones(n) && !EASY.includes(n) ? n : null }), [-1.4, -1.0, -0.6][tier - 1])
  },
  applies: (p) => EASY.includes(pnum(p, 'n')) && !EASY.includes(pnum(p, 'p')),
  steps(p) {
    const a = pnum(p, 'p'), n = pnum(p, 'n')
    if (!this.applies(p)) return quarterLines(a, I(n))
    return [line(`Swap them: ${a}% of ${n} = ${n}% of ${a}`), ...easyPercent(n, a)]
  },
}

// ---------- C19 Percent off ----------

const C19: Technique = {
  id: 'mm.c19', v: 1, strand: 'C', title: 'Percent off', prereqs: ['mm.a7', 'mm.c16'],
  when: 'A price with a percent off: work out the percent that is left to pay, all in one go.',
  softTime: [6, 8, 12],
  ranges: ['20% to 60% off round prices', '20% to 60% off prices like $45', 'Percents like 35% off'],
  gen(r, tier) {
    const p = tier === 3 ? r.pick([15, 35, 45, 55, 65]) : r.pick([20, 30, 40, 60])
    const n = tier === 1 ? r.int(2, 20) * 10 : tier === 2 ? notRound(r, 12, 95) : r.int(2, 15) * 20
    return priceOff(this.id, tier, false, p, n, [-0.5, 0.1, 0.7][tier - 1])
  },
  decoy(r, tier) {
    // Only a little comes off, so finding it and taking it away is quicker than finding 95%.
    return priceOff(this.id, tier, true, tier === 3 ? r.pick([1, 5]) : [10, 5][tier - 1], r.int(2, 20) * (tier === 3 ? 20 : 10), [-1.0, -0.6, -0.3][tier - 1])
  },
  applies: (p) => pnum(p, 'p') >= 15,
  steps(p) {
    const off = pnum(p, 'p'), n = I(pnum(p, 'n'))
    if (this.applies(p)) return [line(`100% − ${off}% = ${100 - off}%, so find ${100 - off}% of ${M(n)}.`), ...percentLines(100 - off, n, M)]
    return [...percentLines(off, n, M), line(`That’s little enough to take away: ${M(n)} − ${M(pct(off, n))} = ${M(pct(100 - off, n))}`, pct(100 - off, n))]
  },
}
const priceOff = (id: string, tier: Tier, decoy: boolean, p: number, n: number, b: number) =>
  make(id, tier, decoy, { p, n }, `$${S(n)} after ${p}% off`, `${n} − ${p} ÷ 100 × ${n}`, pct(100 - p, I(n)), 2, b)

// ---------- C20 Adding a percent ----------

const C20: Technique = {
  id: 'mm.c20', v: 1, strand: 'C', title: 'Adding a percent', prereqs: ['mm.a5', 'mm.c16'],
  when: 'A price plus tax, or anything that goes up by a percent: find the percent, then add it on.',
  softTime: [6, 8, 12],
  ranges: ['10%, 20% or 30% more', '5%, 15% or 35% more', 'Tax of 6%, 7%, 8% or 12%'],
  gen(r, tier) {
    const p = r.pick(tier === 1 ? [10, 20, 30] : tier === 2 ? [5, 15, 35] : [6, 7, 8, 12])
    return pricePlus(this.id, tier, false, p, tier === 1 ? r.int(2, 25) * 10 : tier === 2 ? r.int(2, 20) * 20 : r.int(2, 18) * 25, [-0.7, 0, 0.7][tier - 1])
  },
  decoy(r, tier) { return pricePlus(this.id, tier, true, r.pick(tier === 3 ? [25] : [50, 100]), r.int(3, 24) * (tier === 1 ? 4 : 12), [-1.4, -1.0, -0.4][tier - 1]) },
  applies: (p) => ![25, 50, 100].includes(pnum(p, 'p')),
  steps(p) {
    const more = pnum(p, 'p'), n = I(pnum(p, 'n')), extra = pct(more, n), all = pct(100 + more, n)
    if (more === 100) return [line(`100% more is double. Double ${M(n)} = ${M(all)}`, all)]
    return [...(this.applies(p) ? percentLines : quarterLines)(more, n, M), line(`Add it on: ${M(n)} + ${M(extra)} = ${M(all)}`, all)]
  },
}
const pricePlus = (id: string, tier: Tier, decoy: boolean, p: number, n: number, b: number) =>
  make(id, tier, decoy, { p, n }, `$${S(n)} plus ${p}%`, `${n} + ${p} ÷ 100 × ${n}`, pct(100 + p, I(n)), 2, b)

// ---------- C21 One percent after another ----------

const C21: Technique = {
  id: 'mm.c21', v: 1, strand: 'C', title: 'One percent after another', prereqs: ['mm.c19', 'mm.c20'],
  when: 'Two percent changes in a row: the second one works on the new amount, so don’t add them.',
  softTime: [10, 12, 11],
  ranges: ['Two discounts, one after the other', 'A discount, then tax', 'Up and then down, as a percent of the start'],
  gen(r, tier) {
    if (tier === 3) {
      const [x, y] = until(() => { const x = r.int(1, 10) * 5, y = r.int(1, 10) * 5; return (x % 10 && y % 10) || x === 5 || y === 5 ? null : [x, y] })
      const up = r.bool()
      const value = pct(up ? 100 - y : 100 + y, I(up ? 100 + x : 100 - x))
      return make(this.id, tier, false, { n: 100, first: up ? x : -x, then: up ? -y : y }, `${up ? 'Up' : 'Down'} ${x}%, then ${up ? 'down' : 'up'} ${y}%. What percent of the start is that?`,
        `100 × (100 ${up ? '+' : '−'} ${x}) ÷ 100 × (100 ${up ? '−' : '+'} ${y}) ÷ 100`, value, value.s, 0.7)
    }
    const n = r.int(2, 20) * 10, first = r.pick([10, 20, 30, 40, 50]), then = tier === 1 ? r.pick([10, 20, 50]) : r.pick([5, 10])
    const second = tier === 1 ? `then ${then}% off` : `then ${then}% tax`
    return make(this.id, tier, false, { n, first: -first, then: tier === 1 ? -then : then }, `$${n} after ${first}% off, ${second}`,
      `${n} × (100 − ${first}) ÷ 100 × (100 ${tier === 1 ? '−' : '+'} ${then}) ÷ 100`, pct(tier === 1 ? 100 - then : 100 + then, pct(100 - first, I(n))), 2, [0.1, 0.5][tier - 1])
  },
  decoy(r, tier) {
    // Both come off the first price, so this time they do add.
    const n = r.int(2, 20) * 10, [x, y] = until(() => { const x = r.pick([10, 20, 30]), y = r.pick(tier === 1 ? [10, 20] : [5, 15, 20]); return x === y ? null : [x, y] })
    return make(this.id, tier, true, { n, first: -x, then: -y, both: true }, `$${n} after ${x}% and ${y}% off, both off the full price`,
      `${n} − ${x} ÷ 100 × ${n} − ${y} ÷ 100 × ${n}`, pct(100 - x - y, I(n)), 2, [-0.1, 0.3, 0.3][tier - 1])
  },
  applies: (p) => p.params.both !== true,
  steps(p) {
    const n = I(pnum(p, 'n')), first = pnum(p, 'first'), then = pnum(p, 'then')
    if (!this.applies(p)) {
      const off = -first - then
      return [line(`Both work on the first price, so these do add: ${-first}% + ${-then}% = ${off}%`), line(`100% − ${off}% = ${100 - off}%, so find ${100 - off}% of ${M(n)}.`), ...percentLines(100 - off, n, M)]
    }
    const mid = pct(100 + first, n), all = pct(100 + then, mid)
    const price = p.tier !== 3, show = price ? M : S
    const leaves = (x: number) => (x < 0 ? `${price ? `${-x}% off` : `Down ${-x}%`} leaves ${100 + x}%` : `${price ? `${x}% tax` : `Up ${x}%`} makes ${100 + x}%`)
    return [
      line(`${price ? '' : 'Start from 100. '}${leaves(first)}: ${100 + first}% of ${show(n)} = ${show(mid)}`, mid),
      scaleLine(`${leaves(then)} of that: ${100 + then}% of ${show(mid)} = ${show(all)}`, all),
    ]
  },
}

// ---------- C22 Mixed round ----------

/** The tricks strand C's "pick your method" round (C22) draws from, once each is in use. C2 answers yes or no; it isn't a way to work something out. */
export const MIX_C = ['mm.c1', 'mm.c3', 'mm.c4', 'mm.c5', 'mm.c6', 'mm.c7', 'mm.c8', 'mm.c9', 'mm.c10', 'mm.c11', 'mm.c12', 'mm.c13', 'mm.c14', 'mm.c15', 'mm.c16', 'mm.c17', 'mm.c18', 'mm.c19', 'mm.c20', 'mm.c21'] as const

export const STRAND_C: readonly Technique[] = [C1, C2, C3, C4, C5, C6, C7, C8, C9, C10, C11, C12, C13, C14, C15, C16, C17, C18, C19, C20, C21]
