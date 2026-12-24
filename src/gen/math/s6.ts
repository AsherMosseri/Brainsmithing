// Strand 6: exponents and radicals. Answers are numbers, single terms with
// their powers gathered, square roots at their simplest, or numbers in
// scientific notation.

import { fadd, fmul, plainFrac } from '../frac.ts'
import { algebra, end, F, frac, fraction, gcd, isWhole, mistake, n, num, S, say, scaled, shift, slip, str, until, type Frac } from './build.ts'
import { br, eq, m, N, neg, pow, sum, term } from './alg/write.ts'
import { signed } from './s5.ts'
import type { MathGenerator, Mistake, Slip, Step } from './types.ts'

/** A letter to any power: "x", "x^5", "x^(−3)", "x^(2/3)"; nothing for a power of 0. */
const to = (v: string, e: number | Frac): string => {
  const f = F(e)
  return f.p === 0n ? '' : f.p === f.q ? v : f.q === 1n && f.p > 0n ? `${v}^${f.p}` : `${v}^(${plainFrac(f).replace('-', '−')})`
}
/** A number times powers, everything with a negative exponent under a bar: 3x^2/y. */
function single(c: Frac, xs: readonly (readonly [string, number | Frac])[]): string {
  const up = xs.map(([v, e]) => (F(e).p > 0n ? to(v, e) : '')).join(''), down = xs.map(([v, e]) => (F(e).p < 0n ? to(v, fmul(F(e), frac(-1))) : '')).join('')
  const top = up ? term(frac(c.p), up) : N(frac(c.p)), under = `${c.q === 1n ? '' : c.q}${down}`
  return under ? `${/^[\w−]+$/.test(top) && top.length === 1 ? top : br(top)}/${/^\w$/.test(under) || /^\d+$/.test(under) || /^\w\^\d+$/.test(under) ? under : br(under)}` : top
}
const repeat = (b: number, k: number): string => Array.from({ length: k }, () => neg(b)).join(' × ')
/** "5 + 3 = 8" for exponents that may be fractions or negative. */
const adding = (a: number | Frac, b: number | Frac): string => { const x = F(a), y = F(b); return `${N(x)} ${y.p < 0n ? '−' : '+'} ${N(y.p < 0n ? fmul(y, frac(-1)) : y)} = ${N(fadd(x, y))}` }
const taking = (a: number | Frac, b: number | Frac): string => `${N(F(a))} − ${neg(F(b))} = ${N(fadd(F(a), fmul(F(b), frac(-1))))}`
const timesing = (a: number | Frac, b: number | Frac): string => `${N(F(a))} × ${neg(F(b))} = ${N(fmul(F(a), F(b)))}`

// ---------- 6.01 Exponents and powers of 10 ----------

const S601: MathGenerator = {
  id: 'ma.s6.01', v: 1, softTime: [8, 14, 24],
  when: 'Reading a number written as a power, and shortcuts for tens.',
  idea: 'The small raised number says how many times to use the big one: `2^5` is 2 × 2 × 2 × 2 × 2 = 32, not 2 × 5. With 10 it counts the zeros: `10^4` is 10,000. So `3.2 × 10^4` moves the point 4 places right.',
  gen(r, tier) {
    const ask = (e: string) => `What is ${m(e)}?`
    if (tier === 1) { const [b, k] = until(() => { const b = r.int(2, 10), k = r.int(3, 9); return b ** k <= 1000 || (b === 10 && k <= 6) ? [b, k] : null }); return num(this.id, tier, { kind: 'pow', b, k }, ask(`${b}^${k}`), b ** k) }
    const kind = tier === 2 ? r.pick(['ten', 'ten', 'minus']) : r.pick(['tens', 'mix'])
    if (kind === 'ten') { const a = r.int(11, 99), k = r.int(2, 6); return num(this.id, tier, { kind, a, k }, ask(`${S(scaled(a, 1))} × 10^${k}`), a * 10 ** (k - 1)) }
    if (kind === 'minus') { const [b, k] = until(() => { const b = -r.int(2, 10), k = r.int(3, 6); return Math.abs(b ** k) <= 1000 || b === -10 ? [b, k] : null }); return num(this.id, tier, { kind: 'pow', b, k }, ask(`(${N(b)})^${k}`), b ** k) }
    if (kind === 'tens') { const [a, b, j, k] = [r.int(2, 9), r.int(2, 9), r.int(4, 6), r.int(2, 3)]; return num(this.id, tier, { kind, a, b, j, k }, ask(`${a} × 10^${j} + ${b} × 10^${k}`), a * 10 ** j + b * 10 ** k) }
    const [b, k, c, j] = until(() => { const b = -r.int(2, 5), k = r.int(3, 4), c = r.int(2, 6), j = r.int(2, 5); return c ** j <= 700 && b ** k !== c ** j ? [b, k, c, j] : null })
    return num(this.id, tier, { kind, b, k, c, j }, ask(`(${N(b)})^${k} − ${c}^${j}`), b ** k - c ** j)
  },
  steps(p) {
    const kind = str(p, 'kind')
    if (kind === 'pow') { const b = n(p, 'b'), k = n(p, 'k'); return [say(`That’s ${k} of ${S(b)} multiplied together.`), ...(b < 0 ? [say(`${k} negatives: ${k % 2 ? 'an odd number, so the answer is negative' : 'an even number, so the answer is positive'}.`)] : []), end(`${repeat(b, k)} = ${S(b ** k)}`, p)] }
    if (kind === 'ten') { const a = scaled(n(p, 'a'), 1), k = n(p, 'k'); return [say(`${m(`10^${k}`)} is 1 with ${k} zeros: ${S(10 ** k)}.`), end(`Move the point ${k} places right: ${S(a)} × ${S(10 ** k)} = ${S(shift(a, k))}`, p)] }
    if (kind === 'tens') { const [a, b, j, k] = ['a', 'b', 'j', 'k'].map((x) => n(p, x)), x = a * 10 ** j, y = b * 10 ** k; return [say(`${a} with ${j} zeros: ${S(x)}`), say(`${b} with ${k} zeros: ${S(y)}`), end(`${S(x)} + ${S(y)} = ${S(x + y)}`, p)] }
    const [b, k, c, j] = ['b', 'k', 'c', 'j'].map((x) => n(p, x)), x = b ** k, y = c ** j
    return [say(`${repeat(b, k)} = ${S(x)}`), say(`${repeat(c, j)} = ${S(y)}`), end(`${S(x)} − ${S(y)} = ${S(x - y)}`, p)]
  },
  slips(p) {
    const kind = str(p, 'kind'), times = 'That multiplies by the small number. It says how many times to use the big one: 2³ is 2 × 2 × 2.'
    if (kind === 'pow') { const b = n(p, 'b'), k = n(p, 'k'); return [slip(b * k, times), slip(-(b ** k), 'The size is right. Count the negatives for the sign: an even number of them makes a positive.'), slip(b ** (k - 1), 'That’s one too few. The small number counts every one of them.')] }
    if (kind === 'ten') { const a = scaled(n(p, 'a'), 1), k = n(p, 'k'); return [slip(shift(a, k + 1), 'That’s a zero too many. One of the places moved is past the digit after the point.'), slip(shift(a, k - 1), 'That’s a zero too few. Count the places the point moves.')] }
    if (kind === 'tens') { const [a, b, j, k] = ['a', 'b', 'j', 'k'].map((x) => n(p, x)); return [slip((a + b) * 10 ** j, 'The two parts are different sizes. Write each one out before adding.'), slip((a + b) * 10 ** (j + k), 'The powers don’t add here. Write each part out, then add.'), slip(a * 10 ** (j - 1) + b * 10 ** k, 'The first part is a zero short.')] }
    const [b, k, c, j] = ['b', 'k', 'c', 'j'].map((x) => n(p, x))
    return [slip(-(Math.abs(b) ** k) - c ** j, 'Check the first sign: an even number of negatives makes a positive, an odd number a negative.'), slip(Math.abs(b) ** k - c ** j, 'Check the first sign: an odd number of negatives makes a negative.'), slip(b * k - c * j, times)]
  },
}

