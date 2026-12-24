// Strand 10: polynomials, from the words for them to factoring completely.
// The factored answer is picked first and multiplied out for the prompt, so
// every one comes apart in whole numbers.

import { br, eq, m, plus, poly, pow, signOf, sum, term, times } from './alg/write.ts'
import { algebra, end, gcd, inside, mistake, n, num, S, say, slip, str, until, words } from './build.ts'
import { signed } from './s5.ts'
import type { MathGenerator, Mistake, Problem, Step } from './types.ts'

type Cs = readonly number[]
const nums = (p: Problem, k: string): number[] => (p.params[k] as string[]).map(Number)
const strs = (xs: Cs): string[] => xs.map(String)
const gcds = (xs: Cs): number => xs.reduce(gcd, 0)
const minus = (xs: Cs): number[] => xs.map((x) => -x)
/** A binomial in brackets, the letter first: "(2x − 3)". */
const bin = (a: number, b: number, v = 'x', w = ''): string => br(w ? sum([[a, v], [b, w]]) : poly([a, b], v))
/** "(x + 3)^2" for a pair that match, else the two side by side. */
const pair = (a: string, b: string): string => (a === b ? `${a}^2` : `${a}${b}`)
/** Coefficients no bigger than a person would want to work with. */
const tame = (xs: Cs, hi: number): boolean => xs.every((x) => Math.abs(x) <= hi)
const back = 'Multiply back out to check'
const primitive = (a: number, b: number): boolean => gcd(a, b) === 1

// ---------- 10.01 Polynomial words and standard form ----------

const S1001: MathGenerator = {
  id: 'ma.s10.01', v: 1, softTime: [7, 15, 25],
  when: 'Naming the parts of a polynomial, and writing its terms in the usual order.',
  idea: 'The degree is the highest power of the letter. Standard form puts the highest power first and goes down from there. The number in front of the first term is then the leading coefficient. A minus sign moves with its term.',
  gen(r, tier) {
    const cs = until(() => { const d = tier === 1 ? r.int(2, 5) : r.int(3, 5), xs = Array.from({ length: d + 1 }, (_, i) => (i === 0 || r.bool(0.55) ? signed(r, 1, 9) : 0)), on = xs.filter(Boolean).length; return on >= 3 && on <= 4 ? xs : null }), d = cs.length - 1
    const ts = until(() => { const ts = r.shuffle(cs.map((c, i) => [c, pow('x', d - i)] as [number, string]).filter(([c]) => c)); return ts[0][1] !== pow('x', d) ? ts : null }), shown = sum(ts)
    if (tier === 1) { const lead = r.bool(); return num(this.id, tier, { kind: lead ? 'lead' : 'degree', cs: strs(cs), d }, `What is the ${lead ? 'leading coefficient' : 'degree'} of ${m(shown)}?`, lead ? cs[0] : d) }
    if (tier === 2) return algebra(this.id, tier, { kind: 'order', cs: strs(cs), d }, `Write ${m(shown)} in standard form.`, poly(cs), 'standard')
    // Two like terms to put together on the way.
    const at = r.int(1, ts.length - 1), [c, k] = ts[at], [u, v] = until(() => { const u = signed(r, 1, 9), v = c - u; return v && Math.abs(v) < 12 ? [u, v] : null })
    const split: [number, string][] = [[u, k], ...ts.filter((_, i) => i !== at), [v, k]]
    return algebra(this.id, tier, { kind: 'gather', cs: strs(cs), d, u, v, k }, `Simplify ${m(sum(split))}, and write it in standard form.`, poly(cs), 'standard')
  },
  steps(p) {
    const kind = str(p, 'kind'), cs = nums(p, 'cs'), d = n(p, 'd'), top = m(pow('x', d))
    if (kind === 'degree') return [say(`The highest power of ${m('x')} is ${top}, wherever it’s written.`), end(`So the degree is ${d}.`, p)]
    if (kind === 'lead') return [say(`The highest power of ${m('x')} is in ${m(term(cs[0], pow('x', d)))}, wherever it’s written.`), end(`The number in front of it is ${S(cs[0])}.`, p)]
    const lead: Step[] = kind === 'gather' ? [say(`Put the like terms together: ${eq(sum([[n(p, 'u'), str(p, 'k')], [n(p, 'v'), str(p, 'k')]]), term(n(p, 'u') + n(p, 'v'), str(p, 'k')))}`)] : []
    return [...lead, say(`The highest power is ${top}, so its term goes first, with its sign.`), end(`Then down from there: ${m(poly(cs))}`, p)]
  },
  slips(p) {
    const kind = str(p, 'kind'), cs = nums(p, 'cs'), d = n(p, 'd')
    if (kind === 'degree') return [slip(cs[0], 'That’s the number in front. The degree is the power.'), slip(cs.filter(Boolean).length, 'That counts the terms. The degree is the highest power.'), slip(d - 1, 'Look at every term: a higher power is there.')]
    return kind === 'lead' ? [slip(-cs[0], 'The sign belongs to the number too.'), slip(d, 'That’s the degree. The leading coefficient is the number in front of that term.'), ...(cs.at(-1) ? [slip(cs.at(-1)!, 'That’s the term with no letter. The leading one has the highest power.')] : [])] : []
  },
  mistakes(p) {
    const kind = str(p, 'kind'), cs = nums(p, 'cs')
    if (p.answer.kind !== 'math') return []
    const flip = cs.flatMap((c, i) => (c < 0 ? [mistake(poly(cs.map((x, j) => (i === j ? -x : x))), 'Each sign moves with its term, and one of them got left behind.')] : []))
    return kind === 'gather' ? [mistake(poly(cs.map((c, i) => (pow('x', cs.length - 1 - i) === str(p, 'k') ? n(p, 'u') - n(p, 'v') : c))), 'Check the like terms: the sign in front of the second one goes with it.'), ...flip] : [...flip, mistake(poly(minus(cs)), 'Every sign changed. Only the order should.')]
  },
}

// ---------- 10.02 Adding and subtracting polynomials ----------

const S1002: MathGenerator = {
  id: 'ma.s10.02', v: 1, softTime: [15, 22, 35],
  when: 'Putting two polynomials together, or finding the difference.',
  idea: 'Add the like terms: `x^2` with `x^2`, `x` with `x`, numbers with numbers. The powers don’t change. When you subtract, the minus changes the sign of every term in the second set of parentheses, not just the first.',
  gen(r, tier) {
    const q = (hi = 9): number[] => [signed(r, 1, hi, 0.3), signed(r, 1, hi), signed(r, 1, hi)]
    const good = (xs: Cs) => xs.every((x) => x !== 0)
    if (tier < 3) {
      const [a, b] = until(() => { const a = q(), b = q(); return a[0] > 0 && b[0] > 0 && good(plus(a, b, tier === 1 ? 1 : -1)) ? [a, b] : null })
      return algebra(this.id, tier, { kind: tier === 1 ? 'add' : 'take', a: strs(a), b: strs(b) }, `Simplify ${m(`${br(poly(a))} ${tier === 1 ? '+' : '−'} ${br(poly(b))}`)}.`, poly(plus(a, b, tier === 1 ? 1 : -1)), 'simplest')
    }
    if (r.bool()) { const [a, b] = until(() => { const a = q(), b = q(); return good(plus(b, a, -1)) && a[0] > 0 && b[0] > 0 ? [a, b] : null }); return algebra(this.id, tier, { kind: 'from', a: strs(b), b: strs(a) }, `Subtract ${m(poly(a))} from ${m(poly(b))}.`, poly(plus(b, a, -1)), 'simplest') }
    const [a, b, k] = until(() => { const a = [r.int(1, 6), signed(r, 1, 6), signed(r, 1, 9)], b = [r.int(1, 6), signed(r, 1, 6), signed(r, 1, 9)], k = r.int(2, 4); return good(plus(a, b, -k)) ? [a, b, k] : null })
    return algebra(this.id, tier, { kind: 'lots', a: strs(a), b: strs(b), k }, `Simplify ${m(`${br(poly(a))} − ${k}${br(poly(b))}`)}.`, poly(plus(a, b, -k)), 'simplest')
  },
  steps(p) {
    const kind = str(p, 'kind'), a = nums(p, 'a'), b = nums(p, 'b'), k = kind === 'lots' ? n(p, 'k') : 1, s = kind === 'add' ? 1 : -k, c = b.map((x) => s * x), done = plus(a, c)
    const V = ['x^2', 'x', '']
    return [
      ...(kind === 'from' ? [say(`“From” says where to start: ${m(`${br(poly(a))} − ${br(poly(b))}`)}`)] : []),
      ...(kind === 'add' ? [say('Nothing changes sign when you add, so the parentheses can go.')] : [say(`The ${k > 1 ? `−${k} multiplies` : 'minus changes the sign of'} every term in the second set of parentheses: ${eq(`−${k > 1 ? k : ''}${br(poly(b))}`, poly(c))}`)]),
      say(`Put like terms together: ${V.map((v, i) => eq(sum([[a[i], v], [c[i], v]]), term(done[i], v))).join(', ')}`),
      end(`So it’s ${m(poly(done))}.`, p),
    ]
  },
  mistakes(p) {
    const kind = str(p, 'kind'), a = nums(p, 'a'), b = nums(p, 'b'), out: Mistake[] = []
    if (kind === 'add') return [mistake(sum(plus(a, b).map((c, i) => [c, ['x^4', 'x^2', ''][i]] as const)), 'Adding like terms doesn’t change their powers.'), mistake(poly(plus(a, b, -1)), 'That subtracts. The sign between the parentheses is a plus.')]
    const k = kind === 'lots' ? n(p, 'k') : 1
    out.push(mistake(poly(plus(a, [-k * b[0], k * b[1], k * b[2]])), 'The minus changes the sign of every term in the parentheses, not just the first.'))
    if (kind === 'lots') out.push(mistake(poly(plus(a, [-k * b[0], -b[1], -b[2]])), `The ${k} multiplies every term in the parentheses, not just the first.`))
    if (kind === 'from') out.push(mistake(poly(plus(b, a, -1)), 'That’s the other way around. “Subtract this from that” starts with that.'))
    return [...out, mistake(poly(plus(a, b, k)), 'That adds. There’s a minus in front of the second set of parentheses.')]
  },
}

