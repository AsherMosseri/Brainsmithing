// Strand 4: integers and the number system. A negative number after an
// operation is written in brackets: 4 − (−9).

import { fadd, fdiv, feq, fmul, fsub } from '../frac.ts'
import {
  D, d, dadd, dmul, dsub, end, endFraction, F, fr, frac, fraction, inside, isWhole, lcm, list, n, num, P, proper, S, say, scaled, showFrac, slip, str, until, words, type Dec, type Frac,
} from './build.ts'
import { apply, neg, op, pack, pow, unpack, value, working, write, type Op, type Tree } from './ops.ts'
import { orderSlips, tree } from './s1.ts'
import type { MathGenerator, Slip, Step } from './types.ts'

const signed = (r: { int(lo: number, hi: number): number; bool(p?: number): boolean }, lo: number, hi: number, minus = 0.5): number => r.int(lo, hi) * (r.bool(minus) ? -1 : 1)
const SIGN = 'The size is right, but the sign isn’t.'

// ---------- 4.02 Adding and subtracting ----------

/** One + or − between two integers, explained by direction. */
function addLines(a: number, o: '+' | '−', b: number): string[] {
  const out: string[] = []
  let c = b
  if (o === '−' || b < 0) {
    c = o === '−' ? -b : b
    if (o === '−' && b < 0) out.push(`Taking away a negative is adding: ${S(a)} − (${S(b)}) = ${S(a)} + ${-b}`)
    else if (o === '+' && b < 0) out.push(`Adding a negative is taking away: ${S(a)} + (${S(b)}) = ${S(a)} − ${-b}`)
  }
  const v = a + c
  out.push(`Start at ${S(a)} and go ${c < 0 ? 'down' : 'up'} ${Math.abs(c)}: ${S(a)} ${c < 0 ? '−' : '+'} ${Math.abs(c)} = ${S(v)}`)
  return out
}

const S402: MathGenerator = {
  id: 'ma.s4.02', v: 1, softTime: [8, 12, 18],
  when: 'Moving up and down past zero: temperatures, scores, money owed.',
  idea: 'Adding goes up, subtracting goes down, and it’s fine to pass 0. Taking away a negative goes up: 4 − (−9) is 4 + 9, because losing a debt leaves you with more. Adding a negative goes down.',
  gen(r, tier) {
    if (tier === 3) {
      const [a, b, c, o, q] = until(() => {
        const a = signed(r, 5, 40), b = signed(r, 3, 30), c = signed(r, 3, 30), o = r.pick(['+', '−'] as const), q = r.pick(['+', '−'] as const)
        return [a, b, c].filter((x) => x < 0).length >= 2 ? [a, b, c, o, q] : null
      }) as [number, number, number, '+' | '−', '+' | '−']
      return num(this.id, tier, { a, b, c, o, q }, `${S(a)} ${o} ${inside(S(b))} ${q} ${inside(S(c))}`, apply(q, apply(o, a, b), c))
    }
    const [a, b, o] = until(() => {
      const o = r.pick(['+', '−'] as const)
      const a = tier === 1 ? signed(r, 2, 12, 0.6) : signed(r, 3, 45), b = tier === 1 ? r.int(2, 15) : signed(r, 3, 45, 0.7), v = apply(o, a, b)
      return (tier === 1 ? a < 0 || v < 0 : a < 0 || b < 0) && v !== 0 ? [a, b, o] : null
    }) as [number, number, '+' | '−']
    return num(this.id, tier, { a, b, o }, `${S(a)} ${o} ${inside(S(b))}`, apply(o, a, b))
  },
  steps(p) {
    const a = n(p, 'a'), b = n(p, 'b'), o = str(p, 'o') as '+' | '−'
    const lines = addLines(a, o, b)
    if ('c' in p.params) lines.push(...addLines(apply(o, a, b), str(p, 'q') as '+' | '−', n(p, 'c')))
    return [...lines.slice(0, -1).map(say), end(lines.at(-1)!, p)]
  },
  slips(p) {
    const a = n(p, 'a'), b = n(p, 'b'), o = str(p, 'o') as '+' | '−', c = 'c' in p.params ? n(p, 'c') : null, q = c === null ? '+' : (str(p, 'q') as '+' | '−')
    const v = c === null ? apply(o, a, b) : apply(q, apply(o, a, b), c), out: Slip[] = []
    // A minus and a minus read as one minus.
    const read = (x: number, sign: '+' | '−', y: number) => (sign === '−' && y < 0 ? x + y : apply(sign, x, y))
    const missed = c === null ? read(a, o, b) : read(read(a, o, b), q, c)
    if (missed !== v) out.push(slip(missed, 'Two minus signs in a row make a plus: taking away a negative goes up.'))
    out.push(slip(-v, SIGN))
    if (c === null) out.push(slip(Math.abs(a) + Math.abs(b), 'That adds the sizes and drops the signs.'))
    return out
  },
}

