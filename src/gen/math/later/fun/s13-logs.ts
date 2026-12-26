// Strand 13, second part: logarithms, from what one says to equations solved
// with them. No answer rests on floating-point arithmetic: a value to round
// comes from the kit's own logs, to thirty places.

import {
  about, and, choice, div, fdiv, fmul, frac, gcd, ln, logOf, m, N, poly, rounded, S, scaled, shift, signed, skill, solveLine, str, sum, toRound, until,
  type Frac, type FullMaker, type R, type Vals, type Wrong,
} from './kit.ts'

const texts = (xs: readonly (readonly [string, string])[]) => xs.map(([text, why]) => ({ text, why }))
/** "log_2(8)", "log(100)", "ln(5)". */
const log = (b: number | 'e' | string, x: number | string): string => `${b === 'e' ? 'ln' : b === 10 || b === '10' ? 'log' : `log_${/^\w+$/.test(`${b}`) ? b : `(${b})`}`}(${x})`
const small = (n: number, d: number): string => N(frac(n, d))
/** A power with a whole or a negative exponent: "2^5", "10^(−3)". */
const pow = (b: number | string, p: number | string): string => `${b}^${/^\w$|^\d+$/.test(`${p}`) ? p : `(${typeof p === 'number' ? N(p) : p})`}`
/** b to a whole power, up or down, as a fraction. */
const raise = (b: number, p: number): Frac => (p < 0 ? frac(1, b ** -p) : frac(b ** p))
/** How many of the root multiply to a number. */
const count = (root: number, n: number): number => { let k = 0; while (root ** k < n) k++; return k }
const BASES = [2, 2, 3, 3, 4, 5, 6, 7, 10] as const
/** A base and a power that stay under so much. The power is never the base, so that each has its own place in what's written. */
const pick = (r: R, lo: number, hi: number, most = 1100): [number, number] => until(() => { const b = r.pick(BASES), p = r.int(lo, hi); return b ** Math.abs(p) <= most && b !== p ? [b, p] : null })
/** Numbers whose log in a base isn't plain. */
const plainLog = (b: number, x: number): boolean => { const root = (n: number) => { for (let k = 2; k <= n; k++) { let v = n; while (v % k === 0) v /= k; if (v === 1) return k } return n }; return root(b) === root(x) }

// ---------- 13.05 Logs and exponents, back and forth ----------

const S1305 = skill('ma.s13.05', 'Saying the same fact with an exponent or with a log.',
  'A logarithm is an exponent. `log_2(8)` asks which power of 2 is 8. It’s 3, since `2^3 = 8`. So `b^p = n` and `log_b(n) = p` say the same thing, and the base stays the base. With no base written, it’s 10. The log written ln has the base e, which is about 2.718.', [
    {
      kind: 'to a log', at: [6, 4, 0], apart: true,
      make(r, tier) { const [b, p] = tier === 1 ? pick(r, 2, 5) : until(() => { const [b, p] = pick(r, -4, 4, 700); return p < 0 || (p && r.bool(0.3)) ? [b, p] : null }); return { q: `Write ${m(`${pow(b, p)} = ${N(raise(b, p))}`)} as an equation with a log.`, v: { b, p }, text: `${log(b, N(raise(b, p)))} = ${N(p)}`, form: 'log-eq', letters: 'x' } },
      steps: (v) => { const n = N(raise(v.b, v.p)); return [`A log is an exponent, so the log equals the exponent here, ${N(v.p)}.`, `The base stays the base: ${v.b}${v.b === 10 ? ', which can be left out' : ''}.`, `The log is taken of what the power comes to, ${m(n)}. So ${m(`${log(v.b, n)} = ${N(v.p)}`)}`] },
      slips: (v) => { const n = N(raise(v.b, v.p)); return [[`${log(v.b, N(v.p))} = ${n}`, 'Those two are swapped. The log comes to the exponent.'], ...(v.p > 1 ? [[`${log(v.p, n)} = ${v.b}`, 'The base of the power is the base of the log.'] as Wrong] : []), ...(v.p > 0 ? [[`${log(n, `${v.b}`)} = ${v.p}`, 'The base is what’s raised to a power, not what comes out.'] as Wrong] : [])] },
    },
    {
      kind: 'to a power', at: [6, 4, 0], apart: true,
      make(r, tier) { const [b, p] = tier === 1 ? pick(r, 2, 5) : until(() => { const [b, p] = pick(r, -4, 4, 700); return p < 1 ? [b, p] : null }), n = N(raise(b, p)); return { q: `Write ${m(`${log(b, n)} = ${N(p)}`)} as an equation with an exponent.`, v: { b, p }, text: `${pow(b, p)} = ${n}`, form: 'power-eq', letters: 'x' } },
      steps: (v) => { const n = N(raise(v.b, v.p)); return [...(v.b === 10 ? ['With no base written, the base is 10.'] : []), `A log comes to an exponent, so the exponent is ${N(v.p)}.`, `The base ${v.b} to that power gives the number in the parentheses: ${m(`${pow(v.b, v.p)} = ${n}`)}`] },
      slips: (v) => { const n = N(raise(v.b, v.p)); return [...(v.p > 1 && v.p !== v.b ? [[`${v.p}^${v.b} = ${n}`, 'The base is the small number by the word log.'] as Wrong] : []), [`${v.b}^${/^\d+$/.test(n) ? n : `(${n})`} = ${N(v.p)}`, 'The log comes to the exponent. What’s in the parentheses is what the power gives.']] },
    },
    {
      kind: 'with letters', at: [0, 4, 0],
      make(r) {
        const w = r.int(0, 2), k = r.int(2, 20), back = r.bool(), L = r.pick(['x', 'y', 't', 'r']), M = r.pick(['c', 'k', 'w']), [b, p, n, letters] = w === 0 ? ['e', L, `${k}`, `${L}e`] : w === 1 ? ['e', `${k}`, L, `${L}e`] : ['b', L, M, `b${L}${M}`]
        const power = `${pow(b, p)} = ${n}`, said = `${log(b, n)} = ${p}`
        return { q: back ? `Write ${m(said)} as an equation with an exponent.` : `Write ${m(power)} as an equation with a log.`, v: { b, p, n, back: Number(back) } as unknown as Vals, text: back ? power : said, form: back ? 'power-eq' : 'log-eq', letters }
      },
      steps(v, p) { const [b, e, n] = [str(p, 'b'), str(p, 'p'), str(p, 'n')]; return [b === 'e' ? (v.back ? 'The log written ln has the base e.' : 'The base is e, and the log with base e is written ln.') : `The base is ${m('b')} on both sides of the change.`, `The log comes to the exponent, ${m(e)}, and is taken of ${m(n)}: ${m(v.back ? `${pow(b, e)} = ${n}` : `${log(b, n)} = ${e}`)}`] },
      slips(v, p) { const [b, e, n] = [str(p, 'b'), str(p, 'p'), str(p, 'n')]; return v.back ? [[`${pow(b, n)} = ${e}`, 'The log comes to the exponent, and what’s in the parentheses is what the power gives.'], ...(b === 'e' ? [[`10^${e} = ${n}`, 'The log written ln has the base e, not 10.'] as Wrong] : [])] : [[`${log(b, e)} = ${n}`, 'Those two are swapped. The log comes to the exponent.'], ...(b === 'e' ? [[`${log(10, n)} = ${e}`, 'With no base written, a log has base 10. For base e it’s written ln.'] as Wrong] : [])] },
    },
    {
      kind: 'find the missing part', at: [0, 0, 6], apart: true,
      make(r) { const [b, p] = pick(r, 2, 5), w = r.int(0, 1), L = r.pick(['b', 'x']), M = r.pick(['n', 'x']); return w ? { q: `What is ${L} if ${m(`${log(L, b ** p)} = ${p}`)}?`, v: { b, p, w } as unknown as Vals, num: b } : { q: `What is ${M} if ${m(`${log(b, M)} = ${p}`)}?`, v: { b, p, w } as unknown as Vals, num: b ** p } },
      steps: (v) => (v.w ? [`Say it with an exponent: some base to the power ${v.p} is ${S(v.b ** v.p)}.`, `${m(`${v.b}^${v.p} = ${v.b ** v.p}`)}${v.p % 2 ? `, so the base is ${v.b}` : `, and ${m(`(−${v.b})^${v.p} = ${v.b ** v.p}`)} too.`}`, ...(v.p % 2 ? [] : [`A log’s base is always above 0, so it’s ${v.b}`])] : [`Say it with an exponent: ${v.b} to the power ${v.p} is the number.`, `So it’s ${m(`${v.b}^${v.p} = ${v.b ** v.p}`)}`]),
      slips: (v) => (v.w ? [[frac(v.b ** v.p, v.p), `Dividing by ${v.p} would undo multiplying. The base has to give ${S(v.b ** v.p)} when it’s raised to the power ${v.p}.`], [v.p, 'That’s the exponent. The question asks for the base.']] : [[v.b * v.p, `A log comes to an exponent. So it’s ${v.b} to the power ${v.p}, not times ${v.p}.`], [v.p ** v.b, 'The base is the small number by the word log.']]),
    },
    {
      kind: 'between', at: [0, 0, 6], apart: true,
      make(r) { const [b, x] = until(() => { const b = r.pick([2, 2, 3, 3, 4, 5, 10]), x = r.int(3, b === 10 ? 9999 : 500); return x > b && b ** count(b, x) !== x ? [b, x] : null }), p = count(b, x) - 1; return { q: `${m(log(b, x))} is between two whole numbers next to each other. What is the smaller one?`, v: { b, x, p }, num: p } },
      steps: (v) => [`It asks which power of ${v.b} is ${S(v.x)}. Try whole powers.`, `${m(`${v.b}^${v.p} = ${v.b ** v.p}`)} is too small, and ${m(`${v.b}^${v.p + 1} = ${v.b ** (v.p + 1)}`)} is too big.`, `So the log is between ${v.p} and ${v.p + 1}, and the smaller is ${v.p}`],
      slips: (v) => [[v.p + 1, 'That’s the larger one of the two.'], [Math.floor(v.x / v.b), `That divides by ${v.b}. The log asks for a power of ${v.b}.`], [v.b ** v.p, 'That’s the power itself. The log is its exponent.']],
    },
  ])

