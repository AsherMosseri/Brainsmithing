// Strand 5: expressions and pre-algebra. Answers are numbers, or expressions
// typed on the algebra pad. Algebra in prompts and lines sits between
// backticks (alg/expr.ts).

import { algebra, end, frac, fraction, gcd, inside, isWhole, mistake, n, num, S, say, slip, str, until, words } from './build.ts'
import { br, eq, m, N, plus, poly, sum, term, undoAdd } from './alg/write.ts'
import { op, pow, passing, value, working, type Tree } from './ops.ts'
import { orderSlips } from './s1.ts'
import { late } from './late.ts'
import { storySkill } from './story.ts'
import type { MathGenerator, Mistake, Slip } from './types.ts'

type R = Parameters<MathGenerator['gen']>[0]
/** A whole number from lo to hi, negative about half the time. */
const signed = (r: R, lo: number, hi: number, minus = 0.5): number => r.int(lo, hi) * (r.bool(minus) ? -1 : 1)

// ---------- 5.02 Evaluating expressions ----------

/** Each kind: the expression in letters, and the same with its numbers in place. */
const EVAL: Record<string, { text: (c: number[]) => string; tree: (c: number[], x: number, y: number) => Tree }> = {
  line: { text: ([a, b]) => poly([a, b]), tree: ([a, b], x) => op(op(a, '×', x), b < 0 ? '−' : '+', Math.abs(b)) },
  under: { text: ([a, b]) => `${a} − ${term(b, 'x')}`, tree: ([a, b], x) => op(a, '−', op(b, '×', x)) },
  square: { text: ([a, b]) => poly([a, b, 0]), tree: ([a, b], x) => op(a === 1 ? pow(x) : op(a, '×', pow(x)), b < 0 ? '−' : '+', op(Math.abs(b), '×', x)) },
  group: { text: ([a, b]) => `${a}${br(poly([1, b]))}`, tree: ([a, b], x) => op(a, '×', op(x, b < 0 ? '−' : '+', Math.abs(b))) },
  two: { text: ([a, b]) => sum([[a, 'x'], [b, 'y']]), tree: ([a, b], x, y) => op(op(a, '×', x), b < 0 ? '−' : '+', op(Math.abs(b), '×', y)) },
  mixed: { text: ([a, b]) => `x^2 ${b < 0 ? '−' : '+'} ${term(a, 'xy')}`, tree: ([a, b], x, y) => op(pow(x), b < 0 ? '−' : '+', op(op(a, '×', x), '×', y)) },
  gap: { text: ([a]) => `${a}(x − y)^2`, tree: ([a], x, y) => op(a, '×', pow(op(x, '−', y))) },
}
const S502: MathGenerator = {
  id: 'ma.s5.02', v: 1, softTime: [12, 20, 32],
  when: 'Finding what an expression is worth once you know its letters.',
  idea: 'Put the number in place of the letter, in parentheses if it’s negative, then work it out in the usual order. `3x` means 3 times `x`. `x^2` means `x` times `x`, so when `x = −4`, `x^2` is (−4) × (−4) = 16.',
  gen(r, tier) {
    const kind = r.pick(tier === 1 ? ['line', 'group', 'under'] : tier === 2 ? ['line', 'under', 'square', 'square', 'group'] : ['two', 'mixed', 'mixed', 'gap', 'square'])
    const [c, x, y] = until(() => {
      const c = [r.int(tier === 1 || kind !== 'square' ? 2 : 1, 6), kind === 'under' ? r.int(2, 6) : signed(r, 1, 9, tier === 1 ? 0.3 : 0.5)]
      if (kind === 'under') c[0] = r.int(5, 30)
      const x = tier === 1 ? r.int(2, 9) : kind === 'mixed' || kind === 'gap' ? signed(r, 2, 6, 0.6) : -r.int(2, 6), y = signed(r, 2, 6, x < 0 ? 0.4 : 1)
      const t = EVAL[kind].tree(c, x, y), v = value(t)
      return Number.isInteger(v) && v !== 0 && Math.abs(v) <= 300 && passing(t).every((k) => Math.abs(k) <= 400) && (tier > 1 || v > 0) ? [c, x, y] as const : null
    })
    const two = ['two', 'mixed', 'gap'].includes(kind)
    return num(this.id, tier, { kind, c: c.map(String), x, y }, `What is ${m(EVAL[kind].text(c))} when ${m(`x = ${N(x)}`)}${two ? ` and ${m(`y = ${N(y)}`)}` : ''}?`, value(EVAL[kind].tree(c, x, y)))
  },
  steps(p) {
    const c = (p.params.c as string[]).map(Number), x = n(p, 'x'), y = n(p, 'y'), kind = str(p, 'kind'), lines = working(EVAL[kind].tree(c, x, y))
    return [say(['two', 'mixed', 'gap'].includes(kind) ? `Put ${S(x)} in for ${m('x')} and ${S(y)} in for ${m('y')}.` : `Put ${S(x)} in for ${m('x')}.`), ...lines.slice(0, -1).map(say), end(lines.at(-1)!, p)]
  },
  slips(p) {
    const c = (p.params.c as string[]).map(Number), x = n(p, 'x'), y = n(p, 'y'), kind = str(p, 'kind'), t = EVAL[kind].tree(c, x, y), v = value(t), out: Slip[] = []
    const lead = c[0], second = kind === 'square' ? c[1] * x : (c[1] < 0 ? -1 : 1) * lead * x * y
    if ((kind === 'square' || kind === 'mixed') && x < 0) out.push(slip((kind === 'square' ? -lead : -1) * x * x + second, 'That makes the square negative. A negative number times itself is positive.'))
    if (kind === 'square' && lead > 1) out.push(slip((lead * x) ** 2 + second, 'That squares the number in front too. The power belongs only to the letter it touches.'))
    if (kind === 'square') out.push(slip(lead * x * 2 + second, 'That doubles in place of squaring. A small 2 means the number times itself.'))
    if (kind === 'line' || kind === 'two') out.push(slip(lead + x + (kind === 'line' ? c[1] : c[1] * y), 'That adds where it should multiply: a number right beside a letter means times.'))
    if (kind === 'group') out.push(slip(lead * x + c[1], 'That multiplies only the first part. The number in front multiplies everything in the parentheses.'))
    if (kind === 'under') out.push(slip((lead - c[1]) * x, 'That subtracts before it multiplies. The number beside the letter goes first.'), slip(lead + c[1] * x, 'The sign got lost: taking away a negative adds.'))
    if (kind === 'gap') out.push(slip(lead * (x + y) ** 2, 'That adds the two letters. Taking away a negative is adding, so check each sign.'), slip((lead * (x - y)) ** 2, 'That squares the number in front too. Square what’s in parentheses first, then multiply.'))
    return [...out, ...orderSlips(t), slip(-v, 'The size is right, but the sign isn’t.')]
  },
}