// ---------- 6.02 Product, quotient and power rules ----------

const RULE = { add: 'The same letter multiplied: the exponents add.', take: 'The same letter divided: the exponents subtract.', times: 'A power of a power: the exponents multiply.' }
const S602: MathGenerator = {
  id: 'ma.s6.02', v: 1, softTime: [8, 14, 25],
  when: 'Shortening products and powers of the same letter.',
  idea: 'An exponent counts copies. `x^3 · x^2` is 3 copies then 2 more, so `x^5`: multiplying adds exponents. Dividing takes copies away, so exponents subtract. `(x^3)^2` is two lots of 3 copies, so `x^6`: a power of a power multiplies.',
  gen(r, tier) {
    const ask = (e: string) => `Simplify ${m(e)}.`
    if (tier === 1) {
      const kind = r.pick(['mul', 'mul', 'div', 'base']), a = r.int(2, 9), b = r.int(2, 9)
      if (kind === 'base') { const g = r.int(2, 9); return algebra(this.id, tier, { kind, a, b, g }, `Write ${m(`${g}^${a} × ${g}^${b}`)} as one power.`, `${g}^${a + b}`, 'base') }
      return kind === 'mul' ? algebra(this.id, tier, { kind, a, b }, ask(`x^${a} · x^${b}`), `x^${a + b}`, 'power') : algebra(this.id, tier, { kind, a: a + b, b }, ask(`x^${a + b}/x^${b}`), pow('x', a), 'power')
    }
    if (tier === 2) {
      const kind = r.pick(['pp', 'kp', 'kk', 'mix']), a = r.int(2, 6), b = r.int(2, 5)
      if (kind === 'pp') return algebra(this.id, tier, { kind, a, b }, ask(`(x^${a})^${b}`), `x^${a * b}`, 'power')
      if (kind === 'kp') { const [k, e] = until(() => { const k = signed(r, 2, 5, 0.3), e = r.int(2, 4); return Math.abs(k ** e) <= 256 ? [k, e] : null }); return algebra(this.id, tier, { kind, k, a, b: e }, ask(`(${term(k, `x^${a}`)})^${e}`), term(k ** e, `x^${a * e}`), 'power') }
      if (kind === 'kk') { const k = signed(r, 2, 9, 0.3), j = r.int(2, 9); return algebra(this.id, tier, { kind, k, j, a, b }, ask(`${term(k, `x^${a}`)} · ${term(j, `x^${b}`)}`), term(k * j, `x^${a + b}`), 'power') }
      const c = r.int(1, a + b - 1)
      return algebra(this.id, tier, { kind, a, b, c }, ask(`(x^${a} · x^${b})/${pow('x', c)}`), pow('x', a + b - c), 'power')
    }
    const kind = r.pick(['two', 'over']), [a, b, c, d] = [r.int(1, 4), r.int(1, 4), r.int(1, 5), r.int(1, 5)]
    if (kind === 'two') { const k = r.int(2, 5), e = r.int(2, k > 3 ? 2 : 3), j = r.int(2, 5); return algebra(this.id, tier, { kind, k, e, j, a, b, c, d }, ask(`${br(`${k}${pow('x', a)}${pow('y', b)}`)}^${e} · ${j}${pow('x', c)}${pow('y', d)}`), `${k ** e * j}${pow('x', a * e + c)}${pow('y', b * e + d)}`, 'power', 'xy') }
    const j = r.int(2, 6), k = j * r.int(2, 7)
    return algebra(this.id, tier, { kind, k, j, a: a + c, b: b + d, c, d }, ask(`(${k}${pow('x', a + c)}${pow('y', b + d)})/(${j}${pow('x', c)}${pow('y', d)})`), `${k / j}${pow('x', a)}${pow('y', b)}`, 'power', 'xy')
  },
  steps(p) {
    const kind = str(p, 'kind'), g = (k: string) => n(p, k), a = g('a'), b = g('b')
    if (kind === 'mul') return [say(RULE.add), say(adding(a, b)), end(`So it’s ${m(`x^${a + b}`)}.`, p)]
    if (kind === 'base') { const q = g('g'); return [say(`The same number multiplied: it stays ${q}, and the exponents add.`), say(adding(a, b)), end(`So it’s ${m(`${q}^${a + b}`)}.`, p)] }
    if (kind === 'div') return [say(RULE.take), say(taking(a, b)), end(`So it’s ${m(pow('x', a - b))}.`, p)]
    if (kind === 'pp') return [say(RULE.times), say(timesing(a, b)), end(`So it’s ${m(`x^${a * b}`)}.`, p)]
    if (kind === 'kp') { const k = g('k'); return [say(`The power goes to every part inside: ${eq(`${neg(k)}^${b}`, N(k ** b))}`), say(`${RULE.times} ${timesing(a, b)}`), end(`Together: ${m(term(k ** b, `x^${a * b}`))}`, p)] }
    if (kind === 'kk') { const k = g('k'), j = g('j'); return [say(`Multiply the numbers: ${S(k)} × ${j} = ${S(k * j)}`), say(`${RULE.add} ${adding(a, b)}`), end(`Together: ${m(term(k * j, `x^${a + b}`))}`, p)] }
    if (kind === 'mix') { const c = g('c'); return [say(`On top the exponents add: ${eq(`x^${a} · x^${b}`, `x^${a + b}`)}`), say(`Then dividing subtracts: ${taking(a + b, c)}`), end(`So it’s ${m(pow('x', a + b - c))}.`, p)] }
    const [c, d, k, j] = ['c', 'd', 'k', 'j'].map(g)
    if (kind === 'two') { const e = g('e'), inner = `${k ** e}${pow('x', a * e)}${pow('y', b * e)}`; return [say(`The power goes to every part inside: ${eq(`${br(`${k}${pow('x', a)}${pow('y', b)}`)}^${e}`, inner)}`), say(`Multiply the numbers: ${k ** e} × ${j} = ${k ** e * j}`), end(`Add the exponents, letter by letter: ${m(`${k ** e * j}${pow('x', a * e + c)}${pow('y', b * e + d)}`)}`, p)] }
    return [say(`Divide the numbers: ${k} ÷ ${j} = ${k / j}`), say(`For ${m('x')}, subtract the exponents: ${taking(a, c)}`), say(`For ${m('y')} too: ${taking(b, d)}`), end(`Together: ${m(`${k / j}${pow('x', a - c)}${pow('y', b - d)}`)}`, p)]
  },
  mistakes(p) {
    const kind = str(p, 'kind'), g = (k: string) => n(p, k), a = g('a'), b = g('b')
    const mult = 'That multiplies the exponents. When powers of the same letter are multiplied, they add.', add = 'That adds the exponents. A power of a power multiplies them.'
    if (kind === 'mul') return [mistake(`x^${a * b}`, mult), mistake(`2x^${a + b}`, 'The exponent is right. There’s no 2: these are multiplied, not added.')]
    if (kind === 'base') { const q = g('g'); return [mistake(`${q}^${a * b}`, mult), mistake(`${q * q}^${a + b}`, `The exponent is right, but the ${q} stays ${q}: the exponent counts how many there are.`)] }
    if (kind === 'div') return [...(a % b ? [] : [mistake(pow('x', a / b), 'That divides the exponents. When powers are divided, they subtract.')]), mistake(`x^${a + b}`, 'That adds the exponents. Dividing takes copies away.')]
    if (kind === 'pp') return [mistake(`x^${a + b}`, add), mistake(`x^${a ** b}`, 'That raises one exponent to the other. A power of a power multiplies them.')]
    if (kind === 'kp') { const k = g('k'); return [mistake(term(k, `x^${a * b}`), 'The number in front gets the power too.'), mistake(term(k * b, `x^${a * b}`), 'The number in front gets the power: multiply it by itself, not by the exponent.'), mistake(term(k ** b, `x^${a + b}`), add), mistake(term(-(k ** b), `x^${a * b}`), 'The size is right. Count the negatives for the sign.')] }
    if (kind === 'kk') { const k = g('k'), j = g('j'); return [mistake(term(k * j, `x^${a * b}`), mult), mistake(term(k + j, `x^${a + b}`), 'The exponent is right, but the numbers in front multiply.')] }
    if (kind === 'mix') { const c = g('c'); return [mistake(pow('x', a * b - c), mult), mistake(`x^${a + b + c}`, 'The bottom’s exponent subtracts, because it divides.')] }
    const [c, d, k, j] = ['c', 'd', 'k', 'j'].map(g)
    if (kind === 'two') { const e = g('e'); return [mistake(`${k * j}${pow('x', a * e + c)}${pow('y', b * e + d)}`, 'The number inside the parentheses gets the power too.'), mistake(`${k ** e * j}${pow('x', a + e + c)}${pow('y', b + e + d)}`, add), mistake(`${k * e * j}${pow('x', a * e + c)}${pow('y', b * e + d)}`, 'The number inside gets the power: multiply it by itself, not by the exponent.')] }
    return [mistake(`${k - j}${pow('x', a - c)}${pow('y', b - d)}`, 'The letters are right, but the numbers divide.'), mistake(`${k / j}${pow('x', a + c)}${pow('y', b + d)}`, 'That adds the exponents. Dividing takes copies away.')]
  },
}

