// Strand 11: quadratics. Solutions are picked first where they're whole or
// simple fractions; where they have roots in them, they come from the formula
// with everything simplified. Every equation here has real solutions, or none.

import { NO_SOLUTION } from './alg/expr.ts'
import { br, eq, m, N, poly, signOf, term, undoAdd } from './alg/write.ts'
import { algebra, end, F, frac, fraction, gcd, inside, isWhole, mistake, n, num, S, say, slip, str, until, type Frac } from './build.ts'
import { signed } from './s5.ts'
import { bin } from './s10.ts'
import { FREE, outOf, over, rad, rads } from './s6.ts'
import type { MathGenerator, Mistake, Problem, Step } from './types.ts'

const ALL = ' Give every solution.'
const less = (a: Frac, b: Frac) => Number(a.p * b.q - b.p * a.q)
/** Solutions as the answer lists them: smallest first, a double one once. */
const both = (a: Frac | number, b: Frac | number): string => { const [x, y] = [F(a), F(b)].sort(less); return x.p === y.p && x.q === y.q ? N(x) : `${N(x)}, ${N(y)}` }
/** (p ± q√k)/c as two solutions, minus first. */
const surds = (p: number, q: number, k: number, c = 1): string => `${over(p, -q, k, c)}, ${over(p, q, k, c)}`
const orBoth = (a: Frac | number, b: Frac | number): string => m(both(a, b).split(', ').map((x) => `x = ${x}`).join(' or '))
const orSurds = (p: number, q: number, k: number, c = 1): string => m(surds(p, q, k, c).split(', ').map((x) => `x = ${x}`).join(' or '))
const is = (l: string, r: string | number): string => m(`${l} = ${typeof r === 'number' ? N(r) : r}`)
const sq = (a: number): number => a * a

// ---------- 11.01 Solving with square roots ----------

const S1101: MathGenerator = {
  id: 'ma.s11.01', v: 1, softTime: [10, 20, 32],
  when: 'Solving when the only `x` is inside something squared.',
  idea: 'Get the squared part alone, then take the square root of both sides. Two numbers have the same square, so there are two answers: `x^2 = 49` gives 7 and −7. A square can’t be negative, so `x^2 = −4` has no solution.',
  gen(r, tier) {
    const ask = (e: string) => `Solve ${m(e)}.${ALL}`
    if (tier === 1) { const c = r.int(2, 15), h = r.bool(0.4) ? signed(r, 1, 20) : 0; return algebra(this.id, tier, { kind: 'plain', a: 1, h, c, k: 1 }, ask(h ? `${poly([1, 0, h])} = ${N(c * c + h)}` : `x^2 = ${c * c}`), both(-c, c), 'solutions') }
    if (tier === 2) {
      if (r.bool(0.15)) { const h = r.int(1, 20), c = r.int(1, 12); return algebra(this.id, tier, { kind: 'none', a: 1, h: h + c, c: 0, k: h }, ask(`${poly([1, 0, h + c])} = ${h}`), NO_SOLUTION, 'solutions') }
      if (r.bool()) { const b = signed(r, 1, 9), c = r.int(1, 12); return algebra(this.id, tier, { kind: 'shift', a: 1, h: b, c, k: 1 }, ask(`${bin(1, b)}^2 = ${c * c}`), both(-c - b, c - b), 'solutions') }
      const a = r.int(2, 6), c = r.int(2, 9), h = signed(r, 1, 20); return algebra(this.id, tier, { kind: 'plain', a, h, c, k: 1 }, ask(`${poly([a, 0, h])} = ${N(a * c * c + h)}`), both(-c, c), 'solutions')
    }
    const k = r.pick(FREE.slice(0, 6)), c = r.int(1, 5)
    if (r.bool(0.4)) { const a = r.int(1, 4), h = signed(r, 1, 15); return algebra(this.id, tier, { kind: 'plain', a, h, c, k }, ask(`${poly([a, 0, h])} = ${N(a * c * c * k + h)}`), surds(0, c, k), 'solutions') }
    const b = signed(r, 1, 9); return algebra(this.id, tier, { kind: 'shift', a: 1, h: b, c, k }, ask(`${bin(1, b)}^2 = ${c * c * k}`), surds(-b, c, k), 'solutions')
  },
  steps(p) {
    const kind = str(p, 'kind'), [a, h, c, k] = ['a', 'h', 'c', 'k'].map((x) => n(p, x)), v = c * c * k
    if (kind === 'none') return [say(`${undoAdd(h, false)}: ${is('x^2', k - h)}`), end(`A square is never negative, so there’s ${NO_SOLUTION}.`, p)]
    const root = rad(c, k), pull = say(`Take the square root of both sides, both ways: ${kind === 'shift' ? `${m(poly([1, h]))} is ${m(root)} or ${m(`−${root}`)}` : `${m('x')} is ${m(root)} or ${m(`−${root}`)}`}.`)
    if (kind === 'shift') return [say(`${m(poly([1, h]))} is what’s squared, and its square is ${v}.`), pull, end(`${undoAdd(h, h < 0)}: ${k === 1 ? orBoth(-c - h, c - h) : orSurds(-h, c, k)}`, p)]
    const lines = [...(h ? [say(`${undoAdd(h, h < 0)}: ${is(term(a, 'x^2'), a * v)}`)] : []), ...(a > 1 ? [say(`Divide both sides by ${a}: ${is('x^2', v)}`)] : [])]
    return [...lines, ...(k > 1 && c > 1 ? [say(`${eq(`√${v}`, root)}, because ${c * c} × ${k} = ${v}`)] : lines.length ? [] : [say(`${m('x')} is a number whose square is ${v}.`)]), end(`Both signs work: ${k === 1 ? orBoth(-c, c) : orSurds(0, c, k)}`, p)]
  },
  mistakes(p) {
    const kind = str(p, 'kind'), [a, h, c, k] = ['a', 'h', 'c', 'k'].map((x) => n(p, x)), v = c * c * k, root = rad(c, k)
    if (kind === 'none') { const t = Math.sqrt(h - k); return Number.isInteger(t) ? [mistake(both(-t, t), 'What the square equals is negative, and a square never is.')] : [mistake('0', 'Check: 0 squared is 0, not a negative number.')] }
    if (kind === 'shift') return [mistake(k === 1 ? N(c - h) : over(-h, c, k, 1), 'That’s a solution, and there’s another: the square root can be negative too.'), mistake(k === 1 ? both(c + h, h - c) : surds(h, c, k), 'Do the opposite to undo the number inside the parentheses.'), mistake(both(v - h, -v - h), 'Take the square root before undoing what’s in the parentheses.')]
    return [mistake(root, 'That’s a solution, and there’s another: a negative number has the same square.'), mistake(both(-v, v), 'That’s what the square is. Take its square root.'), ...(a > 1 ? [mistake(k === 1 ? both(-c * a, c * a) : surds(0, c * a, k), `Divide by ${a} before taking the square root.`)] : []), ...(v % 2 === 0 ? [mistake(both(-v / 2, v / 2), 'That halves it. The square root is the number that multiplies by itself.')] : [])]
  },
}