// ---------- 4.03 Multiplying and dividing ----------

const S403: MathGenerator = {
  id: 'ma.s4.03', v: 1, softTime: [6, 9, 15],
  when: 'Getting the sign right when negatives multiply or divide.',
  idea: 'Work out the size first, then the sign. Two different signs give a negative. Two matching signs give a positive. With three or more, count the negatives: an even number of them is positive, an odd number is negative.',
  gen(r, tier) {
    if (tier === 3) {
      const xs = until(() => { const xs = [signed(r, 2, 9), signed(r, 2, 9), signed(r, 2, 9)]; return xs.filter((x) => x < 0).length >= 2 ? xs : null })
      return num(this.id, tier, { o: '×', xs: xs.map(String) }, xs.map((x, i) => (i ? inside(S(x)) : S(x))).join(' × '), xs.reduce((x, y) => x * y, 1))
    }
    const top = tier === 1 ? 9 : 12, o = r.pick(['×', '÷'] as const)
    const [a, b] = until(() => { const a = signed(r, 2, top, 0.6), b = signed(r, 2, top, 0.6); return a < 0 || b < 0 ? [a, b] : null })
    const first = o === '÷' ? a * b : a
    return num(this.id, tier, { o, xs: [String(first), String(b)] }, `${S(first)} ${o} ${inside(S(b))}`, o === '×' ? a * b : a)
  },
  steps(p) {
    const xs = list(p, 'xs').map(Number), o = str(p, 'o') as Op, minus = xs.filter((x) => x < 0).length
    const size = xs.map(Math.abs).reduce((x, y) => apply(o, x, y)), v = xs.reduce((x, y) => apply(o, x, y))
    return [
      say(`The size: ${xs.map((x) => Math.abs(x)).join(` ${o} `)} = ${size}`),
      end(`${minus === 1 ? 'One negative' : minus === 2 ? 'Two negatives' : 'Three negatives'}, so the answer is ${v < 0 ? 'negative' : 'positive'}: ${S(v)}.`, p),
    ]
  },
  slips(p) {
    const xs = list(p, 'xs').map(Number), o = str(p, 'o') as Op, v = xs.reduce((x, y) => apply(o, x, y))
    return [slip(-v, `${SIGN} Count the negatives: an even number of them makes a positive.`)]
  },
}

// ---------- 4.04 Signed fractions and decimals ----------