// ---------- 5.03 Combining like terms ----------

type Terms = [number, string][]
const packed = (ts: Terms): string[] => ts.map(([c, k]) => `${c} ${k}`)
const unpacked = (xs: readonly string[]): Terms => xs.map((s) => { const [c, k = ''] = s.split(' '); return [Number(c), k] })
/** Like terms gathered, squares first, then x, then y, constants last. */
function gather(ts: Terms): Terms {
  const by = new Map<string, number>()
  for (const [c, k] of ts) by.set(k, (by.get(k) ?? 0) + c)
  const rank = (k: string) => ['x^2', 'x', 'y', ''].indexOf(k)
  return [...by].map(([k, c]): [number, string] => [c, k]).sort((a, b) => rank(a[1]) - rank(b[1]))
}
const S503: MathGenerator = {
  id: 'ma.s5.03', v: 1, softTime: [10, 15, 25],
  when: 'Making a long expression shorter by putting together the parts that match.',
  idea: 'Terms with the same letters to the same powers count the same thing. So they add like objects: 5 of something and 3 more is 8 of it. `5x + 3x = 8x`. Terms that don’t match, like `x` and `x^2`, or `x` and 7, stay apart.',
  gen(r, tier) {
    const ts = until((): Terms | null => {
      const c = (hi: number) => signed(r, 1, hi)
      const pool: Terms = tier === 1 ? [[r.int(2, 9), 'x'], [c(9), ''], [r.int(1, 8), 'x']]
        : tier === 2 ? [[c(12), 'x'], [c(12), ''], [c(12), 'x'], [c(12), '']]
        : r.bool() ? [[c(9), 'x^2'], [c(9), 'x'], [c(9), 'x^2'], [c(9), 'x'], [c(9), '']] : [[c(9), 'x'], [c(9), 'y'], [c(9), 'x'], [c(9), 'y'], [c(9), '']]
      const out = tier === 1 ? pool : r.shuffle(pool)
      const apart = out.every(([, k], i) => i === 0 || k !== out[i - 1][1])
      return apart && gather(out).every(([v]) => v !== 0) && out[0][0] > -10 && (tier < 3 || out.filter(([v]) => v < 0).length >= 2) ? out : null
    })
    return algebra(this.id, tier, { ts: packed(ts) }, `Simplify ${m(sum(ts))}.`, sum(gather(ts)), 'simplest', ts.some(([, k]) => k === 'y') ? 'xy' : 'x')
  },
  steps(p) {
    const ts = unpacked(p.params.ts as string[]), done = gather(ts)
    const lines = done.filter(([, k]) => ts.filter((t) => t[1] === k).length > 1)
      .map(([c, k]) => say(`${k ? `The ${m(k)} terms` : 'The plain numbers'}: ${eq(sum(ts.filter((t) => t[1] === k)), term(c, k))}`))
    return [...lines, end(`Together: ${m(sum(done))}`, p)]
  },
  mistakes(p) {
    const ts = unpacked(p.params.ts as string[]), done = gather(ts), out: Mistake[] = []
    const all = ts.reduce((s, [c]) => s + c, 0), letter = done[0][1]
    if (letter && done.length > 1) out.push(mistake(term(all, letter) === '0' ? '0' : term(all, letter), 'That puts unlike terms together. Only terms with the same letters and powers add.'))
    // One term's sign left behind.
    for (const [i, [c, k]] of ts.entries()) if (c < 0 && i > 0) out.push(mistake(sum(gather(ts.map((t, j): [number, string] => (j === i ? [-c, k] : t)))), `Check the sign in front of ${m(term(-c, k))}: the minus goes with it.`))
    if (done.some(([, k]) => k === 'x^2') || done.length === 2) out.push(mistake(sum(done.map(([c, k]): [number, string] => [c, k === 'x' && !done.some((t) => t[1] === 'x^2') ? 'x^2' : k])), 'Adding like terms doesn’t change the power: `5x + 3x` is `8x`.'))
    return out
  },
}