// ---------- 10.03 A monomial times a polynomial ----------

const S1003: MathGenerator = {
  id: 'ma.s10.03', v: 1, softTime: [12, 20, 32],
  when: 'Multiplying out when the part in front has a letter in it.',
  idea: 'Multiply every term inside by what’s in front. The numbers multiply and the exponents of the same letter add: `2x · 3x^2` is `6x^3`. A letter with no exponent showing has a 1.',
  gen(r, tier) {
    if (tier === 3) {
      if (r.bool()) {
        // Two letters: kxy(ax + by).
        const [k, a, b] = until(() => { const v = [r.int(2, 6), r.int(1, 6), signed(r, 1, 6)]; return Math.abs(v[2]) !== v[1] || v[1] === 1 ? v : null }), i = r.int(1, 3), j = r.int(1, 3)
        return algebra(this.id, tier, { kind: 'two', k, a, b, i, j }, `Expand ${m(`${k}${pow('x', i)}${pow('y', j)}${br(sum([[a, 'x'], [b, 'y']]))}`)}.`, sum([[k * a, `${pow('x', i + 1)}${pow('y', j)}`], [k * b, `${pow('x', i)}${pow('y', j + 1)}`]]), 'simplest', 'xy')
      }
      const [k, a, b, j, c, d] = until(() => { const v = [r.int(2, 5), r.int(1, 5), signed(r, 1, 9), r.int(2, 5), r.int(1, 5), signed(r, 1, 9)]; return v[0] * v[1] !== v[3] * v[4] && v[0] * v[2] !== v[3] * v[5] ? v : null })
      return algebra(this.id, tier, { kind: 'both', k, a, b, j, c, d }, `Expand and simplify ${m(`${k}x${bin(a, b)} − ${j}x${bin(c, d)}`)}.`, poly([k * a - j * c, k * b - j * d, 0]), 'simplest')
    }
    const e = tier === 1 ? 1 : r.int(1, 3), k = tier === 1 ? r.int(2, 7) : signed(r, 2, 6, 0.6), cs = tier === 1 ? [r.int(1, 6), signed(r, 1, 9)] : [r.int(1, 5), signed(r, 1, 7), signed(r, 1, 9)]
    return algebra(this.id, tier, { kind: 'one', k, e, cs: strs(cs) }, `Expand ${m(`${term(k, pow('x', e))}${br(poly(cs))}`)}.`, poly([...cs.map((c) => k * c), ...Array.from({ length: e }, () => 0)]), 'simplest')
  },
  steps(p) {
    const kind = str(p, 'kind'), k = n(p, 'k')
    if (kind === 'one') { const e = n(p, 'e'), cs = nums(p, 'cs'), f = term(k, pow('x', e)); return [say(`Multiply each term by ${m(f)}, adding exponents: ${cs.map((c, i) => eq(`${f} · ${c < 0 ? br(term(c, pow('x', cs.length - 1 - i))) : term(c, pow('x', cs.length - 1 - i))}`, term(k * c, pow('x', cs.length - 1 - i + e)))).join(', ')}`), end(`Together: ${m(poly([...cs.map((c) => k * c), ...Array.from({ length: e }, () => 0)]))}`, p)] }
    const a = n(p, 'a'), b = n(p, 'b')
    if (kind === 'two') { const i = n(p, 'i'), j = n(p, 'j'), f = `${k}${pow('x', i)}${pow('y', j)}`, u = term(k * a, `${pow('x', i + 1)}${pow('y', j)}`), v = term(k * b, `${pow('x', i)}${pow('y', j + 1)}`); return [say(`The first term: ${eq(`${f} · ${term(a, 'x')}`, u)}`), say(`The second: ${eq(`${f} · ${b < 0 ? br(term(b, 'y')) : term(b, 'y')}`, v)}`), end(`Together: ${m(sum([[k * a, `${pow('x', i + 1)}${pow('y', j)}`], [k * b, `${pow('x', i)}${pow('y', j + 1)}`]]))}`, p)] }
    const [j, c, d] = ['j', 'c', 'd'].map((x) => n(p, x))
    return [say(`Expand the first set of parentheses: ${eq(`${k}x${bin(a, b)}`, poly([k * a, k * b, 0]))}`), say(`And the second, with its minus: ${eq(`−${j}x${bin(c, d)}`, poly([-j * c, -j * d, 0]))}`), end(`Put like terms together: ${m(poly([k * a - j * c, k * b - j * d, 0]))}`, p)]
  },
  mistakes(p) {
    const kind = str(p, 'kind'), k = n(p, 'k'), first = 'That multiplies only the first term. What’s in front multiplies everything in the parentheses.'
    if (kind === 'one') {
      const e = n(p, 'e'), cs = nums(p, 'cs'), d = cs.length - 1
      return [mistake(sum([[k * cs[0], pow('x', d + e)], ...cs.slice(1).map((c, i) => [c, pow('x', d - 1 - i)] as const)]), first), mistake(sum(cs.map((c, i) => [k * c, pow('x', Math.max(e, (d - i) * e))] as const)), 'The exponents add. Every term gets the letter in front as well as its own.'), mistake(sum(cs.map((c, i) => [k * c, pow('x', d - i)] as const)), 'The numbers are right, but the letter in front multiplies too, so every power goes up.'), ...(k < 0 ? [mistake(sum(cs.map((c, i) => [i ? -k * c : k * c, pow('x', d - i + e)] as const)), 'A negative in front changes every sign inside.')] : [])]
    }
    const a = n(p, 'a'), b = n(p, 'b')
    if (kind === 'two') { const i = n(p, 'i'), j = n(p, 'j'), at = (u: number, v: number) => `${pow('x', u)}${pow('y', v)}`; return [mistake(sum([[k * a, at(i + 1, j)], [b, 'y']]), first), mistake(sum([[k * a, at(i + 1, j)], [k * b, at(i, j)]]), `The second term’s ${m('y')} adds to the one in front.`), mistake(sum([[k * a, at(i, j)], [k * b, at(i, j)]]), 'The letters multiply too, so their exponents add.')] }
    const [j, c, d] = ['j', 'c', 'd'].map((x) => n(p, x))
    return [mistake(poly([k * a - j * c, k * b + j * d, 0]), 'The minus changes the sign of both terms in the second set of parentheses.'), mistake(poly([k * a + j * c, k * b + j * d, 0]), 'That adds the second part. There’s a minus in front of it.'), mistake(poly([k * a - j * c, k * b, -j * d]), `The ${m(`${j}x`)} multiplies both terms in the second set of parentheses.`)]
  },
}