// ---------- 13.06 Evaluating logs ----------

/** A base, and a power of it that isn't whole: 8^(2/3) is 4. */
const ROOTS: readonly (readonly [b: number, n: number, p: number, q: number, root: number])[] = [[8, 2, 1, 3, 2], [8, 4, 2, 3, 2], [4, 2, 1, 2, 2], [4, 8, 3, 2, 2], [9, 3, 1, 2, 3], [9, 27, 3, 2, 3], [27, 3, 1, 3, 3], [27, 9, 2, 3, 3], [16, 2, 1, 4, 2], [16, 8, 3, 4, 2], [16, 32, 5, 4, 2], [25, 5, 1, 2, 5], [25, 125, 3, 2, 5], [32, 2, 1, 5, 2], [32, 8, 3, 5, 2], [64, 32, 5, 6, 2], [36, 6, 1, 2, 6], [49, 7, 1, 2, 7], [81, 27, 3, 4, 3], [100, 10, 1, 2, 10], [125, 25, 2, 3, 5], [100, 1000, 3, 2, 10]]

const S1306 = skill('ma.s13.06', 'Working out what a log comes to, without a calculator.',
  'Ask which power of the base gives the number. `log_2(8)` is 3, since `2^3 = 8`. To get 1/8 from 2, the power is negative: −3. For 1, it’s always 0. Some answers are fractions: `log_8(2)` is 1/3, since `8^(1/3) = 2`. No power gives 0 or a negative.', [
    {
      kind: 'whole power', at: [8, 0, 0],
      make(r) { const [b, p] = until(() => { const b = r.pick([2, 3, 4, 5, 6, 7, 8, 9, 10]), p = r.int(3, b === 2 ? 9 : b === 3 ? 6 : 5); return b ** p <= 1300 ? [b, p] : null }); return { q: `What is ${m(log(b, b ** p))}?`, v: { b, p }, num: p } },
      steps: (v) => [...(v.b === 10 ? ['With no base written, it’s 10.'] : []), `Ask which power of ${v.b} is ${S(v.b ** v.p)}.`, `${m(`${v.b}^${v.p} = ${v.b ** v.p}`)}, so the log is ${v.p}`],
      slips: (v) => [[v.b ** (v.p - 1), `That’s ${S(v.b ** v.p)} divided by ${v.b}. The log is how many ${v.b}s multiply to it.`], [v.p - 1, `Count again how many ${v.b}s multiply to ${S(v.b ** v.p)}.`], [v.p + 1, `Count again how many ${v.b}s multiply to ${S(v.b ** v.p)}.`]],
    },
    {
      kind: 'of 1 or the base', at: [3, 0, 0],
      make(r) { const b = r.pick(['e', 2, 3, 5, 7, 8, 9, 12, 10, 20] as const), one = r.bool(); return { q: `What is ${m(log(b, one ? 1 : b))}?`, v: { b: `${b}`, one: Number(one) } as unknown as Vals, num: one ? 0 : 1 } },
      steps: (v, p) => { const b = str(p, 'b'), name = b === 'e' ? 'e' : b; return [b === 'e' ? 'The base of ln is e.' : b === '10' ? 'With no base written, it’s 10.' : `The base is ${b}.`, v.one ? `Any base to the power 0 is 1, so the log is 0` : `${name} to the power 1 is ${name}, so the log is 1`] },
      slips: (v) => [[v.one ? 1 : 0, v.one ? 'The power 1 gives the base itself. It’s the power 0 that gives 1.' : 'The power 0 gives 1. It takes the power 1 to give the base itself.']],
    },
    {
      kind: 'negative power', at: [0, 5, 0],
      make(r) { const [b, p] = until(() => { const b = r.pick([2, 3, 4, 5, 6, 7, 8, 9]), p = r.int(1, b === 2 ? 6 : 3); return b ** p <= 730 ? [b, p] : null }); return { q: `What is ${m(log(b, small(1, b ** p)))}?`, v: { b, p }, num: -p } },
      steps: (v) => [`Ask which power of ${v.b} is ${m(small(1, v.b ** v.p))}. A power that gives 1 over something is negative.`, `${m(`${v.b}^${v.p} = ${v.b ** v.p}`)}, so ${m(`${v.b}^(−${v.p}) = ${small(1, v.b ** v.p)}`)}, and the log is ${N(-v.p)}`],
      slips: (v) => [[v.p, `${S(v.b)} to the power ${v.p} is ${S(v.b ** v.p)}. To get 1 over that, the power is negative.`], [frac(1, v.p), 'A power of 1 over a number takes a root. For 1 over the result, the power is negative.']],
    },
    {
      kind: 'base 10 or e', at: [0, 5, 0],
      make(r) { const w = r.int(0, 3), p = r.int(2, 6), k = r.pick([2, 3, 4, 5, 7]); return w === 0 ? { q: `What is ${m(log(10, 10 ** p))}?`, v: { w, p }, num: p } : w === 1 ? { q: `What is ${m(log(10, S(scaled(1, Math.min(4, p - 1)))))}?`, v: { w, p: Math.min(4, p - 1) }, num: -Math.min(4, p - 1) } : w === 2 ? { q: `What is ${m(log('e', `e^${p}`))}?`, v: { w, p }, num: p } : { q: `What is ${m(log('e', r.bool() ? `1/e^${k}` : `e^(−${k})`))}?`, v: { w, p: k }, num: -k } },
      steps: (v) => (v.w === 0 ? ['With no base written, it’s 10.', `Each zero is one more 10: ${m(`10^${v.p} = ${10 ** v.p}`)}, so the log is ${v.p}`] : v.w === 1 ? ['With no base written, it’s 10.', `${S(scaled(1, v.p))} is 1 over ${S(10 ** v.p)}, and ${S(10 ** v.p)} is ${m(`10^${v.p}`)}.`, `1 over it takes a negative power, so the log is ${N(-v.p)}`] : [`The base of ln is e, so this asks which power of e it is.`, v.w === 2 ? `It’s written as one already, so the log is ${v.p}` : `It’s ${m(`e^(−${v.p})`)}, so the log is ${N(-v.p)}`]),
      slips: (v) => [[v.w % 2 ? v.p : -v.p, v.w % 2 ? 'A number less than 1 takes a negative power.' : 'The number is more than 1, so the power is positive.'], ...(v.w === 0 ? [[v.p + 1, 'Count the zeros, not the digits.'] as Wrong] : v.w === 1 ? [[-(v.p - 1), 'Count the places after the point, the 1’s place too.'] as Wrong, [-(v.p + 1), 'Count the places after the point. The 0 in front isn’t one.'] as Wrong] : [])],
    },
    {
      kind: 'fraction', at: [0, 3, 4], apart: true,
      make(r, tier) { const [b, n, p, q, root] = r.pick(ROOTS), over = tier === 3 && r.bool(0.4); return { q: `What is ${m(log(b, over ? small(1, n) : n))}, as a fraction in lowest terms?`, v: { b, n, p, q, root, over: Number(over) }, frac: frac(over ? -p : p, q) } },
      steps(v) {
        const i = count(v.root, v.b), j = count(v.root, v.n) * (v.over ? -1 : 1), n = v.over ? small(1, v.n) : `${v.n}`
        return [`Both numbers are powers of ${v.root}: ${m(`${v.b} = ${v.root}^${i}`)} and ${m(`${n} = ${pow(v.root, j)}`)}.`, `${v.b} to the power p is ${m(`${v.root}^(${i}p)`)}, and that has to be ${m(pow(v.root, j))}.`, `So ${m(`${i}p`)} has to be ${N(j)}.`, `Divide by ${i}: ${m(small(j, i))}`]
      },
      slips: (v) => [[frac(v.over ? -v.q : v.q, v.p), `That’s upside down: it’s which power of ${v.n} gives ${v.b}.`], [frac(v.over ? v.p : -v.p, v.q), v.over ? 'A number less than 1 takes a negative power here.' : 'The number is more than 1, so the power is positive.'], [frac(v.n, v.b), 'A log isn’t one number over the other. It asks for a power.']],
    },
    {
      kind: 'undoing', at: [0, 0, 4], apart: true,
      make(r) { const b = r.pick([2, 3, 5, 7, 10, 'e'] as const), w = r.int(0, 1), k = w ? r.int(2, 40) : signed(r, 2, 15, 0.25); return w ? { q: `What is ${m(`${b}^(${log(b, k)})`)}?`, v: { b: `${b}`, w, k } as unknown as Vals, num: k } : { q: `What is ${m(log(b, pow(b, k)))}?`, v: { b: `${b}`, w, k } as unknown as Vals, num: k } },
      steps: (v, p) => (v.w ? [`${m(log(str(p, 'b'), v.k))} is the power that turns ${str(p, 'b')} into ${v.k}.`, `Here ${str(p, 'b')} is raised to that very power, so it comes to ${v.k}`] : [`Ask which power of ${str(p, 'b')} this is.`, `It’s written as one already. The log is its exponent, ${N(v.k)}`]),
      slips: (v, p) => { const b = str(p, 'b'); return [...(b === 'e' ? [] : [[Number(b) * v.k, 'The log and the power undo each other, so only the number is left.'] as Wrong, [Number(b), 'That’s the base. The log and the power undo each other, so the other number is left.'] as Wrong]), [1, 'The log and the power undo each other. What’s left is the number, not 1.'], [-v.k, 'Check the sign.']] },
    },
    {
      kind: 'is there one', at: [0, 0, 4],
      make(r) { const w = r.int(0, 5), [b, p] = pick(r, 1, 4, 300), n = b ** p, [text, yes] = w === 0 ? [log(b, `−${n}`), false] : w === 1 ? [log(b, small(1, n)), true] : w === 2 ? [log(b, 0), false] : w === 3 ? [log(`1/${b}`, n), true] : w === 4 ? [log(b, 1), true] : [log(b, `${r.int(2, 9)} − ${r.int(10, 30)}`), false]; return { q: `Is there a number equal to ${m(text)}?`, v: { w, b, n, yesno: Number(yes) }, yes } },
      steps: (v) => [`Ask whether some power of ${v.w === 3 ? m(`1/${v.b}`) : v.b} gives what’s in the parentheses. Every power of a positive number is more than 0.`, v.w === 0 || v.w === 5 ? 'What’s in the parentheses is negative, so no.' : v.w === 2 ? 'What’s in the parentheses is 0. Powers get close to it and never reach it, so no.' : v.w === 4 ? `The power 0 gives 1, so yes.` : 'What’s in the parentheses is more than 0, and a negative power gives it. So yes.'],
    },
  ])