// ---------- 11.02 Solving by factoring ----------

const S1102: MathGenerator = {
  id: 'ma.s11.02', v: 1, softTime: [10, 25, 45],
  when: 'Solving a quadratic that comes apart into factors.',
  idea: 'If two things multiply to 0, one of them is 0. So get 0 on one side, factor the other, and make each factor 0 in turn. `(x − 3)(x + 5) = 0` gives 3 and −5: the signs are the opposite of what’s in the parentheses.',
  gen(r, tier) {
    const ask = (e: string) => `Solve ${m(e)}.${ALL}`
    if (tier === 1) {
      const [a, b, d] = until(() => { const a = r.bool(0.6) ? 1 : r.int(2, 5), b = signed(r, 0, 9), d = signed(r, 1, 9); return gcd(a, b) === 1 && (a > 1 || b !== d) && (a === 1 || b !== 0) ? [a, b, d] : null })
      return algebra(this.id, tier, { kind: 'given', a, b, c: 1, d, e: 0, f: 0 }, ask(`${b === 0 ? 'x' : bin(a, b)}${bin(1, d)} = 0`), both(frac(-b, a), -d), 'solutions')
    }
    const [a, b, c, d] = until(() => {
      const a = tier === 2 ? 1 : r.int(2, 5), c = tier === 2 ? 1 : r.int(1, 2), b = signed(r, tier === 2 && r.bool(0.2) ? 0 : 1, 9), d = signed(r, 1, 9), mid = a * d + b * c
      return gcd(a, b) === 1 && gcd(c, d) === 1 && mid !== 0 && Math.abs(b * d) <= 60 && Math.abs(mid) <= 40 ? [a, b, c, d] : null
    }), [A, B, C] = [a * c, a * d + b * c, b * d]
    if (tier === 2) return algebra(this.id, tier, { kind: 'zero', a, b, c, d, e: 0, f: 0 }, ask(`${poly([A, B, C])} = 0`), both(-b, -d), 'solutions')
    // Not equal to 0 yet: some of it is on the right.
    const [e, f] = until(() => { const e = r.bool(0.6) ? signed(r, 1, 9) : 0, f = e && r.bool() ? 0 : signed(r, 1, 12); return (e || f) && B + e !== 0 && C + f !== 0 ? [e, f] : null })
    return algebra(this.id, tier, { kind: 'move', a, b, c, d, e, f }, ask(`${poly([A, B + e, C + f])} = ${poly([e, f])}`), both(frac(-b, a), frac(-d, c)), 'solutions')
  },
  steps(p) {
    const kind = str(p, 'kind'), [a, b, c, d, e, f] = ['a', 'b', 'c', 'd', 'e', 'f'].map((x) => n(p, x)), [A, B, C] = [a * c, a * d + b * c, b * d]
    const F1 = b === 0 && a === 1 ? 'x' : bin(a, b), F2 = bin(c, d), one = (k: number, h: number) => `if ${is(poly([k, h]), 0)}, then ${is('x', N(frac(-h, k)))}`, same = a === c && b === d
    const lines: Step[] = kind === 'given' ? [] : [...(kind === 'move' ? [say(`Get 0 on the right by taking ${m(poly([e, f]))} from both sides: ${is(poly([A, B, C]), 0)}`)] : []), say(`Factor: ${is(same ? `${F1}^2` : `${F1}${F2}`, 0)}`)]
    if (same) return [...lines, end(`Both factors are the same, so there’s one solution: ${is('x', N(frac(-b, a)))}`, p)]
    return [...lines, say('One of the two has to be 0.'), say(`${b === 0 && a === 1 ? `Either ${is('x', 0)}` : one(a, b).replace('if', 'If')}, and ${one(c, d)}.`), end(`So ${orBoth(frac(-b, a), frac(-d, c))}.`, p)]
  },
  mistakes(p) {
    const [a, b, c, d, e, f] = ['a', 'b', 'c', 'd', 'e', 'f'].map((x) => n(p, x)), kind = str(p, 'kind'), u = frac(-b, a), v = frac(-d, c)
    const out: Mistake[] = [mistake(both(frac(b, a), frac(d, c)), 'Those have the opposite signs. Each factor has to come out as 0.')]
    if (a > 1) out.push(mistake(both(-b, v), `The ${a} matters: solve ${is(poly([a, b]), 0)} all the way.`))
    if (b === 0) out.push(mistake(N(v), `${m('x')} by itself is a factor too, so ${is('x', 0)} is a solution.`))
    if (kind === 'move' && f && !e) out.push(mistake(both(frac(f - b, a), frac(f - d, c)), 'That only works when the other side is 0. Move everything to one side first.'))
    if (!(a === c && b === d)) out.push(mistake(N(u), 'That’s a solution, and there’s another from the other factor.'), mistake(N(v), 'That’s a solution, and there’s another from the other factor.'))
    return out
  },
}