// ---------- 10.04 Multiplying two binomials ----------

const S1004: MathGenerator = {
  id: 'ma.s10.04', v: 1, softTime: [15, 24, 40],
  when: 'Multiplying out two sets of parentheses.',
  idea: 'Every term in the first set of parentheses multiplies every term in the second, which makes four products. The two in the middle are usually like terms, so they join. `(x + 2)(x + 5)` is `x^2 + 5x + 2x + 10`, or `x^2 + 7x + 10`.',
  gen(r, tier) {
    if (tier === 3) {
      if (r.bool()) { const [a, b, c, d] = until(() => { const v = [r.int(1, 5), signed(r, 1, 6), r.int(1, 5), signed(r, 1, 6)]; return v[0] * v[2] > 1 && v[0] * v[3] + v[1] * v[2] !== 0 && !(v[0] === v[2] && v[1] === v[3]) && primitive(v[0], v[1]) && primitive(v[2], v[3]) ? v : null }); return algebra(this.id, tier, { kind: 'xy', a, b, c, d }, `Expand and simplify ${m(`${bin(a, b, 'x', 'y')}${bin(c, d, 'x', 'y')}`)}.`, sum([[a * c, 'x^2'], [a * d + b * c, 'xy'], [b * d, 'y^2']]), 'simplest', 'xy') }
      const [b, q] = until(() => { const b = signed(r, 1, 6), q = [r.int(1, 3), signed(r, 1, 6), signed(r, 1, 6)]; return times([1, b], q).every((x) => x !== 0) ? [b, q] : null })
      return algebra(this.id, tier, { kind: 'long', a: 1, b, q: strs(q) }, `Expand and simplify ${m(`${bin(1, b)}${br(poly(q))}`)}.`, poly(times([1, b], q)), 'simplest')
    }
    const [a, b, c, d] = until(() => { const a = tier === 1 ? 1 : r.int(1, 5), c = tier === 1 ? 1 : r.int(1, 5), b = signed(r, 1, 9, tier === 1 ? 0.3 : 0.5), d = signed(r, 1, 9, tier === 1 ? 0.3 : 0.5); return a * d + b * c !== 0 && !(a === c && b === d) && (tier === 1 || a * c > 1) && primitive(a, b) && primitive(c, d) ? [a, b, c, d] : null })
    return algebra(this.id, tier, { kind: 'x', a, b, c, d }, `Expand and simplify ${m(`${bin(a, b)}${bin(c, d)}`)}.`, poly([a * c, a * d + b * c, b * d]), 'simplest')
  },
  steps(p) {
    const kind = str(p, 'kind'), a = n(p, 'a'), b = n(p, 'b')
    if (kind === 'long') { const q = nums(p, 'q'), up = [...q, 0], lo = q.map((x) => b * x); return [say(`${m('x')} times each term: ${m(poly(up))}`), say(`${S(b)} times each term: ${m(poly(lo))}`), end(`Put like terms together: ${m(poly(plus(up, lo)))}`, p)] }
    const c = n(p, 'c'), d = n(p, 'd'), [u, v, w] = kind === 'xy' ? ['x^2', 'xy', 'y^2'] : ['x^2', 'x', '']
    return [say(`Multiply every pair: ${m(sum([[a * c, u], [a * d, v], [b * c, v], [b * d, w]]))}`), say(`The two in the middle are alike: ${eq(sum([[a * d, v], [b * c, v]]), term(a * d + b * c, v))}`), end(`So it’s ${m(sum([[a * c, u], [a * d + b * c, v], [b * d, w]]))}.`, p)]
  },
  mistakes(p) {
    const kind = str(p, 'kind'), a = n(p, 'a'), b = n(p, 'b'), two = 'That multiplies only the first terms and the last terms. The two in the middle are missing.'
    if (kind === 'long') { const q = nums(p, 'q'); return [mistake(poly([q[0], q[1], 0, b * q[2]]), 'Every term in the second set of parentheses gets multiplied by both terms in the first.'), mistake(poly([...q, 0]), `That multiplies by ${m('x')} only. The ${S(b)} multiplies every term too.`), mistake(poly(times([1, -b], q)), `Check the sign of the ${S(b)}: it goes into every product.`)] }
    const c = n(p, 'c'), d = n(p, 'd'), [u, v, w] = kind === 'xy' ? ['x^2', 'xy', 'y^2'] : ['x^2', 'x', '']
    return [mistake(sum([[a * c, u], [b * d, w]]), two), mistake(sum([[a * c, u], [a * d + b * c, v], [-b * d, w]]), `Check the last sign: ${S(b)} × ${inside(S(d))} = ${S(b * d)}`.replace(/$/, '.')), mistake(sum([[a * c, u], [b + d, v], [b * d, w]]), 'The middle comes from multiplying across, not from adding the two numbers.'), mistake(sum([[a * c, u], [-(a * d + b * c), v], [b * d, w]]), 'The size of the middle term is right. Check the signs of the two products that make it.'), mistake(sum([[a * c, u], [a * d + b * c, v], [b + d, w]]), 'The last term comes from multiplying the two last parts, not adding them.')]
  },
}

// ---------- 10.05 Special products ----------

const S1005: MathGenerator = {
  id: 'ma.s10.05', v: 1, softTime: [12, 18, 28],
  when: 'Squaring a sum in parentheses, or multiplying a sum by a difference, in one line.',
  idea: '`(a + b)^2` is `a^2 + 2ab + b^2`: the middle part is there twice, so never leave it out. `(a + b)(a − b)` is `a^2 − b^2`, because the middle parts cancel. Spot which one you have before you start.',
  gen(r, tier) {
    const pm = r.bool(), v = tier === 3 && r.bool(0.6) ? 'y' : '', up = tier === 3 && !v
    const [a, b] = until(() => { const a = tier === 1 ? 1 : r.int(up ? 1 : 2, 6), b = tier === 1 ? r.int(2, 12) : r.int(1, 9); return primitive(a, b) && a * b > 1 ? [a, b] : null }), s = r.bool() ? 1 : -1, x = up ? 'x^2' : 'x'
    const first = br(sum([[a, x], [b, v]])), second = br(sum([[a, x], [-b, v]])), X = up ? 'x^4' : 'x^2', V = v ? 'y^2' : ''
    return pm ? algebra(this.id, tier, { kind: 'pm', a, b, x, v }, `Expand ${m(s > 0 ? `${first}${second}` : `${second}${first}`)}.`, sum([[a * a, X], [-b * b, V]]), 'simplest', v ? 'xy' : 'x')
      : algebra(this.id, tier, { kind: 'square', a, b: s * b, x, v }, `Expand ${m(`${s > 0 ? first : second}^2`)}.`, sum([[a * a, X], [2 * a * s * b, `${x}${v}`], [b * b, V]]), 'simplest', v ? 'xy' : 'x')
  },
  steps(p) {
    const a = n(p, 'a'), b = n(p, 'b'), x = str(p, 'x'), v = str(p, 'v'), X = x === 'x' ? 'x^2' : 'x^4', V = v ? 'y^2' : '', [f, l] = [term(a, x), term(Math.abs(b), v)]
    const sq = (t: string, d: string) => (`${t}^2` === d ? m(d) : eq(`${/^\w$/.test(t) || /^\d+$/.test(t) ? t : br(t)}^2`, d))
    if (str(p, 'kind') === 'pm') return [say(`It’s a sum times a difference, so the middle terms cancel, and it’s one square minus the other.`), say(`The squares: ${sq(f, term(a * a, X))} and ${sq(l, term(b * b, V))}`), end(`So it’s ${m(sum([[a * a, X], [-b * b, V]]))}.`, p)]
    return [say(`The first term squared: ${sq(f, term(a * a, X))}`), say(`Twice the two multiplied: ${eq(`2 · ${f} · ${b < 0 ? br(term(b, v)) : l}`, term(2 * a * b, `${x}${v}`))}`), say(`The last term squared: ${sq(l, term(b * b, V))}`), end(`Together: ${m(sum([[a * a, X], [2 * a * b, `${x}${v}`], [b * b, V]]))}`, p)]
  },
  mistakes(p) {
    const a = n(p, 'a'), b = n(p, 'b'), x = str(p, 'x'), v = str(p, 'v'), X = x === 'x' ? 'x^2' : 'x^4', V = v ? 'y^2' : '', mid = `${x}${v}`
    if (str(p, 'kind') === 'pm') return [mistake(sum([[a * a, X], [b * b, V]]), 'A plus times a minus is a minus, so the second square is taken away.'), mistake(sum([[a * a, X], [2 * a * b, mid], [-b * b, V]]), 'The middle terms have opposite signs, so they cancel.'), mistake(sum([[a * a, X], [-2 * a * b, mid], [b * b, V]]), 'That squares one set of parentheses. The signs here are different, so the middle cancels.'), ...(a > 1 ? [mistake(sum([[a, X], [-b * b, V]]), `The ${a} gets squared too.`)] : [])]
    return [mistake(sum([[a * a, X], [b * b, V]]), 'The middle term is missing: squaring what’s in parentheses multiplies all of it by itself.'), mistake(sum([[a * a, X], [a * b, mid], [b * b, V]]), 'The middle product comes up twice, so double it.'), mistake(sum([[a * a, X], [2 * a * b, mid], [-b * b, V]]), 'A number times itself is positive, so the last term is added.'), mistake(sum([[a * a, X], [-2 * a * b, mid], [b * b, V]]), 'The middle term takes the sign from inside the parentheses.'), ...(a > 1 ? [mistake(sum([[a, X], [2 * a * b, mid], [b * b, V]]), `The ${a} gets squared too.`)] : [])]
  },
}

