// Strand A: adding and subtracting (Benjamin's left-to-right and complement
// methods plus flexible strategies). Each technique generates items where the
// trick applies, decoys where it doesn't (or another trick is clearly
// better), and worked steps with the item's own numbers.

import type { Rng } from '../../engine/rng.ts'
import { add, cmp, dec, eq, mul, norm, plain, show, sub, type Dec } from '../dec.ts'
import type { Problem, Step, Technique, Tier } from './types.ts'

// ---------- helpers ----------

const I = (n: number): Dec => dec(n)
const cents = (c: number): Dec => norm({ n: BigInt(c), s: 2 })
const tenths = (t: number): Dec => norm({ n: BigInt(t), s: 1 })
const ones = (n: number) => n % 10
const tens = (n: number) => Math.floor(n / 10) % 10
const S = (d: Dec | number, places?: number) => show(typeof d === 'number' ? I(d) : d, places)
const P = (d: Dec | number, places?: number) => plain(typeof d === 'number' ? I(d) : d, places)
const pdec = (p: Problem, k: string): Dec => {
  const v = p.params[k]
  if (typeof v === 'number') return I(v)
  if (typeof v === 'string') return dec(v)
  throw new Error(`param ${k} is not a number`)
}
const pnum = (p: Problem, k: string): number => {
  const v = p.params[k]
  if (typeof v !== 'number') throw new Error(`param ${k} is not an integer`)
  return v
}

function until<T>(f: () => T | null): T {
  for (let i = 0; i < 100_000; i++) {
    const x = f()
    if (x !== null) return x
  }
  throw new Error('generator gave up')
}

function make(
  tech: string, tier: Tier, decoy: boolean, params: Problem['params'],
  prompt: string, expr: string, value: Dec, places: number, b: number,
): Problem {
  return { tech, tier, decoy, params, prompt, expr, answer: { kind: 'num', value: norm(value), places }, b: Math.round(b * 100) / 100 }
}

/** A worked line; `value` only when it is the running total (see Step). */
const line = (text: string, value?: Dec): Step => (value ? { text, value } : { text })
/** A line that only gives the answer its sign. */
const signLine = (text: string, value: Dec): Step => ({ text, value, sign: true })

/** Steps for a decoy where rounding the second number is the better trick. */
function roundInstead(a: number, b: number, plus: boolean): Step[] {
  const unit = b % 100 >= 95 ? 100 : 10, round = Math.ceil(b / unit) * unit, over = round - b
  const mid = plus ? a + round : a - round, value = plus ? a + b : a - b
  return [
    line(`Quicker to round: ${S(a)} ${plus ? '+' : '−'} ${S(round)} = ${S(mid)}`, I(mid)),
    line(`then ${plus ? `take back ${over}: ${S(mid)} − ${over}` : `add back ${over}: ${S(mid)} + ${over}`} = ${S(value)}`, I(value)),
  ]
}

/** Column-addition carries. */
function carries(a: number, b: number): number {
  let c = 0, carry = 0
  while (a > 0 || b > 0) {
    const s = (a % 10) + (b % 10) + carry
    carry = s >= 10 ? 1 : 0
    c += carry
    a = Math.floor(a / 10)
    b = Math.floor(b / 10)
  }
  return c
}

/** Place-value parts, biggest first, skipping zeros: 357 -> [300, 50, 7]; 37.6 -> [30, 7, 0.6]. */
function parts(d: Dec): Dec[] {
  const s = plain(d)
  const [i, f = ''] = s.split('.')
  const out: Dec[] = []
  for (let k = 0; k < i.length; k++) if (i[k] !== '0') out.push(dec(i[k] + '0'.repeat(i.length - 1 - k)))
  for (let k = 0; k < f.length; k++) if (f[k] !== '0') out.push(dec('0.' + '0'.repeat(k) + f[k]))
  return out
}

// ---------- A1 Make a ten ----------

const A1: Technique = {
  id: 'mm.a1', v: 1, strand: 'A', title: 'Make a ten', prereqs: [],
  when: 'Adding a small number that carries you past a ten (or a hundred).',
  softTime: [3, 4, 6],
  ranges: ['Two 1-digit numbers past 10', '2-digit plus 1-digit, past a ten', '3-digit plus 1-digit, past a hundred'],
  gen(r, tier) {
    const [a, b] = until(() => {
      if (tier === 1) { const a = r.int(2, 9), b = r.int(2, 9); return a + b >= 11 ? [a, b] : null }
      if (tier === 2) { const a = r.int(11, 98), b = r.int(2, 9); return ones(a) + b >= 11 && a + b < 100 ? [a, b] : null }
      const a = r.int(1, 8) * 100 + 90 + r.int(2, 9), b = r.int(2, 9)
      return ones(a) + b >= 11 ? [a, b] : null
    })
    return make(this.id, tier, false, { a, b }, `${S(a)} + ${b}`, `${a} + ${b}`, I(a + b), 0, [-2.5, -1.8, -1.2][tier - 1])
  },
  decoy(r, tier) {
    const [a, b] = until(() => {
      const a = tier === 1 ? r.int(2, 7) : tier === 2 ? r.int(11, 98) : r.int(1, 8) * 100 + 90 + r.int(1, 7)
      const b = r.int(1, 8)
      return ones(a) + b <= 9 && ones(a) !== 0 ? [a, b] : null
    })
    return make(this.id, tier, true, { a, b }, `${S(a)} + ${b}`, `${a} + ${b}`, I(a + b), 0, -2.8)
  },
  applies: (p) => ones(pnum(p, 'a')) + pnum(p, 'b') >= 11,
  steps(p) {
    const a = pnum(p, 'a'), b = pnum(p, 'b')
    if (!this.applies(p)) return [line(`${S(a)} + ${b} = ${S(a + b)}, with no ten to cross.`, I(a + b))]
    // Start from the bigger number, as the explanation says (5 + 9 starts from the 9).
    const [big, small] = a >= b ? [a, b] : [b, a]
    const fill = 10 - ones(big), mid = big + fill
    return [
      line(a >= b ? `Split ${small} into ${fill} and ${small - fill}.` : `Start from the ${big}: split ${small} into ${fill} and ${small - fill}.`),
      line(`${S(big)} + ${fill} = ${S(mid)}`, I(mid)),
      line(`${S(mid)} + ${small - fill} = ${S(a + b)}`, I(a + b)),
    ]
  },
}