// ---------- 11.03 Completing the square ----------

const S1103: MathGenerator = {
  id: 'ma.s11.03', v: 1, softTime: [10, 28, 40],
  when: 'Turning any quadratic into something squared, even when it won’t factor.',
  idea: 'Halve the number in front of `x`, then square it. For `x^2 + 6x`, half of 6 is 3 and 3 squared is 9, so `x^2 + 6x + 9 = (x + 3)^2`. Add the same number to both sides, and the equation has just one `x` in it.',
  gen(r, tier) {
    if (tier === 1) {
      const h = signed(r, 1, 15), odd = r.bool(0.3)
      if (odd) { const b = until(() => { const b = signed(r, 1, 11); return b % 2 ? b : null }); return fraction(this.id, tier, { kind: 'odd', b }, `What number in place of ? makes ${m(`${poly([1, b, 0])} + ?`)} a perfect square? Answer as a fraction in lowest terms.`, frac(b * b, 4)) }
      return num(this.id, tier, { kind: 'box', b: 2 * h }, `What number in place of ? makes ${m(`${poly([1, 2 * h, 0])} + ?`)} a perfect square?`, h * h)
    }
    const ask = (e: string) => `Solve ${m(e)} by completing the square.${ALL}`
    if (tier === 2) { const [h, c] = until(() => { const h = signed(r, 1, 7), c = r.int(1, 11); return c !== Math.abs(h) ? [h, c] : null }); return algebra(this.id, tier, { kind: 'whole', h, c, k: 1, left: 0 }, ask(`${poly([1, 2 * h, 0])} = ${N(c * c - h * h)}`), both(-c - h, c - h), 'solutions') }
    const [h, c, k] = until(() => { const h = signed(r, 1, 7), k = r.pick(FREE.slice(0, 7)), c = r.int(1, 3); return c * c * k !== h * h && c * c * k <= 60 ? [h, c, k] : null }), C = h * h - c * c * k
    return algebra(this.id, tier, { kind: 'root', h, c, k, left: 1 }, ask(`${poly([1, 2 * h, C])} = 0`), surds(-h, c, k), 'solutions')
  },
  steps(p) {
    const kind = str(p, 'kind')
    if (kind === 'box' || kind === 'odd') { const b = n(p, 'b'), h = frac(b, 2); return [say(`Halve the number in front of ${m('x')}: ${S(b)} ÷ 2 = ${N(h)}`), end(`Square it: ${inside(N(h))} × ${inside(N(h))} = ${N(frac(b * b, 4))}`, p)] }
    const [h, c, k, left] = ['h', 'c', 'k', 'left'].map((x) => n(p, x)), v = c * c * k, C = h * h - v
    return [
      ...(left ? [say(`${undoAdd(C, C < 0)}: ${is(poly([1, 2 * h, 0]), -C)}`)] : []),
      say(`Half of ${S(2 * h)} is ${S(h)}, and ${S(h)} squared is ${h * h}. Add ${h * h} to both sides: ${is(poly([1, 2 * h, h * h]), v)}`),
      say(`The left side is a square now: ${is(`${bin(1, h)}^2`, v)}`),
      say(`Take the square root, both ways: ${m(poly([1, h]))} is ${m(rad(c, k))} or ${m(`−${rad(c, k)}`)}.`),
      end(`${undoAdd(h, h < 0)}: ${k === 1 ? orBoth(-c - h, c - h) : orSurds(-h, c, k)}`, p),
    ]
  },
  slips(p) {
    if (p.answer.kind === 'math') return []
    const b = n(p, 'b')
    return [slip(frac(b, 2), `That’s half the number. It still has to be squared.`), slip(b * b, 'Halve the number before squaring it.'), slip(frac(b * b, 2), 'Halve first, then square: half of the square is too big.'), slip(frac(-b * b, 4), 'A square is never negative.')]
  },
  mistakes(p) {
    if (p.answer.kind !== 'math') return []
    const [h, c, k] = ['h', 'c', 'k'].map((x) => n(p, x)), at = (a: number) => (k === 1 ? both(-c + a, c + a) : surds(a, c, k))
    const before = c * c * k - h * h
    return [mistake(at(h), 'Do the opposite to undo the number in the parentheses.'), mistake(k === 1 ? N(c - h) : over(-h, c, k, 1), 'That’s a solution, and there’s another: the square root can be negative too.'), mistake(at(0), `The number in the parentheses, ${S(h)}, still has to be undone.`), ...(before > 0 ? [mistake(surds(-h, ...outOf(before)), `What’s added to the left has to be added to the right too: ${h * h}.`)] : [])]
  },
}