// ---------- 13.07 Properties of logs ----------

/** Two numbers whose product or quotient is a power of the base. */
const JOIN: readonly (readonly [b: number, x: number, y: number, minus: 0 | 1, is: number])[] = [
  [6, 4, 9, 0, 2], [6, 12, 3, 0, 2], [6, 2, 18, 0, 2], [6, 24, 9, 0, 3], [10, 4, 25, 0, 2], [10, 20, 5, 0, 2], [10, 50, 2, 0, 2], [10, 8, 125, 0, 3], [12, 9, 16, 0, 2], [12, 6, 2, 0, 1], [2, 40, 5, 1, 3], [2, 48, 3, 1, 4], [2, 56, 7, 1, 3], [3, 45, 5, 1, 2], [3, 54, 2, 1, 3], [5, 50, 2, 1, 2], [5, 75, 3, 1, 2], [10, 700, 7, 1, 2], [10, 30, 3, 1, 1], [4, 32, 2, 1, 2], [4, 80, 5, 1, 2], [15, 9, 25, 0, 2], [14, 4, 49, 0, 2], [20, 16, 25, 0, 2], [7, 98, 2, 1, 2],
]
/** No n among them, since l and n type ln on a keyboard. */
const LETTERS = [['x', 'y', 'z'], ['a', 'b', 'c'], ['r', 's', 't']] as const
/** Bases that aren't also letters in use. */
const base = (r: R): number | 'e' => r.pick([2, 3, 5, 7, 10, 'e'] as const)
interface Bits { b: string; L: string; n: string }
/** "x^3·y/z" from letters and whole powers, up or down. */
const product = (L: readonly string[], n: readonly number[]): string => { const side = (s: number) => L.flatMap((l, i) => (n[i] * s > 0 ? [Math.abs(n[i]) === 1 ? l : `${l}^${Math.abs(n[i])}`] : [])), [top, low] = [side(1), side(-1)], t = top.join('') || '1'; return low.length ? `${top.length > 1 ? `(${t})` : t}/${low.length > 1 ? `(${low.join('')})` : low[0]}` : t }
/** The same as logs added up. */
const spread = (b: string, L: readonly string[], n: readonly number[]): string => sum(L.map((l, i) => [n[i], log(b, l)] as const).filter(([k]) => k))
const bits = (p: { params: object }) => { const { b, L, n } = p.params as unknown as Bits; return { b, L: L.split(' '), n: n.split(' ').map(Number) } }
const SHAPES = [[2, 1, -1], [1, 1, -1], [3, -1, 0], [1, 2, 0], [2, 3, 0], [1, -2, 0], [1, 1, 1], [1, -1, -1], [3, 1, -2], [1, 1, 0], [1, -1, 0], [2, -3, 0]] as const

/** The ones to split: something on the bottom and something with an exponent, every time. */
const SPLITS = [[2, 1, -1], [3, -1, 0], [1, -2, 0], [3, 1, -2], [2, -3, 0], [1, 2, -3], [2, -1, -1], [1, 1, -2], [3, 2, -1]] as const