// ---------- A2 Distance to 100 or 1000 ----------

function complementLines(n: string): { lines: Step[]; digits: string } {
  // "every digit from 9, the last from 10"
  const lines: Step[] = []
  let digits = ''
  for (let k = 0; k < n.length; k++) {
    const d = Number(n[k]), last = k === n.length - 1
    const r = (last ? 10 : 9) - d
    lines.push(line(`${last ? 10 : 9} − ${d} = ${r}`))
    digits += r
  }
  return { lines, digits }
}

const A2: Technique = {
  id: 'mm.a2', v: 1, strand: 'A', title: 'Distance to 100 or 1,000', prereqs: ['mm.a1'],
  when: 'Taking a number away from 100 or 1,000, or making change: every digit from 9, the last from 10.',
  softTime: [3, 5, 8],
  ranges: ['100 minus a 2-digit number', '1,000 minus a 3-digit number', 'Change from $20, $50 or $100'],
  gen(r, tier) {
    if (tier === 1) {
      const n = until(() => { const n = r.int(11, 89); return ones(n) ? n : null })
      return make(this.id, tier, false, { base: 100, n }, `100 − ${n}`, `100 − ${n}`, I(100 - n), 0, -1.6)
    }
    if (tier === 2) {
      const n = until(() => { const n = r.int(101, 989); return ones(n) ? n : null })
      return make(this.id, tier, false, { base: 1000, n }, `1,000 − ${n}`, `1000 − ${n}`, I(1000 - n), 0, -0.8)
    }
    const bill = r.pick([20, 50, 100])
    const d = r.int(Math.floor(bill / 10), bill - 1)
    const c = until(() => { const c = r.int(1, 99); return ones(c) ? c : null })
    const price = add(I(d), cents(c))
    return make(this.id, tier, false, { bill, price: P(price, 2) }, `Change from $${bill} for $${S(price, 2)}`,
      `${bill} − ${P(price, 2)}`, sub(I(bill), price), 2, 0)
  },
  decoy(r, tier) {
    if (tier === 3) {
      const bill = r.pick([20, 50, 100]), d = r.int(Math.floor(bill / 10), bill - 1), c = r.int(0, 9) * 10
      const price = add(I(d), cents(c))
      return make(this.id, tier, true, { bill, price: P(price, 2) }, `Change from $${bill} for $${S(price, 2)}`,
        `${bill} − ${P(price, 2)}`, sub(I(bill), price), 2, -1.2)
    }
    const base = tier === 1 ? 100 : 1000
    const n = tier === 1 ? r.int(2, 9) * 10 : r.int(11, 98) * 10
    return make(this.id, tier, true, { base, n }, `${S(base)} − ${n}`, `${base} − ${n}`, I(base - n), 0, -2)
  },
  applies(p) {
    if ('bill' in p.params) return plain(pdec(p, 'price'), 2).slice(-1) !== '0'
    return ones(pnum(p, 'n')) !== 0
  },
  steps(p) {
    if ('bill' in p.params) {
      const bill = pnum(p, 'bill'), price = pdec(p, 'price')
      const whole = Number(plain(price, 2).split('.')[0]), c = Number(plain(price, 2).split('.')[1])
      const change = sub(I(bill), price)
      if (c % 10 === 0) return [line(`$${bill} − $${S(price, 2)} = $${S(change, 2)}: round cents, so no trick needed.`, change)]
      const { lines, digits } = complementLines(String(c).padStart(2, '0'))
      const centsBack = cents(Number(digits))
      const out = [line(`Cents up to the next dollar: ${S(price, 2)} → ${whole + 1}.00`), ...lines, line(`That's ${S(centsBack, 2)}.`, centsBack)]
      const gap = bill - (whole + 1)
      if (gap > 0) out.push(line(`Then $${whole + 1} up to $${bill} is $${gap}.`), line(`${gap} + ${S(centsBack, 2)} = ${S(change, 2)}`, change))
      return out
    }
    const base = pnum(p, 'base'), n = pnum(p, 'n')
    if (ones(n) === 0) return [line(`${S(base)} − ${n} = ${S(base - n)}: a round number, no trick needed.`, I(base - n))]
    const { lines, digits } = complementLines(String(n).padStart(String(base).length - 1, '0'))
    return [...lines, line(`So ${S(base)} − ${n} = ${S(Number(digits))}`, I(Number(digits)))]
  },
}

// ---------- A3 Doubling and halving ----------