// ---------- 11.04 The quadratic formula ----------

const S1104: MathGenerator = {
  id: 'ma.s11.04', v: 1, softTime: [32, 40, 55],
  when: 'Solving any quadratic, whether or not it factors.',
  idea: 'For `ax^2 + bx + c = 0`, the solutions are `(−b ± √(b^2 − 4ac))/(2a)`. Get 0 on one side, then read off `a`, `b` and `c` with their signs. Work out what’s under the root first. Everything on top is divided by `2a`.',
  gen(r, tier) {
    const ask = (e: string) => `Solve ${m(e)} with the quadratic formula.${ALL}`
    if (tier === 1) {
      const [a, b, c] = until(() => { const p = r.int(2, 5), q = signed(r, 1, 7), s = r.int(1, 3), t = signed(r, 1, 7), v = [p * s, p * t + q * s, q * t]; return gcd(p, q) === 1 && gcd(s, t) === 1 && v[1] !== 0 && Math.abs(v[1]) <= 25 && Math.abs(v[2]) <= 25 && sq(v[1]) - 4 * v[0] * v[2] > 0 ? v : null }), d = Math.sqrt(sq(b) - 4 * a * c)
      return algebra(this.id, tier, { a, b, c, e: 0, f: 0 }, ask(`${poly([a, b, c])} = 0`), both(frac(-b - d, 2 * a), frac(-b + d, 2 * a)), 'solutions')
    }
    const [a, b, c] = until(() => {
      const a = tier === 2 ? r.pick([1, 1, 2, 3]) : r.int(2, 5), b = signed(r, 1, 9), c = signed(r, 1, 9), D = b * b - 4 * a * c
      if (D <= 0 || gcd(gcd(a, b), c) > 1) return null
      const [o, k] = outOf(D)
      return k > 1 && k <= 60 && (tier === 2 ? o === 1 || a === 1 : true) && D <= 200 ? [a, b, c] : null
    }), D = b * b - 4 * a * c, [o, k] = outOf(D)
    if (tier === 2) return algebra(this.id, tier, { a, b, c, e: 0, f: 0 }, ask(`${poly([a, b, c])} = 0`), surds(-b, o, k, 2 * a), 'solutions')
    const [e, f] = until(() => { const e = r.bool() ? signed(r, 1, 6) : 0, f = e && r.bool() ? 0 : signed(r, 1, 9); return (e || f) && (b + e !== 0 || c + f !== 0) ? [e, f] : null })
    return algebra(this.id, tier, { a, b, c, e, f }, ask(`${poly([a, b + e, c + f])} = ${poly([e, f])}`), surds(-b, o, k, 2 * a), 'solutions')
  },
  steps(p) {
    const [a, b, c, e, f] = ['a', 'b', 'c', 'e', 'f'].map((x) => n(p, x)), D = b * b - 4 * a * c, [o, k] = outOf(D), whole = k === 1
    return [
      ...(e || f ? [say(`Get 0 on the right first: ${is(poly([a, b, c]), 0)}`)] : []),
      say(`Here ${m('a')} is ${a}, ${m('b')} is ${S(b)} and ${m('c')} is ${S(c)}.`),
      say(`Under the root: ${inside(S(b))} × ${inside(S(b))} − 4 × ${a} × ${inside(S(c))} = ${D}`),
      say(whole ? `Its square root is ${o}, so the top is ${S(-b)} + ${o} or ${S(-b)} − ${o}, over ${2 * a}.` : o > 1 ? `${eq(`√${D}`, rad(o, k))}, so the top is ${m(rads([[-b, 1], [o, k]]))} or ${m(rads([[-b, 1], [-o, k]]))}, over ${2 * a}.` : `No square comes out of ${D}. The top is ${m(rads([[-b, 1], [o, k]]))} or ${m(rads([[-b, 1], [-o, k]]))}, over ${2 * a}.`),
      end(`So ${whole ? orBoth(frac(-b - o, 2 * a), frac(-b + o, 2 * a)) : orSurds(-b, o, k, 2 * a)}.`, p),
    ]
  },
  mistakes(p) {
    const [a, b, c] = ['a', 'b', 'c'].map((x) => n(p, x)), D = b * b - 4 * a * c, plus = b * b + 4 * a * c, out: Mistake[] = []
    const at = (top: number, d: number, bottom: number) => { const [o, k] = outOf(d); return k === 1 ? both(frac(top - o, bottom), frac(top + o, bottom)) : surds(top, o, k, bottom) }
    out.push(mistake(at(b, D, 2 * a), 'The formula starts with the opposite of `b`.'))
    if (plus > 0) out.push(mistake(at(-b, plus, 2 * a), 'Check the sign under the root: it’s `b^2` minus `4ac`.'))
    if (a > 1) out.push(mistake(at(-b, D, 2), 'Divide by twice `a`, not by 2.'))
    out.push(mistake(at(-b, D, a), 'Divide by twice `a`, not just `a`.'))
    const [o, k] = outOf(D)
    if (k > 1) out.push(mistake(`${rads([[frac(-b, 1), 1]])} − ${over(0, o, k, 2 * a)}, ${rads([[frac(-b, 1), 1]])} + ${over(0, o, k, 2 * a)}`, 'All of the top is divided, not just the root.'))
    return out
  },
}