// ---------- 10.06 Factoring out the greatest common factor ----------

const S1006: MathGenerator = {
  id: 'ma.s10.06', v: 1, softTime: [15, 20, 30],
  when: 'The first thing to try whenever you factor.',
  idea: 'Take out the biggest number that divides every term, and each letter to the lowest power it has anywhere. Then divide each term by what you took out. If a whole term comes out, it leaves a 1 behind, not nothing.',
  gen(r, tier) {
    const g = r.int(2, 9), two = tier === 3 && r.bool(0.65)
    if (tier === 3 && !two) {
      // A whole bracket in common: 3x(x − 4) + 5(x − 4).
      const [a, b, c] = until(() => { const a = r.int(1, 7), b = signed(r, 1, 9), c = signed(r, 1, 9); return primitive(a, b) && !(a === 1 && b === c) ? [a, b, c] : null })
      return algebra(this.id, tier, { kind: 'group', a, b, c }, `Factor ${m(`${term(a, 'x')}${bin(1, c)} ${signOf(b)} ${Math.abs(b) === 1 ? '' : Math.abs(b)}${bin(1, c)}`)}.`, pair(bin(1, c), bin(a, b)), 'factored')
    }
    if (two) {
      const [a, b] = until(() => { const a = r.int(1, 7), b = signed(r, 1, 7); return primitive(a, b) && (a > 1 || Math.abs(b) > 1) ? [a, b] : null }), i = r.int(1, 3), j = r.int(1, 3)
      return algebra(this.id, tier, { kind: 'xy', g, a, b, i, j }, `Factor out the greatest common factor of ${m(sum([[g * a, `${pow('x', i + 1)}${pow('y', j)}`], [g * b, `${pow('x', i)}${pow('y', j + 1)}`]]))}.`, `${g}${pow('x', i)}${pow('y', j)}${br(sum([[a, 'x'], [b, 'y']]))}`, 'gcf', 'xy')
    }
    const e = r.int(1, 3), cs = until(() => { const cs = tier === 1 ? [r.int(1, 7), signed(r, 1, 9)] : [r.int(1, 6), signed(r, 1, 7), r.bool(0.35) ? 1 : signed(r, 1, 7)]; return gcds(cs) === 1 && tame(cs.map((c) => g * c), 72) ? cs : null })
    const e2 = tier === 1 ? r.int(1, 2) : 1
    // T1 may skip a power: 12x^4 + 8x^2.
    const inner = tier === 1 && e2 === 2 ? [cs[0], 0, cs[1]] : cs
    return algebra(this.id, tier, { kind: 'x', g, e, cs: strs(inner) }, `Factor out the greatest common factor of ${m(poly([...inner.map((c) => g * c), ...Array.from({ length: e }, () => 0)]))}.`, `${g}${pow('x', e)}${br(poly(inner))}`, 'gcf')
  },
  steps(p) {
    const kind = str(p, 'kind')
    if (kind === 'group') { const [a, b, c] = ['a', 'b', 'c'].map((k) => n(p, k)); return [say(`Both parts have ${m(bin(1, c))}, so take it out like any other factor.`), say(`What’s left is ${m(term(a, 'x'))} from the first and ${S(b)} from the second.`), end(`So it’s ${m(pair(bin(1, c), bin(a, b)))}.`, p)] }
    const g = n(p, 'g')
    if (kind === 'xy') { const [a, b, i, j] = ['a', 'b', 'i', 'j'].map((k) => n(p, k)), f = `${g}${pow('x', i)}${pow('y', j)}`; return [say(`The biggest number that divides ${g * a} and ${Math.abs(g * b)} is ${g}.`), say(`The lowest powers are ${m(pow('x', i))} and ${m(pow('y', j))}, so ${m(f)} comes out.`), end(`Dividing each term by it leaves ${m(sum([[a, 'x'], [b, 'y']]))}: ${m(`${f}${br(sum([[a, 'x'], [b, 'y']]))}`)}`, p)] }
    const e = n(p, 'e'), cs = nums(p, 'cs'), f = `${g}${pow('x', e)}`
    return [say(`The biggest number that divides ${words(cs.filter(Boolean).map((c) => String(Math.abs(g * c))))} is ${g}.`), say(`The lowest power of ${m('x')} is ${m(pow('x', e))}, so ${m(f)} comes out.`), end(`Dividing each term by it leaves ${m(poly(cs))}: ${m(`${f}${br(poly(cs))}`)}`, p)]
  },
  mistakes(p) {
    const kind = str(p, 'kind'), first = 'That divides only the first term. Every term gets divided by what you take out.'
    if (kind === 'group') { const [a, b, c] = ['a', 'b', 'c'].map((k) => n(p, k)); return [mistake(`${bin(1, c)}${bin(a, -b)}`, `${back}: the sign of the ${Math.abs(b)} isn’t right.`), mistake(`${term(a * b, 'x')}${bin(1, c)}`, 'The parts left over are added, not multiplied. Put them in parentheses.'), mistake(`${bin(1, c)}^2${bin(a, b)}`, 'The parentheses come out once.')] }
    const g = n(p, 'g')
    if (kind === 'xy') { const [a, b, i, j] = ['a', 'b', 'i', 'j'].map((k) => n(p, k)), f = `${g}${pow('x', i)}${pow('y', j)}`; return [mistake(`${f}${br(sum([[a, 'x'], [-b, 'y']]))}`, `${back}: a sign inside the parentheses isn’t right.`), mistake(`${f}${br(sum([[a, 'x'], [b, '']]))}`, `The second term still has a ${m('y')} left over.`), mistake(`${f}${br(sum([[a, 'x'], [g * b, 'y']]))}`, first)] }
    const e = n(p, 'e'), cs = nums(p, 'cs'), f = `${g}${pow('x', e)}`
    return [mistake(`${f}${br(poly([cs[0], ...cs.slice(1).map((c) => g * c)]))}`, first), ...(cs.at(-1) === 1 ? [mistake(`${f}${br(poly([...cs.slice(0, -1), 0]))}`, 'A term that comes out whole leaves 1 behind, not nothing.')] : []), mistake(`${f}${br(poly([cs[0], ...minus(cs.slice(1))]))}`, `${back}: a sign inside the parentheses isn’t right.`)]
  },
}

// ---------- 10.07 and 10.08 Factoring quadratics ----------