const A3: Technique = {
  id: 'mm.a3', v: 1, strand: 'A', title: 'Doubling and halving', prereqs: [],
  when: 'Doubling or halving any number: work on each place from the left, then add.',
  softTime: [3, 5, 8],
  ranges: ['Doubling 2-digit numbers', 'Doubling and halving 3-digit numbers', '4-digit numbers and decimals'],
  gen(r, tier) {
    let n: Dec, op: 'double' | 'half'
    if (tier === 1) { n = I(until(() => { const x = r.int(13, 49); return ones(x) ? x : null })); op = 'double' }
    else if (tier === 2) { n = I(until(() => { const x = r.int(101, 999); return ones(x) ? x : null })); op = r.bool() ? 'double' : 'half' }
    else {
      n = r.bool() ? I(until(() => { const x = r.int(1001, 9999); return ones(x) ? x : null }))
        : tenths(until(() => { const x = r.int(101, 999); return ones(x) ? x : null }))
      op = r.bool() ? 'double' : 'half'
    }
    // Halving an odd number adds a decimal place, which is harder.
    return a3Make(this.id, tier, false, n, op, (v) => [-1.8, -0.9, 0.2][tier - 1] + (op === 'half' && norm(v).s > norm(n).s ? 0.2 : 0))
  },
  decoy(r, tier) {
    // One nonzero digit (600, 0.7): nothing to split, so it's one step.
    let n: Dec, op: 'double' | 'half'
    if (tier === 1) { n = I(r.int(2, 9) * 10); op = 'double' }
    else if (tier === 2) { n = I(r.int(1, 9) * 100); op = r.bool() ? 'double' : 'half' }
    else { n = r.bool() ? I(r.int(1, 9) * 1000) : tenths(r.int(1, 9)); op = r.bool() ? 'double' : 'half' }
    return a3Make(this.id, tier, true, n, op, () => [-2.4, -1.8, -1.2][tier - 1])
  },
  applies: (p) => parts(pdec(p, 'n')).length > 1,
  steps(p) {
    const n = pdec(p, 'n'), dbl = p.params.op === 'double'
    const f = (x: Dec) => (dbl ? mul(x, I(2)) : mul(x, dec('0.5')))
    const ps = parts(n)
    if (ps.length === 1) return [line(`${dbl ? 'Double' : 'Half of'} ${S(n)} = ${S(f(n))}: one nonzero digit, so no splitting needed.`, f(n))]
    // Each place is a separate part, not a running total, so only the sum carries a value.
    const lines = ps.map((x) => line(`${dbl ? 'Double' : 'Half of'} ${S(x)} = ${S(f(x))}`))
    const total = ps.reduce((s, x) => add(s, f(x)), I(0))
    lines.push(line(`${ps.map((x) => S(f(x))).join(' + ')} = ${S(total)}`, total))
    return lines
  },
}
function a3Make(id: string, tier: Tier, decoy: boolean, n: Dec, op: 'double' | 'half', b: (value: Dec) => number): Problem {
  const value = op === 'double' ? mul(n, I(2)) : mul(n, dec('0.5'))
  const prompt = op === 'double' ? `Double ${S(n)}` : `Half of ${S(n)}`
  const expr = op === 'double' ? `2 × ${P(n)}` : `${P(n)} ÷ 2`
  return make(id, tier, decoy, { n: P(n), op }, prompt, expr, value, norm(value).s, b(value))
}

// ---------- A4 Left-to-right 2-digit + 2-digit ----------

const A4: Technique = {
  id: 'mm.a4', v: 2, strand: 'A', title: 'Adding left to right', prereqs: ['mm.a1'],
  when: 'Adding two 2-digit numbers: add the tens first, then the ones.',
  softTime: [3, 4, 6],
  ranges: ['2-digit sums with no carry', '2-digit sums with a carry', '2-digit sums past 100'],
  gen(r, tier) { return a4Pick(this.id, r, tier, false) },
  decoy(r, tier) { return a4Pick(this.id, r, tier, true) },
  applies: (p) => ones(pnum(p, 'b')) >= 1 && ones(pnum(p, 'b')) <= 7,
  steps(p) {
    const a = pnum(p, 'a'), b = pnum(p, 'b'), t = b - ones(b)
    if (!this.applies(p)) return roundInstead(a, b, true)
    return [line(`${a} + ${t} = ${S(a + t)}`, I(a + t)), line(`${S(a + t)} + ${ones(b)} = ${S(a + b)}`, I(a + b))]
  },
}
function a4Pick(id: string, r: Rng, tier: Tier, decoy: boolean): Problem {
  const [a, b] = until(() => {
    const a = r.int(11, 98), b = r.int(1, 9) * 10 + (decoy ? r.int(8, 9) : r.int(1, 7))
    if (!ones(a)) return null
    const carry = ones(a) + ones(b) >= 10
    // Rounding only wins a decoy when the ones would carry: 21 + 48 is as quick left to right.
    const ok = decoy ? carry && (tier === 3 ? a + b >= 100 : a + b < 100)
      : tier === 1 ? ones(a) + ones(b) <= 9 && tens(a) + tens(b) <= 9
        : tier === 2 ? carry && a + b < 100
          : a + b >= 100
    return ok ? [a, b] : null
  })
  return make(id, tier, decoy, { a, b }, `${a} + ${b}`, `${a} + ${b}`, I(a + b), 0, decoy ? -1.2 : [-1.8, -1.0, -0.6][tier - 1])
}

// ---------- A5 Left-to-right with 3 digits ----------

const A5: Technique = {
  id: 'mm.a5', v: 1, strand: 'A', title: 'Adding 3-digit numbers left to right', prereqs: ['mm.a4'],
  when: 'Adding to a 3-digit number: hundreds, then tens, then ones.',
  softTime: [5, 7, 9],
  ranges: ['3-digit additions with no carry', '3-digit additions with one carry', '3-digit additions with two carries'],
  gen(r, tier) {
    const [a, b] = until(() => {
      const a = r.int(101, 999)
      const b = r.bool() ? r.int(11, 99) : r.int(101, 899)
      if (ones(b) < 1 || ones(b) > 7 || b % 100 >= 95) return null
      return carries(a, b) === tier - 1 ? [a, b] : null
    })
    return make(this.id, tier, false, { a, b }, `${S(a)} + ${S(b)}`, `${a} + ${b}`, I(a + b), 0, [-1.2, -0.6, -0.1][tier - 1])
  },
  decoy(r, tier) {
    const a = r.int(101, 899), b = r.int(2, 8) * 100 - r.int(1, 3)
    return make(this.id, tier, true, { a, b }, `${S(a)} + ${S(b)}`, `${a} + ${b}`, I(a + b), 0, -0.8)
  },
  applies: (p) => ones(pnum(p, 'b')) >= 1 && ones(pnum(p, 'b')) <= 7 && pnum(p, 'b') % 100 < 95,
  steps(p) {
    const a = pnum(p, 'a'), b = pnum(p, 'b')
    if (!this.applies(p)) return roundInstead(a, b, true)
    let acc = a
    const out: Step[] = []
    for (const part of parts(I(b))) {
      const x = Number(plain(part))
      out.push(line(`${S(acc)} + ${S(x)} = ${S(acc + x)}`, I(acc + x)))
      acc += x
    }
    return out
  },
}

// ---------- A6 Round and adjust when adding ----------