// ---------- 11.05 The discriminant ----------

const S1105: MathGenerator = {
  id: 'ma.s11.05', v: 1, softTime: [15, 22, 30],
  when: 'Telling how many solutions there are without finding them.',
  idea: 'The part under the root in the formula, `b^2 − 4ac`, is the discriminant. If it’s positive there are two real solutions. If it’s 0 there’s one, because adding and subtracting 0 are the same. If it’s negative there are none.',
  gen(r, tier) {
    if (tier === 3) {
      const kind = r.pick(['c', 'b'])
      if (kind === 'c') { const [a, b] = until(() => { const a = r.int(1, 5), b = signed(r, 1, 12); return (b * b) % (4 * a) === 0 && gcd(a, b) < 6 ? [a, b] : null }); return num(this.id, tier, { kind, a, b, c: (b * b) / (4 * a) }, `For what number k does ${m(`${poly([a, b, 0])} + k = 0`)} have exactly one real solution?`, (b * b) / (4 * a)) }
      const [s, t] = until(() => { const s = r.int(1, 4), t = r.int(1, 9); return gcd(s, t) === 1 ? [s, t] : null })
      return num(this.id, tier, { kind, a: s * s, b: 2 * s * t, c: t * t }, `For what positive number k does ${m(`${term(s * s, 'x^2')} + kx + ${t * t} = 0`)} have exactly one real solution?`, 2 * s * t)
    }
    const [a, b, c] = until(() => { const a = tier === 1 ? r.int(1, 4) : signed(r, 1, 6, 0.25), b = signed(r, 1, 9), c = signed(r, 1, 9); return b * b !== 4 * a * c || r.bool(0.5) ? [a, b, c] : null })
    if (tier === 1) return num(this.id, tier, { kind: 'value', a, b, c, e: 0, f: 0 }, `What is the discriminant of ${m(`${poly([a, b, c])} = 0`)}?`, b * b - 4 * a * c)
    const [e, f] = until(() => { const e = r.bool() ? signed(r, 1, 6) : 0, f = e && r.bool() ? 0 : signed(r, 1, 9); return (e || f) && (b + e !== 0 || c + f !== 0) ? [e, f] : null })
    return num(this.id, tier, { kind: 'value', a, b, c, e, f }, `With 0 on the right, what is the discriminant of ${m(`${poly([a, b + e, c + f])} = ${poly([e, f])}`)}?`, b * b - 4 * a * c)
  },
  steps(p) {
    const kind = str(p, 'kind'), [a, b, c] = ['a', 'b', 'c'].map((x) => n(p, x)), D = b * b - 4 * a * c
    if (kind === 'c') return [say('One solution means the discriminant, `b^2 − 4ac`, is 0.'), say(`Here ${inside(S(b))} × ${inside(S(b))} = ${S(b * b)}, so 4 × ${a} × k has to be ${S(b * b)} too.`), end(`${S(b * b)} ÷ ${4 * a} = ${c}`, p)]
    if (kind === 'b') return [say('One solution means the discriminant, `b^2 − 4ac`, is 0.'), say(`Here 4 × ${a} × ${c} = ${S(4 * a * c)}, so k squared has to be ${S(4 * a * c)}.`), end(`The positive number is ${b}, since ${b} × ${b} = ${S(b * b)}.`, p)]
    const e = n(p, 'e'), f = n(p, 'f')
    return [...(e || f ? [say(`With everything on the left, that side is ${m(poly([a, b, c]))}.`)] : []), say(`So ${m('a')} is ${S(a)}, ${m('b')} is ${S(b)} and ${m('c')} is ${S(c)}.`), say(`${m('b^2')} is ${b * b}, and ${m('4ac')} is ${S(4 * a * c)}.`), end(`${b * b} − ${inside(S(4 * a * c))} = ${S(D)}, so there ${D > 0 ? 'are two real solutions' : D === 0 ? 'is one real solution' : 'are no real solutions'}.`, p)]
  },
  slips(p) {
    const kind = str(p, 'kind'), [a, b, c] = ['a', 'b', 'c'].map((x) => n(p, x)), D = b * b - 4 * a * c
    if (kind === 'c') return [slip(b * b, `That’s what 4 × ${a} × k has to be. Divide by ${4 * a}.`), slip(frac(b * b, 4), `The ${a} in front of the square counts too.`), slip(-c, 'The size is right, but the sign isn’t.')]
    if (kind === 'b') return [slip(4 * a * c, 'That’s what k squared is. Take its square root.'), slip(b / 2, 'The 4 in the discriminant matters: k is twice that.')]
    const out = [slip(b * b + 4 * a * c, 'Check the sign: `4ac` is taken away, and taking away a negative adds.'), slip(-b * b - 4 * a * c, 'A negative number squared is positive.'), slip(b * b - a * c, 'The 4 is missing.'), slip(b - 4 * a * c, '`b` has to be squared.')]
    if (D > 0 && Number.isInteger(Math.sqrt(D))) out.push(slip(Math.sqrt(D), 'That’s its square root. The discriminant is what’s under the root.'))
    if ('e' in p.params && (n(p, 'e') || n(p, 'f'))) out.unshift(slip(sq(b + n(p, 'e')) - 4 * a * (c + n(p, 'f')), 'Move everything to the left first, so there’s 0 on the right.'))
    return out
  },
}