// ---------- 5.04 The distributive property ----------

const S504: MathGenerator = {
  id: 'ma.s5.04', v: 1, softTime: [10, 16, 32],
  when: 'Getting rid of parentheses, so the terms inside can join the rest.',
  idea: 'A number in front of parentheses multiplies every term inside. `4(x + 3)` is 4 groups of `x` and 4 groups of 3, so `4x + 12`. If the number is negative, every sign inside changes: `−2(x − 5) = −2x + 10`.',
  gen(r, tier) {
    if (tier === 3) {
      const [a, b, c, d, e, f] = until(() => { const k = [r.int(2, 6), r.int(1, 5), signed(r, 1, 9), -r.int(1, 6), r.int(1, 5), signed(r, 1, 9, 0.6)]; return k[0] * k[1] + k[3] * k[4] !== 0 && k[0] * k[2] + k[3] * k[5] !== 0 ? k : null })
      return algebra(this.id, tier, { a, b, c, d, e, f }, `Expand and simplify ${m(`${a}${br(poly([b, c]))} − ${d === -1 ? '' : -d}${br(poly([e, f]))}`)}.`, poly(plus([a * b, a * c], [d * e, d * f])), 'simplest')
    }
    const a = tier === 1 ? r.int(2, 9) : -r.int(2, 9), b = tier === 1 ? r.pick([1, 1, 2, 3]) : r.int(2, 6), c = signed(r, 1, 9, 0.5)
    return algebra(this.id, tier, { a, b, c }, `Expand ${m(`${term(a)}${br(poly([b, c]))}`)}.`, poly([a * b, a * c]), 'simplest')
  },
  steps(p) {
    const [a, b, c] = ['a', 'b', 'c'].map((k) => n(p, k))
    const each = (a: number, b: number, c: number) => `Multiply both terms by ${S(a)}: ${eq(`${a === -1 ? '−' : term(a)}${br(poly([b, c]))}`, poly([a * b, a * c]))}`
    if (!('d' in p.params)) return [say(`The first term: ${S(a)} times ${m(term(b, 'x'))} is ${m(term(a * b, 'x'))}.`), say(`The second: ${S(a)} × ${inside(S(c))} = ${S(a * c)}`), end(`Together: ${m(poly([a * b, a * c]))}`, p)]
    const [d, e, f] = ['d', 'e', 'f'].map((k) => n(p, k)), x = [a * b, a * c], y = [d * e, d * f]
    return [say(`${each(a, b, c)}`), say(`${each(d, e, f)}`), end(`Put the like terms together: ${eq(sum([[x[0], 'x'], [x[1], ''], [y[0], 'x'], [y[1], '']]), poly(plus(x, y)))}`, p)]
  },
  mistakes(p) {
    const [a, b, c] = ['a', 'b', 'c'].map((k) => n(p, k)), sign = 'A negative in front changes both signs inside: a minus times a minus is a plus.'
    const first = 'That multiplies only the first term. The number in front multiplies everything in the parentheses.'
    if (!('d' in p.params)) return [mistake(poly([a * b, c]), first), ...(a < 0 ? [mistake(poly([a * b, -a * c]), sign)] : [mistake(poly([a * b, -a * c]), 'The size of the second term is right, but its sign isn’t.')]), mistake(poly([a + b, a + c]), 'That adds the number in front. Beside parentheses, it multiplies.')]
    const [d, e, f] = ['d', 'e', 'f'].map((k) => n(p, k))
    return [mistake(poly(plus([a * b, a * c], [d * e, -d * f])), sign), mistake(poly(plus([a * b, c], [d * e, f])), first), mistake(poly(plus([a * b, a * c], [d * e, f])), first), mistake(poly(plus([a * b, a * c], [-d * e, -d * f])), 'That adds the second set of parentheses. There’s a minus in front of it.')]
  },
}