// ---------- 6.03 Zero and negative exponents ----------

const S603: MathGenerator = {
  id: 'ma.s6.03', v: 1, softTime: [10, 14, 28],
  when: 'Making sense of an exponent below 1.',
  idea: 'Each step down in the exponent divides by the base: `2^2 = 4`, `2^1 = 2`, `2^0 = 1`, then `2^(−1) = 1/2`. So a negative exponent means one over the positive power, and it never makes the number negative. Moving a power across the fraction bar flips its sign.',
  gen(r, tier) {
    if (tier === 1) { const [b, k] = until(() => { const b = r.int(2, 12), k = r.int(1, 4); return b ** k <= 625 ? [b, k] : null }); return fraction(this.id, tier, { kind: 'num', b, k }, `Write ${m(`${b}^(−${k})`)} as a fraction.`, frac(1, b ** k)) }
    const ask = (e: string) => `Write ${m(e)} with positive exponents only.`
    if (tier === 2) {
      const kind = r.pick(['front', 'mul', 'pp', 'div']), a = r.int(2, 6), b = r.int(2, 7)
      if (kind === 'front') { const k = r.int(2, 9); return algebra(this.id, tier, { kind, k, b }, ask(`${k}x^(−${b})`), `${k}/x^${b}`, 'power') }
      if (kind === 'pp') { const c = r.int(2, 4); return algebra(this.id, tier, { kind, b, c }, ask(`(x^(−${b}))^${c}`), `1/x^${b * c}`, 'power') }
      const [x, y] = kind === 'mul' ? [a, -(a + b)] : [a, a + b]
      return algebra(this.id, tier, { kind, a: x, b: y }, kind === 'mul' ? ask(`x^${x} · x^(−${-y})`) : ask(`x^${x}/x^${y}`), `1/${pow('x', b)}`, 'power')
    }
    const kind = r.pick(['flip', 'two', 'over', 'over'])
    if (kind === 'flip') { const [a, b, k] = until(() => { const a = r.int(2, 9), b = r.int(2, 9), k = r.int(1, 3); return gcd(a, b) === 1 && Math.max(a, b) ** k <= 512 ? [a, b, k] : null }); return fraction(this.id, tier, { kind, a, b, k }, `Write ${m(`(${a}/${b})^(−${k})`)} as a fraction in lowest terms.`, frac(b ** k, a ** k)) }
    if (kind === 'two') { const [a, b, e] = [r.int(1, 5), r.int(1, 5), r.int(2, 4)]; return algebra(this.id, tier, { kind, a, b, e }, ask(`(${to('x', -a)}${pow('y', b)})^${e}`), single(frac(1), [['x', -a * e], ['y', b * e]]), 'power', 'xy') }
    const [k, j, a, b, c, d] = until(() => { const j = r.int(2, 6), k = j * r.int(2, 6), a = signed(r, 1, 5, 0.7), b = signed(r, 1, 5), c = signed(r, 1, 4, 0.4), d = signed(r, 1, 5, 0.3); return a !== c && b !== d && (a - c < 0 || b - d < 0) && (a < 0 || b < 0) ? [k, j, a, b, c, d] : null })
    return algebra(this.id, tier, { kind, k, j, a, b, c, d }, ask(`(${k}${to('x', a)}${to('y', b)})/(${j}${to('x', c)}${to('y', d)})`), single(frac(k / j), [['x', a - c], ['y', b - d]]), 'power', 'xy')
  },
  steps(p) {
    const kind = str(p, 'kind'), g = (k: string) => n(p, k)
    if (kind === 'num') { const b = g('b'), k = g('k'); return [say(`The minus means one over: ${eq(`${b}^(−${k})`, `1/${b}^${k}`)}`), end(k === 1 ? `So it’s 1/${b}.` : `${repeat(b, k)} = ${b ** k}, so it’s 1/${b ** k}.`, p)] }
    if (kind === 'front') { const k = g('k'), b = g('b'); return [say(`The exponent belongs only to ${m('x')}, so only ${m('x')} moves: ${eq(`x^(−${b})`, `1/x^${b}`)}`), end(`The ${k} stays on top: ${m(`${k}/x^${b}`)}`, p)] }
    if (kind === 'pp') { const b = g('b'), c = g('c'); return [say(`${RULE.times} ${timesing(-b, c)}`), end(`One over the positive power: ${eq(`x^(−${b * c})`, `1/x^${b * c}`)}`, p)] }
    if (kind === 'mul' || kind === 'div') { const a = g('a'), b = g('b'), e = kind === 'mul' ? a + b : a - b; return [say(`${kind === 'mul' ? `${RULE.add} ${adding(a, b)}` : `${RULE.take} ${taking(a, b)}`}`), end(`One over the positive power: ${eq(to('x', e), `1/${pow('x', -e)}`)}`, p)] }
    if (kind === 'flip') { const [a, b, k] = ['a', 'b', 'k'].map(g); return [say(`A negative exponent turns the fraction over: ${eq(`(${a}/${b})^(−${k})`, `(${b}/${a})^${k}`)}`), end(`${b ** k} on top, ${a ** k} on the bottom: ${b ** k}/${a ** k}`, p)] }
    if (kind === 'two') { const [a, b, e] = ['a', 'b', 'e'].map(g); return [say(`The power multiplies both exponents: ${eq(`(${to('x', -a)}${pow('y', b)})^${e}`, `${to('x', -a * e)}${pow('y', b * e)}`)}`), end(`The negative one moves to the bottom: ${m(single(frac(1), [['x', -a * e], ['y', b * e]]))}`, p)] }
    const [k, j, a, b, c, d] = ['k', 'j', 'a', 'b', 'c', 'd'].map(g)
    return [say(`Divide the numbers: ${k} ÷ ${j} = ${k / j}`), say(`Subtract the exponents. For ${m('x')}: ${taking(a, c)}`), say(`For ${m('y')}: ${taking(b, d)}`), end(`Anything with a negative exponent goes on the bottom: ${m(single(frac(k / j), [['x', a - c], ['y', b - d]]))}`, p)]
  },
  slips(p) {
    const minus = 'A negative exponent doesn’t make the number negative. It means one over.'
    if (str(p, 'kind') === 'num') { const b = n(p, 'b'), k = n(p, 'k'); return [slip(-(b ** k), minus), slip(frac(-1, b ** k), minus), slip(frac(1, b * k), 'That multiplies by the exponent. Multiply the number by itself that many times.')] }
    if (str(p, 'kind') === 'flip') { const [a, b, k] = ['a', 'b', 'k'].map((x) => n(p, x)); return [slip(frac(a ** k, b ** k), 'The minus sign turns the fraction over first.'), slip(frac(-(a ** k), b ** k), minus), slip(frac(b * k, a * k), 'That multiplies by the exponent. Multiply the fraction by itself.')] }
    return []
  },
  mistakes(p) {
    const kind = str(p, 'kind'), g = (k: string) => n(p, k), minus = 'A negative exponent doesn’t make the term negative. It means one over.'
    if (kind === 'front') { const k = g('k'), b = g('b'); return [mistake(`1/(${k}x^${b})`, `The exponent belongs only to ${m('x')}, so the ${k} stays on top.`), mistake(`−${k}x^${b}`, minus)] }
    if (kind === 'pp') { const b = g('b'), c = g('c'); return [mistake(`x^${b * c}`, 'The sign of the exponent got lost: it’s one over.'), mistake(`−x^${b * c}`, minus), mistake(to('x', c - b) || '1', 'That adds the exponents. A power of a power multiplies them.')] }
    if (kind === 'mul' || kind === 'div') { const a = g('a'), b = g('b'), e = kind === 'mul' ? a + b : a - b; return [mistake(pow('x', -e), 'Check which side has more copies: they’re left on the bottom.'), mistake(`−${pow('x', -e)}`, minus), mistake(pow('x', a + Math.abs(b)), 'That adds the sizes. Mind the signs of the exponents.')] }
    if (kind === 'two') { const [a, b, e] = ['a', 'b', 'e'].map(g); return [mistake(`${pow('x', a * e)}${pow('y', b * e)}`, `The exponent of ${m('x')} is negative, so it goes on the bottom.`), mistake(single(frac(1), [['x', -a * e], ['y', b]]), 'The power goes to both letters.')] }
    if (kind !== 'over') return []
    const [k, j, a, b, c, d] = ['k', 'j', 'a', 'b', 'c', 'd'].map(g)
    return [mistake(single(frac(k / j), [['x', a + c], ['y', b + d]]), 'That adds the exponents. Dividing subtracts them, signs included.'), mistake(single(frac(k / j), [['x', c - a], ['y', d - b]]), 'That’s upside down: subtract the bottom’s exponents from the top’s.'), mistake(single(frac(k / j), [['x', a - Math.abs(c)], ['y', b - Math.abs(d)]]), 'Watch for taking away a negative: it adds.')]
  },
}