// ---------- 11.06 Vertex form ----------

const FORM = 'in the form `a(x − h)^2 + k`'
/** a(x + h)² + k. */
const vertex = (a: number, h: number, k: number): string => `${a === 1 ? '' : term(a)}`.replace(/^−1$/, '−') + `${bin(1, h)}^2 ${signOf(k)} ${Math.abs(k)}`
const S1106: MathGenerator = {
  id: 'ma.s11.06', v: 1, softTime: [22, 35, 45],
  when: 'Seeing where a parabola turns, straight from its equation.',
  idea: 'Complete the square, but keep the expression worth the same: whatever you add inside, take away outside. `x^2 + 6x + 2` is `(x + 3)^2 − 9 + 2`, or `(x + 3)^2 − 7`. The turning point is where the part in parentheses is 0, at `x = −3`.',
  gen(r, tier) {
    const [a, h, k] = until(() => { const a = tier === 1 ? 1 : tier === 2 ? r.int(2, 5) : r.pick([-1, -2, -3, -4]), h = signed(r, 1, tier === 1 ? 9 : 5), k = signed(r, 1, 12), c = a * h * h + k; return c !== 0 && Math.abs(c) <= 90 ? [a, h, k] : null })
    return algebra(this.id, tier, { a, h, k }, `Write ${m(poly([a, 2 * a * h, a * h * h + k]))} ${FORM}.`, vertex(a, h, k), 'vertex')
  },
  steps(p) {
    const [a, h, k] = ['a', 'h', 'k'].map((x) => n(p, x)), c = a * h * h + k
    const half = `Half of ${S(2 * h)} is ${S(h)}, and ${S(h)} squared is ${h * h}`
    if (a === 1) return [say(`${half}, so ${is(poly([1, 2 * h, h * h]), `${bin(1, h)}^2`)}.`), say(`Take that ${h * h} away again to keep the value the same: ${eq(poly([1, 2 * h, c]), `${bin(1, h)}^2 − ${h * h} ${signOf(c)} ${Math.abs(c)}`)}`), end(`Together: ${m(vertex(a, h, k))}`, p)]
    const out = a === -1 ? '−' : N(a)
    return [say(`Take ${S(a)} out of the first two terms: ${eq(poly([a, 2 * a * h, c]), `${out}${br(poly([1, 2 * h, 0]))} ${signOf(c)} ${Math.abs(c)}`)}`), say(`${half}. Adding ${h * h} inside the parentheses really adds ${S(a)} × ${h * h} = ${S(a * h * h)}`), say(`So take ${S(a * h * h)} away outside: ${S(c)} − ${inside(S(a * h * h))} = ${S(k)}`), end(`That gives ${m(vertex(a, h, k))}.`, p)]
  },
  mistakes(p) {
    const [a, h, k] = ['a', 'h', 'k'].map((x) => n(p, x)), c = a * h * h + k
    return [mistake(vertex(a, -h, k), 'The sign in the parentheses is the same as the middle term’s.'), mistake(vertex(a, h, c), 'What you add inside to make the square has to be taken away outside.'), mistake(vertex(a, h, c + a * h * h), 'What’s added inside is taken away outside, not added again.'), ...(a !== 1 ? [mistake(vertex(a, h, c - h * h), `The ${S(a)} in front multiplies the ${h * h} added inside, so ${S(a * h * h)} was really added.`)] : []), mistake(vertex(a, 2 * h, c - a * 4 * h * h), 'Halve the middle number before it goes in the parentheses.')]
  },
}

// ---------- 11.08 Changing between quadratic forms ----------