/** Pairs that multiply to c, as a worked line: which pair adds to b. */
const hunt = (b: number, c: number, u: number, v: number): string => `Find two numbers that multiply to ${S(c)} and add to ${S(b)}: ${S(u)} and ${S(v)}, since ${S(u)} × ${inside(S(v))} = ${S(c)}`
const S1007: MathGenerator = {
  id: 'ma.s10.07', v: 1, softTime: [15, 22, 35],
  when: 'Undoing two sets of parentheses that were multiplied, when `x^2` has no number in front.',
  idea: 'In `(x + p)(x + q)` the last term is `p` times `q` and the middle one is `p` plus `q`. So look for two numbers that multiply to the last term and add to the middle one. If the last term is negative, their signs differ.',
  gen(r, tier) {
    if (tier === 3) {
      if (r.bool()) { const [u, v] = until(() => { const u = signed(r, 1, 9), v = signed(r, 1, 9); return u + v !== 0 && u !== v ? [u, v] : null }); return algebra(this.id, tier, { kind: 'xy', g: 1, u, v }, `Factor ${m(sum([[1, 'x^2'], [u + v, 'xy'], [u * v, 'y^2']]))}.`, `${bin(1, u, 'x', 'y')}${bin(1, v, 'x', 'y')}`, 'factored', 'xy') }
      const [g, u, v] = until(() => { const g = r.int(2, 5), u = signed(r, 1, 9), v = signed(r, 1, 9); return u + v !== 0 && u !== v && Math.abs(g * u * v) <= 150 ? [g, u, v] : null })
      return algebra(this.id, tier, { kind: 'g', g, u, v }, `Factor ${m(poly([g, g * (u + v), g * u * v]))} completely.`, `${g}${bin(1, u)}${bin(1, v)}`, 'factored')
    }
    const [u, v] = until(() => { const s = r.bool(0.3) ? -1 : 1, u = tier === 1 ? s * r.int(1, 9) : signed(r, 1, 12), v = tier === 1 ? s * r.int(1, 9) : signed(r, 1, 12); return u + v !== 0 && u !== v && Math.abs(u * v) <= 72 && (tier === 1 || u < 0 || v < 0) ? [u, v] : null })
    return algebra(this.id, tier, { kind: 'x', g: 1, u, v }, `Factor ${m(poly([1, u + v, u * v]))}.`, `${bin(1, u)}${bin(1, v)}`, 'factored')
  },
  steps(p) {
    const kind = str(p, 'kind'), [g, u, v] = ['g', 'u', 'v'].map((k) => n(p, k)), w = kind === 'xy' ? 'y' : '', done = `${g > 1 ? g : ''}${bin(1, u, 'x', w)}${bin(1, v, 'x', w)}`
    return [...(g > 1 ? [say(`Take out what every term shares first: ${eq(poly([g, g * (u + v), g * u * v]), `${g}${br(poly([1, u + v, u * v]))}`)}`)] : []), say(`${hunt(u + v, u * v, u, v)}.`), say(`And ${S(u)} ${v < 0 ? '−' : '+'} ${Math.abs(v)} = ${S(u + v)}`), end(`So it’s ${m(done)}.`, p)]
  },
  mistakes(p) {
    const kind = str(p, 'kind'), [g, u, v] = ['g', 'u', 'v'].map((k) => n(p, k)), w = kind === 'xy' ? 'y' : '', f = (a: number, b: number, k = g) => `${k > 1 ? k : ''}${bin(1, a, 'x', w)}${bin(1, b, 'x', w)}`
    const out = [mistake(f(-u, -v), `${back}: the last term is right, but the middle one has the wrong sign.`), mistake(f(u, -v), `${back}: the last term’s sign isn’t right. ${u * v < 0 ? 'It’s negative, so the two numbers have different signs.' : 'It’s positive, so the two numbers have the same sign.'}`), mistake(f(-u, v), `${back}: the last term’s sign isn’t right. ${u * v < 0 ? 'It’s negative, so the two numbers have different signs.' : 'It’s positive, so the two numbers have the same sign.'}`)]
    if (g > 1) out.push(mistake(f(u, v, 1), `The ${g} that came out first is still a factor.`))
    // Another pair with the right product, but not the right sum.
    const c = u * v
    for (let k = 1; k * k <= Math.abs(c); k++) if (c % k === 0 && ![u, v].includes(k) && ![u, v].includes(-k)) { for (const s of [1, -1]) out.push(mistake(f(s * k, (s * c) / k), `Those multiply to ${S(c)}, but they have to add to ${S(u + v)}.`)); break }
    return out
  },
}

const S1008: MathGenerator = {
  id: 'ma.s10.08', v: 1, softTime: [25, 35, 50],
  when: 'Factoring when `x^2` has a number in front.',
  idea: 'For `2x^2 + 7x + 3`, multiply the ends: 2 × 3 = 6. Find two numbers that multiply to 6 and add to 7: 1 and 6. Split the middle term with them, `2x^2 + x + 6x + 3`, then factor in pairs: `x(2x + 1) + 3(2x + 1)`.',
  gen(r, tier) {
    const [g, a, b, c, d] = until(() => {
      const g = tier === 3 && r.bool(0.4) ? r.int(2, 4) : 1, a = tier === 1 ? r.pick([2, 3, 5]) : r.int(2, tier === 2 ? 5 : 7), c = tier === 1 || tier === 2 ? r.pick([1, 1, tier]) : r.int(1, 5)
      const b = tier === 1 ? r.int(1, 7) : signed(r, 1, 9), d = tier === 1 ? r.int(1, 7) : signed(r, 1, 9), mid = a * d + b * c
      return primitive(a, b) && primitive(c, d) && mid !== 0 && !(a === c && b === d) && (g > 1 || tier < 3 || c > 1) && Math.abs(g * b * d) <= 90 && Math.abs(g * mid) <= 90 && a * c * g <= 40 ? [g, a, b, c, d] : null
    })
    return algebra(this.id, tier, { g, a, b, c, d }, `Factor ${m(poly([g * a * c, g * (a * d + b * c), g * b * d]))}${g > 1 ? ' completely' : ''}.`, `${g > 1 ? g : ''}${bin(a, b)}${bin(c, d)}`, 'factored')
  },
  steps(p) {
    const [g, a, b, c, d] = ['g', 'a', 'b', 'c', 'd'].map((k) => n(p, k)), [A, B, C] = [a * c, a * d + b * c, b * d], u = a * d, v = b * c
    // ax·cx + ax·d + b·cx + b·d: ax(cx + d) + b(cx + d).
    return [
      ...(g > 1 ? [say(`Take out what every term shares first: ${eq(poly([g * A, g * B, g * C]), `${g}${br(poly([A, B, C]))}`)}`)] : []),
      say(`Multiply the ends: ${A} × ${inside(S(C))} = ${S(A * C)}`),
      say(`${hunt(B, A * C, u, v)}.`),
      say(`Split the middle and factor in pairs: ${eq(sum([[A, 'x^2'], [u, 'x'], [v, 'x'], [C, '']]), `${term(a, 'x')}${bin(c, d)} ${signOf(b)} ${Math.abs(b) === 1 ? '' : Math.abs(b)}${bin(c, d)}`)}`),
      end(`${m(bin(c, d))} is in both, so it comes out: ${m(`${g > 1 ? g : ''}${bin(a, b)}${bin(c, d)}`)}`, p),
    ]
  },
  mistakes(p) {
    const [g, a, b, c, d] = ['g', 'a', 'b', 'c', 'd'].map((k) => n(p, k)), f = (a: number, b: number, c: number, d: number, k = g) => `${k > 1 ? k : ''}${bin(a, b)}${bin(c, d)}`
    const out = [mistake(f(a, -b, c, -d), `${back}: the middle term has the wrong sign.`), mistake(f(a, b, c, -d), `${back}: the last term has the wrong sign.`), mistake(f(a, -b, c, d), `${back}: the last term has the wrong sign.`)]
    if (primitive(a, d) && primitive(c, b)) out.push(mistake(f(a, d, c, b), `${back}: the ends are right, but the middle term isn’t. Try swapping the two last numbers.`), mistake(f(a, -d, c, -b), `${back}: the ends are right, but the middle term isn’t.`))
    if (g > 1) out.push(mistake(f(a, b, c, d, 1), `The ${g} that came out first is still a factor.`))
    return [...out, mistake(`${bin(1, a * d)}${bin(1, b * c)}`, `Those are the two numbers for splitting the middle term. The ${a * c} in front still has to go somewhere.`)]
  },
}