// ---------- 5.05 Factoring out a common factor ----------

const S505: MathGenerator = {
  id: 'ma.s5.05', v: 1, softTime: [12, 18, 25],
  when: 'Undoing the distributive property, to see what the terms share.',
  idea: 'Find the biggest number that divides every term, and any letter they all have. Write it in front, and in the parentheses put what’s left of each term: `6x + 9 = 3(2x + 3)`. Multiply back out to check.',
  gen(r, tier) {
    const g = r.int(2, tier === 1 ? 6 : 9)
    const [a, b, c] = until(() => { const a = r.int(tier === 1 ? 1 : 2, 7), b = signed(r, 1, 9, tier === 1 ? 0.3 : 0.5), c = signed(r, 1, 9); return gcd(gcd(a, b), tier === 2 ? c : 0) === 1 && (tier !== 2 || gcd(a, b) > 0) ? [a, b, c] : null })
    // T1: two terms. T2: three, in two letters. T3: a letter comes out too.
    const [ts, inner, lead]: [Terms, Terms, string] = tier === 1 ? [[[g * a, 'x'], [g * b, '']], [[a, 'x'], [b, '']], '']
      : tier === 2 ? [[[g * a, 'x'], [g * b, 'y'], [g * c, '']], [[a, 'x'], [b, 'y'], [c, '']], '']
      : [[[g * a, 'x^2'], [g * b, 'x']], [[a, 'x'], [b, '']], 'x']
    return algebra(this.id, tier, { ts: packed(ts), inner: packed(inner), g, lead }, `Factor ${m(sum(ts))} completely.`, `${g}${lead}${br(sum(inner))}`, 'factored', tier === 2 ? 'xy' : 'x')
  },
  steps(p) {
    const ts = unpacked(p.params.ts as string[]), inner = unpacked(p.params.inner as string[]), g = n(p, 'g'), lead = str(p, 'lead')
    return [
      say(`The biggest number that divides ${words(ts.map(([c]) => String(Math.abs(c))))} is ${g}${lead ? `, and both terms have an ${m('x')}, so ${m(`${g}x`)} comes out` : ''}.`),
      say(`What’s left of each term: ${ts.map(([c, k], i) => eq(`${term(c, k)} ÷ ${br(`${g}${lead}`)}`.replace(`(${g})`, String(g)), term(...inner[i]))).join(', ')}`),
      end(`So ${eq(sum(ts), `${g}${lead}${br(sum(inner))}`)}`, p),
    ]
  },
  mistakes(p) {
    const ts = unpacked(p.params.ts as string[]), inner = unpacked(p.params.inner as string[]), g = n(p, 'g'), lead = str(p, 'lead'), out: Mistake[] = []
    out.push(mistake(`${g}${lead}${br(sum([inner[0], ...ts.slice(1)]))}`, 'That divides only the first term. Every term gets divided by what you take out.'))
    const flipped = inner.map(([c, k], i): [number, string] => [i ? -c : c, k])
    out.push(mistake(`${g}${lead}${br(sum(flipped))}`, 'Multiply back out to check: a sign inside the parentheses isn’t right.'))
    if (lead) out.push(mistake(`${g}${br(sum(inner))}`, 'The number is right, but the letter they share has to come out in front, not disappear.'))
    return out
  },
}