const S1108: MathGenerator = {
  id: 'ma.s11.08', v: 1, softTime: [22, 28, 38],
  when: 'Choosing the form that shows what you want to know.',
  idea: 'The same quadratic has three useful forms. Standard form shows where it crosses the `y`-axis, factored form shows where it’s 0, and vertex form shows where it turns. Multiply out to reach standard form, and factor from there.',
  gen(r, tier) {
    const std = (e: string, cs: number[], params: Problem['params']) => algebra(this.id, tier, params, `Write ${m(e)} in standard form.`, poly(cs), 'standard')
    if (tier === 1) { const [h, k] = until(() => { const h = signed(r, 1, 9), k = signed(r, 1, 12); return h * h + k !== 0 ? [h, k] : null }); return std(vertex(1, h, k), [1, 2 * h, h * h + k], { kind: 'out', a: 1, h, k }) }
    if (tier === 2) {
      if (r.bool()) { const [a, h, k] = until(() => { const a = r.pick([-3, -2, -1, 2, 3, 4, 5]), h = signed(r, 1, 6), k = signed(r, 1, 12); return a * h * h + k !== 0 ? [a, h, k] : null }); return std(vertex(a, h, k), [a, 2 * a * h, a * h * h + k], { kind: 'out', a, h, k }) }
      const [a, u, v] = until(() => { const a = r.pick([-3, -2, -1, 2, 3, 4, 5]), u = signed(r, 1, 7), v = signed(r, 1, 7); return u + v !== 0 && u !== v ? [a, u, v] : null })
      return std(`${a === -1 ? '−' : N(a)}${bin(1, u)}${bin(1, v)}`, [a, a * (u + v), a * u * v], { kind: 'pairs', a, u, v })
    }
    const [a, h, c] = until(() => { const a = r.pick([1, 1, 2, 3]), h = signed(r, 1, 7), c = r.int(1, 9); return c !== Math.abs(h) ? [a, h, c] : null })
    return algebra(this.id, tier, { kind: 'split', a, h, c }, `Write ${m(vertex(a, h, -a * c * c))} in factored form.`, `${a > 1 ? a : ''}${bin(1, h - c)}${bin(1, h + c)}`, 'factored')
  },
  steps(p) {
    const kind = str(p, 'kind'), a = n(p, 'a'), lead = a === 1 ? '' : a === -1 ? '−' : N(a)
    if (kind === 'pairs') { const [u, v] = ['u', 'v'].map((x) => n(p, x)); return [say(`Multiply the two factors first: ${eq(`${bin(1, u)}${bin(1, v)}`, poly([1, u + v, u * v]))}`), end(`Then multiply every term by ${S(a)}: ${m(poly([a, a * (u + v), a * u * v]))}`, p)] }
    const h = n(p, 'h')
    if (kind === 'out') { const k = n(p, 'k'); return [say(`Square what’s in parentheses first: ${eq(`${bin(1, h)}^2`, poly([1, 2 * h, h * h]))}`), ...(a === 1 ? [] : [say(`Multiply every term by ${S(a)}: ${m(poly([a, 2 * a * h, a * h * h]))}`)]), end(`Put the plain numbers together, ${S(a * h * h)} ${k < 0 ? '−' : '+'} ${Math.abs(k)} = ${S(a * h * h + k)}: ${m(poly([a, 2 * a * h, a * h * h + k]))}`, p)] }
    const c = n(p, 'c')
    return [...(a > 1 ? [say(`Take out the ${a}: ${m(`${a}${br(`${bin(1, h)}^2 − ${c * c}`)}`)}`)] : []), say(`${c * c} is ${m(`${c}^2`)}, so it’s one square minus another: ${m(`${lead}${br(`${poly([1, h])} − ${c}`)}${br(`${poly([1, h])} + ${c}`)}`)}`), end(`Tidy each factor: ${m(`${lead}${bin(1, h - c)}${bin(1, h + c)}`)}`, p)]
  },
  mistakes(p) {
    const kind = str(p, 'kind'), a = n(p, 'a')
    if (kind === 'pairs') { const [u, v] = ['u', 'v'].map((x) => n(p, x)); return [mistake(poly([a, u + v, u * v]), `The ${S(a)} multiplies every term, not just the first.`), mistake(poly([a, 0, a * u * v]), 'The two middle terms are missing.'), mistake(poly([a * a, a * a * (u + v), a * a * u * v]), `The ${S(a)} multiplies once, not each factor.`), mistake(poly([a, -a * (u + v), a * u * v]), 'The size of the middle term is right, but the sign isn’t.')] }
    const h = n(p, 'h')
    if (kind === 'out') { const k = n(p, 'k'); return [mistake(poly([a, 0, a * h * h + k]), 'Squaring what’s in parentheses gives a middle term too.'), mistake(poly([a, a * h, a * h * h + k]), 'The middle product comes up twice, so double it.'), ...(a === 1 ? [] : [mistake(poly([a, 2 * h, h * h + k]), `The ${S(a)} multiplies all three terms of the square.`), mistake(poly([a * a, 2 * a * a * h, a * a * h * h + k]), 'Square what’s in parentheses first. The number in front isn’t squared.'), mistake(poly([a, 2 * a * h, a * (h * h + k)]), `The ${S(a)} multiplies only the squared part, not the number after it.`)])] }
    const c = n(p, 'c'), f = (u: number, v: number, k = a) => `${k > 1 ? k : ''}${bin(1, u)}${bin(1, v)}`
    return [mistake(f(h - c * c, h + c * c), `Use the number whose square is ${c * c}, which is ${c}.`), mistake(f(-h - c, -h + c), 'Check the sign of the number that was in the parentheses.'), ...(a > 1 ? [mistake(f(h - c, h + c, 1), `The ${a} is still a factor.`)] : []), mistake(f(-c, c), `The ${S(h)} in the parentheses goes into both factors.`)].filter((x) => !/x \+ 0|\(x\)/.test(x.text))
  },
}