const A6: Technique = {
  id: 'mm.a6', v: 1, strand: 'A', title: 'Round up, then take back (adding)', prereqs: ['mm.a4'],
  when: 'Adding a number that ends in 7, 8 or 9 (or 97 to 99, or a price like $4.99).',
  softTime: [3, 5, 8],
  ranges: ['2-digit plus a number ending in 7, 8 or 9', '3-digit plus a number just under a hundred', 'Two prices ending in .95 to .99'],
  gen(r, tier) {
    if (tier === 1) {
      const a = r.int(11, 89), b = r.int(1, 8) * 10 + r.int(7, 9)
      return make(this.id, tier, false, { a, b }, `${a} + ${b}`, `${a} + ${b}`, I(a + b), 0, -1.2)
    }
    if (tier === 2) {
      const a = r.int(101, 899), b = r.int(2, 8) * 100 - r.int(1, 3)
      return make(this.id, tier, false, { a, b }, `${S(a)} + ${S(b)}`, `${a} + ${b}`, I(a + b), 0, -0.7)
    }
    const p1 = add(I(r.int(1, 19)), cents(r.int(95, 99))), p2 = add(I(r.int(1, 19)), cents(r.int(95, 99)))
    return make(this.id, tier, false, { p1: P(p1, 2), p2: P(p2, 2) }, `$${S(p1, 2)} + $${S(p2, 2)}`,
      `${P(p1, 2)} + ${P(p2, 2)}`, add(p1, p2), 2, -0.2)
  },
  decoy(r, tier) {
    if (tier === 3) {
      const p1 = add(I(r.int(1, 19)), cents(r.int(1, 5))), p2 = add(I(r.int(1, 19)), cents(r.int(1, 5)))
      return make(this.id, tier, true, { p1: P(p1, 2), p2: P(p2, 2) }, `$${S(p1, 2)} + $${S(p2, 2)}`,
        `${P(p1, 2)} + ${P(p2, 2)}`, add(p1, p2), 2, -0.8)
    }
    const a = tier === 1 ? r.int(11, 89) : r.int(101, 899)
    const b = tier === 1 ? r.int(1, 8) * 10 + r.int(1, 3) : r.int(2, 8) * 100 + r.int(1, 3)
    return make(this.id, tier, true, { a, b }, `${S(a)} + ${S(b)}`, `${a} + ${b}`, I(a + b), 0, -1.4)
  },
  applies(p) {
    if ('p1' in p.params) return [pdec(p, 'p1'), pdec(p, 'p2')].every((x) => Number(plain(x, 2).split('.')[1]) >= 95)
    const b = pnum(p, 'b')
    return b >= 100 ? b % 100 >= 97 : ones(b) >= 7
  },
  steps(p) {
    if ('p1' in p.params) {
      const p1 = pdec(p, 'p1'), p2 = pdec(p, 'p2')
      if (!this.applies(p)) {
        const [d1, c1] = plain(p1, 2).split('.').map(Number), [d2, c2] = plain(p2, 2).split('.').map(Number)
        return [
          line(`Dollars: ${d1} + ${d2} = ${d1 + d2}`),
          line(`Cents: ${S(cents(c1), 2)} + ${S(cents(c2), 2)} = ${S(cents(c1 + c2), 2)}`),
          line(`${d1 + d2} + ${S(cents(c1 + c2), 2)} = ${S(add(p1, p2), 2)}`, add(p1, p2)),
        ]
      }
      const up = (x: Dec) => I(Number(plain(x, 2).split('.')[0]) + 1)
      const u1 = up(p1), u2 = up(p2), over = sub(add(u1, u2), add(p1, p2))
      return [
        line(`Round up: $${S(u1)} + $${S(u2)} = $${S(add(u1, u2))}`, add(u1, u2)),
        line(`That's ${S(sub(u1, p1), 2)} + ${S(sub(u2, p2), 2)} = ${S(over, 2)} too much.`),
        line(`${S(add(u1, u2))} − ${S(over, 2)} = ${S(add(p1, p2), 2)}`, add(p1, p2)),
      ]
    }
    const a = pnum(p, 'a'), b = pnum(p, 'b')
    if (!this.applies(p)) return [line(`${S(a)} + ${S(b)} = ${S(a + b)}: rounding wouldn't help here.`, I(a + b))]
    const unit = b >= 100 ? 100 : 10, round = Math.ceil(b / unit) * unit, over = round - b
    return [
      line(`${S(a)} + ${S(round)} = ${S(a + round)}`, I(a + round)),
      line(`${S(round)} is ${over} too many, so ${S(a + round)} − ${over} = ${S(a + b)}`, I(a + b)),
    ]
  },
}

// ---------- A7 Left-to-right subtraction ----------

const A7: Technique = {
  id: 'mm.a7', v: 1, strand: 'A', title: 'Subtracting left to right', prereqs: ['mm.a4'],
  when: 'Subtracting: take away the hundreds and tens first, then the ones.',
  softTime: [4, 5, 8],
  ranges: ['2-digit subtraction, no borrowing', '2-digit subtraction with borrowing', '3-digit subtraction with borrowing'],
  gen(r, tier) {
    const [a, b] = until(() => {
      const bo = r.int(1, 5)
      if (tier === 3) {
        const a = r.int(110, 999), b = r.int(10, 89) * 10 + bo
        if (a <= b || a % 100 <= 9) return null
        return ones(a) < bo && tens(a) <= tens(b) && b >= 101 ? [a, b] : null
      }
      const a = r.int(21, 99), b = r.int(1, 8) * 10 + bo
      if (a <= b || !ones(a)) return null
      if (tier === 1) return ones(a) >= bo && tens(a) >= tens(b) ? [a, b] : null
      return ones(a) < bo ? [a, b] : null
    })
    return make(this.id, tier, false, { a, b }, `${S(a)} − ${S(b)}`, `${a} − ${b}`, I(a - b), 0, [-1.6, -0.8, 0][tier - 1])
  },
  decoy(r, tier) {
    const [a, b] = until(() => {
      const a = tier === 3 ? r.int(210, 999) : r.int(31, 99)
      const b = (tier === 3 ? r.int(11, 89) : r.int(1, 8)) * 10 + r.int(8, 9)
      return a >= b + 10 - ones(b) && a % 100 > 9 ? [a, b] : null // rounding b up must not pass a
    })
    return make(this.id, tier, true, { a, b }, `${S(a)} − ${S(b)}`, `${a} − ${b}`, I(a - b), 0, -1.0)
  },
  applies: (p) => ones(pnum(p, 'b')) >= 1 && ones(pnum(p, 'b')) <= 5 && !(pnum(p, 'a') >= 100 && pnum(p, 'a') % 100 <= 9),
  steps(p) {
    if (!this.applies(p)) return roundInstead(pnum(p, 'a'), pnum(p, 'b'), false)
    let acc = pnum(p, 'a')
    const out: Step[] = []
    for (const part of parts(I(pnum(p, 'b')))) {
      const x = Number(plain(part))
      out.push(line(`${S(acc)} − ${S(x)} = ${S(acc - x)}`, I(acc - x)))
      acc -= x
    }
    return out
  },
}

