// Strand 7: linear equations and inequalities in one letter. Answers are
// numbers, inequalities, sets of solutions, a letter in terms of others, or
// "no solution" and "all real numbers", which have buttons of their own.

import { ALL_REALS, NO_SOLUTION } from './alg/expr.ts'
import { br, eq, m, N, poly, signOf, sum, term, undoAdd } from './alg/write.ts'
import { algebra, end, frac, fraction, gcd, isWhole, lcm, mistake, n, num, S, say, scaled, slip, str, until, words } from './build.ts'
import { late } from './late.ts'
import { signed, twoSteps } from './s5.ts'
import { storySkill } from './story.ts'
import type { MathGenerator, Mistake, Step } from './types.ts'

const SIGN = 'The size is right, but the sign isn’t.'
const side = (a: number, b: number): string => poly([a, b])
/** Lines that solve ax + b = cx + d for a whole x. */
function bothSides(a: number, b: number, c: number, d: number, x: string): string[] {
  const move = c === 0 ? [] : [`${undoAdd(term(Math.abs(c), 'x'), c < 0)}: ${m(`${side(a - c, b)} = ${N(d)}`)}`]
  return [...move, ...twoSteps(a - c, b, d, x)]
}
const ending = (lines: string[], p: Parameters<MathGenerator['steps']>[0]): Step[] => [...lines.slice(0, -1).map(say), end(lines.at(-1)!, p)]

// ---------- 7.01 The variable on both sides ----------

const S701: MathGenerator = {
  id: 'ma.s7.01', v: 1, softTime: [18, 28, 45],
  when: 'Solving when the letter shows up on both sides.',
  idea: 'Get the letter on one side only. Clear any parentheses, then take one side’s `x` terms away from both sides, as you would a number. From there it’s an equation with two steps. Check by putting your answer into both sides.',
  gen(r, tier) {
    const ask = (l: string, q: string) => `Solve ${m(`${l} = ${q}`)}.`
    if (tier === 1) { const [a, b, c, x] = until(() => { const c = r.int(1, 6), a = c + r.int(1, 6), b = signed(r, 1, 12, 0.4), x = r.int(1, 9); return a * x + b - c * x !== 0 ? [a, b, c, x] : null }); return num(this.id, tier, { kind: 'plain', a, b, c, d: a * x + b - c * x, x }, ask(side(a, b), side(c, a * x + b - c * x)), x) }
    if (tier === 2) {
      if (r.bool()) { const [a, b, c, x] = until(() => { const a = signed(r, 1, 9), c = signed(r, 1, 9), b = signed(r, 1, 15), x = signed(r, 2, 9, 0.6), d = a * x + b - c * x; return a !== c && d !== 0 && Math.abs(d) <= 60 && (a < 0 || c < 0) ? [a, b, c, x] : null }); return num(this.id, tier, { kind: 'plain', a, b, c, d: a * x + b - c * x, x }, ask(side(a, b), side(c, a * x + b - c * x)), x) }
      const [k, b, c, x] = until(() => { const k = r.int(2, 6), b = signed(r, 1, 9), c = signed(r, 1, 9, 0.3), x = signed(r, 1, 9), d = k * x + k * b - c * x; return k !== c && d !== 0 && Math.abs(d) <= 50 ? [k, b, c, x] : null })
      return num(this.id, tier, { kind: 'one', k, f: 1, b, c, d: k * x + k * b - c * x, x }, ask(`${k}${br(side(1, b))}`, side(c, k * x + k * b - c * x)), x)
    }
    const [k, f, b, e, j, g, h, x] = until(() => {
      const k = r.int(2, 5), f = r.int(1, 4), b = signed(r, 1, 7), j = signed(r, 2, 5, 0.3), g = r.int(1, 4), h = signed(r, 1, 7), x = signed(r, 1, 8), e = j * (g * x + h) - k * (f * x + b)
      return k * f !== j * g && e !== 0 && Math.abs(e) <= 30 ? [k, f, b, e, j, g, h, x] : null
    })
    return num(this.id, tier, { kind: 'two', k, f, b, e, j, g, h, x }, ask(`${k}${br(side(f, b))} ${signOf(e)} ${Math.abs(e)}`, `${j}${br(side(g, h))}`.replace('-', '−')), x)
  },
  steps(p) {
    const kind = str(p, 'kind'), g = (k: string) => n(p, k), x = N(g('x'))
    if (kind === 'plain') return ending(bothSides(g('a'), g('b'), g('c'), g('d'), x), p)
    if (kind === 'one') { const [k, b, c, d] = ['k', 'b', 'c', 'd'].map(g); return ending([`Expand the parentheses: ${m(`${side(k, k * b)} = ${side(c, d)}`)}`, ...bothSides(k, k * b, c, d, x)], p) }
    const [k, f, b, e, j, q, h] = ['k', 'f', 'b', 'e', 'j', 'g', 'h'].map(g), left = k * b + e
    return ending([`Expand both sides: ${m(`${sum([[k * f, 'x'], [k * b, ''], [e, '']])} = ${side(j * q, j * h)}`)}`, `Put the plain numbers on the left together: ${m(`${side(k * f, left)} = ${side(j * q, j * h)}`)}`, ...bothSides(k * f, left, j * q, j * h, x)], p)
  },
  slips(p) {
    const kind = str(p, 'kind'), g = (k: string) => n(p, k), x = g('x')
    const [a, b, c, d] = kind === 'plain' ? ['a', 'b', 'c', 'd'].map(g) : kind === 'one' ? [g('k'), g('k') * g('b'), g('c'), g('d')] : [g('k') * g('f'), g('k') * g('b') + g('e'), g('j') * g('g'), g('j') * g('h')]
    const out = []
    if (kind === 'one' && g('k') !== c) out.push(slip(frac(d - g('b'), g('k') - c), 'That multiplies only the first part of the parentheses. The number in front multiplies everything inside.'))
    if (a + c !== 0) out.push(slip(frac(d - b, a + c), 'That adds the two `x` terms. To clear one from a side, take it away from both.'))
    out.push(slip(frac(d + b, a - c), 'That moves the plain number across without changing its sign. Do the opposite to both sides.'), slip(-x, SIGN), slip(d - b, 'That’s before the last step. The number beside the letter still has to be undone.'))
    return out
  },
}