// ---------- 10.09 Difference of squares and perfect squares ----------

const S1009: MathGenerator = {
  id: 'ma.s10.09', v: 1, softTime: [10, 18, 30],
  when: 'Spotting squares, so factoring takes one line.',
  idea: 'One square minus another always splits: `a^2 − b^2 = (a − b)(a + b)`. Three terms with squares at both ends may be one factor squared: check that the middle is twice the two roots multiplied. A sum of two squares doesn’t factor.',
  gen(r, tier) {
    const square = tier > 1 && r.bool(), v = tier === 3 && r.bool() ? 'y' : '', g = tier === 3 && !v ? r.int(2, 5) : 1
    const [a, b] = until(() => { const a = tier === 1 ? 1 : r.int(tier === 2 ? (square ? 1 : 2) : 1, 5), b = r.int(tier === 1 ? 2 : 1, tier === 1 ? 12 : 9); return primitive(a, b) && g * a * a <= 60 && g * b * b <= 200 && a + b > 2 ? [a, b] : null })
    const s = square ? (r.bool() ? 1 : -1) : 0, V = v ? 'y^2' : '', pre = g > 1 ? g : ''
    const ts = square ? [[g * a * a, 'x^2'], [2 * g * a * b * s, `x${v}`], [g * b * b, V]] as const : [[g * a * a, 'x^2'], [-g * b * b, V]] as const
    // T1 is differences of squares, some written with the number first.
    const turned = tier === 1 && r.bool(0.3)
    const shown = turned ? sum([[b * b, ''], [-1, 'x^2']]) : sum(ts)
    return algebra(this.id, tier, { a, b, s, g, v, turned }, `Factor ${m(shown)}${g > 1 ? ' completely' : ''}.`, turned ? `${br(sum([[b, ''], [-1, 'x']]))}${br(sum([[b, ''], [1, 'x']]))}` : square ? `${pre}${bin(a, s * b, 'x', v)}^2` : `${pre}${bin(a, -b, 'x', v)}${bin(a, b, 'x', v)}`, 'factored', v ? 'xy' : 'x')
  },
  steps(p) {
    const [a, b, s, g] = ['a', 'b', 's', 'g'].map((k) => n(p, k)), v = str(p, 'v'), V = v ? 'y^2' : '', turned = p.params.turned === true
    const sq = (t: string, k: number, L: string) => `${m(term(k * k, L))} is ${m(`${/^\w$/.test(t) || /^\d+$/.test(t) ? t : br(t)}^2`)}`
    const lead: Step[] = g > 1 ? [say(`Take out the ${g} every term shares first: it leaves ${m(s ? sum([[a * a, 'x^2'], [2 * a * b * s, `x${v}`], [b * b, V]]) : sum([[a * a, 'x^2'], [-b * b, V]]))}.`)] : []
    const each = [...(a > 1 ? [sq(term(a, 'x'), a, 'x^2')] : []), ...(b > 1 ? [sq(term(b, v), b, V)] : [])], ends = `Both ends are squares: ${each.join(', and ')}.`
    if (!s) return [...lead, say(ends), end(`One square minus another: ${m(turned ? `${br(sum([[b, ''], [-1, 'x']]))}${br(sum([[b, ''], [1, 'x']]))}` : `${g > 1 ? g : ''}${bin(a, -b, 'x', v)}${bin(a, b, 'x', v)}`)}`, p)]
    return [...lead, say(ends), say(`Twice the two multiplied is the middle term: ${eq(`2 · ${term(a, 'x')} · ${term(b, v)}`, term(2 * a * b, `x${v}`))}`), end(`So it’s one factor squared, with the middle term’s sign: ${m(`${g > 1 ? g : ''}${bin(a, s * b, 'x', v)}^2`)}`, p)]
  },
  mistakes(p) {
    const [a, b, s, g] = ['a', 'b', 's', 'g'].map((k) => n(p, k)), v = str(p, 'v'), pre = g > 1 ? g : '', f = (t: number) => bin(a, t, 'x', v), out: Mistake[] = []
    if (!s) out.push(mistake(`${pre}${f(-b)}^2`, 'Squaring that leaves a middle term. One factor has a plus and the other a minus, so it cancels.'), mistake(`${pre}${f(b)}^2`, 'Squaring that leaves a middle term. One factor has a plus and the other a minus, so it cancels.'), ...(b * b !== b ? [mistake(`${pre}${bin(a, -b * b, 'x', v)}${bin(a, b * b, 'x', v)}`, `Use the number whose square is ${b * b}, which is ${b}.`)] : []))
    else out.push(mistake(`${pre}${f(-s * b)}^2`, 'The sign inside the parentheses comes from the middle term.'), mistake(`${pre}${f(-b)}${f(b)}`, 'Those signs would make the middle term cancel, and here there is one.'))
    if (p.params.turned === true) out.push(mistake(`${bin(1, -b)}${bin(1, b)}`, `The ${b * b} comes first and ${m('x^2')} is taken away, so the order in the factor with the minus matters.`))
    if (g > 1) out.push(mistake(s ? `${f(s * b)}^2` : `${f(-b)}${f(b)}`, `The ${g} that came out first is still a factor.`))
    return out
  },
}

// ---------- 10.10 Factoring by grouping ----------

const S1010: MathGenerator = {
  id: 'ma.s10.10', v: 1, softTime: [22, 28, 42],
  when: 'Factoring four terms with no factor they all share.',
  idea: 'Take the terms in pairs and factor each pair by itself. If the same parentheses turn up in both, that’s a common factor, and it comes out: `x^2(x + 3) + 2(x + 3)` is `(x^2 + 2)(x + 3)`. If the signs don’t match, take a negative out of the second pair.',
  gen(r, tier) {
    // (ax² + b)(cx + d), so the four terms have no like ones.
    if (tier === 3 && r.bool()) { const [a, b, c, d] = until(() => { const v = [r.int(1, 4), signed(r, 1, 7), r.int(1, 4), signed(r, 1, 7)]; return primitive(v[0], v[1]) && primitive(v[2], v[3]) && v[0] * v[2] > 1 ? v : null }); return algebra(this.id, tier, { kind: 'xy', a, b, c, d }, `Factor ${m(sum([[a * c, 'xy'], [a * d, 'x'], [b * c, 'y'], [b * d, '']]))}.`, `${bin(a, b)}${bin(c, d, 'y')}`, 'factored', 'xy') }
    if (tier === 3) { const [k, d] = until(() => { const k = r.int(1, 6), d = signed(r, 1, 7); return Math.abs(d) !== k ? [k, d] : null }); return algebra(this.id, tier, { kind: 'more', k, d }, `Factor ${m(poly([1, d, -k * k, -k * k * d]))} completely.`, `${bin(1, -k)}${bin(1, k)}${bin(1, d)}`, 'factored') }
    const [a, b, c, d] = until(() => { const a = tier === 1 ? 1 : r.int(1, 4), c = tier === 1 ? 1 : r.int(1, 4), b = tier === 1 ? r.int(1, 9) : signed(r, 1, 7, 0.6), d = tier === 1 ? r.int(1, 9) : signed(r, 1, 7); return primitive(a, b) && primitive(c, d) && (tier === 1 || a * c > 1) && (b > 0 || !(Number.isInteger(Math.sqrt(a)) && Number.isInteger(Math.sqrt(-b)))) ? [a, b, c, d] : null })
    return algebra(this.id, tier, { kind: 'cubic', a, b, c, d }, `Factor ${m(poly([a * c, a * d, b * c, b * d]))}.`, `${br(poly([a, 0, b]))}${bin(c, d)}`, 'factored')
  },
  steps(p) {
    const kind = str(p, 'kind'), d = n(p, 'd')
    if (kind === 'more') { const k = n(p, 'k'); return [say(`The first pair: ${eq(poly([1, d, 0, 0]), `x^2${bin(1, d)}`)}`), say(`The second, taking out a negative: ${eq(poly([-k * k, -k * k * d]), `−${k === 1 ? '' : k * k}${bin(1, d)}`)}`), say(`The same factor is in both: ${m(`${br(poly([1, 0, -k * k]))}${bin(1, d)}`)}`), end(`The first factor is a difference of squares, so it splits again: ${m(`${bin(1, -k)}${bin(1, k)}${bin(1, d)}`)}`, p)] }
    const [a, b, c] = ['a', 'b', 'c'].map((k) => n(p, k)), one = Math.abs(b) === 1 ? '' : Math.abs(b), s = b < 0 ? '−' : ''
    const [X, L, B] = kind === 'xy' ? [term(a, 'x'), bin(c, d, 'y'), bin(a, b)] : [term(a, 'x^2'), bin(c, d), br(poly([a, 0, b]))]
    const [first, second] = kind === 'xy' ? [sum([[a * c, 'xy'], [a * d, 'x']]), sum([[b * c, 'y'], [b * d, '']])] : [poly([a * c, a * d, 0, 0]), poly([b * c, b * d])]
    return [say(`The first pair: ${eq(first, `${X}${L}`)}`), say(one === '' && b > 0 ? `The second pair is already one ${m(L)}.` : `The second${b < 0 ? ', taking out a negative' : ''}: ${eq(second, `${s}${one}${L}`)}`), end(`${m(L)} is in both, so it comes out: ${m(`${B}${L}`)}`, p)]
  },
  mistakes(p) {
    const kind = str(p, 'kind'), d = n(p, 'd')
    if (kind === 'more') { const k = n(p, 'k'); return [mistake(`${br(poly([1, 0, k * k]))}${bin(1, d)}`, 'Taking a negative out of the second pair leaves a minus in the first factor.'), mistake(`${bin(1, -k)}^2${bin(1, d)}`, 'A difference of squares splits into a plus and a minus.')] }
    const [a, b, c] = ['a', 'b', 'c'].map((k) => n(p, k)), B = (x: number) => (kind === 'xy' ? bin(a, x) : br(poly([a, 0, x]))), L = (x: number) => (kind === 'xy' ? bin(c, x, 'y') : bin(c, x))
    return [mistake(`${B(-b)}${L(d)}`, `${back}: the sign that came out of the second pair isn’t right.`), mistake(`${B(b)}${L(-d)}`, `${back}: the sign inside the shared factor isn’t right.`), mistake(`${B(b)}${L(d)}^2`, 'The shared factor comes out once.')]
  },
}