// ---------- A8 Round and adjust when subtracting ----------

const A8: Technique = {
  id: 'mm.a8', v: 1, strand: 'A', title: 'Round up, then give back (subtracting)', prereqs: ['mm.a7'],
  when: 'Subtracting a number that ends in 7, 8 or 9: take away the round number, then add back.',
  softTime: [4, 5, 7],
  ranges: ['2-digit minus a number ending in 7, 8 or 9', '3-digit minus a 2-digit number ending in 7, 8 or 9', '3-digit minus a 3-digit number ending in 7, 8 or 9'],
  gen(r, tier) { return a8Pick(this.id, r, tier, false) },
  decoy(r, tier) { return a8Pick(this.id, r, tier, true) },
  applies: (p) => ones(pnum(p, 'b')) >= 7,
  steps(p) {
    const a = pnum(p, 'a'), b = pnum(p, 'b')
    if (ones(b) < 7) return [line(`${S(a)} − ${S(b)} = ${S(a - b)}: rounding wouldn't help here.`, I(a - b))]
    const round = b + (10 - ones(b)), back = round - b
    return [
      line(`${S(a)} − ${S(round)} = ${S(a - round)}`, I(a - round)),
      line(`You took ${back} too many, so ${S(a - round)} + ${back} = ${S(a - b)}`, I(a - b)),
    ]
  },
}
function a8Pick(id: string, r: Rng, tier: Tier, decoy: boolean): Problem {
  const [a, b] = until(() => {
    const a = tier === 1 ? r.int(21, 99) : r.int(101, 999)
    const tensPart = tier === 3 ? r.int(10, 89) : r.int(1, 8)
    const b = tensPart * 10 + (decoy ? r.int(1, 3) : r.int(7, 9))
    return a >= b + 10 - ones(b) ? [a, b] : null // rounding b up must not pass a
  })
  return make(id, tier, decoy, { a, b }, `${S(a)} − ${S(b)}`, `${a} − ${b}`, I(a - b), 0, decoy ? -1.2 : [-1.0, -0.6, -0.1][tier - 1])
}

// ---------- A9 Count up from the smaller number ----------

/** Whether column subtraction a − b borrows anywhere: some digit on top is smaller than the one below it. */
function borrows(a: number, b: number): boolean {
  for (; b > 0; a = Math.floor(a / 10), b = Math.floor(b / 10)) if (a % 10 < b % 10) return true
  return false
}

const A9: Technique = {
  id: 'mm.a9', v: 2, strand: 'A', title: 'Count up', prereqs: ['mm.a2'],
  when: 'Subtracting from a number just past a round hundred or thousand (503 − 278): count up from the smaller one.',
  softTime: [4, 6, 9],
  ranges: ['Just past 100, minus a 2-digit number', 'Just past a hundred, minus a 3-digit number', 'Just past a thousand, minus a 4-digit number'],
  gen(r, tier) {
    const [a, b] = until(() => {
      if (tier === 1) return [100 + r.int(0, 9), r.int(51, 99)]
      // With nothing to borrow (405 − 205), left to right is quicker: that's the decoy.
      if (tier === 2) {
        const h = r.int(2, 9), b = r.int(Math.max(101, (h - 3) * 100), h * 100 - 1), a = h * 100 + r.int(0, 9)
        return b % 100 && borrows(a, b) ? [a, b] : null
      }
      const th = r.int(2, 9), b = r.int((th - 1) * 1000 + 1, th * 1000 - 1), a = th * 1000 + r.int(0, 9)
      return b % 100 && borrows(a, b) ? [a, b] : null
    })
    return make(this.id, tier, false, { a, b }, `${S(a)} − ${S(b)}`, `${a} − ${b}`, I(a - b), 0, [-1.0, -0.4, 0.3][tier - 1])
  },
  decoy(r, tier) {
    const [a, b] = until(() => {
      const a = r.int(250, 989), b = r.int(101, 899)
      return a > b && a % 100 >= 50 && ones(a) >= ones(b) && tens(a) >= tens(b) ? [a, b] : null
    })
    return make(this.id, tier, true, { a, b }, `${S(a)} − ${S(b)}`, `${a} − ${b}`, I(a - b), 0, -1.0)
  },
  applies(p) {
    const a = pnum(p, 'a'), b = pnum(p, 'b')
    return a % 100 <= 9 && b < a - ones(a) && borrows(a, b)
  },
  steps(p) {
    const a = pnum(p, 'a'), b = pnum(p, 'b')
    if (!this.applies(p)) return [line(`${S(a)} − ${S(b)} = ${S(a - b)}: no borrowing, so subtract left to right.`, I(a - b))]
    const R = a - ones(a), up = R - b, rest = a - R
    const out = [line(`${S(b)} up to ${S(R)} is ${S(up)}`, I(up))]
    if (rest > 0) out.push(line(`${S(R)} up to ${S(a)} is ${rest}`), line(`${S(up)} + ${rest} = ${S(a - b)}`, I(a - b)))
    return out
  },
}

// ---------- A10 Shift both numbers ----------