// ---------- 7.02 Equations with fractions or decimals ----------

const over = (a: number, b: number) => `${side(a, b)}`
const S702: MathGenerator = {
  id: 'ma.s7.02', v: 1, softTime: [22, 32, 45],
  when: 'Clearing out the fractions or decimals first, so the rest is easier.',
  idea: 'Multiply every term on both sides by a number that all the bottoms divide into, and the fractions are gone. For decimals, multiply by 10 or 100. Every term gets multiplied, including the ones that were whole already.',
  gen(r, tier) {
    if (tier === 1) {
      const [a, b, s, x] = until(() => { const a = r.int(2, 6), b = r.int(2, 8), s = r.pick([1, 1, -1]), k = lcm(a, b), x = k * r.int(1, 4); return a < b && x <= 60 ? [a, b, s, x] : null })
      return num(this.id, tier, { kind: 'sum', a, b, s, x }, `Solve ${m(`x/${a} ${s < 0 ? '−' : '+'} x/${b} = ${x / a + (s * x) / b}`)}.`, x)
    }
    if (tier === 2) {
      if (r.bool()) {
        const [a, b, c, d, e] = until(() => { const a = r.int(2, 6), d = r.int(2, 6), c = r.int(1, d - 1), b = r.int(2, 6), e = r.int(1, b * 2 - 1), v = frac(a * (e * d - c * b), b * d); return gcd(c, d) === 1 && gcd(e, b) === 1 && b !== d && lcm(lcm(a, b), d) <= 36 && !isWhole(v) && v.q <= 12n && v.p !== 0n ? [a, b, c, d, e] : null })
        return fraction(this.id, tier, { kind: 'frac', a, b, c, d, e }, `Solve ${m(`x/${a} + ${c}/${d} = ${e}/${b}`)}. Answer as a fraction in lowest terms.`, frac(a * (e * d - c * b), b * d))
      }
      const [a, b, c, d, x] = until(() => { const a = r.int(2, 6), b = r.int(2, 6), c = signed(r, 1, 9), k = r.int(1, 6), x = a * k * (r.bool(0.3) ? -1 : 1) - c, d = (b * (x + c)) / a - x; return a !== b && x !== 0 && d !== 0 && Math.abs(d) <= 15 && Math.abs(x) <= 30 ? [a, b, c, d, x] : null })
      return num(this.id, tier, { kind: 'cross', a, b, c, d, x }, `Solve ${m(`${br(over(1, c))}/${a} = ${br(over(1, d))}/${b}`)}.`, x)
    }
    if (r.bool()) {
      // Tenths and hundredths, kept as whole numbers of hundredths.
      const [a, b, c, x] = until(() => { const a = r.int(1, 9) * 10 + r.pick([0, 5]), c = r.int(1, 9) * 10 + r.pick([0, 0, 5]), b = signed(r, 2, 39) * 10, x = signed(r, 2, 12, 0.3), d = a * x + b - c * x; return a !== c && d !== 0 && Math.abs(d) < 900 && (a % 10 || c % 10 || d % 10) ? [a, b, c, x] : null })
      const d = a * x + b - c * x, w = (v: number) => S(scaled(v, 2))
      const line = (p: number, q: number) => `${w(p)}x ${signOf(q)} ${w(Math.abs(q))}`
      return num(this.id, tier, { kind: 'dec', a, b, c, d, x }, `Solve ${m(`${line(a, b)} = ${line(c, d)}`)}.`, x)
    }
    const [a, b, c, d, x] = until(() => { const a = r.int(2, 5), b = r.int(2, 6), c = signed(r, 1, 9), d = signed(r, 1, 9), x = signed(r, 1, 12, 0.4); return a !== b && (x + c) % a === 0 && (x + d) % b === 0 && (x + c) / a - (x + d) / b !== 0 ? [a, b, c, d, x] : null })
    return num(this.id, tier, { kind: 'minus', a, b, c, d, x }, `Solve ${m(`${br(over(1, c))}/${a} − ${br(over(1, d))}/${b} = ${N((x + c) / a - (x + d) / b)}`)}.`, x)
  },
  steps(p) {
    const kind = str(p, 'kind'), g = (k: string) => n(p, k), a = g('a'), b = g('b')
    if (kind === 'sum') { const s = g('s'), x = g('x'), k = lcm(a, b), t = x / a + (s * x) / b, l = k / a + (s * k) / b; return ending([`Both ${a} and ${b} divide into ${k}, so multiply every term by ${k}: ${m(`${term(k / a, 'x')} ${s < 0 ? '−' : '+'} ${term(k / b, 'x')} = ${N(k * t)}`)}`, ...(l === 1 ? [`Put the ${m('x')} terms together: ${m(`x = ${x}`)}`] : [`Put the ${m('x')} terms together: ${m(`${term(l, 'x')} = ${N(k * t)}`)}`, `Divide both sides by ${S(l)}: ${m(`x = ${x}`)}`])], p) }
    if (kind === 'frac') { const [c, d, e] = ['c', 'd', 'e'].map(g), k = lcm(lcm(a, b), d), l = k / a, q = (k * c) / d, t = (k * e) / b, v = frac(a * (e * d - c * b), b * d); return ending([`${words([a, d, b].map(String))} all divide into ${k}, so multiply every term by ${k}: ${m(`${side(l, q)} = ${t}`)}`, ...(l === 1 ? [`${undoAdd(q, false)}: ${m(`x = ${N(v)}`)}`] : [`${undoAdd(q, false)}: ${m(`${term(l, 'x')} = ${N(t - q)}`)}`, `Divide both sides by ${l}: ${m(`x = ${N(v)}`)}`])], p) }
    const x = N(g('x'))
    if (kind === 'cross') { const [c, d] = ['c', 'd'].map(g), k = lcm(a, b), [l, q] = [k / a, k / b]; return ending([`Both bottoms divide into ${k}, so multiply both sides by ${k}: ${m(`${l === 1 ? side(1, c) : `${l}${br(side(1, c))}`} = ${q === 1 ? side(1, d) : `${q}${br(side(1, d))}`}`)}`, ...(l > 1 || q > 1 ? [`Expand: ${m(`${side(l, l * c)} = ${side(q, q * d)}`)}`] : []), ...bothSides(l, l * c, q, q * d, x)], p) }
    if (kind === 'dec') { const [c, d] = ['c', 'd'].map(g); return ending([`Multiply every term by 100 to clear the decimals: ${m(`${side(a, b)} = ${side(c, d)}`)}`, ...bothSides(a, b, c, d, x)], p) }
    const [c, d] = ['c', 'd'].map(g), k = lcm(a, b), [l, q] = [k / a, k / b], t = (g('x') + c) / a - (g('x') + d) / b
    return ending([`Both ${a} and ${b} divide into ${k}, so multiply every term by ${k}: ${m(`${l === 1 ? side(1, c) : `${l}${br(side(1, c))}`} − ${q === 1 ? '' : q}${br(side(1, d))} = ${N(k * t)}`)}`, `Expand, watching the minus: ${m(`${sum([[l, 'x'], [l * c, ''], [-q, 'x'], [-q * d, '']])} = ${N(k * t)}`)}`, `Put like terms together: ${m(`${side(l - q, l * c - q * d)} = ${N(k * t)}`)}`, ...twoSteps(l - q, l * c - q * d, k * t, x)], p)
  },
  slips(p) {
    const kind = str(p, 'kind'), g = (k: string) => n(p, k), a = g('a'), b = g('b'), whole = 'The number on its own has to be multiplied too, not just the fractions.'
    if (kind === 'sum') { const s = g('s'), x = g('x'), k = lcm(a, b), t = x / a + (s * x) / b, l = k / a + (s * k) / b; return [slip(frac(t, l), whole), slip(t * (a + s * b) || 1, 'That adds the bottoms. Fractions need the same bottom before they add.'), slip(k * t, 'That clears the fractions. The number beside the letter still has to be undone.')] }
    if (kind === 'frac') { const [c, d, e] = ['c', 'd', 'e'].map(g); return [slip(frac(e * d - c * b, a * b * d), `That divides by ${a} at the end. x was divided by ${a}, so multiply to undo it.`), slip(frac(e * d - c * b, b * d), `That’s what x divided by ${a} is. Multiply by ${a} to finish.`), slip(frac(a * (e * d + c * b), b * d), 'That adds the fraction to both sides. Take it away to undo it.')] }
    const x = g('x')
    if (kind === 'cross') { const [c, d] = ['c', 'd'].map(g); return [slip(frac(d - c, b - a), 'That multiplies only the letter. Everything on top gets multiplied: put it in parentheses.'), slip(frac(b * d - a * c, a - b), 'Each side is multiplied by the other side’s bottom, not its own.'), slip(-x, SIGN)] }
    if (kind === 'dec') { const [c, d] = ['c', 'd'].map(g); return [slip(frac(d + b, a - c), 'That moves the plain number across without changing its sign. Do the opposite to both sides.'), slip(scaled(x, 2), 'The point moved at the end too. Once every term is multiplied by 100, the answer needs no change.'), slip(-x, SIGN)] }
    const [c, d] = ['c', 'd'].map(g), k = lcm(a, b), [l, q] = [k / a, k / b], t = (x + c) / a - (x + d) / b
    return [slip(frac(k * t - l * c - q * d, l - q), 'The minus in front of the second fraction belongs to everything on its top.'), slip(frac(t - l * c + q * d, l - q), whole), slip(-x, SIGN)]
  },
}

