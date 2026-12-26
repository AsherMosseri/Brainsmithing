// Strand 25: the rules for putting functions together (products, quotients, one
// inside another), and the derivatives of e^x, ln x and the trig functions.

import { exactly, rad, text as exactText, times, value as exactOf, whole } from '../trig/kit.ts'
import {
  and, eq, frac, m, N, neg, numbered, nums, nz, poly, RULE, signed, skill, sum, until, V, wrongs, txt,
  type FullMaker, type R, type Vals, type Way, type Wrong,
} from './kit.ts'

const pw = (base: string, n: number): string => (n === 1 ? base : `${base}^${n}`)
const by = (c: number): string => (c === 1 ? '' : c === -1 ? '−' : N(c))
/** "2x", "−x^3", "5". */
const mono = (c: number, n: number): string => sum([[c, n === 0 ? '' : pw('x', n)]])
const lin = (a: number, b: number): string => poly([a, b])

// ---------- 25.07 Product, quotient and chain rules ----------

/** Values of two functions and their slopes at a few whole numbers. */
interface Rows { xs: number[]; f: number[]; F: number[]; g: number[]; G: number[] }
const tableOf = ({ xs, f, F, g, G }: Rows) => ({ kind: 'table' as const, rows: ([['x', xs], ['f', f], ['f’', F], ['g', g], ['g’', G]] as const).map(([name, cells]) => ({ name, cells: cells.map((c) => N(c)) })) })
const rowsOf = (r: R): Rows => { const n = 4, any = () => Array.from({ length: n }, () => nz(r, 1, 6, 0.35)); return { xs: [1, 2, 3, 4], f: any(), F: any(), g: r.shuffle([1, 2, 3, 4]), G: any() } }
const S2507 = skill('ma.s25.07', 'Finding the derivative of functions that are multiplied, divided, or put inside each other.',
  'A product `fg` gives `f\'g + fg\'`. A quotient `f/g` gives `(f\'g − fg\')/g^2`. With something inside, as in `(3x + 1)^5`, take the derivative of the outside. Leave the inside as it is. Then multiply by the derivative of the inside. That last step is the one people forget.', [
    {
      kind: 'a line inside', at: [5, 0, 0], apart: true,
      make(r) { const a = nz(r, 2, 6, 0.25), b = nz(r, 1, 9), n = r.int(3, 9), k = r.pick([1, 1, 2, 3]); return { q: `What is the derivative of ${m(`${by(k)}(${lin(a, b)})^${n}`)}?`, v: { a, b, n, k }, ...RULE(`${N(k * n * a)}(${lin(a, b)})^${n - 1}`) } },
      steps: ({ a, b, n, k }) => [`The outside is a power. Bring the ${n} down and take 1 from the exponent: ${m(`${N(k * n)}(${lin(a, b)})^${n - 1}`)}.`, `The inside is ${m(lin(a, b))}. Its derivative is ${N(a)}.`, `Multiply by that: ${m(`${N(k * n * a)}(${lin(a, b)})^${n - 1}`)}`],
      slips: ({ a, b, n, k }): Wrong[] => [[`${N(k * n)}(${lin(a, b)})^${n - 1}`, `Multiply by the derivative of the inside too, ${N(a)}.`], [`${N(k * n * a)}(${lin(a, b)})^${n}`, 'The exponent goes down by 1.'], [`${N(k * n)}(${N(a)})^${n - 1}`, 'Leave the inside as it is. Its derivative multiplies from outside.'], [`${N(k * a)}(${lin(a, b)})^${n - 1}`, `The ${n} comes down in front.`]],
    },
    {
      kind: 'a product', at: [4, 0, 0], apart: true,
      make: (r) => { const n = r.int(2, 5), p = r.bool() ? [nz(r, 1, 5, 0.3), nz(r, 1, 9)] : [1, 0, nz(r, 1, 9)], k = r.pick([1, 1, 2, 3]); return { q: `What is the derivative of ${m(`${mono(k, n)}(${poly(p)})`)}?`, v: V({ n, k, p: p.map(String) }), ...RULE(product(n, k, p)) } },
      steps(v) { const p = nums(v, 'p'), { n, k } = v, g = slope(p); return [`Call the first part f. It’s ${m(mono(k, n))}, and its derivative is ${m(mono(k * n, n - 1))}.`, `Call the second part g. It’s ${m(poly(p))}, and its derivative is ${m(poly(g))}.`, `f’s derivative times g is ${m(`${mono(k * n, n - 1)}(${poly(p)})`)}.`, `f times g’s derivative is ${m(second(n, k, p))}.`, `Add the two: ${m(product(n, k, p))}`] },
      slips(v) { const p = nums(v, 'p'), { n, k } = v, two = p.length === 2 ? mono(k * n * p[0], n - 1) : mono(2 * k * n * p[0], n); return [[two, 'That’s the two derivatives multiplied. A product needs two parts: f’s derivative times g, plus f times g’s.'], [`${mono(k * n, n - 1)}(${poly(p)})`, 'That’s only half of it. Add f times g’s derivative.'], [second(n, k, p), 'That’s only half of it. Add f’s derivative times g.']] },
    },
    {
      kind: 'a quotient', at: [0, 5, 0], apart: true,
      make: (r) => until(() => { const sq = r.bool(0.35), c = sq ? 1 : r.int(1, 5), d = nz(r, 1, 9), a = sq ? 1 : nz(r, 1, 6, 0.25), b = sq ? 0 : signed(r, 0, 9), k = a * d - b * c; return !sq && (!k || Math.abs(k) > 60) ? null : { q: `What is the derivative of ${m(`${sq ? 'x^2' : b ? `(${lin(a, b)})` : `(${lin(a, 0)})`}/(${lin(c, d)})`)}?`, v: { sq: sq ? 1 : 0, a, b, c, d, k }, ...RULE(sq ? `(${poly([1, 2 * d, 0])})/(${lin(1, d)})^2` : `${N(k)}/(${lin(c, d)})^2`) } }),
      steps: ({ sq, a, b, c, d, k }) => (sq ? [`The top is ${m('x^2')}, and its derivative is ${m('2x')}. The bottom is ${m(lin(1, d))}, and its derivative is 1.`, `Top’s derivative times bottom, minus top times bottom’s derivative: ${m(`2x(${lin(1, d)}) − x^2`)}.`, `That comes to ${m(poly([1, 2 * d, 0]))}.`, `Put it over the bottom squared: ${m(`(${poly([1, 2 * d, 0])})/(${lin(1, d)})^2`)}`] : [`The top’s derivative is ${N(a)}. The bottom’s is ${c}.`, `Top’s derivative times bottom, minus top times bottom’s derivative: ${m(`${N(a)}(${lin(c, d)}) − ${c}(${lin(a, b)})`)}.`, `The x’s cancel. That comes to ${N(k)}.`, `Put it over the bottom squared: ${m(`${N(k)}/(${lin(c, d)})^2`)}`]),
      slips: ({ sq, a, b, c, d, k }): Wrong[] => (sq ? [['2x', 'That’s the two derivatives divided. A quotient has a rule of its own.'], [`(−x^2${and(-2 * d)}x)/(${lin(1, d)})^2`, 'The order matters: the top’s derivative comes first.'], [`(${poly([3, 2 * d, 0])})/(${lin(1, d)})^2`, 'It’s a minus in the middle, not a plus.'], [`(${poly([1, 2 * d, 0])})/(${lin(1, d)})`, 'The bottom gets squared.']] : [[N(frac(a, c)), 'That’s the two derivatives divided. A quotient has a rule of its own.'], [`${N(-k)}/(${lin(c, d)})^2`, 'The order matters: the top’s derivative comes first.'], [`${N(k)}/(${lin(c, d)})`, 'The bottom gets squared.'], [`(${lin(2 * a * c, a * d + b * c)})/(${lin(c, d)})^2`, 'It’s a minus in the middle, not a plus.']]),
    },
    {
      kind: 'more inside', at: [0, 4, 0], apart: true,
      make(r) {
        const what = r.int(0, 2), a = r.int(1, 5), b = nz(r, 1, 9), n = r.int(2, 6)
        if (what === 0) return { q: `What is the derivative of ${m(`(${poly([a, 0, b])})^${n + 1}`)}?`, v: { what, a, b, n: n + 1 }, ...RULE(`${2 * a * (n + 1)}x${pw(`(${poly([a, 0, b])})`, n)}`) }
        if (what === 1) return { q: `What is the derivative of ${m(`√(${poly([2 * a, Math.abs(b)])})`)}?`, v: { what, a, b: Math.abs(b), n: 0 }, ...RULE(`${a}/√(${poly([2 * a, Math.abs(b)])})`) }
        return { q: `What is the derivative of ${m(`1/${pw(`(${lin(a, b)})`, n)}`)}?`, v: { what, a, b, n }, ...RULE(`−${n * a}/(${lin(a, b)})^${n + 1}`) }
      },
      steps: ({ what, a, b, n }) => (what === 0 ? [`The outside is a power: ${m(`${n}${pw(`(${poly([a, 0, b])})`, n - 1)}`)}, with the inside left alone.`, `The inside is ${m(poly([a, 0, b]))}. Its derivative is ${m(mono(2 * a, 1))}.`, `Multiply: ${m(`${2 * a * n}x${pw(`(${poly([a, 0, b])})`, n - 1)}`)}`] : what === 1 ? ['A root is a power of a half. On its own, it gives 1 over 2 times the root.', `So the outside gives ${m(`1/(2√(${lin(2 * a, b)}))`)}.`, `The inside’s derivative is ${2 * a}. Multiply: ${m(`${2 * a}/(2√(${lin(2 * a, b)}))`)}.`, `The 2 cancels: ${m(`${a}/√(${lin(2 * a, b)})`)}`] : [`Write it as a power: ${m(`(${lin(a, b)})^(−${n})`)}.`, `Bring the exponent down and take 1 from it: ${m(`−${n}(${lin(a, b)})^(−${n + 1})`)}.`, `Multiply by the inside’s derivative, ${a}. Then put the power back below: ${m(`−${n * a}/(${lin(a, b)})^${n + 1}`)}`]),
      slips: ({ what, a, b, n }): Wrong[] => (what === 0 ? [[`${n}${pw(`(${poly([a, 0, b])})`, n - 1)}`, `Multiply by the derivative of the inside too, ${m(mono(2 * a, 1))}.`], [`${n}${pw(`(${mono(2 * a, 1)})`, n - 1)}`, 'Leave the inside as it is, and multiply by its derivative outside.'], [`${2 * a * n}x${pw(`(${poly([a, 0, b])})`, n)}`, 'The exponent goes down by 1.']] : what === 1 ? [[`1/(2√(${lin(2 * a, b)}))`, `Multiply by the derivative of the inside too, ${2 * a}.`], [`${2 * a}/√(${lin(2 * a, b)})`, 'The power is a half, so there’s a 2 on the bottom.'], [`${a}√(${lin(2 * a, b)})`, 'The exponent goes from a half to minus a half, so the root goes below.']] : wrongs([`−${n}/(${lin(a, b)})^${n + 1}`, `Multiply by the derivative of the inside too, ${a}.`], [`${n * a}/(${lin(a, b)})^${n + 1}`, 'The exponent is negative, so there’s a minus in front.'], [`−${n * a}/${pw(`(${lin(a, b)})`, n - 1)}`, `Take 1 from ${N(-n)}. That’s ${N(-n - 1)}, so the power below gets bigger.`])),
    },
    {
      kind: 'from a table', at: [0, 5, 0], apart: true,
      make: (r) => until(() => { const t = rowsOf(r), i = r.int(0, 3), div = r.bool(0.4), [f, F, g, G] = [t.f[i], t.F[i], t.g[i], t.G[i]], top = div ? F * g - f * G : F * g + f * G; return div && (top % (g * g) || g === 1) ? null : { q: `${m(div ? 'h(x) = f(x)/g(x)' : 'h(x) = f(x)g(x)')}. From the table, what is ${m(`h'(${i + 1})`)}?`, v: { div: div ? 1 : 0, x: i + 1, f, F, g, G }, fig: tableOf(t), num: div ? top / (g * g) : top } }),
      steps: ({ div, x, f, F, g, G }) => [`At x = ${x}, f is ${N(f)} and g is ${N(g)}. Their slopes are ${N(F)} and ${N(G)}.`, div ? `A quotient: the top’s slope times the bottom, minus the top times the bottom’s slope. That’s ${m(`${N(F)}(${N(g)}) − ${neg(f)}(${N(G)}) = ${N(F * g - f * G)}`)}.` : `A product: f’s slope times g is ${m(`${N(F)}(${N(g)}) = ${N(F * g)}`)}.`, div ? `Divide by the bottom squared: ${m(`${N(F * g - f * G)}/${g * g} = ${N((F * g - f * G) / (g * g))}`)}` : `f times g’s slope is ${m(`${N(f)}(${N(G)}) = ${N(f * G)}`)}.`, ...(div ? [] : [`Add them: ${m(`${N(F * g)} + ${neg(f * G)} = ${N(F * g + f * G)}`)}`])],
      slips: ({ div, f, F, g, G }): Wrong[] => (div ? [[frac(F, G), 'That’s the two slopes divided. A quotient has a rule of its own.'], [frac(f * G - F * g, g * g), 'The order matters: the top’s slope comes first.'], [F * g - f * G, 'Divide by the bottom squared.'], [frac(F * g + f * G, g * g), 'It’s a minus in the middle.']] : [[F * G, 'That’s the two slopes multiplied. A product needs two parts.'], [f * g, 'That’s how high h is. The mark asks for its slope.'], [F * g - f * G, 'For a product, add the two parts.'], [F + G, 'That would be for f plus g.']]),
    },
    {
      kind: 'one inside the other, from a table', at: [0, 0, 5], apart: true,
      make: (r) => until(() => { const t = rowsOf(r), i = r.int(0, 3), g = t.g[i], G = t.G[i], F = t.F[g - 1]; return g === i + 1 ? null : { q: `${m('h(x) = f(g(x))')}. From the table, what is ${m(`h'(${i + 1})`)}?`, v: { x: i + 1, g, G, F, near: t.F[i], f: t.f[g - 1] }, fig: tableOf(t), num: F * G } }),
      steps: ({ x, g, G, F }) => [`g is inside. At x = ${x}, g is ${g}. So f gets ${g}, not ${x}.`, `The outside’s slope, at ${g}: ${m(`f'(${g}) = ${N(F)}`)}.`, `The inside’s slope, at ${x}: ${m(`g'(${x}) = ${N(G)}`)}.`, `Multiply: ${m(`${N(F)}(${N(G)}) = ${N(F * G)}`)}`],
      slips: ({ x, g, G, F, near, f }): Wrong[] => [[near * G, `What f gets is what comes out of g. So look at f’s slope at ${g}, not at ${x}.`], [F, 'Multiply by the slope of the inside too.'], [f, 'That’s how high h is. The mark asks for its slope.'], [F + G, 'Multiply the two slopes. Don’t add them.']],
    },
    {
      kind: 'two rules at once', at: [0, 0, 4], apart: true,
      make(r) { const p = r.int(1, 4), a = r.int(2, 5), b = nz(r, 1, 7), n = r.int(3, 6); return { q: `What is the derivative of ${m(`${pw('x', p)}(${lin(a, b)})^${n}`)}?`, v: { p, a, b, n }, ...RULE(both(p, a, b, n)) } },
      steps: ({ p, a, b, n }) => [`It’s a product. The first part is ${m(pw('x', p))}, and its derivative is ${m(mono(p, p - 1))}.`, `The second part is ${m(`(${lin(a, b)})^${n}`)}, with something inside. Its derivative is ${m(`${n * a}(${lin(a, b)})^${n - 1}`)}.`, `First’s derivative times second: ${m(`${p === 1 ? '' : mono(p, p - 1)}(${lin(a, b)})^${n}`)}.`, `First times second’s derivative: ${m(`${n * a}${pw('x', p)}(${lin(a, b)})^${n - 1}`)}.`, `Add them: ${m(both(p, a, b, n))}`],
      slips: ({ p, a, b, n }): Wrong[] => [[`${p === 1 ? '' : mono(p, p - 1)}(${lin(a, b)})^${n} + ${n}${pw('x', p)}(${lin(a, b)})^${n - 1}`, `The second part has something inside. Multiply by its derivative too, ${a}.`], [`${p * n * a === 1 ? '' : p * n * a}${p === 1 ? '' : pw('x', p - 1)}(${lin(a, b)})^${n - 1}`, 'That’s the two derivatives multiplied. A product needs two parts.'], [`${p === 1 ? '' : mono(p, p - 1)}(${lin(a, b)})^${n}`, 'That’s only the first half. Add the first part times the second’s derivative.']],
    },
    {
      kind: 'which line breaks', at: [0, 0, 3], told: true, same: (v) => ['breaks', v.p, v.a, v.b, v.n, v.bad],
      make(r) {
        const p = r.int(2, 4), a = r.int(2, 5), b = nz(r, 1, 7), n = r.int(3, 6), bad = r.pick([1, 2, 2, 3]), L = `(${lin(a, b)})`, d1 = bad === 1 ? mono(p, p) : mono(p, p - 1), k = bad === 2 ? n : n * a
        const end = bad === 3 ? `${d1}${L}^${n} − ${k}${pw('x', p)}${L}^${n - 1}` : `${d1}${L}^${n} + ${k}${pw('x', p)}${L}^${n - 1}`
        return { q: numbered(`Someone takes the derivative of ${m(`${pw('x', p)}${L}^${n}`)}.`, [`The first part, ${m(pw('x', p))}, gives ${m(d1)}.`, `The second part, ${m(`${L}^${n}`)}, gives ${m(`${k}${L}^${n - 1}`)}.`, `Together, that’s ${m(end)}.`]), v: { p, a, b, n, bad }, num: bad }
      },
      steps: ({ p, a, b, n, bad }) => [bad === 1 ? `In line 1, the exponent should go down by 1: ${m(mono(p, p - 1))}.` : 'Line 1 is right: bring the exponent down, and take 1 from it.', ...(bad > 1 ? [bad === 2 ? `In line 2, the inside is ${m(lin(a, b))}. Its derivative, ${a}, has to multiply too: ${m(`${n * a}(${lin(a, b)})^${n - 1}`)}.` : 'Line 2 is right: it multiplies by the derivative of the inside.'] : []), ...(bad > 2 ? ['In line 3, the two halves of a product are added, not subtracted.'] : []), `So the first mistake is in line ${bad}`],
      slips: (v): Wrong[] => [[1, 'Line 1 is right. Use the power rule and see.'], [2, v.bad === 1 ? 'Line 2 is right. It multiplies by the derivative of the inside.' : 'Line 2 is right: the inside’s derivative is there.'], [3, 'Line 3 puts together what’s above it. The mistake is earlier.']],
    },
  ])
const slope = (p: readonly number[]): number[] => (p.length === 2 ? [p[0]] : [2 * p[0], p[1]])
/** The second half of a product's derivative: kx^n times the slope of the other part. */
const second = (n: number, k: number, p: readonly number[]): string => (p.length === 2 ? mono(k * p[0], n) : mono(2 * k * p[0], n + 1))
function product(n: number, k: number, p: readonly number[]): string { const s = second(n, k, p); return `${mono(k * n, n - 1)}(${poly([...p])}) ${s.startsWith('−') ? '−' : '+'} ${s.replace('−', '')}` }
const both = (p: number, a: number, b: number, n: number): string => `${p === 1 ? '' : mono(p, p - 1)}(${lin(a, b)})^${n} + ${n * a}${pw('x', p)}(${lin(a, b)})^${n - 1}`

// ---------- 25.08 Derivatives of exponentials, logs and trig ----------

type Fun = 'sin' | 'cos' | 'e' | 'ln'
const FUNS = ['sin', 'cos', 'e', 'ln'] as const, KEYS = 'xe∿ℓ×'
/** "3 sin x", "−e^x", "2 ln(x)". */
const times_ = (k: number, f: string): string => { const c = by(k); return /^(sin|cos|ln|tan|cot|sec|csc|log)/.test(f) && /\d$/.test(c) ? `${c} ${f}` : `${c}${f}` }
const of = (f: Fun, inner = 'x'): string => (f === 'e' ? (inner === 'x' ? 'e^x' : `e^(${inner})`) : f === 'ln' ? `ln(${inner})` : inner === 'x' ? `${f} x` : `${f}(${inner})`)
/** What each turns into, times a number: "−3 sin x", "3/x". */
const turned = (k: number, f: Fun, inner = 'x', c = 1): string => (f === 'sin' ? times_(k * c, of('cos', inner)) : f === 'cos' ? times_(-k * c, of('sin', inner)) : f === 'e' ? times_(k * c, of('e', inner)) : `${k * c < 0 ? '−' : ''}${Math.abs(k * c)}/${inner === 'x' ? 'x' : `(${inner})`}`)
const joined = (...xs: readonly string[]): string => xs.filter((x) => x && x !== '0').map((x, i) => (i === 0 ? x : x.startsWith('−') ? ` − ${x.slice(1)}` : ` + ${x}`)).join('') || '0'
const FACT: Readonly<Record<Fun, string>> = { sin: 'Sine turns into cosine.', cos: 'Cosine turns into minus sine.', e: `${m('e^x')} is its own derivative.`, ln: `${m('ln(x)')} turns into ${m('1/x')}.` }
const fun = (v: Vals, k = 'f'): Fun => txt(v, k) as Fun
/** What the usual mistakes make of each one. */
const muddled = (k: number, f: Fun): Wrong[] => (f === 'sin' ? [[times_(-k, 'cos x'), 'Sine turns into cosine with no change of sign.'], [times_(k, 'sin x'), 'That’s the function itself.']] : f === 'cos' ? [[times_(k, 'sin x'), 'Cosine turns into minus sine.'], [times_(-k, 'cos x'), 'Cosine turns into minus sine, not minus cosine.']] : f === 'e' ? [[`${times_(k, 'xe^(x − 1)')}`, 'The power rule is for x with a number up there. Here the x is up there.'], [N(k), `${m('e^x')} doesn’t lose its x. It’s its own derivative.`]] : [[times_(k, 'e^x'), `The one that goes with ${m('e^x')} is ${m('e^x')} itself. The log gives ${m('1/x')}.`], [N(k), `The log gives ${m('1/x')}.`]])
/** The four trig functions left, what they turn into, and a mistake for each. */
const OTHERS: Readonly<Record<string, (inner: string) => { is: string; bad: string; why: string }>> = {
  tan: (u) => ({ is: `sec^2${arg(u)}`, bad: `sec${arg(u)}`, why: 'It’s secant squared.' }), cot: (u) => ({ is: `−csc^2${arg(u)}`, bad: `csc^2${arg(u)}`, why: 'The ones that start with co get a minus.' }),
  sec: (u) => ({ is: `sec${arg(u)} tan${arg(u)}`, bad: `tan^2${arg(u)}`, why: 'Secant turns into secant times tangent.' }), csc: (u) => ({ is: `−csc${arg(u)} cot${arg(u)}`, bad: `csc${arg(u)} cot${arg(u)}`, why: 'The ones that start with co get a minus.' }),
}
const arg = (u: string): string => (u === 'x' ? ' x' : `(${u})`)
/** Four in a row, and it starts again. */
const ROUND = ['sin x', 'cos x', '−sin x', '−cos x']

const S2508 = skill('ma.s25.08', 'Finding the derivatives of sine, cosine, e to a power, and logs.',
  '`sin x` gives `cos x`, and `cos x` gives `−sin x`. `e^x` gives itself: its slope is always the same as its height. `ln(x)` gives `1/x`. Another base brings a log with it: `2^x` gives `2^x ln(2)`. With more than x inside, multiply by the derivative of the inside.', [
    {
      kind: 'the four of them', at: [6, 0, 0], apart: true,
      make(r) { const [f, g] = r.shuffle(FUNS), a = nz(r, 1, 9, 0.3), two = r.bool(0.45), b = nz(r, 1, 7), n = r.int(1, 4), rest = two ? times_(b, of(g)) : mono(b, n); return { q: `What is the derivative of ${m(joined(times_(a, of(f)), rest))}?`, v: V({ f, g, a, b, n, two: two ? 1 : 0 }), ...RULE(joined(turned(a, f), two ? turned(b, g) : mono(b * n, n - 1)), KEYS) } },
      steps(v) { const f = fun(v), g = fun(v, 'g'), { a, b, n, two } = v; return [`${FACT[f]} So ${m(times_(a, of(f)))} gives ${m(turned(a, f))}.`, two ? `${FACT[g]} So ${m(times_(b, of(g)))} gives ${m(turned(b, g))}.` : `${m(mono(b, n))} gives ${m(mono(b * n, n - 1))}.`, `Together: ${m(joined(turned(a, f), two ? turned(b, g) : mono(b * n, n - 1)))}`] },
      slips(v) { const f = fun(v), { a, b, n, two } = v, rest = two ? turned(b, fun(v, 'g')) : mono(b * n, n - 1); return [...muddled(a, f).map(([x, why]): Wrong => [joined(String(x), rest), why]), [turned(a, f), 'The other term has a derivative too.']] },
    },
    {
      kind: 'how steep there', at: [4, 0, 0], apart: true,
      make: (r) => until(() => { const f = r.pick(FUNS), k = nz(r, 1, 9, 0.3), b = signed(r, 0, 9), c = f === 'ln' ? r.pick([1, 2, 3, 4, 5]) : 0, pi = (f === 'sin' || f === 'cos') && r.bool(), at = f === 'ln' ? N(c) : pi ? 'π' : '0', A = f === 'ln' ? k * c : k, s = f === 'sin' ? (pi ? -A : A) : f === 'cos' ? 0 : f === 'e' ? A : k; return !b && f === 'cos' ? null : { q: `${m(`f(x) = ${joined(times_(A, of(f)), mono(b, 1))}`)}. What is ${m(`f'(${at})`)}?`, v: V({ f, A, b, c, pi: pi ? 1 : 0, s, at }), num: s + b } }),
      steps(v) { const f = fun(v), { A, b, s } = v, at = txt(v, 'at'); return [`${FACT[f]} So the derivative is ${m(joined(turned(A, f), N(b) === '0' ? '' : N(b)))}.`, f === 'ln' ? `Put ${at} in: ${m(`${N(A)}/${at} = ${N(s)}`)}.` : f === 'e' ? `At 0, ${m('e^x')} is 1. So that part is ${N(s)}.` : `At ${m(at)}, ${f === 'sin' ? `cosine is ${v.pi ? '−1' : '1'}` : 'sine is 0'}. So that part is ${N(s)}.`, b ? `Add the rest: ${m(`${N(s)} ${b < 0 ? '−' : '+'} ${Math.abs(b)} = ${N(s + b)}`)}` : `So the slope is ${N(s)}`] },
      slips(v): Wrong[] { const f = fun(v), { A, b, s } = v; return [...(b ? [[s, `The ${m(mono(b, 1))} has a slope too: ${N(b)}.`] as Wrong] : []), [f === 'cos' ? A + b : f === 'sin' ? b : f === 'e' ? b : A + b, f === 'sin' ? 'That uses the sine there. The derivative has a cosine.' : f === 'cos' ? 'That uses the cosine there. The derivative has a sine.' : f === 'e' ? `${m('e^0')} is 1, not 0.` : `Divide by the x that goes in.`], [-s + b, 'Check the sign.']] },
    },
    {
      kind: 'more inside', at: [0, 5, 0], apart: true,
      make(r) { const f = r.pick(FUNS), k = nz(r, 1, 5, 0.25), sq = r.bool(0.4), a = sq ? 1 : r.int(2, 7), b = f === 'ln' || r.bool(0.4) ? nz(r, 1, 9) : 0, inner = sq ? poly([1, 0, f === 'ln' ? Math.abs(b) : b]) : lin(a, f === 'ln' ? Math.abs(b) : b), text = inside(k, f, inner, sq, a); return { q: `What is the derivative of ${m(times_(k, of(f, inner)))}?`, v: V({ f, k, a, inner, sq: sq ? 1 : 0 }), ...RULE(text, KEYS) } },
      steps(v) { const f = fun(v), inner = txt(v, 'inner'), { k, a, sq } = v, d = sq ? '2x' : `${a}`; return [`${FACT[f]} Leave the inside, ${m(inner)}, as it is: ${m(turned(k, f, inner))}.`, `The inside’s derivative is ${m(d)}.`, `Multiply by that: ${m(inside(k, f, inner, !!sq, a))}`] },
      slips(v) { const f = fun(v), inner = txt(v, 'inner'), { k, a, sq } = v; return wrongs([turned(k, f, inner), `Multiply by the derivative of the inside too, ${m(sq ? '2x' : `${a}`)}.`], f !== 'ln' && [turned(k, f, sq ? '2x' : `${a}`).replace(/e\^\((\d+)\)/, 'e^$1'), 'Leave the inside as it is. Its derivative multiplies from outside.'], [inside(-k, f, inner, !!sq, a), 'Check the sign.'], f === 'ln' && [`${N(k)}/(${sq ? '2x' : a})`, 'The inside goes on the bottom as it is. Its derivative goes on top.']) },
    },
    {
      kind: 'a product with one', at: [0, 4, 0], apart: true,
      make(r) { const f = r.pick(FUNS), n = r.int(1, 4), k = r.pick([1, 1, 2, 3, 5]); return { q: `What is the derivative of ${m(glued(mono(k, n), of(f)))}?`, v: V({ f, n, k }), ...RULE(two(k, n, f), KEYS) } },
      steps(v) { const f = fun(v), { n, k } = v; return [`It’s a product. The first part, ${m(mono(k, n))}, gives ${m(mono(k * n, n - 1))}.`, `The second part, ${m(of(f))}, gives ${m(turned(1, f))}.`, `First’s derivative times second, plus first times second’s: ${m(two(k, n, f))}`] },
      slips(v) { const f = fun(v), { n, k } = v; return [[f === 'ln' ? mono(k * n, n - 1).replace(/x.*$/, '') + (n > 2 ? pw('x', n - 2) : n === 2 ? '' : '/x') : glued(mono(k * n, n - 1), of(f === 'sin' ? 'cos' : f === 'cos' ? 'sin' : f)), 'That’s the two derivatives multiplied. A product needs two parts.'], [glued(mono(k * n, n - 1), of(f)), 'That’s only half of it. Add the first part times the second’s derivative.'], ...(f === 'cos' ? [[joined(glued(mono(k * n, n - 1), 'cos x'), glued(mono(k, n), 'sin x')), 'Cosine turns into minus sine.'] as Wrong] : [])] },
    },
    {
      kind: 'an exact slope', at: [0, 3, 0], apart: true,
      make: (r) => { const f = r.pick(['sin', 'cos'] as const), k = nz(r, 1, 9, 0.25), a = r.pick([1, 1, 2, 3]), deg = r.pick([30, 45, 60, 120, 135, 150]), v = times(whole(f === 'sin' ? k * a : -k * a), exactOf(f === 'sin' ? 'cos' : 'sin', deg)!), at = rad(deg / a); return { q: `${m(`f(x) = ${times_(k, of(f, a === 1 ? 'x' : `${a}x`))}`)}. What is the exact value of ${m(`f'(${at})`)}?`, v: V({ f, k, a, deg, at, s: exactText(v) }), ...exactly(exactText(v)) } },
      steps(v) { const f = fun(v), { k, a, deg } = v, g = f === 'sin' ? 'cos' : 'sin', inner = a === 1 ? 'x' : `${a}x`; return [`${FACT[f]}${a === 1 ? '' : ` Multiply by ${a}, the inside’s derivative.`} So the derivative is ${m(turned(k, f, inner, a))}.`, `Put ${m(txt(v, 'at'))} in. ${a === 1 ? '' : `The inside is ${m(rad(deg))}. `}${m(`${g}(${rad(deg)}) = ${exactText(exactOf(g, deg)!)}`)}.`, `Multiply by ${N(f === 'sin' ? k * a : -k * a)}: ${m(txt(v, 's'))}`] },
      slips(v) { const f = fun(v), { k, a, deg } = v, t = (n: number, g: 'sin' | 'cos') => exactText(times(whole(n), exactOf(g, deg)!)); return wrongs([t(k, f as 'sin'), 'That’s how high f is there. The mark asks for the slope.'], a > 1 && [t(f === 'sin' ? k : -k, f === 'sin' ? 'cos' : 'sin'), `Multiply by the derivative of the inside too, ${a}.`], [t(f === 'sin' ? -k * a : k * a, f === 'sin' ? 'cos' : 'sin'), f === 'sin' ? 'Check the sign. Sine turns into plain cosine.' : 'Cosine turns into minus sine.']) },
    },
    {
      kind: 'another base', at: [0, 0, 4], apart: true,
      make(r) { const b = r.pick([2, 3, 5, 6, 7, 10]), k = r.int(1, 9), log = r.bool(0.4), a = log ? 1 : r.pick([1, 1, 2, 3]); return log ? { q: `What is the derivative of ${m(times_(k, `log_${b}(x)`))}?`, v: { b, k, log: 1, a }, ...RULE(`${k}/(x ln(${b}))`, KEYS) } : { q: `What is the derivative of ${m(`${k === 1 ? '' : `${k}·`}${b}^${a === 1 ? 'x' : `(${a}x)`}`)}?`, v: { b, k, log: 0, a }, ...RULE(powered(k, a, b), KEYS) } },
      steps: ({ b, k, log, a }) => (log ? [`Start with a natural log: ${eq(`log_${b}(x)`, `ln(x)/ln(${b})`)}.`, `${m(`ln(${b})`)} is a plain number, and ${m('ln(x)')} turns into ${m('1/x')}.`, `${k === 1 ? 'So it’s' : `With the ${k} in front, it’s`} ${m(`${k}/(x ln(${b}))`)}`] : [`Write ${b} as a power of e: ${eq(`${b}^${a === 1 ? 'x' : `(${a}x)`}`, `e^(${a === 1 ? '' : a}x ln(${b}))`)}.`, `A power of e gives itself, times the inside’s derivative. That’s ${m(`${a === 1 ? '' : `${a} `}ln(${b})`)}.`, `${k === 1 ? 'So it’s' : `With the ${k} in front, it’s`} ${m(powered(k, a, b))}`]),
      slips: ({ b, k, log, a }): Wrong[] => (log ? [[`${k}/x`, `That’s for ${m('ln(x)')}. Another base brings its log with it.`], [`(${k} ln(${b}))/x`, `The log of ${b} goes on the bottom.`]] : wrongs([k === 1 && a === 1 ? `${b}^x` : `${k * a === 1 ? '' : `${k * a}·`}${b}^${a === 1 ? 'x' : `(${a}x)`}`, `Only ${m('e^x')} is its own derivative. Another base brings its log with it.`], [`${k === 1 ? '' : `${k}`}x·${b}^(x − 1)`, 'The power rule is for x with a number up there. Here the x is up there.'], a > 1 && [powered(k, 1, b).replace('^x', `^(${a}x)`), `Multiply by the derivative of the inside too, ${a}.`])),
    },
    ...([['tan and cot', ['tan', 'tan', 'cot']], ['sec and csc', ['sec', 'csc']]] as const).map(([kind, names]): Way => ({
      kind, at: [0, 0, 3], apart: true,
      make(r) { const f = r.pick<string>(names), a = r.pick([1, 1, 2, 3, 4, 5]), k = r.int(1, 9), u = a === 1 ? 'x' : `${a}x`; return { q: `What is the derivative of ${m(times_(k, `${f}${arg(u)}`))}?`, v: V({ f, a, k }), ...RULE(scaled_(k * a, OTHERS[f](u).is), 'xƒ') } },
      steps(v) { const f = txt(v, 'f'), { a, k } = v, u = a === 1 ? 'x' : `${a}x`; return [f === 'tan' || f === 'cot' ? `Start with ${m(f === 'tan' ? 'tan x = sin x/(cos x)' : 'cot x = cos x/(sin x)')}. The quotient rule gives ${m(f === 'tan' ? '(cos^2 x + sin^2 x)/(cos^2 x)' : '−(sin^2 x + cos^2 x)/(sin^2 x)')}.` : `Start with ${m(f === 'sec' ? 'sec x = 1/(cos x)' : 'csc x = 1/(sin x)')}. The quotient rule gives ${m(f === 'sec' ? 'sin x/(cos^2 x)' : '−(cos x)/(sin^2 x)')}.`, f === 'tan' || f === 'cot' ? `The squares add up to 1. So it’s ${m(OTHERS[f]('x').is)}.` : `That’s ${m(OTHERS[f]('x').is)}.`, a === 1 ? `Times the ${k} in front: ${m(scaled_(k, OTHERS[f](u).is))}` : `Leave the inside as it is, and multiply by its derivative, ${a}${k === 1 ? '' : `, and by the ${k} in front`}: ${m(scaled_(k * a, OTHERS[f](u).is))}`] },
      slips(v) { const f = txt(v, 'f'), { a, k } = v, u = a === 1 ? 'x' : `${a}x`, o = OTHERS[f](u); return wrongs([scaled_(k * a, o.bad), o.why], a > 1 && [scaled_(k, o.is), `Multiply by the derivative of the inside too, ${a}.`], [scaled_(-k * a, o.is), 'Check the sign.']) },
    })),
    {
      kind: 'again and again', at: [0, 0, 4],
      make(r) { const s = r.int(0, 1), n = r.int(5, 99); return { q: `Take the derivative of ${m(ROUND[s])}, then the derivative of that, ${n} times in all. What is the ${ordinal(n)} derivative?`, v: { s, n }, ...RULE(ROUND[(s + n) % 4], 'x∿') } },
      steps: ({ s, n }) => [`They go around: ${m(ROUND[s])} gives ${m(ROUND[(s + 1) % 4])}, then ${m(ROUND[(s + 2) % 4])}, then ${m(ROUND[(s + 3) % 4])}.`, `After 4 times, it’s back at ${m(ROUND[s])}.`, `So only what’s left after fours counts: ${n} ÷ 4 leaves ${n % 4}.`, n % 4 ? `Go on ${n % 4} from the start: ${m(ROUND[(s + n) % 4])}` : `Nothing is left, so it’s back at the start: ${m(ROUND[s])}`],
      slips: ({ s, n }): Wrong[] => [1, 2, 3].map((d): Wrong => [ROUND[(s + n + d) % 4], d === 2 ? 'Check the sign. Go around once, writing each one down.' : `Count again. ${4 * Math.floor(n / 4)} times brings it back to the start.`]),
    },
  ])
const inside = (k: number, f: Fun, inner: string, sq: boolean, a: number): string => { if (!sq) return turned(k, f, inner, a); if (f === 'ln') return `${k < 0 ? '−' : ''}${mono(Math.abs(2 * k), 1)}/(${inner})`; const s = f === 'cos' ? -2 * k : 2 * k; return `${mono(s, 1)}${f === 'e' ? of('e', inner) : ` ${of(f === 'sin' ? 'cos' : 'sin', inner)}`}` }
/** "x^2 sin x", "x^2e^x". */
const glued = (a: string, b: string): string => (a === '1' ? b : a === '−1' ? `−${b}` : `${a}${/^[a-z]{2}/.test(b) ? ' ' : ''}${b}`)
const two = (k: number, n: number, f: Fun): string => joined(glued(mono(k * n, n - 1), of(f)), f === 'ln' ? mono(k, n - 1) : f === 'cos' ? glued(mono(-k, n), 'sin x') : glued(mono(k, n), f === 'sin' ? 'cos x' : 'e^x'))
/** "6·2^(3x) ln(2)". */
const powered = (k: number, a: number, b: number): string => `${k * a === 1 ? '' : `${k * a}·`}${b}^${a === 1 ? 'x' : `(${a}x)`} ln(${b})`
const scaled_ = (k: number, s: string): string => { const minus = s.startsWith('−') !== k < 0, n = Math.abs(k), t = s.replace(/^−/, ''); return `${minus ? '−' : ''}${n === 1 ? '' : `${n} `}${t}` }
const ordinal = (n: number): string => `${n}${n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : n % 10 === 3 && n !== 13 ? 'rd' : 'th'}`

export const RULE_MAKERS: Readonly<Record<string, FullMaker>> = { 'ma.s25.07': S2507, 'ma.s25.08': S2508 }