// ---------- 10.11 Sums and differences of cubes ----------

const S1011: MathGenerator = {
  id: 'ma.s10.11', v: 1, softTime: [15, 25, 35],
  when: 'Factoring one cube plus or minus another.',
  idea: '`a^3 + b^3 = (a + b)(a^2 − ab + b^2)`, and `a^3 − b^3 = (a − b)(a^2 + ab + b^2)`. The first factor keeps the sign, the middle of the second has the other one, and the last is always plus. The second never factors further.',
  gen(r, tier) {
    const s = r.bool() ? 1 : -1
    const [a, b] = until(() => { const a = tier === 1 ? 1 : r.int(tier === 2 ? 2 : 1, 5), b = r.int(1, tier === 1 ? 10 : 5); return primitive(a, b) && a + b > 2 - (tier === 1 ? 1 : 0) ? [a, b] : null })
    const v = tier === 3 && r.bool() ? 'y' : '', g = tier === 3 && !v ? r.int(2, 5) : 1, lead = tier === 3 && !v && r.bool() ? 'x' : ''
    const cube = (k: number, L: string) => [g * k ** 3, L] as const
    return algebra(this.id, tier, { a, b, s, v, g, lead }, `Factor ${m(sum([cube(a, lead ? 'x^4' : 'x^3'), [s * g * b ** 3, v ? 'y^3' : lead]]))}${g > 1 ? ' completely' : ''}.`, cubes(a, s * b, v, g, lead), 'factored', v ? 'xy' : 'x')
  },
  steps(p) {
    const [a, b, s, g] = ['a', 'b', 's', 'g'].map((k) => n(p, k)), v = str(p, 'v'), lead = str(p, 'lead'), V = (k: number) => (v ? pow('y', k) : '')
    const cu = (k: number, L: string, L3: string) => { const t = term(k, L); return `${m(term(k ** 3, L3))} is ${m(`${/^\w$/.test(t) || /^\d+$/.test(t) ? t : br(t)}^3`)}` }
    return [
      ...(g > 1 ? [say(`Take out what both terms share first, ${m(`${g}${lead}`)}. It leaves ${m(sum([[a ** 3, 'x^3'], [s * b ** 3, V(3)]]))}.`)] : []),
      say(`Both terms are cubes: ${[...(a > 1 ? [cu(a, 'x', 'x^3')] : []), ...(b > 1 || !v ? [cu(b, v, V(3))] : [])].join(', and ')}.`),
      say(`The first factor keeps the sign: ${m(bin(a, s * b, 'x', v))}`),
      end(`The second has the squares and the product, with the other sign: ${m(cubes(a, s * b, v, g, lead))}`, p),
    ]
  },
  mistakes(p) {
    const [a, b, s, g] = ['a', 'b', 's', 'g'].map((k) => n(p, k)), v = str(p, 'v'), lead = str(p, 'lead'), t = s * b, pre = `${g > 1 ? g : ''}${lead}`, V = (k: number) => (v ? pow('y', k) : '')
    const second = (mid: number, last: number) => br(sum([[a * a, 'x^2'], [mid, `x${v}`], [last, V(2)]]))
    return [mistake(`${pre}${bin(a, t, 'x', v)}^3`, 'Cubing what’s in parentheses makes more than two terms. A sum of cubes isn’t the cube of a sum.'), mistake(`${pre}${bin(a, t, 'x', v)}${second(a * t, b * b)}`, 'The middle of the second factor has the opposite sign to the first.'), mistake(`${pre}${bin(a, t, 'x', v)}${second(-2 * a * t, b * b)}`, 'The middle term isn’t doubled here: it’s just the two multiplied.'), mistake(`${pre}${bin(a, -t, 'x', v)}${second(a * t, b * b)}`, 'The first factor keeps the sign from the problem.'), mistake(`${pre}${bin(a, t, 'x', v)}${second(-a * t, -b * b)}`, 'The last term is a square, so it’s always added.'), ...(g > 1 ? [mistake(cubes(a, t, v, 1, ''), `What came out first, ${m(`${g}${lead}`)}, is still a factor.`)] : [])]
  },
}
/** g·lead·(ax + t)(a²x² − atx + t²). */
function cubes(a: number, t: number, v: string, g: number, lead: string): string {
  const V = (k: number) => (v ? pow('y', k) : '')
  return `${g > 1 ? g : ''}${lead}${bin(a, t, 'x', v)}${br(sum([[a * a, 'x^2'], [-a * t, `x${v}`], [t * t, V(2)]]))}`
}

// ---------- 10.12 Factoring completely ----------