// ---------- 7.03 No solution, or every number ----------

const S703: MathGenerator = {
  id: 'ma.s7.03', v: 1, softTime: [15, 20, 35],
  when: 'Spotting an equation that’s never true, or always true.',
  idea: 'Sometimes the letter disappears when you solve. If what’s left is false, like 3 = 7, no number works. If it’s always true, like 5 = 5, every number works. It happens when both sides have the same number of `x`s.',
  gen(r, tier) {
    if (tier === 2) {
      // Asked the other way around, for a number: a button would be too easy to guess.
      const a = r.int(2, 6), b = r.int(1, 5), c = signed(r, 1, 9)
      if (r.bool()) { const d = until(() => { const d = signed(r, 1, 20); return d !== a * c ? d : null }); return num(this.id, tier, { kind: 'none', a, b, c, d }, `For what number k does ${m(`${a}${br(side(b, c))} = kx ${signOf(d)} ${Math.abs(d)}`)} have no solution?`, a * b) }
      return num(this.id, tier, { kind: 'all', a, b, c, d: a * c }, `For what number k is ${m(`${a}${br(`${term(b, 'x')} + k`)} = ${side(a * b, a * c)}`)} true for every ${m('x')}?`, c)
    }
    const kind = r.pick(['none', 'all', 'one']), ask = (l: string, q: string) => `Solve ${m(`${l} = ${q}`)}.`
    const [a, b, c, d, x] = until(() => {
      const a = tier === 1 ? r.int(2, 9) : r.int(2, 5), b = signed(r, 1, 9), x = signed(r, 1, 9)
      const c = kind === 'one' ? r.int(1, 9) : a, d = kind === 'all' ? b : kind === 'none' ? signed(r, 1, 12) : a * x + b - c * x
      return (kind === 'one') === (a !== c) && (kind !== 'none' || d !== b) && d !== 0 && Math.abs(d) <= 60 ? [a, b, c, d, x] : null
    })
    const text = kind === 'none' ? NO_SOLUTION : kind === 'all' ? ALL_REALS : N(x)
    if (tier === 1) {
      // For "all", one side is written as brackets, or the terms the other way around.
      const brackets = kind === 'all' && r.bool()
      return algebra(this.id, tier, { kind, a: brackets ? a * 1 : a, b: brackets ? a * b : b, c, d: brackets ? a * b : d, x, l: brackets ? 'group' : 'plain', q: b }, brackets ? ask(`${a}${br(side(1, b))}`, side(a, a * b)) : ask(side(a, b), kind === 'all' ? `${N(b)} + ${term(a, 'x')}` : side(c, d)), text, 'solution')
    }
    // T3: the left side is brackets and more, so nothing shows until it's expanded.
    const [f, g, e] = until(() => { const f = r.int(2, 4), g = signed(r, 1, 6), e = a - f, k = b - f * g; return e !== 0 && k !== 0 ? [f, g, e] : null }), k = b - f * g
    return algebra(this.id, tier, { kind, a, b, c, d, x, l: 'long', f, g, e, k }, ask(`${f}${br(side(1, g))} ${signOf(e)} ${term(Math.abs(e), 'x')} ${signOf(k)} ${Math.abs(k)}`, side(c, d)), text, 'solution')
  },
  steps(p) {
    const kind = str(p, 'kind'), g = (k: string) => n(p, k), a = g('a'), b = g('b'), c = g('c'), d = g('d')
    if (p.answer.kind !== 'math') {
      if (kind === 'none') return [say(`Expand the left side: ${eq(`${a}${br(side(b, c))}`, side(a * b, a * c))}`), say(`With the same number of ${m('x')}s on both sides, they cancel. What’s left is ${S(a * c)} on one side and ${S(d)} on the other, which are never equal.`), end(`So k is ${a} × ${b} = ${a * b}`, p)]
      return [say(`Every ${m('x')} works only if the two sides are the same. The ${m('x')} terms match already.`), say(`The plain numbers have to match too: ${a} times k is ${S(a * c)}.`), end(`${S(a * c)} ÷ ${a} = ${S(c)}`, p)]
    }
    const start = str(p, 'l') === 'group' ? [`Expand the parentheses: ${eq(`${a}${br(side(1, g('q')))}`, side(a, b))}`]
      : str(p, 'l') === 'long' ? [`Expand the parentheses and put like terms together: the left side is ${m(side(a, b))}.`] : []
    if (kind === 'one') return ending([...start, ...bothSides(a, b, c, d, N(g('x')))], p)
    const take = `Take ${m(term(a, 'x'))} from both sides: ${m(`${N(b)} = ${N(d)}`)}`
    return ending([...start, take, kind === 'none' ? `That’s false whatever ${m('x')} is, so there’s ${NO_SOLUTION}.` : `That’s true whatever ${m('x')} is, so the answer is ${ALL_REALS}.`], p)
  },
  slips(p) {
    if (p.answer.kind === 'math') return []
    const [a, b, c, d] = ['a', 'b', 'c', 'd'].map((k) => n(p, k))
    return str(p, 'kind') === 'none' ? [slip(b, `The ${a} in front multiplies the ${m('x')} term too.`), slip(a + b, 'That adds the two numbers. The one in front multiplies.')] : [slip(d, `That’s the plain number on the right as it stands. The ${a} in front multiplies k first.`), slip(-c, SIGN)]
  },
  mistakes(p) {
    if (p.answer.kind !== 'math') return []
    const kind = str(p, 'kind'), [a, b, c, d] = ['a', 'b', 'c', 'd'].map((k) => n(p, k))
    if (kind === 'one') return [mistake(NO_SOLUTION, `The two sides have different numbers of ${m('x')}s, so there’s one place where they’re equal.`), mistake(ALL_REALS, `Try ${m('x = 0')}: the sides aren’t equal there.`), mistake(N(-n(p, 'x')), SIGN), mistake(N(frac(d - b, a + c)), `That adds the two ${m('x')} terms. To clear one from a side, take it away from both.`)]
    return [mistake(kind === 'none' ? ALL_REALS : NO_SOLUTION, kind === 'none' ? `The ${m('x')} terms cancel, but the plain numbers left over aren’t equal, so it’s never true.` : `The ${m('x')} terms cancel, and the plain numbers left over are equal, so it’s always true.`), mistake('0', `Zero is just one number to try. Look at what’s left once the ${m('x')} terms cancel.`)]
  },
}