const A10: Technique = {
  id: 'mm.a10', v: 1, strand: 'A', title: 'Shift both numbers', prereqs: ['mm.a7'],
  when: 'Subtracting a number that ends in 6 to 9: add the same amount to both so the second one is round.',
  softTime: [4, 5, 8],
  ranges: ['2-digit minus a number ending in 6 to 9', '3-digit minus a 2-digit number ending in 6 to 9', '3-digit minus a 3-digit number ending in 6 to 9'],
  gen(r, tier) {
    const [a, b] = until(() => {
      const a = tier === 1 ? r.int(21, 99) : r.int(110, 999)
      const b = (tier === 3 ? r.int(10, 89) : r.int(1, 8)) * 10 + r.int(6, 9)
      return a > b && ones(a) < ones(b) ? [a, b] : null
    })
    return make(this.id, tier, false, { a, b }, `${S(a)} − ${S(b)}`, `${a} − ${b}`, I(a - b), 0, [-1.0, -0.5, 0][tier - 1])
  },
  decoy(r, tier) {
    const [a, b] = until(() => {
      const a = tier === 1 ? r.int(21, 99) : r.int(110, 999)
      const b = (tier === 3 ? r.int(10, 89) : r.int(1, 8)) * 10 + r.int(1, 3)
      return a > b && ones(a) >= ones(b) && tens(a) >= tens(b) ? [a, b] : null
    })
    return make(this.id, tier, true, { a, b }, `${S(a)} − ${S(b)}`, `${a} − ${b}`, I(a - b), 0, -1.4)
  },
  applies: (p) => ones(pnum(p, 'b')) >= 6,
  steps(p) {
    const a = pnum(p, 'a'), b = pnum(p, 'b')
    if (ones(b) < 6) return [line(`${S(a)} − ${S(b)} = ${S(a - b)}: nothing to borrow, so no shift needed.`, I(a - b))]
    const k = 10 - ones(b)
    return [line(`Add ${k} to both: ${S(a + k)} − ${S(b + k)}`), line(`${S(a + k)} − ${S(b + k)} = ${S(a - b)}`, I(a - b))]
  },
}

// ---------- A11 Add a list by pairing tens ----------

/** The value used for pairing: ones digit (T1, T2) or cents (T3). */
function pairKey(x: Dec, money: boolean): number {
  return money ? Number(plain(x, 2).split('.')[1]) : Number(x.n % 10n)
}
function findPairs(xs: Dec[], money: boolean): [number, number][] {
  const full = money ? 100 : 10
  const used = new Set<number>(), pairs: [number, number][] = []
  for (let i = 0; i < xs.length; i++) {
    if (used.has(i)) continue
    for (let j = i + 1; j < xs.length; j++) {
      if (used.has(j)) continue
      const ki = pairKey(xs[i], money), kj = pairKey(xs[j], money)
      if (ki > 0 && kj > 0 && ki + kj === full) { used.add(i); used.add(j); pairs.push([i, j]); break }
    }
  }
  return pairs
}

const A11: Technique = {
  id: 'mm.a11', v: 1, strand: 'A', title: 'Add a list by pairing tens', prereqs: ['mm.a1', 'mm.a5'],
  when: 'Adding a list: first pair up numbers that make a ten (or a whole dollar).',
  softTime: [6, 10, 14],
  ranges: ['Lists of 1-digit numbers', 'Lists of 2-digit numbers', 'Lists of prices'],
  gen(r, tier) { return a11Pick(this.id, r, tier, false) },
  decoy(r, tier) { return a11Pick(this.id, r, tier, true) },
  applies: (p) => findPairs((p.params.xs as string[]).map((x) => dec(x)), p.tier === 3).length >= 2,
  steps(p) {
    const money = p.tier === 3, places = money ? 2 : 0
    const xs = (p.params.xs as string[]).map((x) => dec(x))
    const pairs = findPairs(xs, money)
    const used = new Set(pairs.flat())
    const out: Step[] = []
    const subtotals: Dec[] = []
    for (const [i, j] of pairs) {
      const s = add(xs[i], xs[j])
      // A pair's sum stands alone (not a running total), so it carries no value.
      out.push(line(`${S(xs[i], places)} + ${S(xs[j], places)} = ${S(s, places)}`))
      subtotals.push(s)
    }
    const rest = xs.filter((_, i) => !used.has(i))
    const all = [...subtotals, ...rest], total = all.reduce(add, I(0))
    out.push(line(`${all.map((x) => S(x, places)).join(' + ')} = ${S(total, places)}`, total))
    return out
  },
}
function a11Pick(id: string, r: Rng, tier: Tier, decoy: boolean): Problem {
  const money = tier === 3
  const count = money ? r.int(4, 5) : r.int(4, 6)
  const one = (): Dec => (tier === 1 ? I(r.int(1, 9)) : tier === 2 ? I(r.int(11, 99)) : add(I(r.int(1, 19)), cents(r.int(1, 99))))
  const xs = until(() => {
    let xs: Dec[]
    if (decoy) xs = Array.from({ length: count }, one)
    else {
      xs = []
      for (let k = 0; k < 2; k++) {
        const u = money ? r.int(1, 99) : r.int(1, 9)
        const mk = (key: number) => (tier === 1 ? I(key) : tier === 2 ? I(r.int(1, 9) * 10 + key) : add(I(r.int(1, 19)), cents(key)))
        xs.push(mk(u), mk((money ? 100 : 10) - u))
      }
      while (xs.length < count) xs.push(one())
      xs = r.shuffle(xs)
    }
    if (xs.some((x) => pairKey(x, money) === 0)) return null
    const n = findPairs(xs, money).length
    return decoy ? (n === 0 ? xs : null) : n >= 2 ? xs : null
  })
  const places = money ? 2 : 0
  const total = xs.reduce(add, I(0))
  const b = (decoy ? -0.6 : [-1.4, -0.4, 0.3][tier - 1]) + 0.1 * (count - 4)
  return make(id, tier, decoy, { xs: xs.map((x) => P(x, places)) },
    xs.map((x) => (money ? '$' : '') + S(x, places)).join(' + '), xs.map((x) => P(x, places)).join(' + '), total, places, b)
}