const S1307 = skill('ma.s13.07', 'Joining logs into one, or splitting one up.',
  'Exponents add when powers multiply, and a log is an exponent. So `log_b(xy)` is `log_b(x) + log_b(y)`. Dividing turns into subtracting. An exponent comes down in front: `log_b(x^n)` is `n·log_b(x)`. The bases have to match. There’s no such rule for the log of a sum.', [
    {
      kind: 'join to a number', at: [5, 0, 0],
      make(r) { const i = r.int(0, JOIN.length - 1), [b, x, y, minus, is] = JOIN[i], swap = !minus && r.bool(); return { q: `What is ${m(`${log(b, swap ? y : x)} ${minus ? '−' : '+'} ${log(b, swap ? x : y)}`)}?`, v: { b, x: swap ? y : x, y: swap ? x : y, minus, is }, num: is } },
      steps: (v) => { const n = v.minus ? v.x / v.y : v.x * v.y; return [`Neither log is a whole number by itself. They have the same base, so join them.`, `${v.minus ? 'Subtracting logs divides' : 'Adding logs multiplies'} what’s inside: ${m(log(v.b, `${v.x}${v.minus ? '/' : ' × '}${v.y}`))} is ${m(log(v.b, n))}.`, `${m(`${v.b}^${v.is} = ${n}`)}, so it’s ${v.is}`] },
      slips: (v) => [[v.minus ? v.x / v.y : v.x * v.y, 'That’s what’s inside the joined log. Now take the log of it.'], [v.minus ? v.x - v.y : v.x + v.y, `${v.minus ? 'Subtracting' : 'Adding'} logs ${v.minus ? 'divides' : 'multiplies'} what’s inside. Then take the log.`]],
    },
    {
      kind: 'join two', at: [5, 0, 0],
      make(r) { const b = base(r), minus = r.bool(), [x, y] = until(() => { const x = r.int(2, 12), y = r.int(2, 12); return x !== y && (!minus || gcd(x, y) === 1) && (b === 'e' || minus || !plainLog(b, x * y)) ? [x, y] : null }), one = minus ? small(x, y) : `${x * y}`; return { q: `Write ${m(`${log(b, x)} ${minus ? '−' : '+'} ${log(b, y)}`)} as one log.`, v: { b: `${b}`, x, y, minus: Number(minus) } as unknown as Vals, text: log(b, one), form: 'one-log', letters: 'x' } },
      steps: (v, p) => { const b = str(p, 'b'); return ['The bases match, so the two can be joined.', `${v.minus ? 'Subtracting logs divides' : 'Adding logs multiplies'} what’s inside, ${v.x} ${v.minus ? '÷' : '×'} ${v.y}: ${m(log(b, v.minus ? small(v.x, v.y) : v.x * v.y))}`] },
      slips: (v, p) => { const b = str(p, 'b'), sumOf = v.minus ? v.x - v.y : v.x + v.y; return [...(sumOf > 0 ? [[log(b, sumOf), `${v.minus ? 'Subtracting' : 'Adding'} logs ${v.minus ? 'divides' : 'multiplies'} what’s inside.`] as Wrong] : []), [log(b, v.minus ? v.x * v.y : small(v.x, v.y)), `${v.minus ? 'It’s adding that multiplies. Subtracting divides' : 'It’s subtracting that divides. Adding multiplies'}.`], [log(b, small(v.y, v.x)), 'The one that’s taken away goes on the bottom.']] },
    },
    {
      kind: 'split', at: [0, 5, 0], apart: true,
      make(r) { const b = base(r), L = r.pick(LETTERS), n = r.shuffle([...r.pick(SPLITS)]), use = L.filter((_, i) => n[i]); return { q: `Write ${m(log(b, product(L, n)))} as a sum or difference of logs of ${use.length > 2 ? `${use[0]}, ${use[1]} and ${use[2]}` : `${use[0]} and ${use[1]}`}.`, v: { b: `${b}`, L: L.join(' '), n: n.join(' ') } as unknown as Vals, text: spread(`${b}`, L, n), form: 'logs', letters: use.join('') } },
      steps(_, p) { const { b, L, n } = bits(p), plain = sum(L.map((l, i) => [Math.sign(n[i]), log(b, Math.abs(n[i]) > 1 ? `${l}^${Math.abs(n[i])}` : l)] as const).filter(([k]) => k)); return [`What’s multiplied is added, and what’s divided by is taken away: ${m(plain)}${n.some((k) => Math.abs(k) > 1) ? '.' : ''}`, ...(n.some((k) => Math.abs(k) > 1) ? [`Each exponent comes down in front: ${m(spread(b, L, n))}`] : [])] },
      slips(_, p) { const { b, L, n } = bits(p); return [[spread(b, L, n.map((k) => Math.abs(k))), 'Check the signs: whatever is on the bottom is taken away.'], [spread(b, L, n.map((k) => Math.sign(k))), 'Don’t lose the exponents. They come down in front.'], ...(n.some((k) => k < -1) ? [[spread(b, L, n.map((k) => (k < 0 ? k * -1 : k))), 'The bottom is taken away, exponent and all.'] as Wrong] : []), [log(b, L.filter((_, i) => n[i]).join(' + ')), 'It’s the logs that are added, not what’s inside them.']] },
    },
    {
      kind: 'join with numbers in front', at: [0, 5, 0],
      make(r) { const b = base(r), L = r.pick(LETTERS), n = until(() => { const n = r.shuffle([...r.pick(SHAPES)]); return n.some((k) => k > 1) || n.some((k) => k < -1) ? n : null }), [first, ...rest] = [...n.keys()].filter((i) => n[i] > 0), order = [first, ...rest, ...[...n.keys()].filter((i) => n[i] < 0)]; return first === undefined ? this.make!(r, 2) : { q: `Write ${m(sum(order.map((i) => [n[i], log(b, L[i])] as const)))} as one log.`, v: { b: `${b}`, L: L.join(' '), n: n.join(' ') } as unknown as Vals, text: log(b, product(L, n)), form: 'one-log', letters: L.filter((_, i) => n[i]).join('') } },
      steps(_, p) { const { b, L, n } = bits(p), up = sum([...n.keys()].filter((i) => n[i]).sort((i, j) => n[j] - n[i]).map((i) => [Math.sign(n[i]), log(b, Math.abs(n[i]) > 1 ? `${L[i]}^${Math.abs(n[i])}` : L[i])] as const)); return [`First each number in front goes back up as an exponent: ${m(up)}.`, `Then adding multiplies what’s inside, and taking away divides: ${m(log(b, product(L, n)))}`] },
      slips(_, p) { const { b, L, n } = bits(p); return [[log(b, product(L, n.map((k) => Math.sign(k)))), 'Don’t lose the numbers in front. Each one goes up as an exponent.'], [log(b, product(L, n.map((k) => Math.abs(k)))), 'A log that’s taken away goes on the bottom.'], [log(b, L.map((l, i) => [n[i], l] as const).filter(([k]) => k > 0).map(([k, l]) => (k === 1 ? l : `${k}${l}`)).join(' + ')), 'A number in front goes up as an exponent, and adding logs multiplies what’s inside.']] },
    },
    {
      kind: 'from two you know', at: [0, 4, 4], apart: /on the bottom|Count how many/,
      make(r, tier) {
        const [u, v] = r.pick([[2, 3], [2, 5], [3, 5], [2, 7]] as const), [i, j] = until(() => { const i = r.int(-1, 3), j = r.int(-1, 2); return Math.abs(i) + Math.abs(j) > 1 && (i > 0 || j > 0) && i && j && (tier === 3 || (i > 0 && j > 0)) ? [i, j] : null }), n = small(u ** Math.max(i, 0) * v ** Math.max(j, 0), u ** Math.max(-i, 0) * v ** Math.max(-j, 0))
        if (tier === 3 && r.bool()) return { q: `If ${m(`log_b(${u}) = p`)} and ${m(`log_b(${v}) = q`)}, what expression in p and q gives ${m(`log_b(${n})`)}?`, v: { u, w: v, i, j, n, letters: 1 } as unknown as Vals, text: sum([[i, 'p'], [j, 'q']]), form: 'any', letters: 'pq' }
        // Both logs come from one base, whose natural log is t hundredths, so that they fit each other.
        const [p, q] = until(() => { const t = r.int(115, 580), [p, q] = [u, v].map((x) => { const d = rounded(div(ln(frac(x)), frac(t, 100)), 2); return Number(d.n) * 10 ** (2 - d.s) }); return p > 11 && q < 100 && p !== q && i * p + j * q !== 0 ? [p, q] : null })
        return { q: `If ${m(`log_b(${u}) = ${S(scaled(p, 2))}`)} and ${m(`log_b(${v}) = ${S(scaled(q, 2))}`)}, what is ${m(`log_b(${n})`)}, as a decimal?`, v: { u, w: v, i, j, p, q, n, letters: 0 } as unknown as Vals, num: scaled(i * p + j * q, 2) }
      },
      steps(v, p) { const [x, y] = v.letters ? ['p', 'q'] : [S(scaled(v.p, 2)), S(scaled(v.q, 2))], times = (k: number, t: string) => (v.letters ? '' : `${Math.abs(k) === 1 ? '' : `${Math.abs(k)} × `}${t}`), up = [[v.u, v.i], [v.w, v.j]].map(([b, k]) => (k < 0 ? '' : k === 1 ? `${b}` : `${b}^${k}`)).filter((t) => t).join(' × '), low = v.i < 0 ? v.u ** -v.i : v.j < 0 ? v.w ** -v.j : 0; return [`Make ${m(str(p, 'n'))} out of ${v.u}s and ${v.w}s: ${m(`${up}${low ? `/${low}` : ''}`)}.`, `Multiplying turns into adding${low ? ', dividing into taking away' : ''}${Math.abs(v.i) > 1 || Math.abs(v.j) > 1 ? `, and an exponent comes down in front` : ''}: ${m(sum([[v.i, `log_b(${v.u})`], [v.j, `log_b(${v.w})`]]))}.`, v.letters ? `That’s ${m(sum([[v.i, 'p'], [v.j, 'q']]))}` : `${v.i < 0 ? `${times(v.j, y)} − ${times(v.i, x)}` : `${times(v.i, x)} ${v.j < 0 ? '−' : '+'} ${times(v.j, y)}`} = ${S(scaled(v.i * v.p + v.j * v.q, 2))}`] },
      slips: (v) => (v.letters ? [[`${pow('p', Math.abs(v.i))}${pow('q', Math.abs(v.j))}`, 'Multiplying inside the log turns into adding outside it.'], [sum([[Math.sign(v.i), 'p'], [Math.sign(v.j), 'q']]), 'Count how many of each number are multiplied. Each one adds its log again.'], [sum([[Math.abs(v.i), 'p'], [Math.abs(v.j), 'q']]), 'What’s on the bottom is taken away.']] : [[fmul(frac(v.p, 100), frac(v.q, 100)), 'Multiplying inside the log turns into adding outside it.'], [scaled(v.p + v.q, 2), 'Count how many of each number are multiplied. Each one adds its log again.'], [scaled(Math.abs(v.i) * v.p + Math.abs(v.j) * v.q, 2), 'What’s on the bottom is taken away.']]),
    },
    {
      kind: 'which is equal', at: [0, 0, 5],
      make(r) {
        const b = base(r), w = r.int(0, 3), k = r.int(2, 5), [x, y] = r.pick([['x', 'y'], ['m', 'n'], ['a', 'c']] as const), L = (t: string) => log(b, t)
        const [ask, right, why, wrong] = ([
          [`${L(x)} + ${L(y)}`, L(`${x}${y}`), 'Adding logs multiplies what’s inside.', [[L(`${x} + ${y}`), 'There’s no rule for the log of a sum. Adding logs multiplies what’s inside.'], [`${L(x)}·${L(y)}`, 'It’s what’s inside that’s multiplied, not the logs.'], [L(`${x}/${y}`), 'Dividing goes with taking away.']]],
          [`${L(x)} − ${L(y)}`, L(`${x}/${y}`), 'Taking logs away divides what’s inside.', [[L(`${x} − ${y}`), 'There’s no rule for the log of a difference. Taking away divides what’s inside.'], [`${L(x)}/${L(y)}`, 'It’s what’s inside that’s divided, not the logs.'], [L(`${x}${y}`), 'Multiplying goes with adding.']]],
          [L(`${x}^${k}`), `${k}${L(x)}`, 'An exponent inside comes down in front.', [[`(${L(x)})^${k}`, 'The exponent is on what’s inside. It isn’t the log that’s raised.'], [`${k} + ${L(x)}`, 'The exponent multiplies the log. It isn’t added.'], [L(`${k}${x}`), 'That multiplies what’s inside by the exponent, and it raises it to a power.']]],
          [`${k}${L(x)} + ${L(y)}`, L(`${x}^${k}·${y}`), `The ${k} goes up as an exponent, and adding multiplies.`, [[L(`${k}${x}${y}`), `The ${k} goes up as an exponent. It doesn’t multiply inside.`], [L(`${x}^${k} + ${y}`), 'Adding logs multiplies what’s inside.'], [L(`(${x}${y})^${k}`), `The ${k} belongs to ${x} alone.`]]],
        ] as [string, string, string, [string, string][]][])[w]
        return { q: `Which is equal to ${m(ask)} for all positive numbers?`, v: { w, k, why } as unknown as Vals, right: { text: m(right), why }, wrong: texts(wrong.map(([t, note]) => [m(t), note])) }
      },
      steps: (_, p) => ['A log is an exponent, so it follows the rules for exponents.', str(p, 'why'), `That’s ${choice(p)}`],
    },
  ])

// ---------- 13.08 Change of base ----------

const nameOf = (nat: boolean): string => (nat ? 'natural logs' : 'common logs')
/** Two numbers with a log that isn't plain, and it to two places, well clear of where rounding turns. */
function odd(r: R, most = 200): { b: number; x: number; f: Frac } { return until(() => { const b = r.int(2, 12), x = r.int(3, most); if (b === 10 || plainLog(b, x)) return null; const f = logOf(b, x); return toRound(f, 2) ? { b, x, f } : null }) }
const three = (f: Frac): string => about(f, 3)