// ---------- 7.04 Solving a formula for one letter ----------

/** A formula, the letter wanted, the answer, how to get there, and a likely mistake. */
interface Formula { e: string; x: string; a: string; how: string[]; bad: [string, string][] }
const divided = (l: string, x: string, k: string): Formula => ({
  e: `${l} = ${k < x ? k + x : x + k}`, x, a: `${l}/${k}`, how: [`${m(x)} is multiplied by ${m(k)}, so divide both sides by ${m(k)}: ${m(`${l}/${k} = ${x}`)}`],
  bad: [[`${l}${k}`, `That multiplies again. ${m(k)} multiplies ${m(x)}, so divide to undo it.`], [`${k}/${l}`, 'That’s upside down.'], [`${l} − ${k}`, `That takes ${m(k)} away. It multiplies, so divide.`]],
})
const quotient = (l: string, x: string, k: string): Formula => ({
  e: `${l} = ${x}/${k}`, x, a: `${l}${k}`, how: [`${m(x)} is divided by ${m(k)}, so multiply both sides by ${m(k)}: ${m(`${l}${k} = ${x}`)}`],
  bad: [[`${l}/${k}`, `That divides again. ${m(x)} is divided by ${m(k)}, so multiply to undo it.`]],
})
const ONE_STEP: readonly Formula[] = [
  divided('d', 'r', 't'), divided('d', 't', 'r'), divided('A', 'w', 'h'), divided('A', 'h', 'w'), divided('F', 'm', 'a'), divided('F', 'a', 'm'), divided('V', 'R', 'I'), divided('W', 'd', 'F'), divided('W', 'F', 'd'),
  divided('y', 'k', 'x'), divided('y', 'x', 'k'), divided('n', 'c', 'v'), divided('n', 'v', 'c'), divided('C', 'd', 'π'),
  quotient('v', 'd', 't'), quotient('D', 'm', 'V'), quotient('P', 'F', 'A'), quotient('k', 'y', 'x'),
  ...([['p', 'r', 'c'], ['h', 'a', 'b'], ['n', 'k', 'd']] as const).map(([l, x, c]): Formula => ({ e: `${l} = ${x} − ${c}`, x, a: `${l} + ${c}`, how: [`${m(c)} is taken away from ${m(x)}, so add ${m(c)} to both sides: ${m(`${l} + ${c} = ${x}`)}`], bad: [[`${l} − ${c}`, `That takes ${m(c)} away again. Add it to undo it.`], [`${c} − ${l}`, `That takes ${m(l)} from ${m(c)}. Add ${m(c)} to both sides.`]] })),
  ...([['T', 'c', 'g'], ['T', 'g', 'c'], ['y', 'x', 'b'], ['y', 'b', 'x']] as const).map(([l, x, c]): Formula => ({ e: `${l} = ${x < c ? `${x} + ${c}` : `${c} + ${x}`}`, x, a: `${l} − ${c}`, how: [`${m(c)} is added to ${m(x)}, so take ${m(c)} from both sides: ${m(`${l} − ${c} = ${x}`)}`], bad: [[`${l} + ${c}`, `That adds ${m(c)} again. Take it away to undo it.`], [`${c} − ${l}`, 'That’s the wrong way round.']] })),
]
const TWO_STEP: readonly Formula[] = [
  { e: 'y = mx + b', x: 'x', a: '(y − b)/m', how: [`Take ${m('b')} from both sides: ${m('y − b = mx')}`, `Divide both sides by ${m('m')}: ${m('(y − b)/m = x')}`], bad: [['y/m − b', `Dividing by ${m('m')} divides all of ${m('y − b')}, not just ${m('y')}.`], ['(y + b)/m', `${m('b')} is added, so take it away to undo it.`]] },
  { e: 'y = mx + b', x: 'm', a: '(y − b)/x', how: [`Take ${m('b')} from both sides: ${m('y − b = mx')}`, `Divide both sides by ${m('x')}: ${m('(y − b)/x = m')}`], bad: [['y/x − b', `Dividing by ${m('x')} divides all of ${m('y − b')}, not just ${m('y')}.`], ['(y + b)/x', `${m('b')} is added, so take it away to undo it.`]] },
  { e: 'P = 2h + 2w', x: 'w', a: '(P − 2h)/2', how: [`Take ${m('2h')} from both sides: ${m('P − 2h = 2w')}`, `Divide both sides by 2: ${m('(P − 2h)/2 = w')}`], bad: [['P − h', `Dividing by 2 divides ${m('P')} too.`], ['P/2 − 2h', `Dividing by 2 divides ${m('2h')} too.`]] },
  { e: 'P = 2h + 2w', x: 'h', a: '(P − 2w)/2', how: [`Take ${m('2w')} from both sides: ${m('P − 2w = 2h')}`, `Divide both sides by 2: ${m('(P − 2w)/2 = h')}`], bad: [['P − w', `Dividing by 2 divides ${m('P')} too.`], ['P/2 − 2w', `Dividing by 2 divides ${m('2w')} too.`]] },
  { e: 'A = (1/2)bh', x: 'b', a: '(2A)/h', how: [`Multiply both sides by 2: ${m('2A = bh')}`, `Divide both sides by ${m('h')}: ${m('(2A)/h = b')}`], bad: [['A/(2h)', `Half of ${m('bh')} is undone by multiplying by 2, not dividing.`]] },
  { e: 'A = (1/2)bh', x: 'h', a: '(2A)/b', how: [`Multiply both sides by 2: ${m('2A = bh')}`, `Divide both sides by ${m('b')}: ${m('(2A)/b = h')}`], bad: [['A/(2b)', `Half of ${m('bh')} is undone by multiplying by 2, not dividing.`]] },
  { e: 'v = u + at', x: 't', a: '(v − u)/a', how: [`Take ${m('u')} from both sides: ${m('v − u = at')}`, `Divide both sides by ${m('a')}: ${m('(v − u)/a = t')}`], bad: [['v/a − u', `Dividing by ${m('a')} divides all of ${m('v − u')}, not just ${m('v')}.`], ['(v + u)/a', `${m('u')} is added, so take it away to undo it.`]] },
  { e: 'v = u + at', x: 'a', a: '(v − u)/t', how: [`Take ${m('u')} from both sides: ${m('v − u = at')}`, `Divide both sides by ${m('t')}: ${m('(v − u)/t = a')}`], bad: [['v/t − u', `Dividing by ${m('t')} divides all of ${m('v − u')}, not just ${m('v')}.`]] },
  { e: 'C = 2πr', x: 'r', a: 'C/(2π)', how: [`${m('r')} is multiplied by ${m('2π')}, so divide both sides by ${m('2π')}: ${m('C/(2π) = r')}`], bad: [['(Cπ)/2', `Both 2 and ${m('π')} multiply ${m('r')}, so both go on the bottom.`], ['2πC', 'That multiplies again. Divide to undo it.']] },
  { e: 'V = (1/3)Bh', x: 'h', a: '(3V)/B', how: [`Multiply both sides by 3: ${m('3V = Bh')}`, `Divide both sides by ${m('B')}: ${m('(3V)/B = h')}`], bad: [['V/(3B)', `A third of ${m('Bh')} is undone by multiplying by 3, not dividing.`]] },
]
const LONG: readonly Formula[] = [
  { e: 'A = (1/2)(a + b)h', x: 'a', a: '(2A)/h − b', how: [`Multiply both sides by 2: ${m('2A = (a + b)h')}`, `Divide both sides by ${m('h')}: ${m('(2A)/h = a + b')}`, `Take ${m('b')} from both sides: ${m('(2A)/h − b = a')}`], bad: [['(2A − b)/h', `${m('h')} divides only ${m('2A')}. ${m('b')} is taken away after that.`]] },
  { e: 'ax + b = cx + d', x: 'x', a: '(d − b)/(a − c)', how: [`Take ${m('cx')} and ${m('b')} from both sides: ${m('ax − cx = d − b')}`, `Take out the ${m('x')}: ${m('x(a − c) = d − b')}`, `Divide both sides by ${m('a − c')}: ${m('x = (d − b)/(a − c)')}`], bad: [['(d − b)/(a + c)', `${m('cx')} is taken from both sides, so it’s ${m('a − c')}.`], ['(d + b)/(a − c)', `${m('b')} is taken from both sides, so it’s ${m('d − b')}.`]] },
  { e: 'A = P + Prt', x: 'r', a: '(A − P)/(Pt)', how: [`Take ${m('P')} from both sides: ${m('A − P = Prt')}`, `Divide both sides by ${m('Pt')}: ${m('(A − P)/(Pt) = r')}`], bad: [['A/(Pt) − P', `Dividing by ${m('Pt')} divides all of ${m('A − P')}.`]] },
  { e: 'A = P + Prt', x: 'P', a: 'A/(1 + rt)', how: [`${m('P')} is in both terms, so take it out: ${m('A = P(1 + rt)')}`, `Divide both sides by ${m('1 + rt')}: ${m('A/(1 + rt) = P')}`], bad: [['A/(rt)', `Taking ${m('P')} out of the first term leaves 1, not nothing.`]] },
  { e: 'y − k = m(x − h)', x: 'x', a: '(y − k)/m + h', how: [`Divide both sides by ${m('m')}: ${m('(y − k)/m = x − h')}`, `Add ${m('h')} to both sides: ${m('(y − k)/m + h = x')}`], bad: [['(y − k + h)/m', `${m('h')} is added after dividing, so ${m('m')} doesn’t divide it.`], ['(y − k)/m − h', `${m('h')} is taken away, so add it to undo it.`]] },
  { e: 'S = 2πr^2 + 2πrh', x: 'h', a: '(S − 2πr^2)/(2πr)', how: [`Take ${m('2πr^2')} from both sides: ${m('S − 2πr^2 = 2πrh')}`, `Divide both sides by ${m('2πr')}: ${m('(S − 2πr^2)/(2πr) = h')}`], bad: [['S − r', `Dividing by ${m('2πr')} divides ${m('S')} too.`]] },
  { e: 's = ut + (1/2)at^2', x: 'a', a: '(2(s − ut))/t^2', how: [`Take ${m('ut')} from both sides: ${m('s − ut = (1/2)at^2')}`, `Multiply both sides by 2: ${m('2(s − ut) = at^2')}`, `Divide both sides by ${m('t^2')}: ${m('(2(s − ut))/t^2 = a')}`], bad: [['(s − ut)/(2t^2)', 'A half is undone by multiplying by 2, not dividing.'], ['(2s − ut)/t^2', `Multiplying by 2 doubles ${m('ut')} too.`]] },
  { e: 'C = (5/9)(F − 32)', x: 'F', a: '(9/5)C + 32', how: [`Multiply both sides by ${m('9/5')}: ${m('(9/5)C = F − 32')}`, `Add 32 to both sides: ${m('(9/5)C + 32 = F')}`], bad: [['(9/5)(C + 32)', 'Undo the fraction first, then add 32.'], ['(5/9)C + 32', `Multiplying by ${m('5/9')} is undone by its flip, ${m('9/5')}.`]] },
]
const S704: MathGenerator = {
  id: 'ma.s7.04', v: 1, softTime: [12, 22, 35],
  when: 'Rearranging a formula so the letter you want is by itself.',
  idea: 'Treat the other letters as if they were numbers, and undo what’s been done to the one you want, in the same order as in an equation. In `d = rt`, `r` is multiplied by `t`, so divide both sides by `t`: `r = d/t`.',
  gen(r, tier) {
    const list = tier === 1 ? ONE_STEP : tier === 2 ? TWO_STEP : LONG
    if (tier === 1 || r.bool(0.55)) {
      const i = r.int(0, list.length - 1), f = list[i], letters = [...new Set(f.e.match(/[A-Za-zπ]/g)!)].filter((c) => c !== f.x).join('')
      return algebra(this.id, tier, { kind: 'known', i }, `Solve ${m(f.e)} for ${f.x}.`, f.a, 'formula', letters)
    }
    // ax + by = c, solved for y. T3 has the y term negative, or on the other side.
    const [a, b, c] = until(() => { const a = signed(r, 1, 9, tier === 2 ? 0.2 : 0.5), b = r.int(2, 9), c = signed(r, 1, 30, 0.2); return gcd(gcd(a, b), c) === 1 ? [a, tier === 2 ? b : -b, c] : null })
    return algebra(this.id, tier, { kind: 'line', a, b, c }, `Solve ${m(`${sum([[a, 'x'], [b, 'y']])} = ${N(c)}`)} for y.`, b > 0 ? `${br(sum([[c, ''], [-a, 'x']]))}/${b}` : `${br(sum([[a, 'x'], [-c, '']]))}/${-b}`, 'formula')
  },
  steps(p) {
    if (str(p, 'kind') === 'known') { const f = formula(p); return [...f.how.slice(0, -1).map(say), end(f.how.at(-1)!, p)] }
    const [a, b, c] = ['a', 'b', 'c'].map((k) => n(p, k)), rest = sum([[c, ''], [-a, 'x']])
    return [say(`${undoAdd(term(Math.abs(a), 'x'), a < 0)}: ${m(`${term(b, 'y')} = ${rest}`)}`), ...(b > 0 ? [end(`Divide everything on both sides by ${b}: ${m(`y = ${br(rest)}/${b}`)}`, p)]
      : [say(`Change every sign: ${m(`${term(-b, 'y')} = ${sum([[a, 'x'], [-c, '']])}`)}`), end(`Divide everything on both sides by ${-b}: ${m(`y = ${br(sum([[a, 'x'], [-c, '']]))}/${-b}`)}`, p)])]
  },
  mistakes(p) {
    if (str(p, 'kind') === 'known') return formula(p).bad.map(([t, note]) => mistake(t, note))
    const [a, b, c] = ['a', 'b', 'c'].map((k) => n(p, k)), out: Mistake[] = [mistake(`${N(frac(c, b))} ${a < 0 ? '+' : '−'} ${term(Math.abs(a), 'x')}`, `Dividing by ${S(b)} divides the ${m('x')} term too.`), mistake(sum([[frac(c, b), ''], [frac(a, b), 'x']]), `Check the sign of the ${m('x')} term: moving it to the other side changes it.`)]
    return b < 0 ? [...out, mistake(sum([[frac(-c, b), ''], [frac(a, b), 'x']]), 'Dividing by a negative changes the sign of every term.')] : out
  },
}
const formula = (p: Parameters<MathGenerator['steps']>[0]): Formula => (p.tier === 1 ? ONE_STEP : p.tier === 2 ? TWO_STEP : LONG)[n(p, 'i')]