const S404: MathGenerator = {
  id: 'ma.s4.04', v: 1, softTime: [14, 25, 28],
  when: 'Using the same sign rules on numbers that aren’t whole.',
  idea: 'The rules for signs don’t change. Decide which way you’re going, or which sign the answer gets, then do the fraction or decimal arithmetic as usual. A minus in front of a fraction belongs to the whole fraction.',
  gen(r, tier) {
    if (tier === 1 || (tier === 3 && r.bool(0.35))) {
      const [x, y, o] = until(() => {
        const o = tier === 1 ? r.pick(['+', '−'] as const) : '×', x = scaled(signed(r, 11, 98, 0.7), 1), y = scaled(tier === 1 ? r.int(11, 98) : signed(r, 2, 9, 0.7), 1)
        const v = o === '×' ? dmul(x, y) : o === '+' ? dadd(x, y) : dsub(x, y)
        return (x.n < 0n || y.n < 0n || v.n < 0n) && v.n !== 0n && x.s === 1 && y.s === 1 ? [x, y, o] : null
      }) as [Dec, Dec, Op]
      return num(this.id, tier, { kind: 'dec', x: P(x), y: P(y), o }, `${S(x)} ${o} ${inside(S(y))}`, o === '×' ? dmul(x, y) : o === '+' ? dadd(x, y) : dsub(x, y))
    }
    const o = tier === 2 ? r.pick(['+', '−'] as const) : r.pick(['×', '÷'] as const)
    const [a, b, c, e] = until(() => {
      const [a0, b] = proper(r, 2, 10), [c0, e] = proper(r, 2, 10), a = r.bool(0.7) ? -a0 : a0, c = r.bool(0.6) ? -c0 : c0
      if ((a > 0 && c > 0) || (tier === 2 && (b === e || lcm(b, e) > 40))) return null
      const v = signedFrac(frac(a, b), o, frac(c, e))
      return v.p !== 0n && !isWhole(v) && v.q <= 60n && (tier === 2 || !feq(v, frac(1))) ? [a, b, c, e] : null
    })
    return fraction(this.id, tier, { kind: 'frac', a, b, c, d: e, o }, `${showFrac(frac(a, b))} ${o} ${inside(showFrac(frac(c, e)))}, as a fraction in lowest terms`, signedFrac(frac(a, b), o, frac(c, e)))
  },
  steps(p) {
    const o = str(p, 'o') as Op
    if (str(p, 'kind') === 'dec') {
      const x = d(p, 'x'), y = d(p, 'y'), size = (v: Dec) => (v.n < 0n ? { n: -v.n, s: v.s } : v)
      if (o === '×') { const v = dmul(x, y); return [say(`The size: ${S(size(x))} × ${S(size(y))} = ${S(size(v))}`), end(`${x.n < 0n && y.n < 0n ? 'Two negatives, so it’s positive' : 'One negative, so it’s negative'}: ${S(v)}.`, p)] }
      const up = o === '+', v = up ? dadd(x, y) : dsub(x, y)
      return [end(`Start at ${S(x)} and go ${up ? 'up' : 'down'} ${S(y)}: ${S(x)} ${o} ${S(y)} = ${S(v)}`, p)]
    }
    const [a, b, c, e] = ['a', 'b', 'c', 'd'].map((k) => n(p, k)), x = frac(a, b), y = frac(c, e)
    if (o === '+' || o === '−') {
      const m = lcm(b, e), s = (a * m) / b, t = ((o === '−' ? -c : c) * m) / e, flip = (o === '−' && c < 0) || (o === '+' && c < 0), out: Step[] = []
      const size = showFrac(frac(Math.abs(c), e)), sign = t < 0 ? '−' : '+'
      if (flip) out.push(say(`${o === '−' ? 'Taking away a negative is adding' : 'Adding a negative is taking away'}: ${showFrac(x)} ${o} (${showFrac(y)}) = ${showFrac(x)} ${sign} ${size}`))
      out.push(say(`Same bottom, ${m}: ${fr(s, m)} ${sign} ${fr(Math.abs(t), m)}.`))
      return [...out, ...endFraction(`${S(s)} ${sign} ${Math.abs(t)} = ${S(s + t)}, so it’s ${fr(s + t, m)}.`, s + t, m, p)]
    }
    const [tc, tb] = o === '×' ? [Math.abs(c), e] : [e, Math.abs(c)], top = Math.abs(a) * tc, bot = b * tb, minus = a < 0 !== c < 0
    return [
      say(`The sign: ${minus ? 'one negative, so the answer is negative' : 'two negatives, so the answer is positive'}.`),
      say(`The size: ${fr(Math.abs(a), b)} ${o} ${fr(Math.abs(c), e)}${o === '÷' ? ` = ${fr(Math.abs(a), b)} × ${fr(e, Math.abs(c))}` : ''} = ${fr(top, bot)}`),
      ...endFraction(`With its sign: ${fr(minus ? -top : top, bot)}.`, minus ? -top : top, bot, p),
    ]
  },
  slips(p) {
    const o = str(p, 'o') as Op
    const x = str(p, 'kind') === 'dec' ? F(d(p, 'x')) : frac(n(p, 'a'), n(p, 'b')), y = str(p, 'kind') === 'dec' ? F(d(p, 'y')) : frac(n(p, 'c'), n(p, 'd'))
    const v = signedFrac(x, o, y), out: Slip[] = []
    if (o === '−' && y.p < 0n) out.push(slip(fadd(x, y), 'Two minus signs in a row make a plus: taking away a negative goes up.'))
    if (o === '÷') out.push(slip(fmul(x, y), 'That multiplies without flipping. Turn the second fraction over first.'))
    if (str(p, 'kind') === 'frac' && (o === '+' || o === '−')) { const b = n(p, 'b') + n(p, 'd') * (o === '+' ? 1 : -1); if (b !== 0) out.push(slip(frac(n(p, 'a') + n(p, 'c') * (o === '+' ? 1 : -1), b), 'That works straight across. The pieces have to be the same size first.')) }
    return [...out, slip(frac(-v.p, v.q), SIGN)]
  },
}
const signedFrac = (x: Frac, o: Op, y: Frac): Frac => (o === '+' ? fadd(x, y) : o === '−' ? fsub(x, y) : o === '×' ? fmul(x, y) : fdiv(x, y))

