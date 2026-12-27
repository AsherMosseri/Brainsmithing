// Strand 1: whole numbers. Every problem is built from its answer or from
// digits chosen to make the skill matter (a carry, a borrow, a zero to hold a
// place). Checkers that never see this code are in check/s1.ts.

import {
  digits, end, gcd, isPrime, lcm, list, n, num, PLACES, primes, S, say, slip, str, until, words, yesNo,
} from './build.ts'
import { apply, hasBrackets, leftToRight, op, pack, passing, unpack, value, working, write, type Tree } from './ops.ts'
import { storySkill } from './story.ts'
import type { MathGenerator, Slip } from './types.ts'

const PLACE = ['one', 'ten', 'hundred', 'thousand', 'ten thousand', 'hundred thousand'] as const
const roundTo = (x: number, p: number) => Math.floor((x + p / 2) / p) * p

// ---------- 1.01 Place value and rounding ----------

const S101: MathGenerator = {
  id: 'ma.s1.01', v: 1, softTime: [12, 15, 20],
  when: 'Reading what each digit is worth, and rounding to a place.',
  idea: 'Each place is worth 10 times the place to its right. To round, find the place asked for and look at the digit just after it. 5 or more rounds up, and 4 or less keeps the digit. Everything after that place becomes 0.',
  gen(r, tier) {
    if (tier < 3 && r.bool(0.4)) {
      const len = tier === 1 ? r.int(4, 5) : r.int(5, 6)
      const [x, at] = until(() => {
        const x = r.int(10 ** (len - 1), 10 ** len - 1), ds = digits(x), i = r.int(0, len - 2)
        return ds[i] !== 0 && ds.filter((k) => k === ds[i]).length === 1 ? [x, len - 1 - i] : null
      })
      const digit = digits(x)[len - 1 - at]
      return num(this.id, tier, { ask: 'worth', x, at, digit }, `How much is the ${digit} worth in ${S(x)}?`, digit * 10 ** at)
    }
    const at = tier === 1 ? r.int(1, 2) : tier === 2 ? r.int(2, 3) : r.int(1, 4)
    const x = until(() => {
      const x = tier === 1 ? r.int(200, 9999) : tier === 2 ? r.int(12_000, 999_999) : r.int(10_000, 899_999)
      if (x < 2 * 10 ** at || x % 10 ** at === 0) return null
      if (tier < 3) return x
      // The digit rounds up from a 9, so the carry travels.
      return Math.floor(x / 10 ** at) % 10 === 9 && Math.floor(x / 10 ** (at - 1)) % 10 >= 5 ? x : null
    })
    return num(this.id, tier, { ask: 'round', x, at }, `Round ${S(x)} to the nearest ${PLACE[at]}.`, roundTo(x, 10 ** at))
  },
  steps(p) {
    const x = n(p, 'x'), at = n(p, 'at')
    if (str(p, 'ask') === 'worth') {
      const digit = n(p, 'digit')
      return [say(`The ${digit} is in the ${PLACES[at]} place.`), end(`${digit} × ${S(10 ** at)} = ${S(digit * 10 ** at)}`, p)]
    }
    const u = 10 ** at, low = Math.floor(x / u) * u, next = Math.floor(x / (u / 10)) % 10
    return [
      say(`${S(x)} is between ${S(low)} and ${S(low + u)}.`),
      say(`The digit just after the ${PLACES[at]} place is ${next}, so round ${next >= 5 ? 'up' : 'down'}.`),
      end(`That gives ${S(roundTo(x, u))}.`, p),
    ]
  },
  slips(p) {
    const x = n(p, 'x'), at = n(p, 'at')
    if (str(p, 'ask') === 'worth') return [slip(n(p, 'digit'), 'That’s the digit itself. Its place makes it worth more.')]
    const u = 10 ** at, low = Math.floor(x / u) * u
    const other = roundTo(x, u) === low ? low + u : low
    return [
      slip(other, `That’s the multiple of ${S(u)} on the other side. The digit just after the ${PLACES[at]} place decides.`),
      ...[1, 2, 3, 4].filter((k) => k !== at).map((k) => slip(roundTo(x, 10 ** k), `That’s rounded to the nearest ${PLACE[k]}.`)),
    ]
  },
}

// ---------- 1.02 Comparing ----------

const S102: MathGenerator = {
  id: 'ma.s1.02', v: 1, softTime: [8, 12, 18],
  when: 'Putting numbers in order of size.',
  idea: 'A whole number with more digits is bigger. With the same number of digits, compare from the left: the first place where they differ decides, whatever comes after it.',
  gen(r, tier) {
    const len = tier === 1 ? 4 : tier === 2 ? 5 : 6, count = tier === 1 ? 2 : tier === 2 ? 3 : 5
    const xs = until(() => {
      // Numbers that share their first digits, so the places have to be compared.
      const same = r.int(1, tier === 1 ? 1 : 2), head = r.int(10 ** (same - 1), 10 ** same - 1), rest = len - same
      const xs = Array.from({ length: count }, () => head * 10 ** rest + r.int(0, 10 ** rest - 1))
      return new Set(xs).size === count ? xs : null
    })
    const up = [...xs].sort((a, b) => a - b), all = xs.map(String)
    if (tier === 3) return num(this.id, tier, { ask: 'middle', xs: all }, `Which number is in the middle when these are in order: ${words(xs.map((x) => S(x)))}?`, up[2])
    const big = r.bool()
    const which = tier === 1 ? (big ? 'bigger' : 'smaller') : big ? 'biggest' : 'smallest'
    const listed = tier === 1 ? `${S(xs[0])} or ${S(xs[1])}` : `${S(xs[0])}, ${S(xs[1])} or ${S(xs[2])}`
    return num(this.id, tier, { ask: which, xs: all }, `Which is ${which}: ${listed}?`, big ? up.at(-1)! : up[0])
  },
  steps(p) {
    const up = list(p, 'xs').map(Number).sort((a, b) => a - b), ask = str(p, 'ask')
    if (ask === 'middle') return [say(`From smallest to biggest: ${words(up.map((x) => S(x)))}.`), end(`Two are smaller and two are bigger than ${S(up[2])}.`, p)]
    const big = ask.startsWith('big'), win = big ? up.at(-1)! : up[0], near = big ? up.at(-2)! : up[1]
    const a = digits(win), b = digits(near), i = a.findIndex((x, k) => x !== b[k]), place = PLACES[a.length - 1 - i]
    return [
      say(`Compare from the left. ${S(win)} and ${S(near)} first differ in the ${place} place: ${a[i]} against ${b[i]}.`),
      end(`${a[i]} is ${big ? 'more' : 'less'} than ${b[i]}, so it’s ${S(win)}.`, p),
    ]
  },
  slips(p) {
    const up = list(p, 'xs').map(Number).sort((a, b) => a - b), ask = str(p, 'ask')
    if (ask === 'middle') return [slip(Number(list(p, 'xs')[2]), 'That’s the middle of the list as written. Put them in order of size first.')]
    const big = ask.startsWith('big')
    return [slip(big ? up[0] : up.at(-1)!, `That’s the ${up.length === 2 ? (big ? 'smaller' : 'bigger') : big ? 'smallest' : 'biggest'} one.`)]
  },
}