const S1308 = skill('ma.s13.08', 'Getting a log of any base from logs of a base you have.',
  'A calculator may have only log, with base 10, and ln. For another base, divide: `log_5(12)` is `ln(12)/ln(5)`. The number goes on top and the base on the bottom. Any base will do for the two, as long as it’s the same one. For `log_8(32)`, use base 2, since both are powers of 2.', [
    {
      kind: 'write it', at: [6, 0, 0],
      make(r) { const nat = r.bool(), { b, x } = odd(r); return { q: `Write ${m(log(b, x))} using ${nameOf(nat)} only.`, v: { b, x, nat: Number(nat) }, text: nat ? `ln(${x})/ln(${b})` : `log(${x})/log(${b})`, form: 'log-base', letters: 'x' } },
      steps: (v) => { const L = v.nat ? 'e' : 10; return [`${v.nat ? 'Natural logs are written ln' : 'Common logs have base 10, and are written log'}. Take one of each number, and divide.`, `The number goes on top, and the base on the bottom: ${m(`${log(L, v.x)}/${log(L, v.b)}`)}`] },
      slips: (v) => { const L = v.nat ? 'e' : 10; return [[`${log(L, v.b)}/${log(L, v.x)}`, 'That’s upside down. The base goes on the bottom, as it sits lower.'], [log(L, small(v.x, v.b)), 'It’s the two logs that are divided, not the numbers inside.'], [`${log(L, v.x)} − ${log(L, v.b)}`, `That’s the log of ${v.x} over ${v.b}. Here the two logs are divided.`]] },
    },
    {
      kind: 'from given logs', at: [5, 0, 0], told: true, apart: true,
      make(r) {
        const [b, x, f] = until(() => { const { b, x, f } = odd(r, 60), given = fdiv(frac(BigInt(three(logOf(10, x)).replace('.', '')), 1000), frac(BigInt(three(logOf(10, b)).replace('.', '')), 1000)), t = toRound(given, 1), u = toRound(f, 1); return t && u && t.shown === u.shown ? [b, x, f] : null }), t = toRound(f, 1)!
        return { q: `The common logs are ${m(`log(${b}) = ${three(logOf(10, b))}`)} and ${m(`log(${x}) = ${three(logOf(10, x))}`)}, to three places. What is ${m(log(b, x))}, as a decimal to the nearest tenth?`, v: { b, x, shown: t.shown } as unknown as Vals, raw: t.raw, places: 1 }
      },
      steps: (v, p) => [`Divide the log of the number by the log of the base.`, `${three(logOf(10, v.x))} over ${three(logOf(10, v.b))} is about ${about(logOf(v.b, v.x), 2)}, so to the nearest tenth it’s ${str(p, 'shown')}`],
      slips: (v) => { const a = logOf(10, v.x), b = logOf(10, v.b), at = (f: Frac): Wrong[0] => { const t = toRound(f, 1); return t ? frac(BigInt(t.shown.replace('.', '').replace('−', '-')), 10) : 0 }; return [[at(logOf(v.x, v.b)), 'That’s upside down. The base’s log goes on the bottom.'], [at(frac(a.p * b.q - b.p * a.q, a.q * b.q)), 'Taking logs away gives the log of a quotient. Here the two are divided.'], [at(fmul(a, b)), 'The two logs are divided, not multiplied.']] },
    },
    {
      kind: 'by calculator', at: [0, 5, 0],
      make(r) { const { b, x, f } = odd(r, 900), t = toRound(f, 2)!; return { q: `Use a calculator. What is ${m(log(b, x))}, as a decimal to the nearest hundredth?`, v: { b, x, shown: t.shown } as unknown as Vals, raw: t.raw, places: 2 } },
      steps: (v, p) => [`Write it with logs a calculator has: ${m(`ln(${v.x})/ln(${v.b})`)}.`, `That’s about ${about(ln(frac(v.x)))} over ${about(ln(frac(v.b)))}, or ${about(logOf(v.b, v.x))}.`, `To the nearest hundredth, it’s ${str(p, 'shown')}`],
      slips: (v) => { const two = (f: Frac) => frac(BigInt(about(f, 2).replace(/[.,]/g, '').replace('−', '-')), 100); return [[two(logOf(v.x, v.b)), 'That’s upside down. The base’s log goes on the bottom.'], [two(logOf(10, v.x)), `That’s the log with base 10. Divide it by the log of ${v.b}.`], [two(ln(frac(v.x))), `That’s the log with base e. Divide it by the log of ${v.b}.`], [two(logOf(10, frac(v.x, v.b))), 'Divide the two logs, not the numbers inside them.'], [two(ln(frac(v.x, v.b))), 'Divide the two logs, not the numbers inside them.']] },
    },
    {
      kind: 'a smaller base', at: [0, 5, 0],
      make(r) { const [root, i, j] = until(() => { const root = r.pick([2, 2, 3, 5, 6, 7, 10]), i = r.int(2, 6), j = r.int(2, 7); return i !== j && j % i !== 0 && root ** i < 1000 && root ** j <= 1000 ? [root, i, j] : null }); return { q: `What is ${m(log(root ** i, root ** j))}, as a fraction in lowest terms?`, v: { root, i, j }, frac: frac(j, i) } },
      steps: (v) => { const top = log(v.root, v.root ** v.j), low = log(v.root, v.root ** v.i), g = gcd(v.i, v.j); return [`Both numbers are powers of ${v.root}, so change to base ${v.root}: ${m(`(${top})/(${low})`)}.`, `The top is ${v.j}, since ${m(`${v.root}^${v.j} = ${v.root ** v.j}`)}. The bottom is ${v.i}, since ${m(`${v.root}^${v.i} = ${v.root ** v.i}`)}.`, `So it’s ${m(g === 1 ? `${v.j}/${v.i}` : `${v.j}/${v.i} = ${small(v.j, v.i)}`)}`] },
      slips: (v) => [[frac(v.i, v.j), 'That’s upside down. The base’s log goes on the bottom.'], [v.j - v.i, 'Divide the two exponents. Subtracting goes with dividing the numbers.'], [frac(v.root ** v.j, v.root ** v.i), 'Divide the two logs, not the numbers inside them.']],
    },
    {
      kind: 'a chain', at: [0, 0, 5], apart: true,
      make(r) { const [root, i, j, mid, three] = until(() => { const root = r.pick([2, 3, 5]), i = r.int(1, 3), j = r.int(1, 6), mid = r.pick([3, 5, 6, 7, 10, 11, 12]), three = r.bool(0.4); return !plainLog(root, mid) && root ** j <= 800 && j > i && j % i === 0 ? [root, i, j, mid, three] : null }), b = root ** i, x = root ** j, far = mid === 13 ? 17 : mid + 7; return { q: `What is ${m(three ? `${log(b, mid)}·${log(mid, far)}·${log(far, x)}` : `${log(b, mid)}·${log(mid, x)}`)}?`, v: { b, x, mid, three: Number(three), far, is: j / i }, num: j / i } },
      steps: (v) => { const over = (a: number, b: number) => `ln(${a})/ln(${b})`; return [`Write each one as a quotient: ${m(over(v.mid, v.b))}, ${v.three ? `${m(over(v.far, v.mid))} and ${m(over(v.x, v.far))}` : `and ${m(over(v.x, v.mid))}`}.`, `${m(`ln(${v.mid})`)}${v.three ? ` and ${m(`ln(${v.far})`)}` : ''} cancel${v.three ? '' : 's'}, and ${m(over(v.x, v.b))} is left.`, `That’s ${m(log(v.b, v.x))}, and ${m(`${v.b}^${v.is} = ${v.x}`)}, so it’s ${v.is}`] },
      slips: (v) => [[frac(v.x, v.b), 'What’s left is a quotient of logs, not of the numbers.'], [1, 'Not everything cancels. The first base and the last number are left.'], [v.x, 'That’s the number in the log that’s left. Work out the log.']],
    },
    {
      kind: 'turned around', at: [0, 0, 5], apart: true,
      make(r) { const w = r.int(0, 1), b = r.pick([2, 3, 5, 7]), x = until(() => { const x = r.int(2, 30); return plainLog(b, x) ? null : x }), k = r.pick(b === 7 ? [2, 3] : [2, 3, 4]); return w ? { q: `If ${m(`${log(b, x)} = p`)}, what expression in p gives ${m(log(x, b))}?`, v: { w, b, x, k }, text: '1/p', form: 'any', letters: 'p' } : { q: `If ${m(`${log(b, x)} = p`)}, what expression in p gives ${m(log(b ** k, x))}?`, v: { w, b, x, k }, text: `p/${k}`, form: 'any', letters: 'p' } },
      steps: (v) => (v.w ? [`Change to base ${v.b}: ${m(`(${log(v.b, v.b)})/(${log(v.b, v.x)})`)}.`, `The top is 1, and the bottom is p: ${m('1/p')}`] : [`Change to base ${v.b}: ${m(`(${log(v.b, v.x)})/(${log(v.b, v.b ** v.k)})`)}.`, `The top is p, and the bottom is ${v.k}, since ${m(`${v.b}^${v.k} = ${v.b ** v.k}`)}: ${m(`p/${v.k}`)}`]),
      slips: (v) => (v.w ? [['−p', 'Swapping the base and the number turns the quotient over. It doesn’t change its sign.'], ['p', 'Swapping the base and the number changes the log.']] : [[`${v.k}p`, `A bigger base needs a smaller power. So it’s divided by ${v.k}.`], [`p^(1/${v.k})`, `It’s the logs that are divided, so p is divided by ${v.k}.`], [`p/${v.b ** v.k}`, 'Divide by the log of the new base, not by the base.'], [`p/${v.b}`, 'Divide by the log of the new base, not by the old base.']]),
    },
  ])

// ---------- 13.09 Exponential equations ----------

const term = (a: number, t: string): string => (a === 1 ? t : `${N(a)}${/^\d/.test(t) ? '·' : ''}${t}`)
const EXACT = 'Give an exact answer, with a log.'