// ---------- 4.05 Order of operations with exponents ----------

/** The tree with each power read as "times the exponent". */
const asTimes = (t: Tree): Tree => (typeof t === 'number' ? t : 'neg' in t ? { neg: asTimes(t.neg) } : 'pow' in t ? op(asTimes(t.of), '×', t.pow) : op(asTimes(t.a), t.op, asTimes(t.b)))
/** The tree with −3² read as (−3)². */
const minusInside = (t: Tree): Tree => {
  if (typeof t === 'number') return t
  if ('neg' in t) return typeof t.neg === 'object' && 'pow' in t.neg && typeof t.neg.of === 'number' ? pow(-t.neg.of, t.neg.pow) : { neg: minusInside(t.neg) }
  if ('pow' in t) return { pow: t.pow, of: minusInside(t.of) }
  return op(minusInside(t.a), t.op, minusInside(t.b))
}

const S405: MathGenerator = {
  id: 'ma.s4.05', v: 1, softTime: [12, 18, 28],
  when: 'Working out longer calculations that have powers and negatives in them.',
  idea: 'Parentheses, then powers, then × and ÷, then + and −. 3² means 3 × 3. A power belongs only to what it touches: (−3)² is (−3) × (−3) = 9, but −3² is the opposite of 3², which is −9.',
  gen(r, tier) {
    const i = (lo: number, hi: number) => r.int(lo, hi), s = (lo: number, hi: number) => signed(r, lo, hi)
    const make = (): Tree => {
      const a = i(2, 12), b = i(2, 6), c = i(2, 9)
      if (tier === 1) return r.pick([op(a, '+', pow(c)), op(pow(c), '−', a), op(b, '×', pow(i(2, 5))), op(op(b, '×', pow(i(2, 5))), '−', a), op(pow(i(2, 4), 3), '+', a)])
      if (tier === 2) return r.pick([op(pow(-c), '+', op(b, '×', a)), op(-b, '×', op(a, '−', c)), op(op(-a, '+', pow(b)), '×', i(2, 4)), op(a, '−', pow(-b)), op(op(-b, '×', c), '+', pow(i(2, 5)))])
      return r.pick([
        op(neg(pow(c)), '+', a * 2), op(pow(op(b, '−', a)), '÷', -i(2, 9)), op(op(-b, '×', pow(op(c, '−', a))), '+', s(2, 20)),
        op(op(pow(-b, 3), '÷', r.pick([2, 4, 8])), '−', -a), op(neg(pow(b)), '−', op(s(2, 6), '×', c)), op(op(a * 4, '÷', pow(2)), '×', op(-b, '+', c)),
      ])
    }
    const t = tree(make, (v, on) => Math.abs(v) <= 300 && on.every((x) => Math.abs(x) <= 600) && (tier === 1 ? v > 0 : v !== 0))
    return num(this.id, tier, { t: pack(t) }, write(t), value(t))
  },
  steps(p) { const lines = working(unpack(str(p, 't'))); return [...lines.slice(0, -1).map(say), end(lines.at(-1)!, p)] },
  slips(p) {
    const t = unpack(str(p, 't')), out: Slip[] = []
    const inner = value(minusInside(t)), times = value(asTimes(t))
    if (inner !== value(t) && Number.isInteger(inner)) out.push(slip(inner, 'That squares the minus sign too. Without parentheses, the power touches only the number, and the minus comes after.'))
    if (Number.isInteger(times)) out.push(slip(times, 'That multiplies by the small number. A power says how many times to use the number: 3² is 3 × 3.'))
    return [...out, ...orderSlips(t)]
  },
}