// ---------- 1.03 Adding and subtracting ----------

/** Column lines, ones first, with each carry or borrow said. */
function columnAdd(xs: readonly number[]): string[] {
  const out: string[] = [], len = Math.max(...xs.map((x) => digits(x).length))
  let carry = 0
  for (let i = 0; i < len; i++) {
    const ds = xs.map((x) => Math.floor(x / 10 ** i) % 10), sum = ds.reduce((a, b) => a + b, 0) + carry
    const terms = [...ds.map(String), ...(carry ? [`${carry} carried`] : [])]
    const name = PLACES[i][0].toUpperCase() + PLACES[i].slice(1)
    out.push(`${name}: ${terms.join(' + ')} makes ${sum}.${sum >= 10 && i < len - 1 ? ` Write ${sum % 10}, carry ${Math.floor(sum / 10)}.` : ''}`)
    carry = Math.floor(sum / 10)
  }
  return out
}
function columnSubtract(a: number, b: number): string[] {
  const out: string[] = []
  let lent = 0
  for (let i = 0; i < digits(a).length; i++) {
    const top = Math.floor(a / 10 ** i) % 10 - lent, low = Math.floor(b / 10 ** i) % 10, borrow = top < low
    const from = borrow ? top + 10 : top, name = PLACES[i][0].toUpperCase() + PLACES[i].slice(1)
    if (!(i === digits(a).length - 1 && from === 0 && low === 0)) out.push(`${name}: ${borrow ? 'borrow, then ' : ''}${from} − ${low} = ${from - low}.`)
    lent = borrow ? 1 : 0
  }
  return out
}

const S103: MathGenerator = {
  id: 'ma.s1.03', v: 1, softTime: [20, 28, 35],
  when: 'Adding and subtracting numbers too long to do in one go.',
  idea: 'Line the numbers up by place and work from the right. When a column adds to 10 or more, carry the extra ten to the next column. When the top digit is too small to subtract from, borrow 1 from the next place, which is worth 10 here.',
  gen(r, tier) {
    if (tier === 3 && r.bool()) {
      const xs = Array.from({ length: 3 }, () => r.int(1200, 9800))
      return num(this.id, tier, { op: '+', xs: xs.map(String) }, xs.map((x) => S(x)).join(' + '), xs.reduce((a, b) => a + b, 0))
    }
    if (tier < 3 && r.bool()) {
      const [a, b] = until(() => {
        const a = tier === 1 ? r.int(125, 899) : r.int(1200, 49_000), b = tier === 1 ? r.int(112, 899) : r.int(1200, 49_000)
        const carries = digits(a).reverse().filter((x, i) => x + (Math.floor(b / 10 ** i) % 10) >= 10).length
        return carries >= tier ? [a, b] : null
      })
      return num(this.id, tier, { op: '+', xs: [String(a), String(b)] }, `${S(a)} + ${S(b)}`, a + b)
    }
    const [a, b] = until(() => {
      // Tier 3 borrows across a zero.
      const a = tier === 1 ? r.int(231, 989) : tier === 2 ? r.int(3000, 98_000) : r.int(2, 9) * 1000 + r.int(0, 9) * (r.bool() ? 100 : 0) + r.int(1, 8)
      const b = tier === 1 ? r.int(112, 900) : r.int(1100, tier === 2 ? 60_000 : 8900)
      const borrows = digits(b).reverse().filter((x, i) => Math.floor(a / 10 ** i) % 10 < x).length
      return a - b >= 100 && borrows >= (tier === 1 ? 1 : 2) ? [a, b] : null
    })
    return num(this.id, tier, { op: '−', xs: [String(a), String(b)] }, `${S(a)} − ${S(b)}`, a - b)
  },
  steps(p) {
    const xs = list(p, 'xs').map(Number)
    const lines = str(p, 'op') === '+' ? columnAdd(xs) : columnSubtract(xs[0], xs[1])
    return [...lines.map(say), end(`${p.prompt} = ${S(str(p, 'op') === '+' ? xs.reduce((a, b) => a + b, 0) : xs[0] - xs[1])}`, p)]
  },
  slips(p) {
    const xs = list(p, 'xs').map(Number), col = (x: number, i: number) => Math.floor(x / 10 ** i) % 10
    const len = Math.max(...xs.map((x) => digits(x).length)), places = Array.from({ length: len }, (_, i) => i)
    if (str(p, 'op') === '−') {
      return [
        slip(places.reduce((s, i) => s + Math.abs(col(xs[0], i) - col(xs[1], i)) * 10 ** i, 0), 'That fits taking the smaller digit from the bigger one in every column. When the top digit is smaller, borrow.'),
        slip(xs[0] + xs[1], 'That’s the sum. This one subtracts.'),
      ]
    }
    return [slip(places.reduce((s, i) => s + (xs.reduce((t, x) => t + col(x, i), 0) % 10) * 10 ** i, 0), 'That fits leaving out the carries.')]
  },
}

// ---------- 1.04 Times tables ----------