// ---------- A12 Decimals and money ----------

const A12: Technique = {
  id: 'mm.a12', v: 1, strand: 'A', title: 'Round decimals, then adjust', prereqs: ['mm.a6'],
  when: 'Adding or subtracting a decimal just under a whole number (2.9, 3.99, 3.75): use the whole number, then fix up.',
  softTime: [5, 7, 10],
  ranges: ['Tenths, rounding one up', 'Prices, rounding one up', 'Tenths with prices, rounding one up'],
  gen(r, tier) { return a12Pick(this.id, r, tier, false) },
  decoy(r, tier) { return a12Pick(this.id, r, tier, true) },
  applies(p) {
    const bv = pdec(p, 'b'), whole = Number(plain(bv, 2).split('.')[0]) + 1
    const gap = sub(I(whole), bv)
    const limit = p.tier === 1 ? dec('0.2') : p.tier === 2 ? dec('0.05') : dec('0.25')
    return cmp(gap, I(1)) < 0 && cmp(gap, limit) <= 0
  },
  steps(p) {
    const a = pdec(p, 'a'), b = pdec(p, 'b'), plus = p.params.op === '+'
    const places = p.answer.kind === 'num' ? p.answer.places : 2
    const pa = p.tier === 2 ? 2 : undefined
    const value = plus ? add(a, b) : sub(a, b)
    if (!this.applies(p)) return [line(`${S(a, pa)} ${plus ? '+' : '−'} ${S(b, pa)} = ${S(value, places)}: not close to a whole number, so work it directly.`, value)]
    const w = I(Number(plain(b, 2).split('.')[0]) + 1), gap = sub(w, b)
    const mid = plus ? add(a, w) : sub(a, w)
    return [
      line(`${S(a, pa)} ${plus ? '+' : '−'} ${S(w)} = ${S(mid, pa)}`, mid),
      line(plus ? `${S(w)} is ${S(gap)} too much, so ${S(mid, pa)} − ${S(gap)} = ${S(value, places)}`
        : `You took ${S(gap)} too much, so ${S(mid, pa)} + ${S(gap)} = ${S(value, places)}`, value),
    ]
  },
}
function a12Pick(id: string, r: Rng, tier: Tier, decoy: boolean): Problem {
  let a: Dec, b: Dec, op: '+' | '−', places: number
  if (tier === 1) {
    a = tenths(until(() => { const x = r.int(11, 99); return ones(x) && (!decoy || ones(x) <= 7) ? x : null }))
    b = tenths(r.int(1, 8) * 10 + (decoy ? r.int(1, 2) : r.int(8, 9)))
    op = '+'; places = 1
  } else if (tier === 2) {
    a = cents(until(() => { const x = r.int(1001, 2999); return !decoy || x % 100 <= 85 ? x : null })) // over $10, so a − b stays positive
    b = add(I(r.int(1, 9)), cents(decoy ? r.int(1, 15) : r.int(95, 99)))
    op = r.bool() ? '+' : '−'; places = 2
  } else {
    a = tenths(until(() => { const x = r.int(101, 499); return ones(x) && (!decoy || ones(x) <= 7) ? x : null }))
    b = add(I(r.int(1, 9)), cents(decoy ? r.pick([5, 10, 15, 25]) : r.pick([75, 95, 98, 99])))
    op = '−'; places = 2
  }
  const [x, y] = [a, b]
  const value = op === '+' ? add(x, y) : sub(x, y)
  const [px, py] = tier === 1 ? [1, 1] : tier === 2 ? [2, 2] : [1, 2]
  return make(id, tier, decoy, { a: P(x), b: P(y), op },
    `${S(x, px)} ${op} ${S(y, py)}`, `${P(x)} ${op} ${P(y)}`, value, places, decoy ? -0.8 : [-0.9, -0.3, 0.4][tier - 1])
}

// ---------- A13 Negative numbers ----------

const A13: Technique = {
  id: 'mm.a13', v: 1, strand: 'A', title: 'Negative numbers', prereqs: ['mm.a7'],
  when: 'Adding and subtracting with negatives: find the difference, then decide the sign.',
  softTime: [4, 6, 9],
  ranges: ['Negatives with 1-digit numbers', 'Negatives with 2-digit numbers', 'Negatives with 3-digit numbers or decimals'],
  gen(r, tier) {
    const [x, y] = a13Pair(r, tier)
    const form = r.pick(['-a+b', 'a-b', '-a-b'] as const)
    // a - b is only a negatives question when b is bigger
    const [a, b] = form === 'a-b' && cmp(x, y) > 0 ? [y, x] : [x, y]
    return a13Make(this.id, tier, false, a, b, form, [-1.6, -0.6, 0.2][tier - 1])
  },
  decoy(r, tier) {
    // Both numbers positive and the first one bigger: a plain subtraction, no negatives.
    const [x, y] = a13Pair(r, tier)
    const [a, b] = cmp(x, y) > 0 ? [x, y] : [y, x]
    return a13Make(this.id, tier, true, a, b, 'a-b', [-2.0, -1.2, -0.4][tier - 1])
  },
  applies: (p) => !(p.params.form === 'a-b' && cmp(pdec(p, 'a'), pdec(p, 'b')) > 0),
  steps(p) {
    const a = pdec(p, 'a'), b = pdec(p, 'b'), form = p.params.form
    const value = p.answer.kind === 'num' ? p.answer.value : I(0)
    if (!this.applies(p)) return [line(`${S(a)} − ${S(b)} = ${S(value)}: no negatives here, so subtract as usual.`, value)]
    if (form === '-a-b') {
      const s = add(a, b)
      return [line(`${S(a)} + ${S(b)} = ${S(s)}`, s), signLine(`Both go down, so the answer is ${S(value)}`, value)]
    }
    const [big, small] = cmp(a, b) < 0 ? [b, a] : [a, b]
    const diff = sub(big, small)
    // Talk about sizes: −9 is smaller than 4, but its size outweighs it.
    const why = form === '-a+b'
      ? (eq(big, b) ? `${S(b)} outweighs the negative ${S(a)}, so the answer is positive: ${S(value)}` : `The negative ${S(a)} outweighs the ${S(b)}, so the answer is ${S(value)}`)
      : `You take away more than you have, so the answer is ${S(value)}`
    return [line(`${S(big)} − ${S(small)} = ${S(diff)}`, diff), signLine(why, value)]
  },
}
/** Two different sizes for the tier; tier 3 is both whole 3-digit numbers, or both decimals. */
function a13Pair(r: Rng, tier: Tier): [Dec, Dec] {
  const decimals = tier === 3 && r.bool()
  const pickN = (): Dec => tier === 1 ? I(r.int(1, 9)) : tier === 2 ? I(r.int(11, 99))
    : !decimals ? I(r.int(101, 999)) : tenths(until(() => { const x = r.int(11, 999); return ones(x) ? x : null }))
  return until(() => { const x = pickN(), y = pickN(); return eq(x, y) ? null : [x, y] })
}
function a13Make(id: string, tier: Tier, decoy: boolean, a: Dec, b: Dec, form: '-a+b' | 'a-b' | '-a-b', difficulty: number): Problem {
  const expr = form === '-a+b' ? `−${P(a)} + ${P(b)}` : form === 'a-b' ? `${P(a)} − ${P(b)}` : `−${P(a)} − ${P(b)}`
  const value = form === '-a+b' ? sub(b, a) : form === 'a-b' ? sub(a, b) : sub(dec(0), add(a, b))
  const prompt = expr.replace(/\d[\d.]*/g, (m) => S(dec(m)))
  return make(id, tier, decoy, { a: P(a), b: P(b), form }, prompt, expr, value, norm(value).s, difficulty)
}