// ---------- 4.07 Properties ----------

const S407: MathGenerator = {
  id: 'ma.s4.07', v: 1, softTime: [12, 18, 18],
  when: 'Rearranging a calculation without changing its answer.',
  idea: 'You can add in any order and any grouping, and multiply the same way. A number outside parentheses multiplies everything inside: 6 × (40 − 3) = 240 − 18. Subtracting and dividing do depend on the order.',
  gen(r, tier) {
    if (tier === 1) {
      const kind = r.int(0, 1)
      if (kind) { const k = r.int(3, 9), a = r.int(1, 8) * 10 + r.int(1, 9), b = r.int(2, 9) * 10 - (a % 10) + (r.bool() ? 10 : 0); return num(this.id, tier, { kind: 'gather', k, a, b }, `${k} × ${a} + ${k} × ${b} = ${k} × ?. What number is missing?`, a + b) }
      const a = r.int(12, 79), b = r.int(12, 79), c = 100 - b
      return num(this.id, tier, { kind: 'group', a, b, c }, `(${a} + ${b}) + ${c} = ${a} + ?. What number is missing?`, b + c)
    }
    if (tier === 2) {
      const k = r.int(3, 9), a = r.int(2, 9) * 10, b = r.int(2, 9), o = r.pick(['+', '−'] as const)
      return num(this.id, tier, { kind: 'share', k, a, b, o }, `${k} × (${a} ${o} ${b}) = ${k * a} ${o} ?. What number is missing?`, k * b)
    }
    const kind = r.pick(['share', 'opposite', 'flip'] as const)
    if (kind === 'share') { const k = -r.int(2, 9), a = r.int(3, 12), b = r.int(2, 9); return num(this.id, tier, { kind, k, a, b, o: '−' }, `${S(k)} × (${a} − ${b}) = ${S(k * a)} + ?. What number is missing?`, -k * b) }
    if (kind === 'opposite') { const a = signed(r, 6, 95, 0.7); return num(this.id, tier, { kind, a }, `What number added to ${S(a)} makes 0?`, -a) }
    const [a, b] = until(() => { const [a, b] = proper(r, 2, 12); return a > 1 ? [a, b] : null }), minus = r.bool(0.4) ? -1 : 1
    return fraction(this.id, tier, { kind, a: a * minus, b }, `What number times ${showFrac(frac(a * minus, b))} makes 1? Give it as a fraction.`, frac(b, a * minus))
  },
  steps(p) {
    const kind = str(p, 'kind')
    if (kind === 'gather') { const [k, a, b] = ['k', 'a', 'b'].map((x) => n(p, x)); return [say(`${a} groups of ${k} and ${b} more groups of ${k}.`), end(`Together that’s ${a} + ${b} = ${a + b} groups.`, p)] }
    if (kind === 'group') { const [b, c] = ['b', 'c'].map((x) => n(p, x)); return [say('Adding can be grouped any way you like, so take the last two together.'), end(`${b} + ${c} = ${b + c}`, p)] }
    if (kind === 'share') {
      const [k, a, b] = ['k', 'a', 'b'].map((x) => n(p, x)), o = str(p, 'o')
      if (k < 0) return [say(`The ${S(k)} multiplies both parts: ${S(k)} × ${a} = ${S(k * a)}, and ${S(k)} × (−${b}) = ${-k * b}`), end(`So it’s ${S(k * a)} + ${-k * b}.`, p)]
      return [say(`The ${k} multiplies both parts: ${k} × ${a} = ${k * a}`), end(`And ${k} × ${b} = ${k * b}, so it’s ${k * a} ${o} ${k * b}.`, p)]
    }
    const a = n(p, 'a')
    if (kind === 'opposite') return [end(`The same size with the other sign: ${S(a)} + ${inside(S(-a))} = 0`, p)]
    const b = n(p, 'b'), x = frac(a, b), y = frac(b, a)
    return [say('Turn it upside down and keep the sign.'), end(`${showFrac(x)} × ${inside(showFrac(y))} = 1`, p)]
  },
  slips(p) {
    const kind = str(p, 'kind')
    if (kind === 'share') { const k = n(p, 'k'), b = n(p, 'b'); return [slip(b, `The ${S(k)} multiplies both numbers in the parentheses, not just the first.`), slip(k * b, SIGN)] }
    if (kind === 'gather') return [slip(n(p, 'a') * n(p, 'b'), 'The groups add up. They don’t multiply.')]
    if (kind === 'opposite') return [slip(frac(1, n(p, 'a')), 'That makes 1 when you multiply. This one adds to 0.'), slip(n(p, 'a'), 'Adding it to itself doubles it. Change the sign.')]
    if (kind === 'flip') return [slip(frac(-n(p, 'b'), n(p, 'a')), 'Keep the sign: a negative times a negative makes 1.'), slip(frac(-n(p, 'a'), n(p, 'b')), 'Adding that makes 0. To make 1 by multiplying, turn it upside down.')]
    return []
  },
}