/** A fact from an easier one: 10 groups, 5 groups or one group fewer. */
function factLines(a: number, b: number): [string, string] | null {
  if (b === 10 || b === 5 || b <= 2) return null
  const near = b > 10 ? 10 : b > 5 ? 5 : b - 1, more = b - near
  return [`Start from ${near} × ${a} = ${near * a}.`, `${b} × ${a} is ${more} more ${more === 1 ? 'group' : 'groups'} of ${a}: ${near * a} + ${more * a} = ${a * b}`]
}

const S104: MathGenerator = {
  id: 'ma.s1.04', v: 1, softTime: [5, 7, 8],
  when: 'The facts that long multiplication, division and fractions lean on.',
  idea: 'Know as many as you can by heart, and build the rest from one you know. 7 × 8 is five 8s and two more 8s, 40 + 16. A missing number in a multiplication is a division: ? × 8 = 56 asks how many 8s make 56.',
  gen(r, tier) {
    if (tier === 3) {
      const a = r.int(3, 12), b = r.int(6, 12), first = r.bool()
      return num(this.id, tier, { a, b, missing: true }, first ? `? × ${b} = ${a * b}. What number is missing?` : `${b} × ? = ${a * b}. What number is missing?`, a)
    }
    const [a, b] = tier === 1 ? [r.int(2, 9), r.int(2, 9)] : until(() => { const a = r.int(6, 12), b = r.int(6, 12); return a !== 10 && b !== 10 ? [a, b] : null })
    return num(this.id, tier, { a, b, missing: false }, `${a} × ${b}`, a * b)
  },
  steps(p) {
    const a = n(p, 'a'), b = n(p, 'b')
    if (p.params.missing) return [say(`How many ${b}s make ${a * b}?`), end(`${a} × ${b} = ${a * b}, so the missing number is ${a}.`, p)]
    const near = factLines(a, b)
    return near ? [say(near[0]), end(near[1], p)] : [end(`${a} × ${b} = ${a * b}`, p)]
  },
  slips(p) {
    const a = n(p, 'a'), b = n(p, 'b')
    if (p.params.missing) return [slip(a * b * b, 'That multiplies. The missing number times the other one has to make the answer shown.')]
    return [
      ...[a, b].flatMap((k) => [-k, k].map((off) => slip(a * b + off, `That’s one group of ${k} ${off < 0 ? 'short' : 'too many'}.`))),
      slip(a + b, 'That adds. This one multiplies.'),
    ]
  },
}

// ---------- 1.05 Multiplying big numbers ----------

const partsOf = (x: number): number[] => digits(x).map((k, i, all) => k * 10 ** (all.length - 1 - i)).filter((k) => k > 0)

const S105: MathGenerator = {
  id: 'ma.s1.05', v: 1, softTime: [25, 40, 60],
  when: 'Multiplying numbers that aren’t in the times tables.',
  idea: 'Split one number by place, multiply each part, then add. 34 × 26 is 34 × 20 plus 34 × 6. The 2 in 26 stands for 20, so that part is ten times 34 × 2.',
  gen(r, tier) {
    const a = tier === 1 ? r.int(123, 989) : tier === 2 ? r.int(13, 98) : r.int(112, 879)
    const b = tier === 1 ? r.int(3, 9) : until(() => { const x = r.int(12, 89); return x % 10 > 1 ? x : null })
    return num(this.id, tier, { a, b }, `${S(a)} × ${b}`, a * b)
  },
  steps(p) {
    const a = n(p, 'a'), b = n(p, 'b'), [by, split] = b < 10 ? [b, a] : [a, b], ps = partsOf(split)
    const lines = ps.map((k) => (b < 10 ? `${S(k)} × ${by} = ${S(k * by)}` : `${S(by)} × ${k} = ${S(k * by)}`))
    if (ps.length === 1) return [end(lines[0], p)]
    return [...lines.map(say), end(`Add the parts: ${ps.map((k) => S(k * by)).join(' + ')} = ${S(a * b)}`, p)]
  },
  slips(p) {
    const a = n(p, 'a'), b = n(p, 'b')
    if (b < 10) return [slip(digits(a).reduce((s, k, i, all) => s + ((k * b) % 10) * 10 ** (all.length - 1 - i), 0), 'That fits leaving out the carries.')]
    const t = Math.floor(b / 10), o = b % 10
    return [slip(a * t + a * o, `The ${t} in ${b} stands for ${t * 10}, so its part ends in a 0: ${S(a)} × ${t * 10} = ${S(a * t * 10)}`)]
  },
}

// ---------- 1.06 Long division ----------

/** Long division, one digit brought down at a time. */
function divideLines(x: number, k: number): string[] {
  const out: string[] = []
  let left = 0, begun = false
  const ds = digits(x)
  ds.forEach((c, i) => {
    left = left * 10 + c
    const q = Math.floor(left / k)
    if (q === 0 && !begun && i < ds.length - 1) return
    out.push(q === 0 ? `Bring down the ${c}: ${k} doesn’t fit in ${left}, so write 0.` : `${begun ? `Bring down the ${c}: ` : ''}${k} fits ${q === 1 ? 'once' : q === 2 ? 'twice' : `${q} times`} in ${left}, and ${left} − ${q * k} = ${left - q * k}.`)
    begun = true
    left -= q * k
  })
  return out
}