// ---------- 6.04 Scientific notation ----------

const ten = (e: number): string => `10^${e < 0 ? `(${N(e)})` : e}`
const S604: MathGenerator = {
  id: 'ma.s6.04', v: 1, softTime: [12, 18, 30],
  when: 'Writing very big and very small numbers without a string of zeros.',
  idea: 'Move the point until one digit is in front of it, and count the places. 45,000 is 4.5 with the point 4 places further right, so `4.5 × 10^4`. A number smaller than 1 gets a negative exponent: 0.0032 is `3.2 × 10^(−3)`.',
  gen(r, tier) {
    const lead = (hi = 99): number => until(() => { const a = r.int(11, hi); return a % 10 ? a : null })
    if (tier === 3) {
      const [a, b, j, k, o] = until(() => { const a = r.int(2, 9), b = r.int(2, 9), j = signed(r, 2, 8, 0.3), k = signed(r, 2, 8), o = r.pick(['×', '÷'] as const); const e = o === '×' ? j + k + (a * b >= 10 ? 1 : 0) : j - k; return (o === '×' ? a * b % 10 !== 0 : a % b === 0 && a !== b) && Math.abs(e) > 1 && Math.abs(e) < 15 ? [a, b, j, k, o] : null }) as [number, number, number, number, '×' | '÷']
      const c = o === '×' ? a * b : a / b, e = o === '×' ? j + k : j - k
      const q = o === '×' ? `(${a} × ${ten(j)})(${b} × ${ten(k)})` : `(${a} × ${ten(j)})/(${b} × ${ten(k)})`
      return algebra(this.id, tier, { kind: 'calc', a, b, j, k, o }, `Write ${m(q)} in scientific notation.`, c >= 10 ? `${S(scaled(c, 1))} × ${ten(e + 1)}` : `${c} × ${ten(e)}`, 'scientific')
    }
    if (tier === 2 && r.bool(0.4)) { const a = lead(), e = r.bool() ? r.int(3, 6) : -r.int(1, 3), v = shift(scaled(a, 1), e); return num(this.id, tier, { kind: 'out', a, e }, `Write ${m(`${S(scaled(a, 1))} × ${ten(e)}`)} ${e < 0 ? 'as a decimal' : 'as an ordinary number'}.`, v) }
    const a = tier === 1 ? (r.bool(0.7) ? lead() : r.int(2, 9) * 10) : lead(), e = tier === 1 ? r.int(3, 7) : r.bool(0.75) ? -r.int(2, 6) : r.int(5, 8), v = shift(scaled(a, 1), e)
    return algebra(this.id, tier, { kind: 'in', a, e }, `Write ${S(v)} in scientific notation.`, `${S(scaled(a, 1))} × ${ten(e)}`, 'scientific')
  },
  steps(p) {
    const kind = str(p, 'kind')
    if (kind === 'calc') {
      const [a, b, j, k] = ['a', 'b', 'j', 'k'].map((x) => n(p, x)), o = str(p, 'o'), c = o === '×' ? a * b : a / b, e = o === '×' ? j + k : j - k
      const lines = [say(`The numbers in front: ${a} ${o} ${b} = ${c}`), say(`The powers of 10: ${o === '×' ? `add the exponents, ${adding(j, k)}` : `subtract the exponents, ${taking(j, k)}`}`)]
      return c < 10 ? [...lines, end(`Together: ${m(`${c} × ${ten(e)}`)}`, p)] : [...lines, end(`${c} is too big to go in front. It’s ${S(scaled(c, 1))} × 10, so the exponent goes up by 1: ${m(`${S(scaled(c, 1))} × ${ten(e + 1)}`)}`, p)]
    }
    const a = scaled(n(p, 'a'), 1), e = n(p, 'e'), v = shift(a, e), places = `${Math.abs(e)} place${Math.abs(e) === 1 ? '' : 's'}`
    if (kind === 'out') return [say(`The exponent is ${S(e)}, so the point moves ${places} ${e < 0 ? 'left, and the number gets smaller' : 'right, and the number gets bigger'}.`), end(`${S(a)} becomes ${S(v)}.`, p)]
    return [say(`Put the point after the first digit that isn’t 0: ${S(a)}`), say(`From there back to ${S(v)}, the point moves ${places} ${e < 0 ? 'left, so the exponent is negative' : 'right'}.`), end(`So it’s ${m(`${S(a)} × ${ten(e)}`)}.`, p)]
  },
  slips(p) {
    if (str(p, 'kind') !== 'out') return []
    const a = scaled(n(p, 'a'), 1), e = n(p, 'e')
    return [slip(shift(a, -e), 'The point went the wrong way: a negative exponent makes the number smaller.'), slip(shift(a, e - 1), 'The point is one place out. Count the places again from where it starts.'), slip(shift(a, e + 1), 'The point is one place out. Count the places again from where it starts.')]
  },
  mistakes(p) {
    const kind = str(p, 'kind')
    if (kind === 'calc') {
      const [a, b, j, k] = ['a', 'b', 'j', 'k'].map((x) => n(p, x)), o = str(p, 'o'), c = o === '×' ? a * b : a / b, e = o === '×' ? j + k : j - k, front = c >= 10 ? S(scaled(c, 1)) : String(c)
      return [...(c >= 10 ? [mistake(`${front} × ${ten(e)}`, `Moving the point in ${c} changes the exponent too: it goes up by 1.`), mistake(`${front} × ${ten(e - 1)}`, `${c} is ${front} × 10, so the exponent goes up, not down.`)] : []), mistake(`${front} × ${ten(o === '×' ? j * k : j + k)}`, o === '×' ? 'That multiplies the exponents. Multiplying powers of 10 adds them.' : 'That adds the exponents. Dividing subtracts them.')]
    }
    if (kind === 'out') return []
    const a = S(scaled(n(p, 'a'), 1)), e = n(p, 'e')
    return [mistake(`${a} × ${ten(-e)}`, e < 0 ? 'A number smaller than 1 has a negative exponent.' : 'A number bigger than 10 has a positive exponent.'), mistake(`${a} × ${ten(e - 1)}`, 'The exponent is one out. Count the places the point moves, not the zeros.'), mistake(`${a} × ${ten(e + 1)}`, 'The exponent is one out. Count the places the point moves, not the zeros.')]
  },
}