// ---------- A14 Check a sum with digit sums ----------

const digitRoot = (n: bigint): number => (n === 0n ? 0 : 1 + Number((n - 1n) % 9n))
const reduceLine = (n: bigint): string => {
  let s = String(n), out = `${s.split('').join(' + ')}`
  let v = s.split('').reduce((t, d) => t + Number(d), 0)
  out += ` = ${v}`
  while (v > 9) { s = String(v); v = s.split('').reduce((t, d) => t + Number(d), 0); out += ` → ${v}` }
  return out
}

// No decoy: the question is whether a sum passes the check, and the check
// applies to every sum. A swapped-digit sum passes it, so asked this way its
// answer is Yes, the same as blind use of the check.
const A14: Technique = {
  id: 'mm.a14', v: 2, strand: 'A', title: 'Check a sum with digit sums', prereqs: ['mm.a5'],
  when: 'Checking an addition: the digit sums of the parts must match the digit sum of the answer.',
  softTime: [8, 12, 16],
  ranges: ['Checking 2-digit sums', 'Checking 3-digit sums', 'Checking 4-digit sums or three numbers'],
  gen(r, tier) {
    const xs = a14Addends(r, tier)
    const real = xs.reduce((s, x) => s + x, 0)
    const right = r.bool()
    // A wrong claim must not give itself away by size: small sums get small
    // slips, and it keeps the real sum's digit count and beats every number added.
    const slips = tier === 1 ? [1, 2, 10, 20] : [1, 2, 10, 20, 100, 200]
    const claimed = right ? real : until(() => {
      const e = r.pick(slips) * (r.bool() ? 1 : -1), c = real + e
      return e % 9 !== 0 && String(c).length === String(real).length && xs.every((x) => c > x) ? c : null
    })
    return a14Make(this.id, tier, xs, claimed, [-1.0, -0.4, 0.2][tier - 1])
  },
  applies: () => true,
  steps(p) {
    const xs = (p.params.xs as string[]).map((x) => BigInt(x)), claimed = BigInt(p.params.claimed as string)
    const roots = xs.map(digitRoot)
    const out: Step[] = xs.map((x) => line(reduceLine(x)))
    const sumRoots = roots.reduce((s, x) => s + x, 0)
    out.push(line(`${roots.join(' + ')} = ${sumRoots}${sumRoots > 9 ? ` → ${digitRoot(BigInt(sumRoots))}` : ''}`))
    out.push(line(`Answer: ${reduceLine(claimed)}`))
    const match = digitRoot(BigInt(sumRoots)) === digitRoot(claimed)
    out.push(line(match ? 'They match, so the check passes.' : "They don't match, so the sum is wrong."))
    return out
  },
}
function a14Addends(r: Rng, tier: Tier): number[] {
  if (tier === 1) return [r.int(11, 99), r.int(11, 99)]
  if (tier === 2) return [r.int(101, 999), r.int(101, 999)]
  return r.bool() ? [r.int(1001, 9999), r.int(101, 9999)] : [r.int(101, 999), r.int(101, 999), r.int(101, 999)]
}
function a14Make(id: string, tier: Tier, xs: number[], claimed: number, b: number): Problem {
  const expr = xs.join(' + ')
  const passes = digitRoot(BigInt(xs.reduce((s, x) => s + x, 0))) === digitRoot(BigInt(claimed))
  return {
    tech: id, tier, decoy: false, b,
    params: { xs: xs.map(String), claimed: String(claimed) },
    prompt: `Does ${xs.map((x) => S(x)).join(' + ')} = ${S(claimed)} pass the digit-sum check?`,
    expr,
    answer: { kind: 'yesno', value: passes },
  }
}

// ---------- A15 Mixed round ----------

/**
 * The tricks a "pick your method" round (A15, a round type: decision 38) draws
 * from, once each is in use. Its introduction (MIX_INTRO) promises "all the
 * addition and subtraction methods you know", so the digit-sum check (A14), a
 * yes/no way to check a sum, stays out.
 */
export const MIX_A = ['mm.a1', 'mm.a2', 'mm.a3', 'mm.a4', 'mm.a5', 'mm.a6', 'mm.a7', 'mm.a8', 'mm.a9', 'mm.a10', 'mm.a11', 'mm.a12', 'mm.a13'] as const

export const STRAND_A: readonly Technique[] = [A1, A2, A3, A4, A5, A6, A7, A8, A9, A10, A11, A12, A13, A14]