// ---------- 5.06 Equivalent expressions ----------

const S506: MathGenerator = {
  id: 'ma.s5.06', v: 1, softTime: [12, 20, 28],
  when: 'Telling when two expressions are always equal, not just for one number.',
  idea: 'Two expressions are equivalent when they’re equal for every value of the letter. Simplify each side as far as it goes: the `x` terms have to match, and so do the plain numbers. Matching at one value of `x` isn’t enough.',
  gen(r, tier) {
    const ask = 'What number in place of ? makes this true for every `x`?'
    if (tier === 1) {
      const a = r.int(2, 9), b = signed(r, 2, 9, 0.4)
      return num(this.id, tier, { kind: 'in', a, b, c: 0 }, `${ask} ${m(`${a}(x + ?) = ${poly([a, a * b])}`)}`, b)
    }
    if (tier === 2) {
      const kind = r.pick(['front', 'in2']), a = r.int(2, 6), b = r.int(2, 5), c = signed(r, 1, 9)
      return kind === 'front' ? num(this.id, tier, { kind, a, b, c }, `${ask} ${m(`${a}${br(poly([b, c]))} = ?x ${a * c < 0 ? '−' : '+'} ${Math.abs(a * c)}`)}`, a * b)
        : num(this.id, tier, { kind, a, b, c }, `${ask} ${m(`${a}${br(`${term(b, 'x')} + ?`)} = ${poly([a * b, a * c])}`)}`, c)
    }
    const kind = r.pick(['rest', 'both'])
    const [a, b, c] = until(() => { const a = r.int(2, 6), b = signed(r, 1, 9), c = kind === 'rest' ? r.int(2, 9) : r.int(1, a - 1 || 1); return kind === 'rest' || (a > 2 && c < a) ? [a, b, c] : null })
    return kind === 'rest' ? num(this.id, tier, { kind, a, b, c }, `${ask} ${m(`${term(c, 'x')} + ${a}(x − ?) = ${poly([a + c, -a * b])}`)}`, b)
      : num(this.id, tier, { kind, a, b, c }, `${ask} ${m(`${a}${br(poly([1, b]))} − ?x = ${poly([a - c, a * b])}`)}`, c)
  },
  steps(p) {
    const [a, b, c] = ['a', 'b', 'c'].map((k) => n(p, k)), kind = str(p, 'kind')
    if (kind === 'in') return [say(`On the left, ${a} multiplies both parts, so the plain number is ${a} times ?.`), say(`It has to match the ${S(a * b)} on the right.`), end(`${S(a * b)} ÷ ${a} = ${S(b)}`, p)]
    if (kind === 'in2') return [say(`The ${m('x')} terms match already: ${eq(`${a} · ${term(b, 'x')}`, term(a * b, 'x'))}`), say(`The plain numbers have to match too: ${a} times ? is ${S(a * c)}.`), end(`${S(a * c)} ÷ ${a} = ${S(c)}`, p)]
    if (kind === 'front') return [say(`Expand the left side: ${eq(`${a}${br(poly([b, c]))}`, poly([a * b, a * c]))}`), end(`The ${m('x')} terms have to match, so ? is ${a} × ${b} = ${a * b}`, p)]
    if (kind === 'rest') return [say(`The ${m('x')} terms match already: ${eq(`${term(c, 'x')} + ${term(a, 'x')}`, term(a + c, 'x'))}`), say(`The plain number on the left is −${a} times ?, and it has to be ${S(-a * b)}.`), end(`${S(-a * b)} ÷ (−${a}) = ${S(b)}`, p)]
    return [say(`Expand the parentheses: ${eq(`${a}${br(poly([1, b]))}`, poly([a, a * b]))}`), end(`The ${m('x')} terms have to match: ${a} take away ? is ${a - c}, so ? is ${a} − ${a - c} = ${c}`, p)]
  },
  slips(p) {
    const [a, b, c] = ['a', 'b', 'c'].map((k) => n(p, k)), kind = str(p, 'kind')
    const undone = 'That’s the plain number on the right as it stands. The number in front of the parentheses multiplies it first.'
    if (kind === 'in') return [slip(a * b, undone), slip(a * b - a, 'That takes the number in front away. It multiplies, so divide to undo it.'), slip(-b, 'The size is right, but the sign isn’t.')]
    if (kind === 'in2') return [slip(a * c, undone), slip(-c, 'The size is right, but the sign isn’t.')]
    if (kind === 'front') return [slip(b, 'That’s the number inside. The one in front multiplies it.'), slip(a + b, 'That adds the two numbers. The one in front multiplies.')]
    if (kind === 'rest') return [slip(-b, 'Check the sign: the parentheses already have a minus in them.'), slip(a * b, undone)]
    return [slip(a - c, 'That’s what’s left on the right. The question is what was taken away.'), slip(-c, 'The minus is already there, so what goes in is positive.')]
  },
}