const S1309 = skill('ma.s13.09', 'Finding an x that’s in an exponent.',
  'Get the power alone first. Undo what’s added, then what multiplies it. If both sides are powers of one base, their exponents must be equal. If not, a log takes the exponent out: `5^x = 12` says that x is `log_5(12)`, or `ln(12)/ln(5)`. With e, use ln.', [
    {
      kind: 'same base', at: [6, 0, 0], apart: true,
      make(r) { const [b, p] = pick(r, 2, 5, 700), c = signed(r, 1, 6), k = r.pick([1, 1, 2, 3]), neg = r.bool(0.25) ? -1 : 1, right = neg * p; return (right - c) % k ? this.make!(r, 1) : { q: `Solve ${m(`${pow(b, poly([k, c]))} = ${N(raise(b, right))}`)}.`, v: { b, p: right, c, k }, num: (right - c) / k } },
      steps: (v) => { const x = (v.p - v.c) / v.k; return [`Write the right side as a power of ${v.b} too: ${m(`${N(raise(v.b, v.p))} = ${pow(v.b, v.p)}`)}.`, `Same base, so the exponents are equal: ${m(`${poly([v.k, v.c])} = ${N(v.p)}`)}.`, ...(v.k === 1 ? [`${v.c < 0 ? `Add ${-v.c} to` : `Take ${v.c} from`} both sides: ${m(`x = ${N(x)}`)}`] : [`${v.c < 0 ? `Add ${-v.c} to` : `Take ${v.c} from`} both sides: ${m(`${v.k}x = ${N(v.p - v.c)}`)}.`, `Divide by ${v.k}: ${m(`x = ${N(x)}`)}`])] },
      slips: (v) => [[v.p, `That’s what the whole exponent, ${m(poly([v.k, v.c]))}, has to be. Solve for x.`], [frac(v.p + v.c, v.k), `Undo the ${v.c < 0 ? 'taking away by adding' : 'adding by taking away'}.`], ...(v.k > 1 ? [[v.p - v.c, `That’s ${v.k}x. Divide by ${v.k}.`] as Wrong] : [])],
    },
    {
      kind: 'power alone', at: [5, 0, 0], apart: true,
      make(r) { const [b, p] = pick(r, 1, 6, 300), a = r.int(2, 9), c = r.bool(0.6) ? signed(r, 1, 20) : 0; return a === b ? this.make!(r, 1) : { q: `Solve ${m(`${term(a, pow(b, 'x'))}${and(c)} = ${N(a * b ** p + c)}`)}.`, v: { a, b, c, p }, num: p } },
      steps: (v) => [...(v.c ? [`${v.c < 0 ? `Add ${-v.c} to` : `Take ${v.c} from`} both sides: ${m(`${term(v.a, `${v.b}^x`)} = ${v.a * v.b ** v.p}`)}.`] : []), `Divide by ${v.a}, and the power is alone: ${m(`${v.b}^x = ${v.b ** v.p}`)}.`, `${m(`${v.b}^${v.p} = ${v.b ** v.p}`)}, so ${m(`x = ${v.p}`)}`],
      slips: (v) => [[v.b ** v.p, 'That’s what the power comes to. Now find the exponent.'], [frac(v.a * v.b ** v.p, v.a * v.b), `The exponent belongs to the ${v.b} alone, so don’t multiply ${v.a} by ${v.b}.`], [v.p + 1, 'One too many. Check it in the equation.']],
    },
    {
      kind: 'two bases', at: [0, 5, 0], apart: /is written with base/,
      make(r) {
        const [root, i, j, c, d, x] = until(() => { const root = r.pick([2, 2, 3, 3, 5]), i = r.int(1, 3), j = r.int(1, 4), c = r.int(0, 4) * (r.bool() ? 1 : -1), d = r.int(0, 4) * (r.bool() ? 1 : -1); return i !== j && root ** i <= 30 && root ** j <= 85 && (c || d) && (j * d - i * c) !== 0 ? [root, i, j, c, d, frac(j * d - i * c, i - j)] : null })
        const q = `${pow(root ** i, c ? poly([1, c]) : 'x')} = ${pow(root ** j, d ? poly([1, d]) : 'x')}`, v = { root, i, j, c, d }
        return x.q === 1n ? { q: `Solve ${m(q)}.`, v, num: x } : { q: `Solve ${m(q)}. Answer as a fraction in lowest terms.`, v, frac: x }
      },
      steps: (v) => { const L = poly([v.i, v.i * v.c]), Rr = poly([v.j, v.j * v.d]), up = (b: number, n: number) => `${b} is ${m(`${v.root}^${n}`)}`; return [`Write both sides with base ${v.root}. ${[v.i > 1 ? up(v.root ** v.i, v.i) : '', v.j > 1 ? up(v.root ** v.j, v.j) : ''].filter((t) => t).join(', and ')}.`, `A power of a power multiplies the exponents: ${m(`${pow(v.root, L)} = ${pow(v.root, Rr)}`)}.`, `The exponents are equal: ${m(`${L} = ${Rr}`)}.`, ...solveLine(v.i, v.i * v.c, v.j, v.j * v.d, frac(v.j * v.d - v.i * v.c, v.i - v.j))] },
      slips: (v) => { const k = v.i - v.j; return [[frac(v.d - v.i * v.c, k), `When ${v.root ** v.j} is written with base ${v.root}, its whole exponent is multiplied by ${v.j}.`], [frac(v.j * v.d - v.c, k), `When ${v.root ** v.i} is written with base ${v.root}, its whole exponent is multiplied by ${v.i}.`], [frac(v.i * v.c - v.j * v.d, k), 'Check the signs when the terms change sides.'], [v.d - v.c, 'The exponents are equal only once the bases match.']] },
    },
    {
      kind: 'with a log', at: [0, 5, 0],
      make(r) { const [b, n] = until(() => { const b = r.int(2, 9), n = r.int(3, 60); return plainLog(b, n) ? null : [b, n] }), a = r.pick([1, 1, 2, 3, 4, 5]), c = a === 1 && r.bool(0.5) ? signed(r, 1, 6) : 0; return a === b ? this.make!(r, 2) : { q: `Solve ${m(`${term(a, pow(b, c ? poly([1, c]) : 'x'))} = ${a * n}`)}. ${EXACT}`, v: { a, b, n, c }, text: c ? `${log(b, n)}${and(-c)}` : log(b, n), form: 'log-solutions', letters: 'x', exact: true } },
      steps: (v) => [...(v.a > 1 ? [`Divide by ${v.a} first, so the power is alone: ${m(`${v.b}^x = ${v.n}`)}.`] : []), `${v.n} isn’t a whole power of ${v.b}, so say it with a log. The exponent is ${m(log(v.b, v.n))}.`, v.c ? `The exponent is ${m(poly([1, v.c]))}, so ${v.c < 0 ? `add ${-v.c}` : `take away ${v.c}`}: ${m(`x = ${log(v.b, v.n)}${and(-v.c)}`)}` : `So ${m(`x = ${log(v.b, v.n)}`)}. A calculator’s ${m(`ln(${v.n})/ln(${v.b})`)} is the same number`],
      slips: (v) => [[log(v.n, v.b), 'The base of the power is the base of the log.'], ...(v.a > 1 ? [[log(v.b, v.a * v.n), `Divide by ${v.a} first. It isn’t part of the power.`] as Wrong, [log(v.a * v.b, v.a * v.n), `The exponent belongs to the ${v.b} alone.`] as Wrong] : []), [small(v.n, v.b), 'Dividing undoes multiplying. To undo a power, take a log.'], ...(v.c ? [[log(v.b, v.n), `That’s the whole exponent, ${m(poly([1, v.c]))}. Solve for x.`] as Wrong, [`${log(v.b, v.n)}${and(v.c)}`, `Undo the ${v.c < 0 ? 'taking away by adding' : 'adding by taking away'}.`] as Wrong] : [])],
    },
    {
      kind: 'with e', at: [0, 5, 0], apart: true,
      make(r) { const k = r.pick([1, 2, 2, 3, 4, 5]), n = r.int(2, 30), a = r.pick([1, 1, 2, 3, 5]); return { q: `Solve ${m(`${term(a, pow('e', k === 1 ? 'x' : `${k}x`))} = ${a * n}`)}. ${EXACT}`, v: { a, k, n }, text: k === 1 ? `ln(${n})` : `ln(${n})/${k}`, form: 'log-solutions', letters: 'xe', exact: true } },
      steps: (v) => [...(v.a > 1 ? [`Divide by ${v.a} first: ${m(`${pow('e', v.k === 1 ? 'x' : `${v.k}x`)} = ${v.n}`)}.`] : []), `The base is e, so take the natural log. It undoes the power${v.k === 1 ? '' : `, and leaves the exponent: ${m(`${v.k}x = ln(${v.n})`)}`}.`, v.k === 1 ? `So ${m(`x = ln(${v.n})`)}` : `Divide by ${v.k}: ${m(`x = ln(${v.n})/${v.k}`)}`],
      slips: (v) => [...(v.k > 1 ? [[`ln(${v.n})`, `That’s ${v.k}x. Divide by ${v.k}.`] as Wrong, [`ln(${small(v.n, v.k)})`, `Take the log first, then divide. Dividing by ${v.k} inside the log is something else.`] as Wrong] : []), ...(v.a > 1 ? [[`ln(${v.a * v.n})/${v.k}`, `Divide by ${v.a} first. It isn’t part of the power.`] as Wrong] : []), [`e^${v.n}`, 'That goes the wrong way. To take an exponent out, use ln.'], [`log(${v.n})/${v.k}`, 'For base e, the log to use is ln.']],
    },
    {
      kind: 'rounded', at: [0, 0, 5], apart: true,
      make(r) {
        const [a, b, n, k, t] = until(() => { const e = r.bool(0.35), b = e ? 0 : r.int(2, 9), a = r.int(2, 12), n = r.int(15, 400), k = r.pick([1, 1, 2, 3]), f = frac(n, a); if (n <= a * 2 || a === b) return null; const x = div(ln(f), fmul(frac(k), b ? ln(frac(b)) : frac(1))), t = toRound(x, 2); return t && t.raw.n > 0n ? [a, b, n, k, t] : null })
        return { q: `Use a calculator. What is x, as a decimal to the nearest hundredth, if ${m(`${term(a, pow(b || 'e', k === 1 ? 'x' : `${k}x`))} = ${n}`)}?`, v: { a, b, n, k, shown: t.shown } as unknown as Vals, raw: t.raw, places: 2 }
      },
      steps: (v, p) => { const f = small(v.n, v.a), B = v.b ? `${v.b}` : 'e', ex = v.k === 1 ? 'x' : `${v.k}x`; return [`Divide by ${v.a} first. That leaves ${m(pow(B, ex))} equal to ${m(f)}.`, ...(v.b ? [`Take the natural log of both sides, and the exponent comes down in front: ${m(ex)} times ${m(`ln(${v.b})`)} is ${m(`ln(${f})`)}.`, `Divide by ${m(`ln(${v.b})`)}, and ${m(ex)} is ${m(`ln(${f})/ln(${v.b})`)}.`] : [`Take the natural log, which undoes e. So ${m(ex)} is ${m(`ln(${f})`)}.`]), `${v.k === 1 ? 'That’s' : `Divide by ${v.k}, and x is`} about ${about(rootOf(v))}. To the nearest hundredth, it’s ${str(p, 'shown')}`] },
      slips: (v) => { const two = (f: Frac): Frac => frac(BigInt(about(f, 2).replace(/[.,]/g, '').replace('−', '-')), 100), lb = v.b ? ln(frac(v.b)) : frac(1); return [...(v.k > 1 ? [[two(fmul(rootOf(v), frac(v.k))), `That’s ${v.k}x. Divide by ${v.k}.`] as Wrong] : []), [two(div(ln(frac(v.n)), fmul(lb, frac(v.k)))), `Divide by ${v.a} first. It isn’t part of the power.`], ...(v.b ? [[two(ln(frac(v.n, v.a * v.b))), 'Divide the two logs, not the numbers inside them.'] as Wrong, [two(div(ln(frac(v.n)), fmul(ln(frac(v.a * v.b)), frac(v.k)))), `The exponent belongs to the ${v.b} alone, so ${v.a} and ${v.b} can’t be multiplied.`] as Wrong] : [[two(logOf(10, frac(v.n, v.a))), 'For base e, the log to use is ln.'] as Wrong])] },
    },
    {
      kind: 'hidden quadratic', at: [0, 0, 5], apart: true,
      make(r) { const [p, q] = until(() => { const p = r.int(2, 9), q = r.pick([r.int(2, 12), -r.int(1, 8)]); return p !== q && p + q ? [p, q] : null }); return { q: `Solve ${m(`${sum([[1, 'e^(2x)'], [-(p + q), 'e^x'], [p * q, '']])} = 0`)}. Give every exact answer, with logs.`, v: { p, q }, text: [p, q].filter((k) => k > 0).sort((a, b) => a - b).map((k) => `ln(${k})`).join(', '), form: 'log-solutions', letters: 'xe', exact: true } },
      steps: (v) => { const f = (k: number) => `(e^x ${k < 0 ? '+' : '−'} ${Math.abs(k)})`, ok = [v.p, v.q].filter((k) => k > 0).sort((a, b) => a - b); return [`${m('e^(2x)')} is ${m('e^x')} squared, so this is a quadratic in ${m('e^x')}. It factors: ${m(`${f(v.p)}${f(v.q)} = 0`)}.`, `So ${m('e^x')} has to be ${v.p} or ${N(v.q)}.`, v.q < 0 ? `A power of e is never negative, so only ${v.p} is left: ${m(`x = ln(${v.p})`)}` : `Take the natural log of each: ${m(ok.map((k) => `x = ln(${k})`).join(', '))}`] },
      slips: (v) => [[[v.p, v.q].sort((a, b) => a - b).map(N).join(', '), `Those are what ${m('e^x')} can be. Now find x.`], ...(v.q > 0 ? [[`ln(${v.p})`, `There’s another. The other factor can be 0 too.`] as Wrong, [`ln(${v.q})`, 'There’s another. The other factor can be 0 too.'] as Wrong] : [[`ln(${v.p}), ln(${-v.q})`, `The other factor would need ${m('e^x')} to be ${N(v.q)}, and a power of e is never negative.`] as Wrong]), [`${v.p > 0 && v.q > 0 ? `ln(${v.p + v.q})` : `ln(${v.p * Math.abs(v.q)})`}`, 'Factor first. Each factor gives its own answer.']],
    },
  ])