// ---------- 4.08 Squares, cubes, roots ----------

const S408: MathGenerator = {
  id: 'ma.s4.08', v: 1, softTime: [8, 12, 18],
  when: 'Squares, cubes, and going back from them.',
  idea: '7² is 7 × 7, the area of a square with sides of 7. 7³ is 7 × 7 × 7, a cube’s volume. A square root undoes a square: √49 = 7. √ always means the root that isn’t negative.',
  gen(r, tier) {
    const kind = tier === 1 ? r.pick(['sq', 'root'] as const) : tier === 2 ? r.pick(['sq', 'root', 'cube', 'cuberoot'] as const) : r.pick(['minus', 'droot', 'sum', 'frac'] as const)
    if (kind === 'sq') { const k = tier === 1 ? r.int(2, 12) : r.int(11, 25); return num(this.id, tier, { kind, k }, `${k}²`, k * k) }
    if (kind === 'root') { const k = tier === 1 ? r.int(2, 12) : r.int(11, 25); return num(this.id, tier, { kind, k }, `√${k * k}`, k) }
    if (kind === 'cube') { const k = r.int(2, 10); return num(this.id, tier, { kind, k }, `${k}³`, k ** 3) }
    if (kind === 'cuberoot') { const k = r.int(2, 10); return num(this.id, tier, { kind, k }, `What is the cube root of ${S(k ** 3)}?`, k) }
    if (kind === 'minus') { const k = r.int(3, 15); return num(this.id, tier, { kind, k }, `−√${k * k}`, -k) }
    if (kind === 'droot') { const k = r.int(2, 15); return num(this.id, tier, { kind, k: P(scaled(k, 1)) }, `√${S(scaled(k * k, 2))}`, scaled(k, 1)) }
    if (kind === 'sum') { const [a, b] = until(() => { const a = r.int(2, 12), b = r.int(2, 12); return a !== b ? [a, b] : null }); return num(this.id, tier, { kind, a, b }, `√${a * a} + √${b * b}`, a + b) }
    const [a, b] = proper(r, 2, 12)
    return fraction(this.id, tier, { kind, a, b }, `The square root of ${fr(a * a, b * b)}, as a fraction in lowest terms`, frac(a, b))
  },
  steps(p) {
    const kind = str(p, 'kind')
    if (kind === 'frac') { const a = n(p, 'a'), b = n(p, 'b'); return [say(`Take the root of the top and the bottom: ${a} × ${a} = ${a * a}, and ${b} × ${b} = ${b * b}`), end(`So it’s ${fr(a, b)}.`, p)] }
    if (kind === 'sum') { const a = n(p, 'a'), b = n(p, 'b'); return [say(`Each root first: √${a * a} = ${a} and √${b * b} = ${b}`), end(`${a} + ${b} = ${a + b}`, p)] }
    if (kind === 'droot') { const k = d(p, 'k'); return [end(`${S(k)} × ${S(k)} = ${S(dmul(k, k))}, so the root is ${S(k)}.`, p)] }
    const k = n(p, 'k')
    if (kind === 'sq') return [end(`${k} × ${k} = ${k * k}`, p)]
    if (kind === 'cube') return [say(`${k} × ${k} = ${k * k}`), end(`${k * k} × ${k} = ${S(k ** 3)}`, p)]
    if (kind === 'cuberoot') return [end(`${k} × ${k} × ${k} = ${S(k ** 3)}, so the cube root is ${k}.`, p)]
    if (kind === 'minus') return [say(`${k} × ${k} = ${k * k}, so √${k * k} = ${k}`), end(`The minus in front stays: ${S(-k)}.`, p)]
    return [end(`${k} × ${k} = ${k * k}, so the root is ${k}.`, p)]
  },
  slips(p) {
    const kind = str(p, 'kind'), half = 'That’s half of it. A root multiplies by itself to give the number.'
    if (kind === 'sum') { const a = n(p, 'a'), b = n(p, 'b'), whole = Math.sqrt(a * a + b * b); return Number.isInteger(whole) ? [slip(whole, 'That adds under the root first. Take each root, then add.')] : [] }
    if (kind === 'frac') return []
    if (kind === 'droot') { const k = d(p, 'k'); return [slip({ n: k.n, s: k.s + 1 }, `Check by multiplying: ${S(k)} × ${S(k)} = ${S(dmul(k, k))}`), slip(D(Number(k.n)), 'The digits are right. The root of a number under 1 is under 1 too.')] }
    const k = n(p, 'k')
    if (kind === 'sq') return [slip(2 * k, `That’s ${k} × 2. ${k}² is ${k} × ${k}.`)]
    if (kind === 'cube') return [slip(3 * k, `That’s ${k} × 3. ${k}³ is ${k} × ${k} × ${k}.`), slip(k * k, `That’s ${k}². A cube multiplies by ${k} once more.`)]
    if (kind === 'cuberoot') return [slip(frac(k ** 3, 3), 'That divides by 3. The cube root is used three times in a multiplication.')]
    if (kind === 'minus') return [slip(k, 'The minus sign in front stays.'), slip(frac(-k * k, 2), half)]
    return [slip(frac(k * k, 2), half)]
  },
}