const S106: MathGenerator = {
  id: 'ma.s1.06', v: 1, softTime: [22, 35, 55],
  when: 'Dividing step by step, and saying what is left over.',
  idea: 'Work from the left. See how many times the divisor goes in, take that much away, bring down the next digit, and repeat. If it doesn’t go in after bringing one down, write a 0 there. What is left at the end is the remainder, always smaller than the divisor.',
  gen(r, tier) {
    const [x, k] = until(() => {
      const k = tier === 3 ? r.int(12, 35) : r.int(3, 9)
      const q = tier === 1 ? r.int(12, 99) : tier === 2 ? r.int(103, 899) : r.int(21, 209)
      const rem = r.int(1, k - 1)
      return q % 10 !== 0 ? [q * k + rem, k] : null
    })
    if (r.bool()) return num(this.id, tier, { ask: 'rem', x, k }, `What is the remainder of ${S(x)} ÷ ${k}?`, x % k)
    return num(this.id, tier, { ask: 'quot', x, k }, `${S(x)} ÷ ${k} is what whole number, with ${x % k} left over?`, Math.floor(x / k))
  },
  steps(p) {
    const x = n(p, 'x'), k = n(p, 'k'), q = Math.floor(x / k), rem = x % k
    return [...divideLines(x, k).map(say), end(`${S(q)} × ${k} + ${rem} = ${S(x)}, so ${str(p, 'ask') === 'rem' ? `the remainder is ${rem}` : `it goes in ${S(q)} times`}.`, p)]
  },
  slips(p) {
    const x = n(p, 'x'), k = n(p, 'k'), q = Math.floor(x / k)
    if (str(p, 'ask') === 'rem') return [slip(q, `That’s how many times ${k} goes in. The remainder is what’s left over.`), slip(k - (x % k), `That’s how much more would make another ${k}.`)]
    const dropped = Number(String(q).replace(/0/g, ''))
    return [...(dropped !== q ? [slip(dropped, `There’s a 0 to write where ${k} doesn’t go in.`)] : []), slip(q + 1, 'That’s one too many: it would take more than there is.')]
  },
}

// ---------- 1.08 Order of operations ----------

/** Tries templates until every number on the way is a whole number within bounds. */
export function tree(make: () => Tree, ok: (v: number, on: number[]) => boolean): Tree {
  return until(() => { const t = make(), on = passing(t); return on.every(Number.isInteger) && ok(value(t), on) ? t : null })
}

const LEFT_TO_RIGHT = 'That fits working straight from left to right. × and ÷ come before + and −.'
const SAME_LEVEL = 'That does the second part first. + and − share a level, and so do × and ÷, so go from left to right.'
const NO_BRACKETS = 'That fits skipping the parentheses. What’s inside them comes first.'
/** Slips for a sum with several operations: going left to right, or ignoring the brackets. */
export function orderSlips(t: Tree): Slip[] {
  const plainRun = leftToRight(t), out: Slip[] = []
  if (hasBrackets(t)) {
    const open = openUp(t)
    if (Number.isInteger(open)) out.push(slip(open, NO_BRACKETS))
  } else if (Number.isInteger(plainRun)) out.push(slip(plainRun, LEFT_TO_RIGHT))
  // a − b + c done as a − (b + c), or a ÷ b × c as a ÷ (b × c).
  if (typeof t === 'object' && 'op' in t && typeof t.a === 'object' && 'op' in t.a && (t.op === '×' || t.op === '÷') === (t.a.op === '×' || t.a.op === '÷')) {
    const late = apply(t.a.op, value(t.a.a), apply(t.op, value(t.a.b), value(t.b)))
    if (Number.isInteger(late)) out.push(slip(late, SAME_LEVEL))
  }
  return out
}
/** The value with every bracket rubbed out, by the usual order; NaN when it isn't whole. */
function openUp(t: Tree): number {
  const nums: number[] = [], ops: string[] = []
  const flat = (x: Tree) => { if (typeof x === 'object' && 'op' in x) { flat(x.a); ops.push(x.op); flat(x.b) } else nums.push(value(x)) }
  flat(t)
  for (let i = 0; i < ops.length;) {
    if (ops[i] === '×' || ops[i] === '÷') { nums.splice(i, 2, ops[i] === '×' ? nums[i] * nums[i + 1] : nums[i] / nums[i + 1]); ops.splice(i, 1) } else i++
  }
  const v = ops.reduce((s, o, i) => (o === '+' ? s + nums[i + 1] : s - nums[i + 1]), nums[0])
  return Number.isInteger(v) ? v : NaN
}

const S108: MathGenerator = {
  id: 'ma.s1.08', v: 1, softTime: [12, 18, 25],
  when: 'Agreeing on which part of a longer calculation comes first.',
  idea: 'Parentheses first. Then × and ÷, from left to right. Then + and −, from left to right. × and ÷ share a level, and so do + and −, so within a level the one on the left goes first.',
  gen(r, tier) {
    const i = (lo: number, hi: number) => r.int(lo, hi)
    const make = (): Tree => {
      if (tier === 1) {
        const a = i(2, 12), b = i(2, 9), c = i(2, 9)
        return r.pick([op(a, '+', op(b, '×', c)), op(a * 6, '−', op(b, '×', c)), op(a, '+', op(b * c, '÷', c)), op(a + 12, '−', op(b * c, '÷', b))])
      }
      if (tier === 2) {
        const a = i(2, 12), b = i(2, 9), c = i(2, 9), e = i(2, 15)
        return r.pick([
          op(op(op(a, '+', b), '×', c), '−', e), op(e, '+', op(c, '×', op(a, '−', b))), op(op(a * b, '÷', b), '×', c),
          op(op(a * 5, '−', b), '+', c), op(op(a, '×', b), '−', op(c, '×', e)),
        ])
      }
      const a = i(2, 9), b = i(2, 9), c = i(2, 9), e = i(2, 20)
      return r.pick([
        op(op(op(a * (b + c), '÷', op(b, '+', c)), '×', e), '−', b), op(e * 4, '−', op(a, '×', op(op(b, '+', c), '−', 3))),
        op(op(e, '+', op(a * b, '÷', a)), '−', op(c, '×', 2)), op(op(a, '×', op(b, '+', c)), '÷', op(e, '−', c)),
        op(op(op(a * b * c, '÷', b), '÷', c), '+', op(e, '×', b)),
      ])
    }
    const t = tree(make, (v, on) => v > 0 && v <= 400 && on.every((x) => x >= 0 && x <= 600))
    return num(this.id, tier, { t: pack(t) }, write(t), value(t))
  },
  steps(p) { const lines = working(unpack(str(p, 't'))); return [...lines.slice(0, -1).map(say), end(lines.at(-1)!, p)] },
  slips: (p) => orderSlips(unpack(str(p, 't'))),
}

// ---------- 1.09 Factors, multiples and primes ----------

const factorPairs = (x: number): [number, number][] => Array.from({ length: Math.floor(Math.sqrt(x)) }, (_, i) => i + 1).filter((k) => x % k === 0).map((k) => [k, x / k])
const smallestFactor = (x: number): number => primes(x)[0]