/** The x a rounded equation comes to. */
const rootOf = (v: Vals): Frac => div(ln(frac(v.n, v.a)), fmul(frac(v.k), v.b ? ln(frac(v.b)) : frac(1)))

// ---------- 13.10 Log equations ----------

/** An equation that may have no solution, said in words: what one side has to be. */
const must = (l: string, r: string): string => `${m(l)} has to be ${/^−?\d+$/.test(r) ? r : m(r)}`
/** Working for x, with a check in its last line before the answer. */
const checked = (lines: readonly string[], check: string): string[] => lines.map((t, i) => (i === lines.length - 1 ? t.replace(/: (?=`x = )/, `. ${check}: `) : t))

const S1310 = skill('ma.s13.10', 'Finding an x that’s inside a log, and throwing out any that can’t be there.',
  'Say it with an exponent: if `log_2(x) = 5`, then x is `2^5`. With two logs on a side, join them into one first. A log takes only numbers above 0. So put each answer back into the logs you started with. One that makes the inside 0 or negative isn’t a solution.', [
    {
      kind: 'one log', at: [6, 0, 0], apart: true,
      make(r) { const [b, p] = pick(r, 2, 5, 260), k = r.pick([1, 1, 1, 2, 3]), c = signed(r, 0, 9); return (b ** p - c) % k || (k === 1 && !c && p < 2) ? this.make!(r, 1) : { q: `Solve ${m(`${log(b, poly([k, c]))} = ${p}`)}.`, v: { b, p, k, c }, num: (b ** p - c) / k } },
      steps: (v) => { const n = v.b ** v.p; return [`Say it with an exponent${v.b === 10 ? '. The base is 10' : ''}: ${m(`${v.b}^${v.p} = ${poly([v.k, v.c])}`)}.`, `${m(`${v.b}^${v.p} = ${n}`)}, so ${m(`${poly([v.k, v.c])} = ${n}`)}${v.c || v.k > 1 ? '.' : ''}`, ...(v.c ? [`${v.c < 0 ? `Add ${-v.c} to` : `Take ${v.c} from`} both sides: ${m(`${v.k === 1 ? '' : v.k}x = ${N(n - v.c)}`)}${v.k > 1 ? '.' : ''}`] : []), ...(v.k > 1 ? [`Divide by ${v.k}: ${m(`x = ${N((n - v.c) / v.k)}`)}`] : [])] },
      slips: (v) => [[frac(v.b * v.p - v.c, v.k), `A log comes to an exponent, so it’s ${v.b} to the power ${v.p}, not times ${v.p}.`], [frac(v.p ** v.b - v.c, v.k), 'The base of the log is the base of the power.'], [frac(v.b ** v.p + v.c, v.k), `Undo the ${v.c < 0 ? 'taking away by adding' : 'adding by taking away'}.`], [v.b ** v.p, `That’s all of ${m(poly([v.k, v.c]))}. Solve for x.`], [frac(v.p - v.c, v.k), 'That drops the log. Say it with an exponent first.']],
    },
    {
      kind: 'log equals log', at: [4, 0, 0], apart: true,
      make(r) { const [a, c, d, e, x] = until(() => { const a = r.int(2, 6), d = r.int(1, 5), c = signed(r, 1, 15), x = signed(r, 1, 9, 0.2), e = (a - d) * x + c; return a !== d && a * x + c > 0 && Math.abs(e) < 40 && e ? [a, c, d, e, x] : null }), b = base(r); return { q: `Solve ${m(`${log(b, poly([a, c]))} = ${log(b, poly([d, e]))}`)}.`, v: { a, c, d, e, x, b: `${b}` } as unknown as Vals, num: x } },
      steps: (v) => [`The logs have the same base and are equal, so what’s inside is equal: ${m(`${poly([v.a, v.c])} = ${poly([v.d, v.e])}`)}.`, ...checked(solveLine(v.a, v.c, v.d, v.e, v.x), `Both insides come to ${v.a * v.x + v.c} then, which is above 0`)],
      slips: (v) => [[frac(v.e + v.c, v.a - v.d), 'Check the signs when the numbers change sides.'], [-v.x, 'Check the signs when the terms change sides.'], [v.a * v.x + v.c, 'That’s what’s inside each log. The question asks for x.']],
    },
    {
      kind: 'undo first', at: [0, 5, 0], apart: true,
      make(r) { const [b, p] = pick(r, 2, 5, 260), a = r.int(2, 6), c = signed(r, 1, 12), h = r.bool(0.4) ? signed(r, 1, 9) : 0; return { q: `Solve ${m(`${a}${log(b, shift(-h))}${and(c)} = ${N(a * p + c)}`)}.`, v: { a, b, p, c, h }, num: b ** p - h } },
      steps: (v) => { const L = log(v.b, shift(-v.h)), n = v.b ** v.p; return [`${v.c < 0 ? `Add ${-v.c} to` : `Take ${v.c} from`} both sides: ${m(`${v.a}${L} = ${v.a * v.p}`)}.`, `Divide by ${v.a}, and the log is alone: ${m(`${L} = ${v.p}`)}.`, `Say it with an exponent: ${m(`${shift(-v.h)} = ${v.b}^${v.p}`)}, which is ${n}.${v.h ? '' : ` So ${m(`x = ${n}`)}`}`, ...(v.h ? [`${v.h < 0 ? `Add ${-v.h} to` : `Take ${v.h} from`} both sides: ${m(`x = ${N(n - v.h)}`)}`] : [])] },
      slips: (v) => [[v.b * v.p - v.h, `A log comes to an exponent, so it’s ${v.b} to the power ${v.p}, not times ${v.p}.`], [frac(v.b ** v.p, v.a), `Divide by ${v.a} before turning it into a power.`], [v.p, 'That’s what the log comes to. Now find x.'], ...(v.a * v.p <= 8 ? [[v.b ** (v.a * v.p) - v.h, `The ${v.a} in front has to go first. Divide by it.`] as Wrong] : [])],
    },
    {
      kind: 'an exact answer', at: [0, 4, 0],
      make(r) { const w = r.int(0, 2), k = r.int(2, 6), a = r.int(2, 5), c = signed(r, 1, 9); return w === 0 ? { q: `Solve ${m(`ln(x) = ${k}`)}. Give an exact answer, with e.`, v: { w, k, a, c }, text: `e^${k}`, form: 'log-solutions', letters: 'xe', exact: true } : w === 1 ? { q: `Solve ${m(`ln(${a}x) = ${k}`)}. Give an exact answer, with e.`, v: { w, k, a, c }, text: `e^${k}/${a}`, form: 'log-solutions', letters: 'xe', exact: true } : { q: `Solve ${m(`ln(${shift(-c)}) = ${k}`)}. Give an exact answer, with e.`, v: { w, k, a, c }, text: `e^${k}${and(-c)}`, form: 'log-solutions', letters: 'xe', exact: true } },
      steps: (v) => [`The base of ln is e. Say it with an exponent: ${m(`${v.w === 0 ? 'x' : v.w === 1 ? `${v.a}x` : shift(-v.c)} = e^${v.k}`)}${v.w ? '.' : ''}`, ...(v.w === 1 ? [`Divide by ${v.a}: ${m(`x = e^${v.k}/${v.a}`)}`] : v.w === 2 ? [`${v.c < 0 ? `Add ${-v.c} to` : `Take ${v.c} from`} both sides: ${m(`x = e^${v.k}${and(-v.c)}`)}`] : [])],
      slips: (v) => [[v.w === 1 ? `${v.k}e/${v.a}` : v.w === 2 ? `${v.k}e${and(-v.c)}` : `${v.k}e`, `The log comes to the exponent, so it’s e to the power ${v.k}, not times ${v.k}.`], [`ln(${v.k})`, 'That takes a log again. To undo ln, make it a power of e.'], [`10^${v.k}`, 'The base of ln is e, not 10.'], ...(v.w ? [[`e^${v.k}`, `That’s all that’s inside the log. Solve for x.`] as Wrong] : []), ...(v.w === 2 ? [[`e^(${v.k}${and(-v.c)})`, `Work out the power first. The ${Math.abs(v.c)} isn’t in the exponent.`] as Wrong] : [])],
    },
    {
      kind: 'two logs', at: [0, 5, 3], apart: true,
      make(r, tier) {
        const minus = tier === 3 || r.bool(0.35)
        if (minus) { const [b, p, h, k, x] = until(() => { const [b, p] = pick(r, 1, 3, 30), h = signed(r, 0, 12), k = r.int(1, 9), x = frac(b ** p * k + h, b ** p - 1); return b ** p > 1 && x.q === 1n && Number(x.p) > k && Number(x.p) < 40 && Number(x.p) + h > 0 ? [b, p, h, k, Number(x.p)] : null }); return { q: `Solve ${m(`${log(b, shift(-h))} − ${log(b, shift(k))} = ${p}`)}.`, v: { b, p, h, k, x, d: 0, minus: 1 }, text: N(x), form: 'solutions', letters: 'x' } }
        const [b, p, d, x] = until(() => { const [b, p] = pick(r, 1, 5, 130), n = b ** p, ways = Array.from({ length: 12 }, (_, i) => i + 1).filter((k) => n % k === 0 && k < n / k).map((k) => [n / k, n / k - k]); if (!ways.length) return null; const [x, d] = r.pick(ways); return d && d < 30 ? [b, p, d, x] : null })
        return { q: `Solve ${m(`${log(b, 'x')} + ${log(b, shift(d))} = ${p}`)}.`, v: { b, p, h: 0, k: 0, x, d, minus: 0 }, text: N(x), form: 'solutions', letters: 'x' }
      },
      steps(v) {
        const n = v.b ** v.p
        return v.minus ? [`Taking logs away divides what’s inside: ${m(`${log(v.b, `(${shift(-v.h)})/(${shift(v.k)})`)} = ${v.p}`)}.`, `Say it with an exponent${v.p > 1 ? `, ${m(`${v.b}^${v.p} = ${n}`)}` : ''}: ${m(`(${shift(-v.h)})/(${shift(v.k)}) = ${n}`)}.`, `Multiply both sides by ${m(shift(v.k))}: ${m(`${shift(-v.h)} = ${n}(${shift(v.k)})`)}.`, `Multiply out: ${m(`${shift(-v.h)} = ${poly([n, -n * v.k])}`)}.`, ...checked(solveLine(1, v.h, n, -n * v.k, v.x), 'Both insides are above 0 then')]
          : [`Adding logs multiplies what’s inside: ${m(`${log(v.b, `x(${shift(v.d)})`)} = ${v.p}`)}.`, `Say it with an exponent: ${m(`x(${shift(v.d)}) = ${v.b}^${v.p}`)}, which is ${n}.`, `Multiply out: ${m(`${poly([1, -v.d, 0])} = ${n}`)}.`, `Get 0 on one side: ${m(`${poly([1, -v.d, -n])} = 0`)}.`, `Factor: ${m(`(x − ${v.x})(x + ${v.x - v.d}) = 0`)}.`, `That gives ${v.x} and ${N(v.d - v.x)}. There’s no log of ${N(v.d - v.x)}, so only one is left: ${m(`x = ${v.x}`)}`]
      },
      slips: (v) => (v.minus ? [[N(v.b ** v.p + v.k - v.h), 'Taking logs away divides what’s inside. It doesn’t subtract it.'], ['no solution', 'There is one. Check it in both logs: each inside has to be above 0.']] : [[`${N(v.d - v.x)}, ${v.x}`, `Put ${N(v.d - v.x)} into the first log. There’s no log of a negative.`], [N(v.d - v.x), 'That’s the one that has to go: there’s no log of a negative.'], [small(v.b ** v.p + v.d, 2), 'Adding logs multiplies what’s inside. It doesn’t add it.'], ['no solution', 'One of the two answers does work. Try the positive one.']]),
    },
    {
      kind: 'any left?', at: [0, 0, 6],
      make(r) {
        const b = base(r), w = r.int(0, 1)
        // log(ax + c) = log(x + e) whose only candidate makes both insides negative; or one that works, so the question gives nothing away.
        if (w) { const good = r.bool(0.45), [a, c, e, x] = until(() => { const a = r.int(2, 6), x = signed(r, 1, 9), inside = (good ? 1 : -1) * r.int(1, 9), c = inside - a * x, e = inside - x; return c && e && Math.abs(c) < 40 ? [a, c, e, x] : null }); return { q: `Solve ${m(`${log(b, poly([a, c]))} = ${log(b, poly([1, e]))}`)}, or say no solution.`, v: { w, a, c, e, x, good: Number(good), b: `${b}` } as unknown as Vals, text: good ? N(x) : 'no solution', form: 'solutions', letters: 'x' } }
        // log(x − h) + log(x − k) = log(n), with two whole candidates.
        const [h, k, p, q] = until(() => { const h = r.int(0, 6), k = r.int(1, 9), p = r.int(2, 14), q = h + k - p, n = (p - h) * (p - k); return h !== k && n > 1 && n < 90 && q !== p && p > q ? [h, k, p, q] : null }), n = (p - h) * (p - k), good = p > h && p > k
        return { q: `Solve ${m(`${log(b, shift(h))} + ${log(b, shift(k))} = ${log(b, n)}`)}, or say no solution.`, v: { w, h, k, p, q, n, good: Number(good), b: `${b}` } as unknown as Vals, text: good ? N(p) : 'no solution', form: 'solutions', letters: 'x' }
      },
      steps(v) {
        if (v.w) { const inside = v.x + v.e; return [`The logs are equal, so what’s inside is equal. ${must(poly([v.a, v.c]), poly([1, v.e]))}.`, ...solveLine(v.a, v.c, 1, v.e, v.x).map((t) => `${t.replace(/\.$/, '').replace(/`(.+) = (.+)`/, (_, l: string, r: string) => must(l, r))}.`), `Put it back. Each inside comes to ${N(inside)}.`, v.good ? `That’s above 0, so it works: ${m(`x = ${N(v.x)}`)}` : 'There’s no log of a negative, and nothing else to try. So there is no solution'] }
        return [`Adding logs multiplies what’s inside, so ${must(`${v.h ? `(${shift(v.h)})` : 'x'}(${shift(v.k)})`, `${v.n}`)}.`, `Multiply out: ${must(poly([1, -(v.h + v.k), v.h * v.k]), `${v.n}`)}.`, `Get 0 on one side: ${must(poly([1, -(v.h + v.k), v.h * v.k - v.n]), '0')}.`, `Factor: ${must(`${v.q ? '' : 'x'}(${shift(v.p)})${v.q ? `(${shift(v.q)})` : ''}`, '0')}. So x could be ${N(v.p)} or ${N(v.q)}.`, `Put each one back. With ${N(v.q)}, ${m(shift(v.q <= v.h ? v.h : v.k))} is ${N(v.q - (v.q <= v.h ? v.h : v.k))}, so that one goes.`, v.good ? `With ${N(v.p)} both insides are above 0: ${m(`x = ${N(v.p)}`)}` : `With ${N(v.p)}, ${m(shift(v.p <= v.h ? v.h : v.k))} is ${N(v.p - (v.p <= v.h ? v.h : v.k))}, so that goes too. There is no solution`]
      },
      slips: (v) => (v.w ? (v.good ? [['no solution', 'Put the answer back in. The insides come out above 0, so it works.']] : [[N(v.x), 'Put it back in. The insides come out negative, and there’s no log of a negative.']]) : [[`${N(v.q)}, ${N(v.p)}`, 'Put each one back into the logs. An inside that’s 0 or negative rules it out.'], [N(v.q), 'Put it back into both logs. One of the insides isn’t above 0.'], ...(v.good ? [['no solution', 'Try the larger of the two candidates in both logs.'] as Wrong] : [[N(v.p), 'Put it back into both logs. One of the insides isn’t above 0.'] as Wrong])]),
    },
  ])

export const LOG_MAKERS: Readonly<Record<string, FullMaker>> = { 'ma.s13.05': S1305, 'ma.s13.06': S1306, 'ma.s13.07': S1307, 'ma.s13.08': S1308, 'ma.s13.09': S1309, 'ma.s13.10': S1310 }