// ---------- 6.05 Simplifying square roots ----------

const FREE = [2, 3, 5, 6, 7, 10, 11, 13, 14, 15]
const root = (k: number, x = ''): string => (k === 1 && x ? `√${x}` : `√${x ? br(`${k}${x}`) : k}`)
/** The biggest square number that divides, as the number it's the square of: 12 has 4 in it, so 2. */
const outOf = (v: number): [number, number] => { let k = 1; for (let i = 2; i * i <= v; i++) if (v % (i * i) === 0) k = i; return [k, v / (k * k)] }
const S605: MathGenerator = {
  id: 'ma.s6.05', v: 1, softTime: [12, 18, 28],
  when: 'Writing a square root with the smallest number inside.',
  idea: 'Look for a square number that divides what’s inside. Its root comes out in front: `√12` is `√(4 · 3)`, which is `2√3`. Use the biggest square you can, or keep going until no square is left. For letters, every pair comes out as one.',
  gen(r, tier) {
    if (tier === 3) {
      const [k, j, e] = until(() => { const k = r.int(2, 6), j = r.pick(FREE), e = r.int(2, 7); return k * k * j <= 250 ? [k, j, e] : null }), out = e >> 1, odd = e % 2
      return algebra(this.id, tier, { kind: 'letter', k, j, e }, `Simplify ${m(`√${br(`${k * k * j}${pow('x', e)}`)}`)}, where ${m('x')} is positive.`, `${k}${pow('x', out)}${root(j, odd ? 'x' : '')}`, 'radical')
    }
    const c = tier === 2 ? r.int(1, 6) : 1
    const [k, j] = until(() => { const k = r.int(2, tier === 1 ? 5 : 9), j = r.pick(tier === 1 ? FREE.slice(0, 6) : FREE); return k * k * j <= (tier === 1 ? 130 : 500) && (tier === 1 || k * k * j >= 45) ? [k, j] : null })
    return algebra(this.id, tier, { kind: 'num', c, k, j }, `Simplify ${m(`${c > 1 ? c : ''}√${k * k * j}`)}.`, `${c * k}√${j}`, 'radical')
  },
  steps(p) {
    const k = n(p, 'k'), j = n(p, 'j'), v = k * k * j
    const split = say(`The biggest square number that divides ${v} is ${k * k}: ${k * k} × ${j} = ${v}`)
    if (str(p, 'kind') === 'num') { const c = n(p, 'c'); return [split, c === 1 ? end(`${eq(`√${k * k}`, String(k))}, and it comes out in front: ${eq(`√${v}`, `${k}√${j}`)}`, p) : say(`${eq(`√${k * k}`, String(k))}, and it comes out in front: ${eq(`√${v}`, `${k}√${j}`)}`), ...(c === 1 ? [] : [end(`Times the ${c} already there: ${eq(`${c} · ${k}√${j}`, `${c * k}√${j}`)}`, p)])] }
    const e = n(p, 'e'), out = e >> 1, odd = e % 2
    return [split, say(`${odd ? `One ${m('x')} is left over, and the other ${e - 1} make` : `The ${e} ${m('x')}s make`} ${out === 1 ? 'a pair' : `${out} pairs`}: ${eq(`√${br(pow('x', 2 * out))}`, pow('x', out))}`), end(`Pairs come out, and what’s left stays in: ${m(`${k}${pow('x', out)}${root(j, odd ? 'x' : '')}`)}`, p)]
  },
  mistakes(p) {
    const k = n(p, 'k'), j = n(p, 'j')
    if (str(p, 'kind') === 'num') { const c = n(p, 'c'); return [mistake(`${c * k * k}√${j}`, `${k * k} comes out as its root, which is ${k}.`), ...(c > 1 ? [mistake(`${c + k}√${j}`, 'The number already in front multiplies what comes out.')] : []), mistake(`${c * j}√${k}`, 'Those are the wrong way round: the square number’s root goes in front, and the rest stays inside.'), ...(c > 1 ? [mistake(`${k}√${j}`, `The ${c} in front is still there, and it multiplies.`)] : [])] }
    const e = n(p, 'e'), out = e >> 1, odd = e % 2
    return [mistake(`${k}${pow('x', e)}√${j}`, `The ${m('x')}s come out in pairs, so half as many come out.`), mistake(`${k * k}${pow('x', out)}${root(j, odd ? 'x' : '')}`, `${k * k} comes out as its root, which is ${k}.`), ...(odd ? [mistake(`${k}${pow('x', out)}√${j}`, `One ${m('x')} has no partner, so it stays inside.`)] : [])]
  },
}

// ---------- 6.06 Adding and multiplying radicals ----------