// ---------- 7.05 Multi-step inequalities ----------

type Op = '<' | '>' | '≤' | '≥'
const TURN: Record<Op, Op> = { '<': '>', '>': '<', '≤': '≥', '≥': '≤' }
const S705: MathGenerator = {
  id: 'ma.s7.05', v: 1, softTime: [16, 22, 38],
  when: 'Finding every number that makes one side bigger than the other.',
  idea: 'Work as you would with an equation, with one difference: multiplying or dividing both sides by a negative flips the sign. 2 < 5, but −2 > −5. Adding and subtracting never turn it. Test a number from your answer to check.',
  gen(r, tier) {
    const o = r.pick(['<', '>', '≤', '≥'] as const), x = signed(r, 1, 9, tier === 1 ? 0.2 : 0.5), ask = (l: string, q: string) => `Solve ${m(`${l} ${o} ${q}`)}.`
    if (tier < 3) { const a = tier === 1 ? r.int(2, 9) : -r.int(2, 9), b = signed(r, 1, 12); return algebra(this.id, tier, { kind: 'one', a, b, c: 0, d: a * x + b, x, o }, ask(side(a, b), N(a * x + b)), `x ${a < 0 ? TURN[o] : o} ${N(x)}`, 'inequality') }
    if (r.bool()) { const [a, b, c, d] = until(() => { const a = signed(r, 1, 7), c = signed(r, 1, 9, 0.3), b = signed(r, 1, 15), d = a * x + b - c * x; return a < c && d !== 0 && Math.abs(d) <= 60 ? [a, b, c, d] : null }); return algebra(this.id, tier, { kind: 'both', a, b, c, d, x, o }, ask(side(a, b), side(c, d)), `x ${TURN[o]} ${N(x)}`, 'inequality') }
    const [k, f, g, e] = until(() => { const k = -r.int(2, 5), f = r.int(1, 3), g = signed(r, 1, 6), e = signed(r, 1, 12); return e + k * g !== 0 ? [k, f, g, e] : null })
    return algebra(this.id, tier, { kind: 'group', k, f, g, e, a: k * f, b: e + k * g, c: 0, d: k * (f * x + g) + e, x, o }, ask(`${N(e)} − ${-k}${br(side(f, g))}`, N(k * (f * x + g) + e)), `x ${TURN[o]} ${N(x)}`, 'inequality')
  },
  steps(p) {
    const kind = str(p, 'kind'), g = (k: string) => n(p, k), [a, b, c, d, x] = ['a', 'b', 'c', 'd', 'x'].map(g), o = str(p, 'o') as Op, lead = a - c, lines: string[] = []
    if (kind === 'group') lines.push(`Expand the parentheses: ${m(`${sum([[g('e'), ''], [a, 'x'], [g('k') * g('g'), '']])} ${o} ${N(d)}`)}`, `Put the plain numbers together: ${m(`${side(a, b)} ${o} ${N(d)}`)}`)
    if (c) lines.push(`${undoAdd(term(Math.abs(c), 'x'), c < 0)}: ${m(`${side(lead, b)} ${o} ${N(d)}`)}`)
    lines.push(`${undoAdd(b, b < 0)}: ${m(`${term(lead, 'x')} ${o} ${N(d - b)}`)}`)
    if (lead !== 1) lines.push(lead < 0 ? `Divide both sides by ${S(lead)}, which flips the sign: ${m(`x ${TURN[o]} ${N(x)}`)}` : `Divide both sides by ${lead}: ${m(`x ${o} ${N(x)}`)}`)
    return ending(lines, p)
  },
  mistakes(p) {
    const [a, b, c, d, x] = ['a', 'b', 'c', 'd', 'x'].map((k) => n(p, k)), o = str(p, 'o') as Op, lead = a - c, right = lead < 0 ? TURN[o] : o
    const strict: Record<Op, Op> = { '<': '≤', '≤': '<', '>': '≥', '≥': '>' }
    return [
      mistake(`x ${TURN[right]} ${N(x)}`, lead < 0 ? 'The number is right. Dividing by a negative flips the sign.' : 'The number is right, but the sign only flips when both sides are divided by a negative.'),
      mistake(`x ${strict[right]} ${N(x)}`, `The number is right. ${o === '<' || o === '>' ? 'The two sides can’t be equal here, so the sign has no line under it.' : 'The two sides can be equal here, so the sign keeps its line.'}`),
      mistake(`x ${right} ${N(-x)}`, SIGN),
      mistake(`x ${right} ${N(frac(d + b, lead))}`, 'That moves the plain number across without changing its sign. Do the opposite to both sides.'),
    ]
  },
}