// ---------- 4.10 Sorting real numbers ----------

interface Kind { text: string; is: 'integer' | 'rational' | 'irrational'; why: string }

const S410: MathGenerator = {
  id: 'ma.s4.10', v: 1, softTime: [20, 25, 28],
  when: 'Knowing what kind of number you’re looking at.',
  idea: 'Integers are the whole numbers, their opposites and 0. Rational numbers can be written as one integer over another, so every decimal that ends or repeats is rational. Irrational numbers can’t: their decimals never end or repeat, like π, or the root of a number that isn’t a perfect square.',
  gen(r, tier) {
    const plain = (): Kind => {
      const w = signed(r, 1, 30), f = proper(r, 2, 9), k = r.int(2, 12), m = r.int(2, 9)
      const dec = scaled(signed(r, 11, 99), 1), rep = r.int(1, 8)
      return r.pick<Kind>([
        { text: S(w), is: 'integer', why: 'a whole number or its opposite' },
        { text: showFrac(frac(f[0] * (r.bool() ? 1 : -1), f[1])), is: 'rational', why: 'one integer over another, but not whole' },
        { text: fr(m * k, m), is: 'integer', why: `the same as ${k}` },
        ...(dec.s === 1 ? [{ text: S(dec), is: 'rational', why: 'a decimal that ends' } as Kind] : []),
        ...(tier === 1 ? [] : [
          { text: `√${k * k}`, is: 'integer', why: `the same as ${k}` } as Kind,
          { text: `0.${String(rep).repeat(3)}…`, is: 'rational', why: 'a decimal that repeats' } as Kind,
        ]),
        ...(tier === 1 ? [] : [root(r), root(r), ...(r.bool(0.3) ? [{ text: 'π', is: 'irrational', why: 'never ends or repeats' } as Kind] : [])]),
      ])
    }
    const ask = tier === 1 ? 'integers' : tier === 2 ? 'rational' : 'irrational', size = tier === 1 ? 4 : 5
    const xs = until(() => {
      const xs = Array.from({ length: size }, plain), count = xs.filter((x) => fits(x, ask)).length
      return new Set(xs.map((x) => x.text)).size === size && count > 0 && count < size ? xs : null
    })
    return num(this.id, tier, { ask, xs: xs.flatMap((x) => [x.text, x.is, x.why]) }, `How many of these are ${ask}: ${words(xs.map((x) => x.text))}?`, xs.filter((x) => fits(x, ask)).length)
  },
  steps(p) {
    const ask = str(p, 'ask'), xs = kinds(list(p, 'xs')), yes = xs.filter((x) => fits(x, ask))
    return [...xs.map((x) => say(`${x.text}: ${x.why}${fits(x, ask) ? '. Count it.' : '.'}`)), end(`That’s ${yes.length}.`, p)]
  },
  slips(p) {
    const ask = str(p, 'ask'), xs = kinds(list(p, 'xs')), count = xs.filter((x) => fits(x, ask)).length, tidyRoots = xs.filter((x) => x.text.startsWith('√') && x.is === 'integer')
    if (ask === 'integers') { const over = xs.filter((x) => x.is === 'integer' && x.text.includes('/')); return over.length ? [slip(count - over.length, `${over[0].text} is ${over[0].why}, so it counts.`)] : [] }
    return tidyRoots.length ? [slip(ask === 'rational' ? count - tidyRoots.length : count + tidyRoots.length, `${tidyRoots[0].text} is ${tidyRoots[0].why}, so it’s rational.`)] : []
  },
}
const root = (r: { int(lo: number, hi: number): number }): Kind => { const k = until(() => { const x = r.int(2, 60); return Number.isInteger(Math.sqrt(x)) ? null : x }); return { text: `√${k}`, is: 'irrational', why: `${k} isn’t a perfect square` } }
const fits = (x: Kind, ask: string) => (ask === 'integers' ? x.is === 'integer' : ask === 'rational' ? x.is !== 'irrational' : x.is === 'irrational')
const kinds = (xs: string[]): Kind[] => Array.from({ length: xs.length / 3 }, (_, i) => ({ text: xs[3 * i], is: xs[3 * i + 1] as Kind['is'], why: xs[3 * i + 2] }))

export const S4: readonly MathGenerator[] = [S402, S403, S404, S405, S407, S408, S410]