/** a√k, with a 1 left out and √1 gone. */
const rad = (a: number | Frac, k: number): string => (k === 1 ? N(a) : term(a, `√${k}`))
/** Whole numbers and roots added up: [[3, 1], [−2, 5]] is "3 − 2√5". */
const rads = (ts: readonly (readonly [number | Frac, number])[]): string => sum(ts.map(([c, k]) => [c, k === 1 ? '' : `√${k}`] as const))
const S606: MathGenerator = {
  id: 'ma.s6.06', v: 1, softTime: [8, 18, 35],
  when: 'Combining square roots without turning them into decimals.',
  idea: 'Roots add like letters: `2√3 + 5√3 = 7√3`, but `√2 + √3` stays as it is. Simplify each root first, because a match may be hiding. Roots multiply inside: `√2 · √8 = √16 = 4`. In parentheses, multiply every pair.',
  gen(r, tier) {
    const ask = (e: string) => `Simplify ${m(e)}.`
    if (tier === 1) { const k = r.pick(FREE), a = r.int(2, 9), b = signed(r, 1, 8, 0.4); return a + b === 0 ? this.gen(r, tier) : algebra(this.id, tier, { kind: 'like', a, b, k }, ask(rads([[a, k], [b, k]])), rad(a + b, k), 'radical') }
    if (tier === 2) {
      if (r.bool()) {
        const [k, a, b, c, d] = until(() => { const k = r.pick([2, 3, 5, 6]), a = r.int(2, 5), b = r.int(2, 5), c = r.int(1, 3), d = signed(r, 1, 3); return a !== b && c * a + d * b !== 0 && a * a * k <= 150 && b * b * k <= 150 ? [k, a, b, c, d] : null })
        return algebra(this.id, tier, { kind: 'hidden', k, a, b, c, d }, ask(rads([[c, a * a * k], [d, b * b * k]])), rad(c * a + d * b, k), 'radical')
      }
      const [a, b] = until(() => { const a = r.pick([2, 3, 5, 6, 7, 8, 10, 12, 14, 15]), b = r.pick([2, 3, 6, 8, 10, 12, 14, 15, 18, 20]), [k] = outOf(a * b); return a !== b && k > 1 ? [a, b] : null }), c = r.int(1, 4)
      return algebra(this.id, tier, { kind: 'times', a, b, c }, ask(`${c > 1 ? c : ''}√${a} · √${b}`), rad(c * outOf(a * b)[0], outOf(a * b)[1]), 'radical')
    }
    const [a, b, c, d, k] = until(() => { const k = r.pick([2, 3, 5, 6, 7]), v = [signed(r, 1, 6), signed(r, 1, 3), signed(r, 1, 6), signed(r, 1, 3), k]; const [a, b, c, d] = v; return a > 0 && c > 0 && a * d + b * c !== 0 && a * c + b * d * k !== 0 ? v : null })
    return algebra(this.id, tier, { kind: 'foil', a, b, c, d, k }, `Multiply out and simplify ${m(`${br(rads([[a, 1], [b, k]]))}${br(rads([[c, 1], [d, k]]))}`)}.`, rads([[a * c + b * d * k, 1], [a * d + b * c, k]]), 'radical')
  },
  steps(p) {
    const kind = str(p, 'kind'), g = (x: string) => n(p, x)
    if (kind === 'like') { const [a, b, k] = ['a', 'b', 'k'].map(g); return [say(`Both are multiples of ${m(`√${k}`)}, so count them like any other thing: ${S(a)} ${b < 0 ? '−' : '+'} ${Math.abs(b)} = ${S(a + b)}`), end(`So it’s ${m(rad(a + b, k))}.`, p)] }
    if (kind === 'hidden') {
      const [k, a, b, c, d] = ['k', 'a', 'b', 'c', 'd'].map(g), one = (o: number, i: number) => eq(rad(Math.abs(o), i * i * k), rad(Math.abs(o) * i, k))
      return [say(`Simplify the first root: ${one(c, a)}`), say(`And the second: ${one(d, b)}`), end(`Now they match: ${eq(rads([[c * a, k], [d * b, k]]), rad(c * a + d * b, k))}`, p)]
    }
    if (kind === 'times') {
      const [a, b, c] = ['a', 'b', 'c'].map(g), [k, j] = outOf(a * b)
      return [say(`Multiply inside one root: ${eq(`√${a} · √${b}`, `√${a * b}`)}`), ...(c > 1 ? [say(`Simplify it: ${eq(`√${a * b}`, rad(k, j))}`), end(`Times the ${c} in front: ${m(rad(c * k, j))}`, p)] : [end(`Simplify it: ${eq(`√${a * b}`, rad(k, j))}`, p)])]
    }
    const [a, b, c, d, k] = ['a', 'b', 'c', 'd', 'k'].map(g)
    return [
      say(`Multiply every pair: ${m(rads([[a * c, 1], [a * d, k], [b * c, k]]) + ` ${b * d < 0 ? '−' : '+'} ${Math.abs(b * d) === 1 ? '' : `${Math.abs(b * d)} · `}√${k} · √${k}`)}`),
      say(`${eq(`√${k} · √${k}`, String(k))}, so the last part is ${S(b * d * k)}.`),
      end(`Put together the plain numbers, then the roots: ${m(rads([[a * c + b * d * k, 1], [a * d + b * c, k]]))}`, p),
    ]
  },
  mistakes(p) {
    const kind = str(p, 'kind'), g = (x: string) => n(p, x)
    if (kind === 'like') { const [a, b, k] = ['a', 'b', 'k'].map(g); return [mistake(rad(a + b, 2 * k), 'The number inside stays the same, like the letter in `2x + 5x`.'), ...(b > 0 ? [mistake(rad(a * b, k), 'That multiplies the numbers in front. These are added.')] : [])] }
    if (kind === 'hidden') { const [k, a, b, c, d] = ['k', 'a', 'b', 'c', 'd'].map(g), inside = a * a * k + (d < 0 ? -1 : 1) * b * b * k; return [...(inside > 0 ? [mistake(rad(1, inside), 'Roots don’t add inside. Simplify each one, then add the ones that match.')] : []), mistake(rad(c * a - d * b, k) , 'Check the sign between the two roots.'), mistake(rad(c * a * a + d * b * b, k), 'A square comes out of the root as its root, not as itself.')] }
    if (kind === 'times') { const [a, b, c] = ['a', 'b', 'c'].map(g), [k, j] = outOf(a * b); return [mistake(rad(c, a + b), 'That adds the numbers inside. Roots multiply inside.'), mistake(rad(c * k * k, j), 'A square comes out of the root as its root, not as itself.'), ...(c > 1 ? [mistake(rad(c + k, j), 'The number already in front multiplies what comes out.')] : [])] }
    const [a, b, c, d, k] = ['a', 'b', 'c', 'd', 'k'].map(g)
    return [mistake(rads([[a * c, 1], [b * d, k]]), 'That multiplies only the first parts and the last parts. Every part in one set of parentheses multiplies every part in the other.'), mistake(rads([[a * c + b * d * k, 1]]), 'The two middle parts are missing.'), mistake(rads([[a * c + b * d, 1], [a * d + b * c, k]]), 'A root times itself is the number inside, so the last part is bigger.')]
  },
}

// ---------- 6.07 Rationalizing denominators ----------

/** (a + b√k)/c with its common factors gone, as text. */
function over(a: number, b: number, k: number, c: number): string {
  const s = c < 0 ? -1 : 1, g = gcd(gcd(a, b), c), [x, y, z] = [(s * a) / g, (s * b) / g, (s * c) / g]
  if (z === 1) return rads([[x, 1], [y, k]])
  return x === 0 ? `${y === 1 ? `√${k}` : br(rad(y, k))}/${z}` : `${br(rads([[x, 1], [y, k]]))}/${z}`
}
const S607: MathGenerator = {
  id: 'ma.s6.07', v: 1, softTime: [15, 22, 40],
  when: 'Writing a fraction with no root on the bottom, so two answers can be compared.',
  idea: 'Multiply the top and bottom by the same thing, which doesn’t change the value. For `√3` on the bottom, use `√3`, since `√3 · √3 = 3`. For `4 − √3`, use `4 + √3`: the middle parts cancel, and 16 − 3 = 13 is left.',
  gen(r, tier) {
    const ask = (e: string) => `Write ${m(e)} with no root on the bottom, in simplest form.`
    if (tier === 1) { const k = r.pick(FREE.slice(0, 7)), a = r.bool(0.6) ? k * r.int(1, 5) : r.int(1, 9); return algebra(this.id, tier, { kind: 'one', a, b: 1, k }, ask(`${a}/√${k}`), over(0, a, k, k), 'radical') }
    if (tier === 2) {
      if (r.bool()) { const [a, b, k] = [r.int(1, 12), r.int(2, 5), r.pick(FREE.slice(0, 6))]; return algebra(this.id, tier, { kind: 'one', a, b, k }, ask(`${a}/(${b}√${k})`), over(0, a, k, b * k), 'radical') }
      const [a, k] = until(() => { const a = r.pick([2, 3, 5, 6, 7, 10]), k = r.pick([2, 3, 5, 6, 7, 10]); return a !== k && k % a !== 0 && a % k !== 0 ? [a, k] : null }), [o, j] = outOf(a * k)
      return algebra(this.id, tier, { kind: 'both', a, k }, ask(`√${a}/√${k}`), over(0, o, j, k), 'radical')
    }
    const [a, b, s, k] = until(() => { const a = r.int(1, 12), b = r.int(1, 7), k = r.pick([2, 3, 5, 6, 7, 10, 11]), d = b * b - k; return d !== 0 && Math.abs(d) <= 25 && (gcd(a, d) > 1 || Math.abs(d) <= 3) ? [a, b, r.pick([1, -1]), k] : null })
    return algebra(this.id, tier, { kind: 'pair', a, b, s, k }, ask(`${a}/${br(rads([[b, 1], [s, k]]))}`), over(a * b, -s * a, k, b * b - k), 'radical')
  },
  steps(p) {
    const kind = str(p, 'kind'), a = n(p, 'a'), k = n(p, 'k')
    if (kind === 'one') {
      const b = n(p, 'b'), raw = `${a === 1 ? `√${k}` : br(rad(a, k))}/${b * k}`, done = over(0, a, k, b * k)
      return [say(`Multiply top and bottom by ${m(`√${k}`)}. The bottom becomes ${b > 1 ? `${b} × ${k} = ${b * k}` : m(`√${k} · √${k} = ${k}`)}.`), ...(gcd(a, b * k) > 1 ? [say(`That gives ${m(raw)}.`), end(`Both ${a} and ${b * k} divide by ${gcd(a, b * k)}: ${m(done)}`, p)] : [end(`That gives ${m(done)}.`, p)])]
    }
    if (kind === 'both') {
      const [o, j] = outOf(a * k), done = over(0, o, j, k)
      return [say(`Multiply top and bottom by ${m(`√${k}`)}: ${eq(`√${a}/√${k}`, `√${a * k}/${k}`)}`), ...(o === 1 ? [end(`Nothing comes out of the root, so it’s ${m(done)}.`, p)] : [end(`Simplify the root, then the fraction: ${eq(`√${a * k}/${k}`, done)}`, p)])]
    }
    const b = n(p, 'b'), s = n(p, 's'), d = b * b - k, other = rads([[b, 1], [-s, k]]), done = over(a * b, -s * a, k, d)
    return [say(`Multiply top and bottom by ${m(other)}, the same numbers with the sign between them changed.`), say(`The bottom: ${b * b} − ${k} = ${S(d)}`), say(`The top: ${m(a === 1 ? other : `${a}${br(other)}`)}`), end(`Divide by ${S(d)}${gcd(a, d) > 1 && Math.abs(d) !== 1 ? ' and simplify' : ''}: ${m(done)}`, p)]
  },
  mistakes(p) {
    const kind = str(p, 'kind'), a = n(p, 'a'), k = n(p, 'k'), top = 'The bottom is right, but the top gets multiplied by the root too.'
    if (kind === 'one') { const b = n(p, 'b'); return [mistake(plainFrac(frac(a, b * k)), top), mistake(rad(a, k), `The bottom isn’t gone: it’s ${b * k} now, so divide by it.`), ...(b > 1 ? [mistake(over(0, a, k, k), `The ${b} on the bottom is still there.`)] : [])] }
    if (kind === 'both') { const [o, j] = outOf(a * k); return [mistake(`√${a}/${k}`, top), mistake(rad(o, j), `The bottom isn’t gone: it’s ${k} now, so divide by it.`)] }
    const b = n(p, 'b'), s = n(p, 's'), d = b * b - k
    return [mistake(over(a * b, s * a, k, d), 'The sign on top is the changed one: multiply the top by the same thing as the bottom.'), mistake(over(a * b, -s * a, k, b * b + k), 'On the bottom the root’s square is taken away, not added.'), mistake(over(0, a, 1, d) , top), mistake(over(a * b, -s * a, k, -d), 'The size is right. Check the sign of the bottom.')]
  },
}