const S109: MathGenerator = {
  id: 'ma.s1.09', v: 1, softTime: [15, 20, 28],
  when: 'Seeing how a number breaks into others, and which ones don’t break.',
  idea: 'Factors of a number divide it evenly, and they come in pairs: 1 × 12, 2 × 6, 3 × 4. Multiples are what you get by multiplying it. A prime number has exactly two factors, 1 and itself. 1 isn’t prime.',
  gen(r, tier) {
    const kind = r.int(0, 1)
    if (tier === 1) {
      if (kind) { const x = until(() => { const x = r.int(6, 32); return isPrime(x) ? null : x }); return num(this.id, tier, { ask: 'count', x }, `How many factors does ${x} have, counting 1 and ${x}?`, factorPairs(x).flatMap(([a, b]) => (a === b ? [a] : [a, b])).length) }
      const x = r.int(8, 50); let q = x + 1; while (!isPrime(q)) q++
      return num(this.id, tier, { ask: 'prime', x }, `What is the smallest prime number bigger than ${x}?`, q)
    }
    if (tier === 2) {
      if (kind) { const k = r.int(6, 19), x = r.pick([50, 100, 150, 200]); return num(this.id, tier, { ask: 'multiple', k, x }, `What is the smallest multiple of ${k} that is bigger than ${x}?`, (Math.floor(x / k) + 1) * k) }
      const x = until(() => { const x = r.int(33, 100); return factorPairs(x).length >= 3 ? x : null })
      return num(this.id, tier, { ask: 'count', x }, `How many factors does ${x} have, counting 1 and ${x}?`, factorPairs(x).flatMap(([a, b]) => (a === b ? [a] : [a, b])).length)
    }
    if (kind) { const x = until(() => { const x = r.int(51, 250); return isPrime(x) ? null : x }); return num(this.id, tier, { ask: 'biggest', x }, `What is the biggest factor of ${x}, not counting ${x} itself?`, x / smallestFactor(x)) }
    const lo = r.int(1, 8) * 10, hi = lo + r.int(2, 3) * 10
    return num(this.id, tier, { ask: 'between', lo, hi }, `How many prime numbers are there between ${lo} and ${hi}?`, Array.from({ length: hi - lo - 1 }, (_, i) => lo + 1 + i).filter(isPrime).length)
  },
  steps(p) {
    const ask = str(p, 'ask'), ans = p.answer.kind === 'num' ? Number(p.answer.value.n) : 0
    if (ask === 'count') {
      const pairs = factorPairs(n(p, 'x')), square = pairs.at(-1)![0] === pairs.at(-1)![1]
      return [say(`Factor pairs: ${words(pairs.map(([a, b]) => `${a} × ${b}`))}.`), end(`That’s ${ans} different factors${square ? `, since ${pairs.at(-1)![0]} counts once` : ''}.`, p)]
    }
    if (ask === 'prime') {
      const between = Array.from({ length: ans - n(p, 'x') - 1 }, (_, i) => n(p, 'x') + 1 + i)
      return [...between.map((k) => say(`${k} = ${smallestFactor(k)} × ${k / smallestFactor(k)}, so it isn’t prime.`)), end(`${ans} divides evenly by only 1 and ${ans}, so it’s prime.`, p)]
    }
    if (ask === 'multiple') { const k = n(p, 'k'); return [say(`${k} × ${ans / k - 1} = ${ans - k}, which isn’t bigger than ${n(p, 'x')}.`), end(`The next one is ${k} × ${ans / k} = ${ans}`, p)] }
    if (ask === 'biggest') { const x = n(p, 'x'); return [say(`The smallest prime that divides ${x} is ${x / ans}.`), end(`Its partner is the biggest: ${x} ÷ ${x / ans} = ${ans}`, p)] }
    const ps = Array.from({ length: n(p, 'hi') - n(p, 'lo') - 1 }, (_, i) => n(p, 'lo') + 1 + i).filter(isPrime)
    return [say(`Only odd numbers that don’t end in 5 can be prime here. Check each for 3 and 7.`), say(`The primes are ${words(ps.map(String))}.`), end(`That’s ${ps.length}.`, p)]
  },
  slips(p) {
    const ask = str(p, 'ask'), ans = p.answer.kind === 'num' ? Number(p.answer.value.n) : 0
    if (ask === 'count') return [slip(ans - 2, `1 and ${n(p, 'x')} count too.`), slip(factorPairs(n(p, 'x')).length, 'That counts the pairs. Each pair has two factors.')]
    if (ask === 'prime') return Array.from({ length: ans - n(p, 'x') - 1 }, (_, i) => n(p, 'x') + 1 + i).map((k) => slip(k, `${k} = ${smallestFactor(k)} × ${k / smallestFactor(k)}, so it isn’t prime.`))
    if (ask === 'multiple') return [slip(ans - n(p, 'k'), `That’s a multiple of ${n(p, 'k')}, but it isn’t bigger than ${n(p, 'x')}.`)]
    if (ask === 'biggest') return factorPairs(n(p, 'x')).flat().filter((k) => k < ans).map((k) => slip(k, 'That’s a factor, but not the biggest one.'))
    return []
  },
}

// ---------- 1.10 Divisibility rules ----------

const RULE: Record<number, string> = {
  2: 'its last digit is even', 3: 'its digits add to a multiple of 3', 4: 'its last two digits make a multiple of 4', 5: 'it ends in 0 or 5',
  6: 'it’s even and its digits add to a multiple of 3', 8: 'its last three digits make a multiple of 8', 9: 'its digits add to a multiple of 9',
}
const digitSum = (x: number) => digits(x).reduce((a, b) => a + b, 0)
const fill = (shown: string, k: number) => Number(shown.replace('_', String(k)))