// ---------- 7.07 Absolute-value equations ----------

const S707: MathGenerator = {
  id: 'ma.s7.07', v: 1, softTime: [14, 25, 32],
  when: 'Solving when only the distance from 0 is known.',
  idea: 'The bars mean distance from 0, so `|x| = 7` has two answers, 7 and −7. Whatever is inside the bars can be either one, which makes two equations to solve. A distance is never negative, so `|x| = −2` has no solution.',
  gen(r, tier) {
    const two = (a: number, b: number, c: number) => [frac(-c - b, a), frac(c - b, a)].sort((x, y) => Number(x.p * y.q - y.p * x.q))
    const all = ' Give every solution.'
    if (tier === 1) { const b = signed(r, 1, 9), c = r.int(1, 12); return algebra(this.id, tier, { a: 1, b, c, k: 1, h: 0 }, `Solve ${m(`|${side(1, b)}| = ${c}`)}.${all}`, two(1, b, c).map(N).join(', '), 'solutions') }
    if (tier === 2) { const [a, b, c] = until(() => { const a = r.int(2, 5), b = signed(r, 1, 9), c = r.int(1, 15), s = two(a, b, c); return s.some(isWhole) ? [a, b, c] : null }); return algebra(this.id, tier, { a, b, c, k: 1, h: 0 }, `Solve ${m(`|${side(a, b)}| = ${c}`)}.${all}`, two(a, b, c).map(N).join(', '), 'solutions') }
    const c = r.bool(0.25) ? -r.int(1, 6) : r.bool(0.12) ? 0 : r.int(1, 9), k = r.int(2, 5), b = signed(r, 1, 9), h = signed(r, 1, 12)
    return algebra(this.id, tier, { a: 1, b, c, k, h }, `Solve ${m(`${k}|${side(1, b)}| ${signOf(h)} ${Math.abs(h)} = ${N(k * c + h)}`)}.${all}`, c < 0 ? NO_SOLUTION : c === 0 ? N(-b) : two(1, b, c).map(N).join(', '), 'solutions')
  },
  steps(p) {
    const [a, b, c, k, h] = ['a', 'b', 'c', 'k', 'h'].map((x) => n(p, x)), bars = `|${side(a, b)}|`, lines: string[] = []
    if (k > 1) lines.push(`Get the bars alone first. ${undoAdd(h, h < 0)}: ${m(`${k}${bars} = ${N(k * c)}`)}`, `Divide both sides by ${k}: ${m(`${bars} = ${N(c)}`)}`)
    if (c < 0) return ending([...lines, `A distance can’t be ${S(c)}, so there’s ${NO_SOLUTION}.`], p)
    if (c === 0) return ending([...lines, `Only 0 is a distance of 0 away: ${m(`${side(a, b)} = 0`)}`, `So there’s just one solution: ${m(`x = ${N(-b)}`)}`], p)
    const [u, v] = [frac(c - b, a), frac(-c - b, a)]
    return ending([...lines, `What’s inside is ${c} or ${S(-c)}.`, `If ${m(`${side(a, b)} = ${c}`)}, then ${m(`x = ${N(u)}`)}.`, `If ${m(`${side(a, b)} = ${N(-c)}`)}, then ${m(`x = ${N(v)}`)}.`, `Both work: ${m(`x = ${N(v)} or x = ${N(u)}`)}`], p)
  },
  mistakes(p) {
    const [a, b, c, k, h] = ['a', 'b', 'c', 'k', 'h'].map((x) => n(p, x))
    if (c < 0) return [mistake([N(-c - b), N(c - b)].join(', '), 'Get the bars alone first: they come out equal to a negative number, and a distance is never negative.'), mistake(N(c - b), 'Get the bars alone first: they come out equal to a negative number, and a distance is never negative.')]
    const u = frac(c - b, a)
    const out: Mistake[] = c ? [mistake(N(u), 'That’s a solution, and there’s another: what’s inside the bars can be negative too.'), mistake(`${N(u)}, ${N(frac(-u.p, u.q))}`, 'The second answer isn’t the first with its sign changed. Solve again with the negative inside.'), mistake([N(frac(c + b, a)), N(frac(b - c, a))].join(', '), 'Check the sign of the number inside the bars: do the opposite to undo it.')] : []
    if (k > 1) { const w = k * c + h; if (w > 0) out.push(mistake([N(w - b), N(-w - b)].join(', '), 'Get the bars alone first, by undoing what’s outside them.')) }
    return [...out, mistake(NO_SOLUTION, 'What the bars equal isn’t negative, so there is a solution.')]
  },
}