// ---------- 5.07 One-step equations ----------

const S507: MathGenerator = {
  id: 'ma.s5.07', v: 1, softTime: [6, 10, 18],
  when: 'Finding the number a letter stands for when one thing has been done to it.',
  idea: 'An equation stays true if you do the same thing to both sides. Undo what’s been done to the letter: subtract to undo adding, divide to undo multiplying. Then put your number back in to check.',
  gen(r, tier) {
    const ask = (e: string) => `Solve ${m(e)}.`
    if (tier === 3) {
      if (r.bool(0.4)) {
        const [a, b] = until(() => { const a = r.int(12, 95), b = signed(r, 12, 95); return a % 10 && b % 10 ? [a, b] : null })
        const t = (v: number) => S({ n: BigInt(v), s: 1 })
        return num(this.id, tier, { kind: 'dec', a, b }, `Solve ${m(`x ${b < 0 ? '−' : '+'} ${t(Math.abs(b))} = ${t(a)}`)}. Answer as a decimal.`, { n: BigInt(a - b), s: 1 })
      }
      const [p, q] = until(() => { const q = r.int(2, 7), p = r.int(2, 9); return gcd(p, q) === 1 && p !== q ? [p, q] : null }), x = q * signed(r, 1, 6)
      return num(this.id, tier, { kind: 'frac', p, q, x }, ask(`(${p}/${q})x = ${N((p * x) / q)}`), x)
    }
    const kind = tier === 1 ? r.pick(['add', 'sub', 'mul']) : r.pick(['add', 'sub', 'mul', 'mul', 'div'])
    const x = tier === 1 ? r.int(2, 12) : signed(r, 2, 12, 0.6), a = kind === 'mul' && tier === 2 ? signed(r, 2, 9) : kind === 'div' ? signed(r, 2, 8, 0.4) : r.int(2, tier === 1 ? 12 : 20)
    if (tier === 2 && kind === 'div') return num(this.id, tier, { kind, a, x: a * x }, ask(`${a < 0 ? '−' : ''}x/${Math.abs(a)} = ${N(x)}`), a * x)
    const e = kind === 'add' ? `x + ${a} = ${N(x + a)}` : kind === 'sub' ? `x − ${a} = ${N(x - a)}` : `${term(a, 'x')} = ${N(a * x)}`
    return num(this.id, tier, { kind, a, x }, ask(e), x)
  },
  steps(p) {
    const kind = str(p, 'kind')
    if (kind === 'dec') { const a = n(p, 'a'), b = n(p, 'b'), t = (v: number) => S({ n: BigInt(v), s: 1 }); return [say(`${b < 0 ? `Add ${t(-b)} to both sides` : `Take ${t(b)} from both sides`}.`), end(`${t(a)} ${b < 0 ? '+' : '−'} ${t(Math.abs(b))} = ${t(a - b)}`, p)] }
    if (kind === 'frac') { const [t, q, x] = ['p', 'q', 'x'].map((k) => n(p, k)); return [say(`Multiply both sides by ${q}: ${m(`${t}x = ${N(t * x)}`)}`), end(`Divide both sides by ${t}: ${m(`x = ${N(x)}`)}`, p)] }
    const a = n(p, 'a'), x = n(p, 'x')
    if (kind === 'div') return [say(`${m('x')} is divided by ${S(a)}, so multiply both sides by ${S(a)}.`), end(`${S(x / a)} × ${inside(S(a))} = ${S(x)}`, p)]
    if (kind === 'mul') return [say(`${m('x')} is multiplied by ${S(a)}, so divide both sides by ${S(a)}.`), end(`${S(a * x)} ÷ ${inside(S(a))} = ${S(x)}`, p)]
    return [say(`${kind === 'add' ? `Take ${a} from` : `Add ${a} to`} both sides.`), end(kind === 'add' ? `${S(x + a)} − ${a} = ${S(x)}` : `${S(x - a)} + ${a} = ${S(x)}`, p)]
  },
  slips(p) {
    const kind = str(p, 'kind'), again = 'That does the same thing again. Do the opposite to undo it.'
    if (kind === 'dec') return [slip({ n: BigInt(n(p, 'a') + n(p, 'b')), s: 1 }, again)]
    if (kind === 'frac') { const [t, q, x] = ['p', 'q', 'x'].map((k) => n(p, k)); return [slip(frac(t * t * x, q * q), again), slip(-x, 'The size is right, but the sign isn’t.'), slip(t * x, 'That undoes the bottom of the fraction. The top still multiplies.')] }
    const a = n(p, 'a'), x = n(p, 'x'), sign = slip(-x, 'The size is right, but the sign isn’t.')
    if (kind === 'add') return [slip(x + 2 * a, again), sign]
    if (kind === 'sub') return [slip(x - 2 * a, again), sign]
    if (kind === 'mul') return [slip(a * a * x, again), slip(a * x - a, 'That takes the number away. It multiplies the letter, so divide.'), sign]
    return [slip(frac(x, a * a), again), sign]
  },
}