const S110: MathGenerator = {
  id: 'ma.s1.10', v: 1, softTime: [12, 18, 24],
  when: 'Telling whether a number divides evenly without dividing it.',
  idea: 'Add the digits for 3 and 9: if the total divides, so does the number. Look at the end for 2 and 5 (last digit), 4 (last two digits) and 8 (last three). For 6, it has to pass both 2 and 3.',
  gen(r, tier) {
    if (tier === 1 && r.bool(0.35)) {
      const k = r.pick([3, 4, 9]), yes = r.bool()
      const x = until(() => { const x = r.int(110, 989); return (x % k === 0) === yes && (yes || k !== 9 || x % 3 === 0) ? x : null })
      return yesNo(this.id, tier, { ask: 'does', x, k }, `Is ${x} divisible by ${k}?`, yes)
    }
    const k = tier === 1 ? r.pick([3, 9]) : tier === 2 ? r.pick([4, 6, 9, 3]) : r.pick([6, 8, 9])
    const len = tier === 1 ? 3 : 4, at = tier === 3 && k === 9 ? r.int(1, 2) : len - 1
    const shown = until(() => {
      const ds = digits(r.int(10 ** (len - 1), 10 ** len - 1)).map(String)
      ds[at] = '_'
      return ds.join('')
    })
    const ans = until(() => [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].find((x) => fill(shown, x) % k === 0) ?? null)
    return num(this.id, tier, { ask: 'digit', shown, k }, `What is the smallest digit that makes ${shown} divisible by ${k}?`, ans)
  },
  steps(p) {
    const k = n(p, 'k')
    const rule = say(`A number divides by ${k} when ${RULE[k]}.`)
    if (str(p, 'ask') === 'does') {
      const x = n(p, 'x'), yes = x % k === 0
      const look = k === 4 ? `The last two digits make ${x % 100}` : `${digits(x).join(' + ')} = ${digitSum(x)}`
      return [rule, end(`${look}, ${yes ? 'which divides' : 'which doesn’t divide'} by ${k}, so ${yes ? 'yes' : 'no'}.`, p)]
    }
    const shown = str(p, 'shown'), ans = Number(p.answer.kind === 'num' ? p.answer.value.n : 0), x = fill(shown, ans)
    if (k === 4 || k === 8) { const tail = x % (k === 4 ? 100 : 1000); return [rule, end(`With ${ans}, the last ${k === 4 ? 'two' : 'three'} digits make ${tail}, and ${tail} ÷ ${k} = ${tail / k}. No smaller digit works.`, p)] }
    const known = shown.split('').filter((c) => c !== '_')
    const sum = known.reduce((s, c) => s + Number(c), 0)
    return [rule, say(`The digits shown add to ${sum}.`), end(`With ${ans}, ${sum} + ${ans} = ${sum + ans}${k === 6 ? ' and the number is even' : ''}. No smaller digit works.`, p)]
  },
  slips(p) {
    if (str(p, 'ask') === 'does') return []
    const shown = str(p, 'shown'), k = n(p, 'k')
    return [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].flatMap((x) => (fill(shown, x) % k === 0 ? [slip(x, 'That digit works, but a smaller one works too.')]
      : k === 6 && digitSum(fill(shown, x)) % 3 === 0 ? [slip(x, 'That passes the rule for 3, but the number is odd. 6 needs both.')]
        : k === 6 && x % 2 === 0 ? [slip(x, 'That makes it even, but the digits don’t add to a multiple of 3. 6 needs both.')] : []))
  },
}

// ---------- 1.11 Prime factorization ----------

function ladder(x: number): string[] {
  const out: string[] = []
  for (const q of primes(x).slice(0, -1)) { out.push(`${x} ÷ ${q} = ${x / q}`); x /= q }
  return out
}
const product = (xs: readonly number[]) => xs.join(' × ')

const S111: MathGenerator = {
  id: 'ma.s1.11', v: 1, softTime: [15, 22, 28],
  when: 'Writing a number as primes multiplied together.',
  idea: 'Every whole number above 1 is a product of primes in exactly one way, whatever order you split it in. Divide by the smallest prime that goes in, again and again, until what is left is prime.',
  gen(r, tier) {
    const x = until(() => {
      const x = tier === 1 ? r.int(12, 80) : tier === 2 ? r.int(60, 240) : r.int(72, 600), ps = primes(x)
      return ps.length >= (tier === 3 ? 4 : 3) && ps.at(-1)! <= 23 && (tier === 1 || new Set(ps).size > 1) ? x : null
    })
    const ps = primes(x)
    if (tier === 1) {
      const i = r.int(0, ps.length - 1), rest = ps.filter((_, k) => k !== i)
      return num(this.id, tier, { ask: 'missing', x, gone: ps[i] }, `${x} = ${product(rest)} × ?, all primes. What prime is missing?`, ps[i])
    }
    if (tier === 2) return num(this.id, tier, { ask: 'biggest', x }, `What is the biggest prime factor of ${x}?`, ps.at(-1)!)
    const often = r.pick([...new Set(ps)].filter((q) => ps.filter((y) => y === q).length > 1).concat(0))
    if (often) return num(this.id, tier, { ask: 'often', x, q: often }, `Write ${x} as a product of primes. How many times is ${often} in it?`, ps.filter((y) => y === often).length)
    return num(this.id, tier, { ask: 'all', x }, `Write ${x} as a product of primes. How many primes are in it, counting repeats?`, ps.length)
  },
  steps(p) {
    const x = n(p, 'x'), ps = primes(x), ask = str(p, 'ask'), whole = `${x} = ${product(ps)}`
    if (ask === 'missing') { const g = n(p, 'gone'); return [say(`The primes shown multiply to ${x / g}.`), end(`${x} ÷ ${x / g} = ${g}`, p)] }
    const last = ask === 'biggest' ? `The biggest is ${ps.at(-1)}.` : ask === 'often' ? `${n(p, 'q')} is there ${ps.filter((y) => y === n(p, 'q')).length} times.` : `That’s ${ps.length} primes.`
    return [...ladder(x).map(say), say(whole), end(last, p)]
  },
  slips(p) {
    const x = n(p, 'x'), ps = primes(x), ask = str(p, 'ask')
    if (ask === 'biggest') return factorPairs(x).flat().filter((k) => k > ps.at(-1)!).map((k) => slip(k, `${k} is a factor, but it isn’t prime.`))
    if (ask === 'all') return [slip(new Set(ps).size, 'That counts each prime once. Repeats count too.')]
    return ask === 'often' ? [slip(1, 'It’s in there more than once: keep dividing.')] : []
  },
}