const S1012: MathGenerator = {
  id: 'ma.s10.12', v: 1, softTime: [22, 32, 45],
  when: 'Choosing which kind of factoring to use, and when to stop.',
  idea: 'Always take out the common factor first. Then count terms: two may be a difference of squares or cubes, three a pair of factors, four a grouping. Look at each factor again, because one may factor further. Stop when none does.',
  gen(r, tier) {
    const g = r.int(2, 6)
    if (tier === 1) { const b = r.int(1, 9), lead = r.bool(0.4) ? 'x' : ''; return algebra(this.id, tier, { kind: 'squares', g, b, lead }, `Factor ${m(sum([[g, lead ? 'x^3' : 'x^2'], [-g * b * b, lead]]))} completely.`, `${g}${lead}${bin(1, -b)}${bin(1, b)}`, 'factored') }
    if (tier === 2) {
      const [u, v] = until(() => { const u = signed(r, 1, 8), v = signed(r, 1, 8); return u + v !== 0 && Math.abs(u * v * g) <= 150 ? [u, v] : null }), e = r.int(0, 2)
      return algebra(this.id, tier, { kind: 'three', g, e, u, v }, `Factor ${m(poly([g, g * (u + v), g * u * v, ...Array.from({ length: e }, () => 0)]))} completely.`, `${g}${pow('x', e)}${pair(bin(1, u), bin(1, v))}`, 'factored')
    }
    const kind = r.pick(['four', 'quad', 'lead'])
    if (kind === 'four') {
      const [a, b] = until(() => { const a = r.int(1, 3), b = r.int(1, 5); return primitive(a, b) && a + b > 2 ? [a, b] : null }), k = r.pick([1, 2, 3])
      return algebra(this.id, tier, { kind, g: k, a, b }, `Factor ${m(sum([[k * a ** 4, 'x^4'], [-k * b ** 4, '']]))} completely.`, `${k > 1 ? k : ''}${bin(a, -b)}${bin(a, b)}${br(poly([a * a, 0, b * b]))}`, 'factored')
    }
    if (kind === 'quad') { const [a, b] = until(() => { const a = r.int(1, 6), b = r.int(1, 6); return a < b ? [a, b] : null }), one = r.bool(); return one ? algebra(this.id, tier, { kind, g: 1, a, b }, `Factor ${m(poly([1, 0, -(a * a + b * b), 0, a * a * b * b]))} completely.`, `${bin(1, -a)}${bin(1, a)}${bin(1, -b)}${bin(1, b)}`, 'factored') : algebra(this.id, tier, { kind: 'half', g: 1, a, b }, `Factor ${m(poly([1, 0, b - a * a, 0, -a * a * b]))} completely.`, `${bin(1, -a)}${bin(1, a)}${br(poly([1, 0, b]))}`, 'factored') }
    const [a, b, c, d] = until(() => { const v = [r.int(2, 4), signed(r, 1, 6), r.int(1, 2), signed(r, 1, 6)], mid = v[0] * v[3] + v[1] * v[2]; return primitive(v[0], v[1]) && primitive(v[2], v[3]) && mid !== 0 && !(v[0] === v[2] && v[1] === v[3]) && Math.abs(g * v[1] * v[3]) <= 90 && Math.abs(g * mid) <= 90 ? v : null })
    return algebra(this.id, tier, { kind, g, a, b, c, d }, `Factor ${m(poly([g * a * c, g * (a * d + b * c), g * b * d, 0]))} completely.`, `${g}x${bin(a, b)}${bin(c, d)}`, 'factored')
  },
  steps(p) {
    const kind = str(p, 'kind'), g = n(p, 'g')
    if (kind === 'squares') { const b = n(p, 'b'), lead = str(p, 'lead'); return [say(`Both terms share ${m(`${g}${lead}`)}: ${eq(sum([[g, lead ? 'x^3' : 'x^2'], [-g * b * b, lead]]), `${g}${lead}${br(poly([1, 0, -b * b]))}`)}`), end(`What’s left is a difference of squares: ${m(`${g}${lead}${bin(1, -b)}${bin(1, b)}`)}`, p)] }
    if (kind === 'three') { const [e, u, v] = ['e', 'u', 'v'].map((k) => n(p, k)), f = `${g}${pow('x', e)}`; return [say(`Every term shares ${m(f)}, so take it out: ${m(`${f}${br(poly([1, u + v, u * v]))}`)}`), say(`${hunt(u + v, u * v, u, v)}.`), end(`So it’s ${m(`${f}${pair(bin(1, u), bin(1, v))}`)}.`, p)] }
    const a = n(p, 'a'), b = n(p, 'b')
    if (kind === 'four') { const pre = g > 1 ? String(g) : '', sq = poly([a * a, 0, b * b]); return [...(g > 1 ? [say(`Both terms share ${g}, so take it out: ${m(`${g}${br(sum([[a ** 4, 'x^4'], [-(b ** 4), '']]))}`)}`)] : []), say(`It’s a difference of squares: ${m(`${pre}${br(poly([a * a, 0, -b * b]))}${br(sq)}`)}`), say(`The first factor is another one. ${m(sq)} is a sum of squares, so it stays.`), end(`So it’s ${m(`${pre}${bin(a, -b)}${bin(a, b)}${br(sq)}`)}.`, p)] }
    if (kind === 'quad' || kind === 'half') { const c = kind === 'quad' ? -b * b : b, mid = c - a * a; return [say(`Treat ${m('x^2')} as one thing: two numbers that multiply to ${S(-a * a * c)} and add to ${S(mid)} are ${S(-a * a)} and ${S(c)}.`), say(`So it’s ${m(`${br(poly([1, 0, -a * a]))}${br(poly([1, 0, c]))}`)}, and ${kind === 'quad' ? 'both factors are differences of squares' : 'the first factor is a difference of squares'}.`), end(`So it’s ${m(`${bin(1, -a)}${bin(1, a)}${kind === 'quad' ? `${bin(1, -b)}${bin(1, b)}` : br(poly([1, 0, b]))}`)}.`, p)] }
    const c = n(p, 'c'), d = n(p, 'd')
    return [say(`Every term shares ${m(`${g}x`)}, so take it out: ${m(`${g}x${br(poly([a * c, a * d + b * c, b * d]))}`)}`), say(`Multiply the ends: ${a * c} × ${inside(S(b * d))} = ${S(a * b * c * d)}. The two numbers that multiply to it and add to ${S(a * d + b * c)} are ${S(a * d)} and ${S(b * c)}.`), end(`Splitting the middle with them gives ${m(`${g}x${bin(a, b)}${bin(c, d)}`)}.`, p)]
  },
  mistakes(p) {
    const kind = str(p, 'kind'), g = n(p, 'g'), kept = (f: string) => `What came out first, ${m(f)}, is still a factor.`
    if (kind === 'squares') { const b = n(p, 'b'), lead = str(p, 'lead'), f = `${g}${lead}`; return [mistake(`${bin(1, -b)}${bin(1, b)}`, kept(f)), mistake(`${f}${bin(1, -b)}^2`, 'A difference of squares splits into a plus and a minus.'), ...(lead ? [mistake(`${g}${bin(1, -b)}${bin(1, b)}`, `Both terms had an ${m('x')} too, so it comes out with the ${g}.`)] : [])] }
    if (kind === 'three') { const [e, u, v] = ['e', 'u', 'v'].map((k) => n(p, k)), f = `${g}${pow('x', e)}`; return [mistake(`${bin(1, u)}${bin(1, v)}`, kept(f)), mistake(`${f}${bin(1, -u)}${bin(1, -v)}`, `${back}: the middle term has the wrong sign.`), mistake(`${f}${bin(1, u)}${bin(1, -v)}`, `${back}: the last term has the wrong sign.`), mistake(`${f}${bin(1, -u)}${bin(1, v)}`, `${back}: the last term has the wrong sign.`)] }
    const a = n(p, 'a'), b = n(p, 'b'), pre = g > 1 ? String(g) : ''
    if (kind === 'four') return [mistake(`${pre}${bin(a, -b)}^2${bin(a, b)}^2`, 'A sum of squares doesn’t split, so that factor stays as it is.'), ...(g > 1 ? [mistake(`${bin(a, -b)}${bin(a, b)}${br(poly([a * a, 0, b * b]))}`, kept(pre))] : [])]
    if (kind === 'quad') return [mistake(`${bin(1, -a)}^2${bin(1, -b)}^2`, 'Each difference of squares splits into a plus and a minus.'), mistake(`${bin(1, -a)}${bin(1, -b)}`, `That treats ${m('x^2')} as ${m('x')}. Each factor has ${m('x^2')} in it, and splits again.`)]
    if (kind === 'half') return [mistake(`${bin(1, -a)}^2${br(poly([1, 0, b]))}`, 'A difference of squares splits into a plus and a minus.'), mistake(`${br(poly([1, 0, a * a]))}${br(poly([1, 0, -b]))}`, `${back}: the middle term has the wrong sign.`)]
    const c = n(p, 'c'), d = n(p, 'd')
    return [mistake(`${bin(a, b)}${bin(c, d)}`, kept(`${g}x`)), mistake(`${g}${bin(a, b)}${bin(c, d)}`, `Every term had an ${m('x')} too, so it comes out with the ${g}.`), mistake(`${g}x${bin(a, -b)}${bin(c, -d)}`, `${back}: the middle term has the wrong sign.`)]
  },
}

export const S10: readonly MathGenerator[] = [S1001, S1002, S1003, S1004, S1005, S1006, S1007, S1008, S1009, S1010, S1011, S1012]
export { bin, nums, pair, strs }