// ---------- 5.08 Two-step equations ----------

/** The lines that solve ax + b = c, after any that got there. */
export function twoSteps(a: number, b: number, c: number, x: string): string[] {
  return [
    ...(b ? [`${undoAdd(b, b < 0)}: ${m(`${term(a, 'x')} = ${N(c - b)}`)}`] : []),
    ...(a === 1 ? [] : [a === -1 ? `Change the sign of both sides: ${m(`x = ${x}`)}` : `Divide both sides by ${S(a)}: ${m(`x = ${x}`)}`]),
  ]
}
const S508: MathGenerator = {
  id: 'ma.s5.08', v: 1, softTime: [14, 20, 30],
  when: 'Solving when two things have been done to the letter.',
  idea: 'Undo the steps in the opposite order they were done, like taking off shoes before socks. In `3x + 5 = 20` the `x` was multiplied, then 5 was added. So take 5 away first, then divide by 3.',
  gen(r, tier) {
    const ask = (e: string) => `Solve ${m(e)}.`
    if (tier === 1) { const a = r.int(2, 9), b = signed(r, 1, 12, 0.4), x = r.int(2, 10); return num(this.id, tier, { kind: 'line', a, b, x }, ask(`${poly([a, b])} = ${N(a * x + b)}`), x) }
    const kind = tier === 2 ? r.pick(['line', 'line', 'over']) : r.pick(['back', 'group', 'half', 'half'])
    if (kind === 'line') { const a = -r.int(2, 9), b = signed(r, 1, 15), x = signed(r, 2, 9); return num(this.id, tier, { kind, a, b, x }, ask(`${poly([a, b])} = ${N(a * x + b)}`), x) }
    if (kind === 'over') { const a = r.int(2, 8), b = signed(r, 1, 12), y = signed(r, 1, 9, 0.6); return num(this.id, tier, { kind, a, b, x: a * y }, ask(`x/${a} ${b < 0 ? '−' : '+'} ${Math.abs(b)} = ${N(y + b)}`), a * y) }
    if (kind === 'back') { const a = r.int(2, 9), b = r.int(2, 20), x = signed(r, 2, 9); return num(this.id, tier, { kind, a: -a, b, x }, ask(`${b} − ${a}x = ${N(b - a * x)}`), x) }
    if (kind === 'group') { const a = r.int(2, 7), b = signed(r, 1, 12), y = signed(r, 2, 9); return num(this.id, tier, { kind, a, b, x: a * y - b }, ask(`${br(poly([1, b]))}/${a} = ${N(y)}`), a * y - b) }
    // An answer that isn't whole.
    const [a, b, c] = until(() => { const a = signed(r, 2, 9, 0.3), b = signed(r, 1, 12), c = signed(r, 1, 15); return !isWhole(frac(c - b, a)) ? [a, b, c] : null })
    return fraction(this.id, tier, { kind, a, b, c }, `Solve ${m(`${poly([a, b])} = ${N(c)}`)}. Answer as a fraction in lowest terms.`, frac(c - b, a))
  },
  steps(p) {
    const kind = str(p, 'kind'), a = n(p, 'a'), b = n(p, 'b')
    if (kind === 'over') { const x = n(p, 'x'); return [say(`${undoAdd(b, b < 0)}: ${m(`x/${a} = ${N(x / a)}`)}`), end(`Multiply both sides by ${a}: ${m(`x = ${N(x)}`)}`, p)] }
    if (kind === 'group') { const x = n(p, 'x'); return [say(`Multiply both sides by ${a}: ${m(`${poly([1, b])} = ${N(x + b)}`)}`), end(`${undoAdd(b, b < 0)}: ${m(`x = ${N(x)}`)}`, p)] }
    const c = kind === 'half' ? n(p, 'c') : a * n(p, 'x') + b, v = frac(c - b, a), g = gcd(c - b, a), lines = twoSteps(a, b, c, N(v))
    const last = kind === 'half' && (g > 1 || a < 0) ? `Divide both sides by ${S(a)}, and simplify: ${m(`x = ${N(v)}`)}` : lines.at(-1)!
    return [...lines.slice(0, -1).map(say), end(last, p)]
  },
  slips(p) {
    const kind = str(p, 'kind'), a = n(p, 'a'), b = n(p, 'b'), undo = 'That moves the plain number across without changing its sign. Do the opposite to both sides.'
    if (kind === 'over') { const x = n(p, 'x'); return [slip(a * (x / a + 2 * b), undo), slip(x / a, 'That undoes the adding. The dividing still has to be undone: multiply both sides.'), slip(a * (x / a + b) - b, 'That multiplies only one part of the left side. Undo the adding first.')] }
    if (kind === 'group') { const x = n(p, 'x'); return [slip(a * ((x + b) / a - b), 'That undoes the adding first. Here the adding was done first, so it’s undone last.'), slip(x + 2 * b, undo)] }
    const c = kind === 'half' ? n(p, 'c') : a * n(p, 'x') + b, v = frac(c - b, a)
    return [slip(frac(c + b, a), undo), slip(c - b, 'That’s after the first step. The number beside the letter still has to be undone.'), slip(frac(-v.p, v.q), 'The size is right, but the sign isn’t.')]
  },
}