// ---------- 1.12 Common factors and multiples ----------

/** Counting up by the bigger number until the smaller one divides too. */
function lcmLines(a: number, b: number): string {
  const big = Math.max(a, b), small = Math.min(a, b), m = lcm(a, b)
  const seen = Array.from({ length: m / big }, (_, i) => S(big * (i + 1)))
  return seen.length === 1 ? `${big} is already a multiple of ${small}.` : `Count up by ${big}: ${seen.length > 6 ? `${seen.slice(0, 4).join(', ')} and so on to ${seen.at(-1)}` : seen.join(', ')}. ${S(m)} is the first that ${small} divides.`
}

const S112: MathGenerator = {
  id: 'ma.s1.12', v: 1, softTime: [15, 22, 30],
  when: 'Simplifying fractions, and finding a denominator two fractions can share.',
  idea: 'The greatest common factor is the biggest number that divides both. The least common multiple is the smallest number both divide. Factors are never bigger than the numbers, and multiples are never smaller, which tells you which one you’re after.',
  gen(r, tier) {
    if (r.bool()) {
      const [a, b] = until(() => {
        const g = tier === 1 ? r.int(2, 9) : tier === 2 ? r.int(4, 15) : r.int(6, 24), s = r.int(2, tier === 1 ? 4 : 7), t = r.int(2, tier === 1 ? 5 : 9)
        return s !== t && gcd(s, t) === 1 && Math.max(g * s, g * t) <= [40, 90, 200][tier - 1] ? [g * s, g * t] : null
      })
      return num(this.id, tier, { ask: 'gcf', xs: [String(a), String(b)] }, `What is the greatest common factor of ${a} and ${b}?`, gcd(a, b))
    }
    const xs = until(() => {
      const top = [10, 18, 12][tier - 1], xs = Array.from({ length: tier === 3 ? 3 : 2 }, () => r.int(tier === 3 ? 4 : 3, top)), m = xs.reduce(lcm)
      return new Set(xs).size === xs.length && m <= [60, 180, 240][tier - 1] && !xs.includes(m) ? xs : null
    })
    return num(this.id, tier, { ask: 'lcm', xs: xs.map(String) }, `What is the least common multiple of ${words(xs.map(String))}?`, xs.reduce(lcm))
  },
  steps(p) {
    const xs = list(p, 'xs').map(Number)
    if (str(p, 'ask') === 'gcf') {
      const [a, b] = xs, g = gcd(a, b)
      return [say(`${a} = ${product(primes(a))}`), say(`${b} = ${product(primes(b))}`), end(`Both have ${words(primes(g).map(String))}${primes(g).length > 1 ? `, and ${product(primes(g))} = ${g}` : ', so that’s it'}.`, p)]
    }
    if (xs.length === 2) return [end(lcmLines(xs[0], xs[1]), p)]
    const two = lcm(xs[0], xs[1])
    return [say(`Take two first, ${xs[0]} and ${xs[1]}. ${lcmLines(xs[0], xs[1])}`), end(`Then ${two} and ${xs[2]}. ${lcmLines(two, xs[2])}`, p)]
  },
  slips(p) {
    const xs = list(p, 'xs').map(Number), g = xs.reduce(gcd), m = xs.reduce(lcm)
    if (str(p, 'ask') === 'gcf') return [slip(m, 'That’s their least common multiple. A factor divides them, so it can’t be bigger than they are.'), ...factorPairs(g).flat().filter((k) => k < g).map((k) => slip(k, `${k} divides both, but something bigger does too.`))]
    return [...(g > 1 ? [slip(g, 'That’s their greatest common factor. A multiple can’t be smaller than the numbers.')] : []), ...[2, 3, 4, 5, 6, 8, 10, 12].map((k) => slip(m * k, 'They all divide that, but a smaller number works too.')), slip(xs.reduce((a, b) => a * b, 1), 'Multiplying them gives a common multiple, but a smaller one works.')]
  },
}

// ---------- 1.13 Estimating ----------

const biggestPlace = (x: number) => 10 ** (digits(x).length - 1)
const S113: MathGenerator = {
  id: 'ma.s1.13', v: 1, softTime: [15, 20, 25],
  when: 'Getting close quickly, so a wrong answer looks wrong.',
  idea: 'Round each number first, then calculate with the round numbers. 487 × 21 is near 500 × 20, which is 10,000. If an exact answer lands far from the estimate, check it.',
  gen(r, tier) {
    if (tier === 1) {
      const [a, b, minus] = until(() => { const a = r.int(31, 98), b = r.int(12, 97), minus = r.bool(); return a % 10 && b % 10 && (!minus || roundTo(a, 10) - roundTo(b, 10) >= 10) ? [a, b, minus] : null })
      const x = roundTo(a, 10), y = roundTo(b, 10)
      return num(this.id, tier, { op: minus ? '−' : '+', a, b }, `Estimate ${a} ${minus ? '−' : '+'} ${b}: round each number to the nearest ten first.`, minus ? x - y : x + y)
    }
    const [a, b, o] = until(() => {
      const o = tier === 3 && r.bool(0.6) ? '÷' : '×'
      const a = o === '÷' ? r.int(1200, 9800) : r.int(112, tier === 2 ? 980 : 9800), b = r.int(12, 98)
      if (a % biggestPlace(a) === 0 || b % 10 === 0) return null
      const x = roundTo(a, biggestPlace(a)), y = roundTo(b, 10)
      return o === '×' || x % y === 0 ? [a, b, o] : null
    })
    const x = roundTo(a, biggestPlace(a)), y = roundTo(b, 10)
    return num(this.id, tier, { op: o, a, b }, `Estimate ${S(a)} ${o} ${b}: round each number to its biggest place first.`, o === '×' ? x * y : x / y)
  },
  steps(p) {
    const a = n(p, 'a'), b = n(p, 'b'), o = str(p, 'op'), pa = o === '+' || o === '−' ? 10 : biggestPlace(a), x = roundTo(a, pa), y = roundTo(b, 10)
    const v = o === '+' ? x + y : o === '−' ? x - y : o === '×' ? x * y : x / y
    return [say(`${S(a)} rounds to ${S(x)}, and ${b} rounds to ${S(y)}.`), end(`${S(x)} ${o} ${S(y)} = ${S(v)}`, p)]
  },
  slips(p) {
    const a = n(p, 'a'), b = n(p, 'b'), o = str(p, 'op')
    const exact = o === '+' ? a + b : o === '−' ? a - b : o === '×' ? a * b : a / b
    return Number.isInteger(exact) ? [slip(exact, 'That’s the exact answer. An estimate rounds first, then calculates.')] : []
  },
}