// ---------- with their problems in later/ and stories/ ----------

const S706 = late({
  id: 'ma.s7.06', v: 1, kinds: [['three parts', 'read'], ['divided', 'or'], ['turned', 'or, turned', 'pick']], softTime: [18, 32, 42],
  when: 'Holding a number between two others, or outside them.',
  idea: '`−2 < x ≤ 5` says two things at once: x is more than −2, and it’s 5 or less. Whatever you do to the middle, do to both ends. With “or”, only one part has to be true, so solve each part on its own and keep both.',
})
const S708 = late({
  id: 'ma.s7.08', v: 1, kinds: [['between', 'outside'], ['number inside'], ['bars alone', 'bars alone, turned', 'negative']], softTime: [22, 40, 55],
  when: 'Finding everything within a distance, or beyond it.',
  idea: 'The bars mean distance from 0. If the distance is less than 5, what’s inside is between −5 and 5. If it’s more than 5, what’s inside is below −5 or above 5. Get the bars alone first, and remember that a distance is never negative.',
})
const S709 = storySkill({
  id: 'ma.s7.09', v: 1, kinds: [['equation', 'after'], ['same'], ['later']], softTime: [35, 48, 65],
  when: 'Describing something that changes by the same amount each time.',
  idea: 'Many things start somewhere and change at a steady rate. The model is `y = start + rate × x`, with a negative rate when it goes down. To find when two plans or amounts are equal, set their expressions equal and solve.',
})
const S710 = storySkill({
  id: 'ma.s7.10', v: 1, kinds: [['in a row', 'ages', 'coins'], ['how many of each', 'ages over time'], []], softTime: [40, 55, 75],
  when: 'Solving puzzles where one unknown number leads to all the others.',
  idea: 'Let one letter lead to everything else. Numbers that come one after another are `n`, `n + 1`, `n + 2`, and even or odd ones go up by 2. For ages, add the same number of years to everyone, or take it away for the past. For coins, work in cents: how many, times what each is worth.',
})

export const S7: readonly MathGenerator[] = [S701, S702, S703, S704, S705, S706, S707, S708, S709, S710]