// ---------- 6.08 Rational exponents and radicals ----------

/** A root with a letter under it: "√x", "cube root of (x^2)". */
const rootOf = (q: number, inner: string): string => (q === 2 ? `√${/^\w$/.test(inner) ? inner : br(inner)}` : `${q === 3 ? 'cube' : `${q}th`} root of ${br(inner)}`)
const ROOT_NAME = (q: number) => (q === 2 ? 'square root' : q === 3 ? 'cube root' : `${q}th root`)
const S608: MathGenerator = {
  id: 'ma.s6.08', v: 1, softTime: [8, 15, 24],
  when: 'Seeing a root as a power, so the exponent rules cover roots too.',
  idea: 'The bottom of the exponent is the root and the top is the power. `x^(1/2)` is `√x`, because `x^(1/2) · x^(1/2) = x^1`. So `8^(2/3)` is the cube root of 8, which is 2, then squared: 4. A minus sign still means one over.',
  gen(r, tier) {
    const base = (hi: number): [number, number] => until(() => { const q = r.pick(tier === 1 ? [2, 2, 3, 4] : [2, 3, 3, 4, 5]), b = r.int(2, 10); return b ** q <= hi ? [b, q] : null })
    if (tier === 1) {
      if (r.bool()) { const [b, q] = base(144); return num(this.id, tier, { kind: 'value', b, q, t: 1 }, `What is ${m(`${b ** q}^(1/${q})`)}?`, b) }
      const q = r.int(2, 9), e = r.bool(0.5) ? 1 : until(() => { const e = r.int(2, 9); return gcd(e, q) === 1 ? e : null })
      return algebra(this.id, tier, { kind: 'write', q, t: e }, `Write ${m(rootOf(q, pow('x', e)))} as a power of ${m('x')}.`, to('x', frac(e, q)), 'exponent')
    }
    const top = (q: number, lo: number) => until(() => { const t = r.int(lo, 5); return gcd(t, q) === 1 ? t : null })
    if (tier === 2) {
      if (r.bool(0.65)) { const [b, q, t] = until(() => { const [b, q] = base(1000), t = top(q, 2); return b ** t <= 1000 ? [b, q, t] : null }); return num(this.id, tier, { kind: 'value', b, q, t }, `What is ${m(`${b ** q}^(${t}/${q})`)}?`, b ** t) }
      const q = r.int(2, 9), t = until(() => { const t = r.int(2, 11); return gcd(t, q) === 1 ? t : null })
      return algebra(this.id, tier, { kind: 'write', q, t }, `Write ${m(r.bool() ? rootOf(q, pow('x', t)) : `${br(rootOf(q, 'x'))}^${t}`)} as a power of ${m('x')}.`, to('x', frac(t, q)), 'exponent')
    }
    if (r.bool(0.65)) { const [b, q, t] = until(() => { const [b, q] = base(1000), t = top(q, 1); return b ** t <= 625 ? [b, q, t] : null }); return fraction(this.id, tier, { kind: 'under', b, q, t }, `Write ${m(`${b ** q}^(−${t}/${q})`)} as a fraction.`, frac(1, b ** t)) }
    const q = r.int(2, 7), t = until(() => { const t = r.int(1, 7); return gcd(t, q) === 1 ? t : null })
    return algebra(this.id, tier, { kind: 'below', q, t }, `Write ${m(`1/${br(rootOf(q, pow('x', t)))}`)} as a power of ${m('x')}.`, to('x', frac(-t, q)), 'exponent')
  },
  steps(p) {
    const kind = str(p, 'kind'), q = n(p, 'q'), t = n(p, 't')
    if (kind === 'value' || kind === 'under') {
      const b = n(p, 'b'), v = b ** q
      const lines = [say(`The bottom of the exponent, ${q}, is the root. The ${ROOT_NAME(q)} of ${v} is ${b}, because ${repeat(b, q)} = ${v}.`)]
      if (kind === 'value') return t === 1 ? [say(`An exponent of ${m(`1/${q}`)} means the ${ROOT_NAME(q)}.`), end(`${repeat(b, q)} = ${v}, so it’s ${b}.`, p)] : [...lines, end(`The top, ${t}, is the power: ${repeat(b, t)} = ${b ** t}`, p)]
      return [...lines, ...(t === 1 ? [] : [say(`The top, ${t}, is the power: ${repeat(b, t)} = ${b ** t}`)]), end(`The minus means one over: 1/${b ** t}`, p)]
    }
    const lines = [say(`The ${ROOT_NAME(q)} is the bottom of the exponent, ${q}. The power${t === 1 ? ' of x inside is 1, so that’s' : ','} ${t}${t === 1 ? ' on' : ', is'} the top.`)]
    return kind === 'write' ? [...lines, end(`So it’s ${m(to('x', frac(t, q)))}.`, p)] : [...lines, end(`One over makes the exponent negative: ${m(to('x', frac(-t, q)))}`, p)]
  },
  slips(p) {
    const kind = str(p, 'kind')
    if (kind !== 'value' && kind !== 'under') return []
    const [b, q, t] = ['b', 'q', 't'].map((x) => n(p, x)), v = b ** q
    const out: Slip[] = [slip(frac(v * t, q), 'That multiplies by the exponent. The bottom is a root and the top is a power.'), slip(b, 'That’s the root. The top of the exponent is still to do.')]
    if (kind === 'under') out.unshift(slip(b ** t, 'The minus means one over that.'), slip(-(b ** t), 'A negative exponent doesn’t make the number negative. It means one over.'), slip(frac(-1, b ** t), 'A negative exponent doesn’t make the number negative. It means one over.'))
    else if (t > 1) out.push(slip(b * t, 'The root is right. The top is a power: multiply the root by itself, not by the top.'))
    return out
  },
  mistakes(p) {
    const kind = str(p, 'kind')
    if (kind === 'value' || kind === 'under') return []
    const q = n(p, 'q'), t = n(p, 't'), s = kind === 'below' ? -1 : 1, out: Mistake[] = [mistake(to('x', frac(s * q, t)), 'That’s upside down: the root goes on the bottom of the exponent.')]
    if (kind === 'below') out.push(mistake(to('x', frac(t, q)), 'One over makes the exponent negative.'))
    return [...out, mistake(to('x', t * q), 'That multiplies. A root divides the exponent.')]
  },
}