// ---------- 1.14 Number patterns ----------

const S114: MathGenerator = {
  id: 'ma.s1.14', v: 1, softTime: [12, 16, 28],
  when: 'Finding the rule in a list of numbers, then using it to look ahead.',
  idea: 'Look at the jumps between neighbors. If every jump is the same, the pattern adds. If each number is the same number of times the one before, it multiplies. To look far ahead in an adding pattern, count the jumps: the 20th number is 19 jumps from the 1st.',
  gen(r, tier) {
    const kind = tier === 1 ? 'add' : tier === 2 ? r.pick(['down', 'times', 'gap'] as const) : r.pick(['far', 'far', 'grow'] as const)
    if (kind === 'times') {
      const m = r.int(2, 5), a = r.int(1, m === 2 ? 12 : 5), xs = [0, 1, 2, 3].map((i) => a * m ** i)
      return num(this.id, tier, { kind, a, k: m }, `${xs.map((x) => S(x)).join(', ')}, … What number comes next?`, a * m ** 4)
    }
    if (kind === 'grow') {
      const a = r.int(1, 15), j = r.int(1, 6), g = r.int(1, 4), xs = [a, a + j, a + 2 * j + g, a + 3 * j + 3 * g]
      return num(this.id, tier, { kind, a, k: j, g }, `${xs.map((x) => S(x)).join(', ')}, … What number comes next?`, a + 4 * j + 6 * g)
    }
    const k = kind === 'down' ? -r.int(3, 15) : r.int(3, tier === 1 ? 12 : 19), a = kind === 'down' ? r.int(60, 200) : r.int(1, 40), xs = [0, 1, 2, 3].map((i) => a + k * i)
    if (kind === 'gap') {
      const at = r.int(1, 2), five = [0, 1, 2, 3, 4].map((i) => a + k * i)
      return num(this.id, tier, { kind, a, k, at }, `${five.map((x, i) => (i === at ? '?' : S(x))).join(', ')}. What number is missing?`, five[at])
    }
    if (kind === 'far') { const m = r.pick([10, 12, 15, 20, 25, 30, 50]); return num(this.id, tier, { kind, a, k, m }, `${xs.map((x) => S(x)).join(', ')}, … What is the ${m}th number in this pattern?`, a + k * (m - 1)) }
    return num(this.id, tier, { kind, a, k }, `${xs.map((x) => S(x)).join(', ')}, … What number comes next?`, a + 4 * k)
  },
  steps(p) {
    const kind = str(p, 'kind'), a = n(p, 'a'), k = n(p, 'k')
    if (kind === 'times') return [say(`Each number is ${k} times the one before.`), end(`${S(a * k ** 3)} × ${k} = ${S(a * k ** 4)}`, p)]
    if (kind === 'grow') { const g = n(p, 'g'), last = a + 3 * k + 3 * g; return [say(`The jumps are ${k}, ${k + g} and ${k + 2 * g}: each is ${g} more than the last.`), end(`The next jump is ${k + 3 * g}: ${last} + ${k + 3 * g} = ${last + k + 3 * g}`, p)] }
    if (kind === 'far') { const m = n(p, 'm'); return [say(`Each jump adds ${k}.`), say(`From the 1st number to the ${m}th is ${m - 1} jumps: ${m - 1} × ${k} = ${S((m - 1) * k)}`), end(`${a} + ${S((m - 1) * k)} = ${S(a + (m - 1) * k)}`, p)] }
    if (kind === 'gap') { const at = n(p, 'at'), b = a + k * (at - 1); return [say(`Each number is ${k} more than the one before.`), end(`${b} + ${k} = ${b + k}`, p)] }
    const last = a + 3 * k
    return [say(k > 0 ? `Each number is ${k} more than the one before.` : `Each number is ${-k} less than the one before.`), end(`${last} ${k > 0 ? '+' : '−'} ${Math.abs(k)} = ${last + k}`, p)]
  },
  slips(p) {
    const kind = str(p, 'kind'), a = n(p, 'a'), k = n(p, 'k')
    if (kind === 'far') { const m = n(p, 'm'); return [slip(a + k * m, `That’s ${m} jumps. The 1st number has no jump before it, so the ${m}th is ${m - 1} jumps on.`), slip(a + 4 * k, 'That’s the next number, the 5th.')] }
    if (kind === 'times') return [slip(a * k ** 3 + a * k ** 3 - a * k ** 2, 'That adds the last jump again. The jumps grow: this pattern multiplies.')]
    if (kind === 'grow') return [slip(a + 3 * k + 3 * n(p, 'g') + k + 2 * n(p, 'g'), 'That uses the last jump again, but the jumps are growing.')]
    return []
  },
}

// ---------- the story skills: their frames are in stories/ ----------

const S107 = storySkill({
  id: 'ma.s1.07', v: 1, softTime: [18, 25, 38],
  when: 'Deciding what to do with what’s left over after dividing.',
  idea: 'Divide, then go back to the story. If everyone or everything needs a place, the leftovers take one more, so round up. If only full groups count, drop them. Sometimes the leftovers are the answer themselves.',
})
const S115 = storySkill({
  id: 'ma.s1.15', v: 1, softTime: [30, 42, 55],
  when: 'Solving a problem that takes more than one step.',
  idea: 'Say what the question asks for, then what you need to know first to find it. Equal groups multiply, sharing or grouping divides, putting together adds, and comparing or taking away subtracts. Not every number in a story has to be used.',
})

export const S1: readonly MathGenerator[] = [S101, S102, S103, S104, S105, S106, S107, S108, S109, S110, S111, S112, S113, S114, S115]