// ---------- 11.11 Sum and product of the roots ----------

const S1111: MathGenerator = {
  id: 'ma.s11.11', v: 1, softTime: [10, 15, 28],
  when: 'Checking solutions, or building an equation from them, without solving.',
  idea: 'For `ax^2 + bx + c = 0`, the solutions add to `−b/a` and multiply to `c/a`. It comes from `(x − p)(x − q)`, which is `x^2 − (p + q)x + pq`. So the middle number is the sum with its sign changed, and the last is the product.',
  gen(r, tier) {
    if (tier === 3) {
      if (r.bool()) { const [u, v] = until(() => { const u = signed(r, 1, 9), v = signed(r, 1, 9); return u + v !== 0 && u !== v ? [u, v] : null }); return algebra(this.id, tier, { kind: 'build', s: u + v, t: u * v, u, v, k: 1 }, `The solutions of ${m('x^2 + bx + c = 0')} are ${S(u)} and ${S(v)}. Write ${m('x^2 + bx + c')} in standard form.`, poly([1, -(u + v), u * v]), 'standard') }
      const [u, v, k] = until(() => { const u = signed(r, 1, 7), k = r.pick([2, 3, 5, 6, 7, 10]), v = r.int(1, 3); return u * u - v * v * k !== 0 && Math.abs(u * u - v * v * k) <= 60 ? [u, v, k] : null })
      return algebra(this.id, tier, { kind: 'roots', s: 2 * u, t: u * u - v * v * k, u, v, k }, `The solutions of ${m('x^2 + bx + c = 0')} are ${m(rads([[u, 1], [v, k]]))} and ${m(rads([[u, 1], [-v, k]]))}. Write ${m('x^2 + bx + c')} in standard form.`, poly([1, -2 * u, u * u - v * v * k]), 'standard')
    }
    const add = r.bool(), [a, b, c] = until(() => { const a = tier === 1 ? 1 : r.int(2, 9), b = signed(r, 1, 15), c = signed(r, 1, 20), v = frac(add ? -b : c, a); return b * b - 4 * a * c > 0 && (tier === 1 || !isWhole(v)) && gcd(gcd(a, b), c) === 1 ? [a, b, c] : null }), q = `What is the ${add ? 'sum' : 'product'} of the solutions of ${m(`${poly([a, b, c])} = 0`)}?`
    return tier === 1 ? num(this.id, tier, { kind: add ? 'sum' : 'product', a, b, c }, q, add ? -b : c) : fraction(this.id, tier, { kind: add ? 'sum' : 'product', a, b, c }, `${q} Answer as a fraction in lowest terms.`, frac(add ? -b : c, a))
  },
  steps(p) {
    const kind = str(p, 'kind')
    if (kind === 'build' || kind === 'roots') {
      const [s, t, u, v, k] = ['s', 't', 'u', 'v', 'k'].map((x) => n(p, x))
      return [say(kind === 'build' ? `They add to ${S(u)} ${v < 0 ? '−' : '+'} ${Math.abs(v)} = ${S(s)}` : `They add to ${S(s)}, because the roots cancel.`), say(kind === 'build' ? `They multiply to ${S(u)} × ${inside(S(v))} = ${S(t)}` : `They multiply to ${u * u} − ${v * v * k} = ${S(t)}`), end(`The middle number is the sum with its sign changed: ${m(poly([1, -s, t]))}`, p)]
    }
    const [a, b, c] = ['a', 'b', 'c'].map((x) => n(p, x)), v = frac(kind === 'sum' ? -b : c, a)
    return [say(`Here ${m('a')} is ${a}, ${m('b')} is ${S(b)} and ${m('c')} is ${S(c)}.`), end(kind === 'sum' ? `The sum is ${m('−b/a')}: ${S(-b)} ÷ ${a} = ${N(v)}` : `The product is ${m('c/a')}: ${S(c)} ÷ ${a} = ${N(v)}`, p)]
  },
  slips(p) {
    if (p.answer.kind === 'math') return []
    const add = str(p, 'kind') === 'sum', [a, b, c] = ['a', 'b', 'c'].map((x) => n(p, x))
    return [slip(frac(add ? b : -c, a), add ? 'The sum has the opposite sign to the middle number.' : 'The product keeps the sign of the last number.'), slip(frac(add ? c : -b, a), add ? 'That’s the product. The sum comes from the middle number.' : 'That’s the sum. The product comes from the last number.'), ...(a > 1 ? [slip(add ? -b : c, `Divide by the ${a} in front of ${m('x^2')}.`)] : [])]
  },
  mistakes(p) {
    if (p.answer.kind !== 'math') return []
    const [s, t] = ['s', 't'].map((x) => n(p, x))
    return [mistake(poly([1, s, t]), 'The middle number is the sum with its sign changed.'), mistake(poly([1, -s, -t]), 'The last number is the product, sign and all.'), mistake(poly([1, -t, s]), 'Those are the wrong way round: the sum goes in the middle, and the product at the end.')]
  },
}

export const S11: readonly MathGenerator[] = [S1101, S1102, S1103, S1104, S1105, S1106, S1108, S1111]