// ---------- 6.09 Simplifying with rational exponents ----------

const S609: MathGenerator = {
  id: 'ma.s6.09', v: 1, softTime: [15, 20, 32],
  when: 'Combining roots and powers of the same letter.',
  idea: 'Fraction exponents follow the same rules as whole ones: multiplying adds them, dividing subtracts them, and a power of a power multiplies them. So `x^(1/2) · x^(1/3)` is `x^(5/6)`. Change any roots to exponents first.',
  gen(r, tier) {
    const part = (hi = 6): Frac => until(() => { const q = r.int(2, hi), p = r.int(1, q); return gcd(p, q) === 1 && p < q ? frac(p, q) : null }), ask = (e: string) => `Simplify ${m(e)}.`
    const P = (f: Frac) => plainFrac(f)
    if (tier === 1) { const [a, b] = until(() => { const a = part(), b = part(), s = fadd(a, b); return s.q <= 12n && s.q > 1n && a.q !== b.q ? [a, b] : null }); return algebra(this.id, tier, { kind: 'mul', a: P(a), b: P(b) }, ask(`${to('x', a)} · ${to('x', b)}`), to('x', fadd(a, b)), 'power') }
    if (tier === 2) {
      const kind = r.pick(['div', 'pp', 'pp', 'roots'])
      if (kind === 'div') { const [a, b] = until(() => { const a = part(8), b = part(6), s = fadd(a, frac(-b.p, b.q)); return s.p > 0n && s.q <= 12n && a.q !== b.q ? [a, b] : null }); return algebra(this.id, tier, { kind, a: P(a), b: P(b) }, ask(`${to('x', a)}/${to('x', b)}`), to('x', fadd(a, frac(-b.p, b.q))), 'power') }
      if (kind === 'roots') { const [i, j] = until(() => { const i = r.int(2, 5), j = r.int(2, 5); return i < j ? [i, j] : null }), s = r.bool(), t = until(() => { const t = r.int(1, 4); return gcd(t, j) === 1 ? t : null }); const v = fadd(frac(1, i), frac(t, j)); void s; return algebra(this.id, tier, { kind, a: P(frac(1, i)), b: P(frac(t, j)) }, `Write ${m(`${rootOf(i, 'x')} · ${rootOf(j, pow('x', t))}`)} as one power of ${m('x')}.`, to('x', v), 'power') }
      const [a, b] = until(() => { const a = part(), b = r.bool() ? frac(r.int(2, 8)) : part(), v = fmul(a, b); return v.p !== v.q && v.q <= 10n && (gcd(Number(a.p * b.p), Number(a.q * b.q)) > 1) ? [a, b] : null })
      return algebra(this.id, tier, { kind, a: P(a), b: P(b) }, ask(`(${to('x', a)})^${isWhole(b) ? P(b) : br(P(b))}`), to('x', fmul(a, b)), 'power')
    }
    if (r.bool()) {
      const [c, q, t, e] = until(() => { const c = r.int(2, 5), q = r.int(2, 4), t = r.int(1, 3), e = r.int(1, 4); return gcd(t, q) === 1 && c ** q <= 125 && c ** t <= 125 ? [c, q, t, e] : null })
      return algebra(this.id, tier, { kind: 'num', c, q, t, e }, ask(`(${c ** q}x^${e * q})^(${t}/${q})`), term(c ** t, pow('x', e * t)), 'power')
    }
    const [a, b, e] = until(() => { const a = part(4), b = part(4), e = r.pick([4, 6, 12]); return isWhole(fmul(a, frac(e))) && isWhole(fmul(b, frac(e))) ? [a, b, e] : null })
    return algebra(this.id, tier, { kind: 'two', a: P(a), b: P(b), e }, ask(`(${to('x', a)}${to('y', b)})^${e}`), `${to('x', fmul(a, frac(e)))}${to('y', fmul(b, frac(e)))}`, 'power', 'xy')
  },
  steps(p) {
    const kind = str(p, 'kind')
    if (kind === 'num') { const [c, q, t, e] = ['c', 'q', 't', 'e'].map((x) => n(p, x)); return [say(`The number first: the ${ROOT_NAME(q)} of ${c ** q} is ${c}${t > 1 ? `, and ${repeat(c, t)} = ${c ** t}` : ''}.`), say(`Then the letter, multiplying the exponents: ${e * q} × ${t}/${q} = ${e * t}`), end(`Together: ${m(term(c ** t, pow('x', e * t)))}`, p)] }
    const a = parseF(str(p, 'a')), b = parseF(str(p, 'b'))
    if (kind === 'two') { const e = n(p, 'e'); return [say(`The power goes to both letters. For ${m('x')}: ${timesing(a, e)}`), say(`For ${m('y')}: ${timesing(b, e)}`), end(`Together: ${m(`${to('x', fmul(a, frac(e)))}${to('y', fmul(b, frac(e)))}`)}`, p)] }
    const lead: Step[] = kind === 'roots' ? [say(`As exponents, that’s ${m(`${to('x', a)} · ${to('x', b)}`)}.`)] : []
    const [rule, sum, v] = kind === 'div' ? [RULE.take, taking(a, b), fadd(a, frac(-b.p, b.q))] as const : kind === 'pp' ? [RULE.times, timesing(a, b), fmul(a, b)] as const : [RULE.add, adding(a, b), fadd(a, b)] as const
    return [...lead, say(rule), say(sum), end(`So it’s ${m(to('x', v))}.`, p)]
  },
  mistakes(p) {
    const kind = str(p, 'kind')
    if (kind === 'num') { const [c, q, t, e] = ['c', 'q', 't', 'e'].map((x) => n(p, x)); return [mistake(term(c ** q, pow('x', e * t)), 'The number gets the power too.'), mistake(term(frac(c ** q * t, q), pow('x', e * t)), `The number gets the power: take the ${ROOT_NAME(q)}, not a share of it.`)] }
    const a = parseF(str(p, 'a')), b = parseF(str(p, 'b')), across = 'That adds the tops and the bottoms. The exponents add like any fractions: same bottom first.'
    if (kind === 'two') { const e = n(p, 'e'); return [mistake(`${to('x', fmul(a, frac(e)))}${to('y', b)}`, 'The power goes to both letters.'), mistake(`${to('x', fadd(a, frac(e)))}${to('y', fadd(b, frac(e)))}`, 'That adds. A power of a power multiplies the exponents.')] }
    if (kind === 'div') return [mistake(to('x', fadd(a, b)), 'That adds the exponents. Dividing subtracts them.'), mistake(to('x', fmul(a, frac(b.q, b.p))), 'That divides the exponents. When powers are divided, they subtract.')]
    if (kind === 'pp') return [mistake(to('x', fadd(a, b)), 'That adds the exponents. A power of a power multiplies them.')]
    return [mistake(to('x', frac(a.p + b.p, a.q + b.q)), across), mistake(to('x', fmul(a, b)), 'That multiplies the exponents. When powers are multiplied, they add.')]
  },
}
const parseF = (s: string): Frac => { const [p, q = '1'] = s.split('/'); return frac(BigInt(p), BigInt(q)) }

export const S6: readonly MathGenerator[] = [S601, S602, S603, S604, S605, S606, S607, S608, S609]
export { FREE, outOf, over, rad, rads }