// ---------- with their problems in later/ and stories/ ----------

const S501 = storySkill({
  id: 'ma.s5.01', v: 1, kinds: [['one step', 'two parts', 'sentence', 'read back'], ['longer'], []], softTime: [20, 28, 38],
  when: 'Saying with a letter what a situation says in words.',
  idea: 'A letter stands for a number that can change. If one ticket costs 8 dollars, then `t` tickets cost `8t`. Watch the order: 5 less than `x` is `x − 5`, not `5 − x`. To read an expression back, ask what each part would count.',
})
const S509 = late({
  id: 'ma.s5.09', v: 1, kinds: [['one step', 'read'], ['two steps', 'turned'], ['two steps, turned', 'pick']], softTime: [12, 18, 30],
  when: 'Finding every number that’s big enough, or small enough.',
  idea: 'Solve it like an equation, and keep the <, >, ≤ or ≥ as it is. Turn it around only when you multiply or divide both sides by a negative number. Then < becomes >, ≤ becomes ≥, and the other way too. On a number line, a filled circle counts its number, for ≤ and ≥. An open one doesn’t, for < and >.',
})
const S510 = storySkill({
  id: 'ma.s5.10', v: 1, kinds: [['repeats', 'goes down'], ['groups', 'two amounts'], ['around']], softTime: [35, 48, 60],
  when: 'Turning a situation into an equation, then solving it.',
  idea: 'Pick a letter for the number you don’t know. Follow the story to say one amount in two ways, and put an equals sign between them. Often there’s a part that repeats and a part that happens once. Solve, then check your answer in the story.',
})

export const S5: readonly MathGenerator[] = [S501, S502, S503, S504, S505, S506, S507, S508, S509, S510]
export { signed }
