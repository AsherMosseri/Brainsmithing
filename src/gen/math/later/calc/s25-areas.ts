// Strand 25: areas. Going backward from a derivative, adding up thin bars, the
// exact area under a graph, and the area between two.

import type { At, Plot, Run } from '../../../../diagram/types.ts'
import {
  ANTI, anti, areaOf, at, atEnd, choice, eq, fac, factored, fat, fpoly, frac, fromRoots, held, integral, keep, m, N, neg, nums, nz, plane, poly, put, RULE, signed, skill, slopeOf, sum, texts, txt, until, V, words, wrongs, xIs,
  type Frac, type FullMaker, type Grid, type P, type R, type Wrong,
} from './kit.ts'
import { judged, JUDGED, mixOf, type Claim } from '../disc/kit.ts'

const pw = (n: number, v = 'x'): string => (n === 0 ? '' : n === 1 ? v : `${v}^${n}`)
const mono = (c: number | Frac, n: number, v = 'x'): string => sum([[c, pw(n, v)]])
const by = (c: number): string => (c === 1 ? '' : c === -1 ? '−' : N(c))
const signedJoin = (...xs: readonly string[]): string => xs.filter((x) => x && x !== '0').map((x, i) => (i === 0 ? x : x.startsWith('−') ? ` − ${x.slice(1)}` : ` + ${x}`)).join('') || '0'

// ---------- 25.13 Antiderivatives ----------

/** "Add 1 to 4, and divide by 5." */
const up = (c: number, n: number): string => (n === 0 ? `${m(N(c))} comes from ${m(mono(c, 1))}.` : `${m(mono(c, n))}: the exponent goes up to ${n + 1}, and you divide by ${n + 1}. That gives ${m(mono(frac(c, n + 1), n + 1))}.`)
/** Whole numbers that the new exponents go into, so nothing's left as a fraction. */
const whole_ = (r: R, n: number, lead: () => number): number[] => Array.from({ length: n + 1 }, (_, i) => (i === 0 ? lead() * (n + 1) : r.bool(0.75) ? nz(r, 1, 4, 0.4) * (n + 1 - i) : 0))
const SPECIAL: Readonly<Record<string, { of: (k: number) => string; back: (k: number) => string; why: string; bad: (k: number) => string; note: string }>> = {
  cos: { of: (k) => `${by(k)}${/\d$/.test(by(k)) ? ' ' : ''}cos x`, back: (k) => `${by(k)}${/\d$/.test(by(k)) ? ' ' : ''}sin x`, why: 'The derivative of sine is cosine.', bad: (k) => `${by(-k)}${/\d$/.test(by(-k)) ? ' ' : ''}sin x`, note: 'Sine turns into plain cosine, with no change of sign.' },
  sin: { of: (k) => `${by(k)}${/\d$/.test(by(k)) ? ' ' : ''}sin x`, back: (k) => `${by(-k)}${/\d$/.test(by(-k)) ? ' ' : ''}cos x`, why: 'The derivative of cosine is minus sine.', bad: (k) => `${by(k)}${/\d$/.test(by(k)) ? ' ' : ''}cos x`, note: 'The derivative of cosine is minus sine, so it needs another minus.' },
  e: { of: (k) => `${by(k)}e^x`, back: (k) => `${by(k)}e^x`, why: `${m('e^x')} is its own derivative.`, bad: (k) => `(${by(k)}e^(x + 1))/(x + 1)`, note: `${m('e^x')} is its own derivative, so it comes from itself.` },
  ln: { of: (k) => `${k < 0 ? '−' : ''}${Math.abs(k)}/x`, back: (k) => `${by(k)}${/\d$/.test(by(k)) ? ' ' : ''}ln(x)`, why: `The derivative of ${m('ln(x)')} is ${m('1/x')}.`, bad: (k) => `${k > 0 ? '−' : ''}${Math.abs(k)}/x^2`, note: `That’s its derivative. Going back, ${m('1/x')} comes from ${m('ln(x)')}.` },
}
const S2513 = skill('ma.s25.13', 'Going backward: finding a function from its derivative.',
  'An antiderivative asks which function has this derivative. For a power, add 1 to the exponent, then divide by the new exponent. So `x^4` gives `x^5/5`. A plain number on the end has derivative 0, so one could be missing. That’s what the C is for. Only `1/x` is different: it comes from `ln(x)`. Check yourself by taking the derivative.', [
    {
      kind: 'one power', at: [4, 0, 0], apart: true,
      make(r) { const n = r.int(1, 7), k = nz(r, 1, 6, 0.3), c = r.bool(0.7) ? k * (n + 1) : k; return { q: `What is ${m(anti(mono(c, n)))}? End with + C.`, v: { c, n }, ...ANTI(mono(frac(c, n + 1), n + 1)) } },
      steps: ({ c, n }) => [`Add 1 to the exponent: ${n} + 1 = ${n + 1}.`, `Divide by the new exponent: ${m(`${N(c)}/${n + 1}${frac(c, n + 1).q === BigInt(n + 1) ? '' : ` = ${N(frac(c, n + 1))}`}`)}.`, `Any constant could be on the end: ${m(`${mono(frac(c, n + 1), n + 1)} + C`)}`],
      slips: ({ c, n }): Wrong[] => [[`${mono(c * n, n - 1)} + C`, 'That’s the derivative. This goes the other way: the exponent goes up.'], [`${mono(c, n + 1)} + C`, `Divide by the new exponent, ${n + 1}.`], [`${mono(frac(c, n), n + 1)} + C`, `Divide by the new exponent, ${n + 1}, not the old one.`], [`${mono(c * (n + 1), n + 1)} + C`, 'Going backward, divide. Don’t multiply.']],
    },
    {
      kind: 'a sum', at: [5, 0, 0], apart: true,
      make: (r) => until(() => { const p = whole_(r, r.int(1, 3), () => nz(r, 1, 3, 0.25)); return p.filter((c) => c).length < 2 ? null : { q: `What is ${m(anti(poly(p)))}? End with + C.`, v: V({ p: keep(p) }), ...ANTI(fpoly(areaOf(p))) } }),
      steps(v) { const p = nums(v, 'p'), n = p.length - 1; return ['Take it one term at a time, and go backward.', ...p.flatMap((c, i) => (c ? [up(c, n - i)] : [])), `Put them together, with one C: ${m(`${fpoly(areaOf(p))} + C`)}`] },
      slips(v) { const p = nums(v, 'p'), n = p.length - 1; return wrongs([`${poly(slopeOf(p))} + C`, 'That’s the derivative. This goes the other way.'], [`${poly([...p, 0])} + C`, 'Divide each one by its new exponent.'], !!p.at(-1) && [`${fpoly([...areaOf(p).slice(0, -2), frac(0), frac(0)])} + C`, `The ${m(N(p[n]))} comes from something too: ${m(mono(p[n], 1))}.`]) },
    },
    {
      kind: 'a root or a bottom', at: [0, 4, 2], apart: true,
      make(r) {
        const root = r.bool(0.45), n = r.int(2, 5), k = nz(r, 1, 6, 0.3), c = root ? 3 * k : k * (n - 1), b = signed(r, 0, 9)
        return root ? { q: `What is ${m(anti(signedJoin(`${by(c)}√x`, b ? N(b) : '')))}? End with + C.`, v: { root: 1, n: 0, k, c, b }, ...ANTI(signedJoin(`${N(2 * k)}x√x`, mono(b, 1))) } : { q: `What is ${m(anti(signedJoin(`${c < 0 ? '−' : ''}${Math.abs(c)}/x^${n}`, b ? N(b) : '')))}? End with + C.`, v: { root: 0, n, k, c, b }, ...ANTI(signedJoin(`${k > 0 ? '−' : ''}${Math.abs(k)}/${pw(n - 1)}`, mono(b, 1))) }
      },
      steps: ({ root, n, k, c, b }) => [...(root ? [`Write the root as a power: ${eq('√x', 'x^(1/2)')}.`, `Add 1 to the exponent: ${m('1/2 + 1 = 3/2')}. Divide by ${m('3/2')}, which is the same as multiplying by ${m('2/3')}.`, `So it’s ${eq(`${N(c)}(2/3)`, N(2 * k))} in front of ${m('x^(3/2)')}, which is ${m('x√x')}.`] : [`Write it as a power: ${eq(`${N(c)}/x^${n}`, `${by(c)}x^(−${n})`)}.`, `Add 1 to the exponent: ${m(`−${n} + 1 = −${n - 1}`)}. Then divide by ${m(`−${n - 1}`)}: ${m(`${N(c)}/(−${n - 1}) = ${N(-k)}`)}.`, `Put the power back below: ${m(`${N(-k)}/${pw(n - 1)}`)}.`]), ...(b ? [`${m(N(b))} comes from ${m(mono(b, 1))}.`] : []), `Add the C: ${m(`${signedJoin(root ? `${N(2 * k)}x√x` : `${k > 0 ? '−' : ''}${Math.abs(k)}/${pw(n - 1)}`, mono(b, 1))} + C`)}`],
      slips: ({ root, n, k, c, b }): Wrong[] => { const t = (s: string) => `${signedJoin(s, mono(b, 1))} + C`; return root ? [[t(`${N(c)}x√x`), `Divide by the new exponent, ${m('3/2')}.`], [t(`${N(frac(9 * k, 2))}x√x`.replace(/^(−?)(\d+\/\d+)x/, '$1($2)x')), `Divide by ${m('3/2')}. Don’t multiply.`], [t(`${c < 0 ? '−' : ''}${Math.abs(c)}/(2√x)`), 'That’s the derivative. This goes the other way.']] : [[t(`${k < 0 ? '−' : ''}${Math.abs(k)}/${pw(n - 1)}`), `The new exponent is ${N(1 - n)}, so dividing by it changes the sign.`], [t(`${c > 0 ? '−' : ''}${Math.abs(c * n)}/x^${n + 1}`), 'That’s the derivative. This goes the other way.'], [t(`${c > 0 ? '−' : ''}${Math.abs(c)}/(${n + 1}x^${n + 1})`), `Add 1 to ${N(-n)}. That’s ${N(1 - n)}, so the power below gets smaller.`]] },
    },
    {
      kind: 'from a known place', at: [0, 5, 0], apart: true,
      make: (r) => until(() => { const p = whole_(r, r.int(1, 2), () => nz(r, 1, 3, 0.25)), A = areaOf(p), c = r.int(0, 3), C = nz(r, 1, 9), y = fat(A, c); return p.filter((x) => x).length < 2 || y.q !== 1n ? null : { q: `${m(`f'(x) = ${poly(p)}`)}, and ${m(`f(${c}) = ${N(Number(y.p) + C)}`)}. What is ${m('f(x)')}?`, v: V({ p: keep(p), c, y: Number(y.p), C }), ...RULE(signedJoin(fpoly(A), N(C))) } }),
      steps(v) { const p = nums(v, 'p'), { c, y, C } = v, F = areaOf(p), A = fpoly(F), shown = sum(F.map((k, i) => [Number(k.p) * c ** (F.length - 1 - i) / Number(k.q), ''] as const)); return [`Go backward first: f is ${m(`${A} + C`)}, for some C.`, `Put ${c} in for x: ${m(shown === N(y) ? `${N(y)} + C` : `${shown} + C = ${N(y)} + C`)}. That has to be ${N(y + C)}.`, `So C is ${N(C)}.`, `That gives ${m(signedJoin(A, N(C)))}`] },
      slips(v) { const p = nums(v, 'p'), { y, C } = v, A = fpoly(areaOf(p)); return [[A, 'Now use the known value to find C.'], [signedJoin(A, N(y + C)), `${m(signedJoin(A, ''))} isn’t 0 there. Put the number in, and see what’s missing.`], [signedJoin(A, N(-C)), 'Check the sign when you find C.'], [poly(slopeOf(p)), 'That’s the derivative of the derivative. Go the other way.']] },
    },
    {
      kind: 'which ones work', at: [0, 3, 0], ...JUDGED,
      make: (r) => until(() => {
        const n = r.int(1, 4), k = nz(r, 1, 5, 0.3), c = k * (n + 1), a = nz(r, 2, 9), b = nz(r, 1, 9), F = mono(k, n + 1), rule = mono(c, n)
        const all: Claim[] = [[m(signedJoin(F, N(a))), true, 'Its plain number has a slope of 0, so its derivative is the one asked for.'], [m(F), true, 'Take its derivative and see: it’s the one asked for.'], [m(signedJoin(F, N(-b))), true, 'Its plain number has a slope of 0, so its derivative is the one asked for.'], [m(signedJoin(F, mono(b, 1))), false, `The ${m(mono(b, 1))} adds ${N(b)} to the derivative.`], [m(mono(c, n + 1)), false, `Its derivative is ${m(mono(c * (n + 1), n))}. It should have been divided by ${n + 1}.`], [m(mono(c * n, n - 1)), false, 'That’s the derivative of the one asked for. It’s the wrong way round.'], [m(signedJoin(mono(-k, n + 1), N(a))), false, 'Its derivative has the other sign.']]
        const cs = mixOf(r, a === -b ? all.filter((_, i) => i !== 2) : all).map(([s, ok, why]): Claim => [`${s}.`, ok, why])
        return judged('Here are four functions.', cs, `Which have the derivative ${m(rule)}?`)
      }),
    },
    {
      kind: 'the special ones', at: [0, 0, 4], apart: true,
      make(r) { const [f, g] = until(() => { const [f, g] = r.shuffle(Object.keys(SPECIAL)); return [f, g].includes('ln') && ![f, g].includes('e') ? null : [f, g] }), a = nz(r, 1, 9, 0.25), two = r.bool(0.5), b = nz(r, 1, 6), n = r.int(1, 3), rest = two ? SPECIAL[g].of(b) : mono(b * (n + 1), n), back = two ? SPECIAL[g].back(b) : mono(b, n + 1), log = f === 'ln' || (two && g === 'ln'); return { q: `What is ${m(anti(signedJoin(SPECIAL[f].of(a), rest)))}${log ? `, for x above 0` : ''}? End with + C.`, v: V({ f, g, a, b, n, two: two ? 1 : 0 }), ...ANTI(signedJoin(SPECIAL[f].back(a), back), 'xCe∿ℓ') } },
      steps(v) { const f = SPECIAL[txt(v, 'f')], g = SPECIAL[txt(v, 'g')], { a, b, n, two } = v; return [`Go backward. ${f.why} So ${m(f.of(a))} comes from ${m(f.back(a))}.`, two ? `${g.why} So ${m(g.of(b))} comes from ${m(g.back(b))}.` : up(b * (n + 1), n), `Together: ${m(`${signedJoin(f.back(a), two ? g.back(b) : mono(b, n + 1))} + C`)}`] },
      slips(v) { const f = SPECIAL[txt(v, 'f')], g = SPECIAL[txt(v, 'g')], { a, b, n, two } = v, rest = two ? g.back(b) : mono(b, n + 1); return [[`${signedJoin(f.bad(a), rest)} + C`, f.note], [`${signedJoin(f.back(a), two ? g.bad(b) : mono(b * (n + 1), n + 1))} + C`, two ? g.note : `Divide by the new exponent, ${n + 1}.`], [`${f.back(a)} + C`, 'The other term comes from something too.']] },
    },
    {
      kind: 'undo the chain rule', at: [0, 0, 4], apart: true,
      make(r) {
        const what = r.pick([0, 0, 1, 2, 3, 4]), a = r.int(2, 6), b = nz(r, 1, 9), n = r.int(2, 6), k = r.int(1, 4), [f, F] = chained(what, a, b, n, k)
        return { q: `What is ${m(anti(f))}? End with + C.`, v: { what, a, b, n, k }, ...ANTI(F, 'xCe∿ℓ') }
      },
      steps({ what, a, b, n, k }) {
        const [f, F] = chained(what, a, b, n, k), inner = what === 0 ? poly([a, b]) : what === 4 ? poly([1, 0, b]) : `${a}x`, first = what === 0 ? `(${inner})^${n + 1}` : what === 4 ? `(${inner})^${n + 1}` : what === 1 ? `e^(${inner})` : what === 2 ? `sin(${inner})` : `cos(${inner})`
        const gives = what === 0 ? `${a * (n + 1)}(${inner})^${n}` : what === 4 ? `${2 * (n + 1)}x(${inner})^${n}` : what === 1 ? `${a}e^(${inner})` : what === 2 ? `${a} cos(${inner})` : `−${a} sin(${inner})`
        const done = what === 0 ? k === n + 1 : what === 4 ? k === n + 1 : what !== 3 && k === 1
        return [`Guess, and then mend it. Try ${m(first)}.`, `Its derivative is ${m(gives)}, with the inside’s derivative multiplied in.`, done ? `We want ${m(f)}, and that’s what the guess gives.` : what === 0 || what === 4 ? `We want ${m(f)}. So divide the guess by ${what === 0 ? `${a * (n + 1)}${k * a === 1 ? '' : `, and multiply by ${k * a}`}` : `${2 * (n + 1)}${k === 1 ? ', and multiply by 2' : `, and multiply by ${2 * k}`}`}.` : `We want ${m(f)}. So multiply the guess by ${N(what === 3 ? -k : k)}.`, `That gives ${m(`${F} + C`)}`]
      },
      slips({ what, a, b, n, k }) { const [f, F] = chained(what, a, b, n, k); return what === 0 ? [[`${N(frac(k * a, n + 1)) === '1' ? '' : by_(frac(k * a, n + 1))}(${poly([a, b])})^${n + 1} + C`, `Take its derivative and see. The inside brings another ${a}, so divide by ${a} too.`], [`${N(k * a * a * n)}(${poly([a, b])})^${n - 1} + C`, 'That’s the derivative. This goes the other way.']] : what === 4 ? [[`${by_(frac(2 * k, n + 1))}x(${poly([1, 0, b])})^${n + 1} + C`, `Take its derivative and see. The ${m('2x')} comes from the inside, so it isn’t in the answer.`], [`${by_(k)}(${poly([1, 0, b])})^${n + 1} + C`, `Divide by the new exponent, ${n + 1}.`]] : [...(what === 1 ? [[`${f} + C`, `Going backward, divide by the inside’s derivative, ${a}.`] as Wrong] : [[`${what === 2 ? f.replace('cos', 'sin') : `−${f.replace('sin', 'cos')}`} + C`, `Going backward, divide by the inside’s derivative, ${a}.`] as Wrong, [`${f} + C`, 'That’s the function itself. Go backward first.'] as Wrong]), [`${what === 3 ? F.replace('−', '') : F.startsWith('−') ? F.slice(1) : `−${F}`} + C`, 'Check the sign.'], [`${F.replace(/^(−?)(\d*)/, (_, s: string, d: string) => `${s}${Number(d || 1) * a * a}`)} + C`, 'Going backward, divide by the inside’s derivative. Don’t multiply.']] },
    },
  ])
const by_ = (f: Frac | number): string => { const s = N(f); return s === '1' ? '' : s === '−1' ? '−' : s.includes('/') ? s.replace(/^(−?)(.+)$/, '$1($2)') : s }
/** Something with an inside, and what it comes from. */
function chained(what: number, a: number, b: number, n: number, k: number): [string, string] {
  if (what === 0) return [`${N(k * a)}(${poly([a, b])})^${n}`, `${by_(frac(k, n + 1))}(${poly([a, b])})^${n + 1}`]
  if (what === 4) return [`${2 * k}x(${poly([1, 0, b])})^${n}`, `${by_(frac(k, n + 1))}(${poly([1, 0, b])})^${n + 1}`]
  if (what === 1) return [`${k * a}e^(${a}x)`, `${by(k)}e^(${a}x)`]
  return what === 2 ? [`${k * a} cos(${a}x)`, `${k === 1 ? '' : `${k} `}sin(${a}x)`] : [`${k * a} sin(${a}x)`, `−${k === 1 ? '' : `${k} `}cos(${a}x)`]
}

// ---------- 25.14 Riemann sums ----------

const TRIPS = ['A scooter’s', 'A skateboard’s', 'A robot’s', 'A runner’s', 'A sailboat’s'] as const
/** A grid of its own for a curve above the axis with bars under it. */
const HILL = { x: [-1, 7], y: [-1, 10] } as Pick<Grid, 'x' | 'y'>
type Ends = 'left' | 'right'
interface Bars { plot: Plot; wide: number; n: number; left: number[]; right: number[]; rising: boolean }
let hills: Bars[] | null = null
/** Every bent curve from 0 to 6 that only rises or only falls there, is on the grid, and is at a whole height, 1 or more, at each edge of its bars. */
function barsOf(): Bars[] {
  if (hills) return hills
  hills = []
  for (const over of [1, 2, 3, 4, 6]) for (const a of [1, -1]) for (let b = -13; b <= 13; b++) for (let k = 0; k <= 9; k++) {
    const f = (x: number) => (a * x * x + b * x) / over + k, turn = -b / (2 * a)
    if ((turn > 0 && turn < 6) || Math.min(f(0), f(6)) < 1 || Math.max(f(0), f(6)) > 9 || Math.abs(f(6) - f(0)) < 3 || b * b === 4 * a * k * over) continue
    for (const wide of [1, 2, 3]) {
      const hs = Array.from({ length: 6 / wide + 1 }, (_, i) => f(i * wide))
      if (hs.every(Number.isInteger)) hills.push({ plot: { f: 'poly', top: [a, b, k * over], ...(over > 1 ? { over } : {}) }, wide, n: 6 / wide, left: hs.slice(0, -1), right: hs.slice(1), rising: f(6) > f(0) })
    }
  }
  return hills
}
const hill = (r: R, ends: Ends) => { const h = r.pick(barsOf()); return { ...h, tall: ends === 'left' ? h.left : h.right } }
const ADDED = (xs: readonly number[]): string => xs.map((x, i) => (i ? neg(x) : N(x))).join(' + ')
const S2514 = skill('ma.s25.14', 'Estimating the area under a curve with bars.',
  'To find the area under a curve, cut it into thin bars and add them up. Each bar’s width is one step along x. Its height is the curve’s height at one place: the left end, the right end or the middle. It’s only close. With more bars, and thinner ones, it gets closer.', [
    {
      kind: 'add up the bars', at: [5, 0, 0], tight: true,
      make: (r) => until(() => { const ends = r.pick(['left', 'right'] as const), { plot, wide, n, tall } = hill(r, ends), total = wide * tall.reduce((s, x) => s + x, 0); return { q: 'What is the total area of the shaded bars?', v: V({ wide, n, tall: keep(tall), total }), fig: { kind: 'grid', x: [...HILL.x], y: [...HILL.y], plots: [plot], bars: { from: 0, wide, tall } }, num: total } }),
      steps(v) { const tall = nums(v, 'tall'); return [`Each bar is ${v.wide} wide. Read how tall they are: ${words(tall.map((x) => N(x)))}.`, `Add the heights: ${ADDED(tall)} = ${v.total / v.wide}.`, v.wide === 1 ? `Each is 1 wide, so the area is the same number: ${v.total}` : `Multiply by the width: ${v.total / v.wide} × ${v.wide} = ${v.total}`] },
      slips(v): Wrong[] { const tall = nums(v, 'tall'); return [...(v.wide > 1 ? [[v.total / v.wide, `Those are the heights added up. Each bar is ${v.wide} wide.`] as Wrong] : [[v.total + tall[0], 'Count each bar once.'] as Wrong]), [v.wide * Math.max(...tall) * v.n, 'The bars aren’t all as tall as the tallest one.'], [v.total - v.wide * tall.at(-1)!, 'Count the last bar too.']] },
    },
    {
      kind: 'how far it went', at: [4, 3, 0], apart: true, told: true, same: (v, p) => ['trip', v.w, ...(p.params.vs as string[])],
      make(r) { const t = r.int(0, TRIPS.length - 1), w = r.int(2, 5), n = 4, vs = Array.from({ length: n + 1 }, () => r.int(1, 9)), ends = r.pick(['left', 'right'] as const), used = ends === 'left' ? vs.slice(0, -1) : vs.slice(1); return { q: `${TRIPS[t]} speed is v meters a second after t seconds, as in the table. Use the ${ends} end of each step. How many meters does that give?`, v: V({ w, vs: keep(vs), ends }), fig: { kind: 'table', rows: [{ name: 't', cells: vs.map((_, i) => N(i * w)) }, { name: 'v', cells: vs.map((x) => N(x)) }] }, num: w * used.reduce((s, x) => s + x, 0) } },
      steps(v) { const vs = nums(v, 'vs'), left = txt(v, 'ends') === 'left', used = left ? vs.slice(0, -1) : vs.slice(1), s = used.reduce((a, b) => a + b, 0); return [`Each step is ${v.w} seconds. In one step, it goes about its speed times ${v.w}.`, `With ${left ? 'left' : 'right'} ends, use the speed at the ${left ? 'start' : 'end'} of each step: ${words(used.map((x) => N(x)))}. The ${left ? 'last' : 'first'} speed isn’t used.`, `Add them: ${ADDED(used)} = ${s}.`, `Multiply by the step: ${s} × ${v.w} = ${s * v.w}`] },
      slips(v): Wrong[] { const vs = nums(v, 'vs'), left = txt(v, 'ends') === 'left', S = (xs: number[]) => xs.reduce((a, b) => a + b, 0), used = left ? vs.slice(0, -1) : vs.slice(1); return [[v.w * S(vs), `There are 4 steps, so use only 4 speeds.`], [S(used), `Each speed lasts ${v.w} seconds. Multiply by that.`], [v.w * S(left ? vs.slice(1) : vs.slice(0, -1)), `Those are the ${left ? 'right' : 'left'} ends.`]] },
    },
    {
      kind: 'from a rule', at: [0, 5, 0], apart: true,
      make: (r) => until(() => { const p = r.bool(0.7) ? [r.pick([1, 1, 2, -1]), signed(r, 0, 4), r.int(0, 12)] : [r.int(1, 5), r.int(0, 9)], a = r.int(0, 3), w = r.int(1, 3), n = r.int(3, 4), ends = r.pick(['left', 'right'] as const), xs = Array.from({ length: n }, (_, i) => a + w * (ends === 'left' ? i : i + 1)), hs = xs.map((x) => at(p, x)); return hs.some((y) => y < 0) || at(p, a) < 0 || Math.max(...hs) > 90 ? null : { q: `Estimate the area under ${m(`y = ${poly(p)}`)} from ${xIs(a)} to ${xIs(a + n * w)}, with ${n} bars and their ${ends} ends.`, v: V({ p: keep(p), a, w, n, ends }), num: w * hs.reduce((s, x) => s + x, 0) } }),
      steps(v) { const p = nums(v, 'p'), { a, w, n } = v, left = txt(v, 'ends') === 'left', xs = Array.from({ length: n }, (_, i) => a + w * (left ? i : i + 1)), hs = xs.map((x) => at(p, x)), s = hs.reduce((x, y) => x + y, 0); return [`From ${a} to ${a + n * w} is ${n * w}. With ${n} bars, each is ${n * w} ÷ ${n} = ${w} wide.`, `Their ${left ? 'left' : 'right'} ends are at ${words(xs.map(String))}.`, `The heights there are ${words(hs.map((x) => N(x)))}.`, `Add them: ${ADDED(hs)} = ${s}.`, `Multiply by the width: ${s} × ${w} = ${s * w}`] },
      slips(v): Wrong[] { const p = nums(v, 'p'), { a, w, n } = v, left = txt(v, 'ends') === 'left', H = (from: number) => Array.from({ length: n }, (_, i) => at(p, a + w * (i + from))).reduce((x, y) => x + y, 0); return [[w * H(left ? 1 : 0), `Those are the ${left ? 'right' : 'left'} ends.`], ...(w > 1 ? [[H(left ? 0 : 1), `Each bar is ${w} wide. Multiply by that.`] as Wrong] : []), [w * (H(0) + at(p, a + n * w)), `That’s ${n + 1} heights. There are only ${n} bars.`]] },
    },
    {
      kind: 'middles', at: [0, 3, 0], apart: true,
      make: (r) => until(() => { const p = [r.pick([1, 1, 2]), signed(r, 0, 4), r.int(0, 9)], a = r.int(0, 3), n = r.int(2, 4), xs = Array.from({ length: n }, (_, i) => a + 2 * i + 1), hs = xs.map((x) => at(p, x)); return Array.from({ length: 2 * n + 1 }, (_, i) => at(p, a + i)).some((y) => y < 0) ? null : { q: `Estimate the area under ${m(`y = ${poly(p)}`)} from ${xIs(a)} to ${xIs(a + 2 * n)}, with ${n} bars and their middles.`, v: V({ p: keep(p), a, n }), num: 2 * hs.reduce((s, x) => s + x, 0) } }),
      steps(v) { const p = nums(v, 'p'), { a, n } = v, xs = Array.from({ length: n }, (_, i) => a + 2 * i + 1), hs = xs.map((x) => at(p, x)), s = hs.reduce((x, y) => x + y, 0); return [`From ${a} to ${a + 2 * n} is ${2 * n}. With ${n} bars, each is 2 wide.`, `The first goes from ${a} to ${a + 2}, so its middle is ${a + 1}. The middles are ${words(xs.map(String))}.`, `The heights there are ${words(hs.map((x) => N(x)))}.`, `Add them: ${ADDED(hs)} = ${s}.`, `Multiply by the width: ${s} × 2 = ${2 * s}`] },
      slips(v): Wrong[] { const p = nums(v, 'p'), { a, n } = v, H = (d: number) => Array.from({ length: n }, (_, i) => at(p, a + 2 * i + d)).reduce((x, y) => x + y, 0); return [[2 * H(0), 'Those are the left ends.'], [2 * H(2), 'Those are the right ends.'], [H(1), 'Each bar is 2 wide. Multiply by that.']] },
    },
    {
      kind: 'too much or too little', at: [0, 0, 4], tight: true,
      make: (r) => { const ends = r.pick(['left', 'right'] as const), { plot, wide, tall, rising } = hill(r, ends), over = rising === (ends === 'right'), way = rising ? 'rises' : 'falls'; return { q: `The bars use ${ends} ends. How does their total compare with the area under the curve?`, v: V({ ends, rising: rising ? 1 : 0, over: over ? 1 : 0 }), fig: { kind: 'grid', x: [...HILL.x], y: [...HILL.y], plots: [plot], bars: { from: 0, wide, tall } }, right: { text: over ? 'It’s more. The bars stick out above the curve.' : 'It’s less. The bars leave gaps under the curve.', why: `Right. The curve ${way}, so its ${ends} end is the ${over ? 'highest' : 'lowest'} place in each step.` }, wrong: texts([[over ? 'It’s less. The bars leave gaps under the curve.' : 'It’s more. The bars stick out above the curve.', `The curve ${way}. So the ${ends} end is the ${over ? 'highest' : 'lowest'} place in each step.`], ['It’s the same. Bars always give the exact area.', 'The tops of the bars are flat, and the curve isn’t. So they can’t match it all the way.'], ['It’s the same. What’s over evens out what’s under.', `Every bar is off the same way here, since the curve ${way} all along.`]]) } },
      steps(v, p) { const ends = txt(v, 'ends'), way = v.rising ? 'rises' : 'falls'; return [`From left to right, the curve ${way}.`, `So in each step, the ${ends} end is the ${v.over ? 'highest' : 'lowest'} place.`, `Each bar is ${v.over ? 'taller' : 'shorter'} than the rest of its piece of the curve. ${choice(p)}`] },
    },
    {
      kind: 'more and more bars', at: [0, 0, 4],
      make(r) { const line = r.bool(0.4), b = line ? r.int(2, 9) : r.pick([3, 6]), k = line ? 2 * r.int(1, 5) : r.int(1, 4), area = line ? (k * b * b) / 2 : (k * b ** 3) / 3, two = line ? area : (k * b ** 3) / 2, three = line ? 0 : (k * b ** 3) / 6; return { q: `With n bars, the right ends under ${m(`y = ${mono(k, line ? 1 : 2)}`)} from 0 to ${b} give ${m(`${area} + ${two}/n${line ? '' : ` + ${three}/n^2`}`)}. What is the exact area?`, v: { line: line ? 1 : 0, b, k, area, two, three }, num: area } },
      steps: ({ line, area, two }) => ['More bars fit the curve better, so let n grow without end.', `Then ${m(`${two}/n`)} goes to 0${line ? '' : ', and the last part goes to 0 even sooner'}.`, `What’s left is the exact area: ${area}`],
      slips: ({ area, two, three, k, b, line }): Wrong[] => [[area + two + three, 'That’s with only 1 bar.'], [two, 'That part fades as n grows.'], [line ? k * b * b : k * b ** 3, 'That’s one bar as tall as the right end.'], [0, 'Only the parts over n go to 0.']],
    },
    {
      kind: 'left and right together', at: [0, 0, 3], apart: true,
      make: (r) => until(() => { const p = [r.pick([1, 1, 2, 3]), r.int(0, 5), r.int(0, 9)], a = r.int(0, 4), n = r.int(4, 40), w = r.pick([1, 2]), b = a + n * w / r.pick([1, 2, 4]); if (!Number.isInteger(b) || b <= a || b > 20) return null; const step = (b - a) / n, gap = (at(p, b) - at(p, a)) * step; return !Number.isInteger(gap) || step === 1 ? null : { q: `${m(`y = ${poly(p)}`)} from ${xIs(a)} to ${xIs(b)} is cut into ${n} bars. How much more do right ends give than left ends?`, v: V({ p: keep(p), a, b, n, gap }), num: gap } }),
      steps(v) { const p = nums(v, 'p'), { a, b, n, gap } = v, w = frac(b - a, n); return ['Left ends and right ends use the same heights, all but two. Left has the very first, and right has the very last.', `The last height is ${N(at(p, b))} and the first is ${N(at(p, a))}. They’re ${at(p, b) - at(p, a)} apart.`, `Each bar is ${m(`${b - a}/${n}${w.q === BigInt(n) ? '' : ` = ${N(w)}`}`)} wide.`, `Multiply: ${m(`${at(p, b) - at(p, a)}(${N(w)}) = ${gap}`)}`] },
      slips(v): Wrong[] { const p = nums(v, 'p'), { a, b, n } = v, d = at(p, b) - at(p, a); return [[d, 'That’s how far apart the two heights are. Multiply by the width of a bar.'], [d * (b - a), 'Only one bar’s width counts, not all of them.'], [d * n, `Each bar is ${m(`${b - a}/${n}`)} wide.`]] },
    },
  ])

// ---------- 25.15 Definite integrals ----------

const INT = (v: number | Frac) => { const f = typeof v === 'number' ? frac(v) : v; return f.q === 1n ? { num: Number(f.p) } : { frac: f } }
const lowest = (v: Frac): string => (v.q === 1n ? '' : ' Answer as a fraction.')
/** A graph in straight pieces from one whole x to another, and the area under it, piece by piece. */
function zigzag(r: R, below: boolean): { at: At[]; parts: { a: number; b: number; area: number }[] } {
  return until(() => {
    const out: At[] = [[0, r.pick([0, 0, 2, 4, 3])]]
    let x = 0
    for (let i = 0; i < 3; i++) { x += r.int(1, 3); out.push([x, r.pick(below ? [0, 0, 2, 4, -2, -4, 3, -3] : [0, 2, 4, 3, 1])]) }
    if (x > 7 || out.slice(1).some((q, i) => q[1] * out[i][1] < 0) || out.slice(1).every((q, i) => q[1] === out[i][1])) return null
    const parts = out.slice(1).map((q, i) => ({ a: out[i][0], b: q[0], area: ((q[0] - out[i][0]) * (q[1] + out[i][1])) / 2 }))
    if (parts.some((t) => !Number.isInteger(t.area)) || out.slice(1, -1).some((q, i) => (q[1] - out[i][1]) * (out[i + 2][0] - q[0]) === (out[i + 2][1] - q[1]) * (q[0] - out[i][0]))) return null
    return below ? (parts.some((t) => t.area < 0) && parts.some((t) => t.area > 0) ? { at: out, parts } : null) : parts.every((t) => t.area >= 0) ? { at: out, parts } : null
  })
}
const FIELD = { x: [-1, 8], y: [-5, 5] } as Pick<Grid, 'x' | 'y'>
const zag = (at_: readonly At[]): Grid => ({ kind: 'grid', x: [...FIELD.x], y: [...FIELD.y], brief: true, runs: [{ at: at_.map(([x, y]): At => [x, y]), ends: ['dot', 'dot'] } satisfies Run] })
const pieceSteps = (v: Record<string, number>): string[] => { const xs = nums(v, 'xs'), ys = nums(v, 'ys'), S = nums(v, 'parts'); return S.map((s, i) => { const w = xs[i + 1] - xs[i], [u, t] = [ys[i], ys[i + 1]], hi = Math.max(Math.abs(u), Math.abs(t)), from = `From ${xs[i]} to ${xs[i + 1]}, `, minus_ = s < 0 ? ' It’s below the axis, so it counts as negative.' : ''; return `${from}${u === t ? (u === 0 ? 'the graph is on the axis, so there’s no area.' : `it’s a rectangle: ${w} × ${hi} = ${w * hi}.`) : !u || !t ? `it’s a triangle: half of ${w} × ${hi} is ${Math.abs(s)}.` : `the average height is ${(Math.abs(u) + Math.abs(t)) / 2}: ${w} × ${(Math.abs(u) + Math.abs(t)) / 2} = ${Math.abs(s)}.`}${minus_}` }) }
const FLOWS: readonly { say: (f: string, a: number, b: number) => string; ask: string; unit: string }[] = [
  { say: (f, a, b) => `Water runs into a tank at ${m(`r(t) = ${f}`)} liters a minute, from ${a} to ${b} minutes.`, ask: 'How many liters run in?', unit: 'liters' },
  { say: (f, a, b) => `A rocket’s speed is ${m(`v(t) = ${f}`)} meters a second, from ${a} to ${b} seconds.`, ask: 'How many meters is that?', unit: 'meters' },
  { say: (f, a, b) => `A big 3D printer uses plastic at ${m(`p(t) = ${f}`)} grams an hour, from hour ${a} to hour ${b}.`, ask: 'How many grams does it use?', unit: 'grams' },
  { say: (f, a, b) => `A new song is streamed ${m(`s(t) = ${f}`)} thousand times a day, from day ${a} to day ${b}.`, ask: 'How many thousand streams is that?', unit: 'thousand streams' },
  { say: (f, a, b) => `A bamboo shoot grows at ${m(`g(t) = ${f}`)} millimeters a week, from week ${a} to week ${b}.`, ask: 'How many millimeters does it grow?', unit: 'millimeters' },
]
/** Exact ones: what's integrated, its ends, what it comes from, and what it comes to. */
const EXACT: readonly { f: (k: number) => string; a: string; b: string; F: string; top: string; low: string; is: (k: number) => string; k?: number }[] = [
  { f: (k) => `${by(k)}${k === 1 ? '' : ' '}sin x`, a: '0', b: 'π', F: '−cos x', top: '1', low: '−1', is: (k) => N(2 * k) },
  { f: (k) => `${by(k)}${k === 1 ? '' : ' '}cos x`, a: '0', b: 'π/2', F: 'sin x', top: '1', low: '0', is: (k) => N(k) },
  { f: (k) => `${by(k)}${k === 1 ? '' : ' '}cos x`, a: '0', b: 'π/6', F: 'sin x', top: '1/2', low: '0', is: (k) => N(frac(k, 2)) },
  { f: (k) => `${by(k)}${k === 1 ? '' : ' '}sin x`, a: '0', b: 'π/3', F: '−cos x', top: '−1/2', low: '−1', is: (k) => N(frac(k, 2)) },
  { f: (k) => `${by(k)}e^x`, a: '0', b: '1', F: 'e^x', top: 'e', low: '1', is: (k) => `${by(k)}e − ${k}` },
  { f: (k) => `${by(k)}e^x`, a: '0', b: '2', F: 'e^x', top: 'e^2', low: '1', is: (k) => `${by(k)}e^2 − ${k}` },
  { f: (k) => `${by(k)}e^x`, a: '1', b: '3', F: 'e^x', top: 'e^3', low: 'e', is: (k) => `${by(k)}e^3 − ${by(k)}e` },
  { f: (k) => `${k}/x`, a: '1', b: 'e', F: 'ln(x)', top: '1', low: '0', is: (k) => N(k) },
  { f: (k) => `${k}/x`, a: '1', b: 'e^2', F: 'ln(x)', top: '2', low: '0', is: (k) => N(2 * k) },
  { f: (k) => `${k}/x`, a: 'e', b: 'e^4', F: 'ln(x)', top: '4', low: '1', is: (k) => N(3 * k) },
]
const S2515 = skill('ma.s25.15', 'Finding an exact area, or a total, from a rule.',
  '`integral from a to b of (f(x)) dx` is the area under a graph from a to b. Below the x-axis, area counts as negative. To find it exactly, take an antiderivative. Put the top number in, then the bottom one, and subtract. The C would cancel, so leave it out.', [
    {
      kind: 'from a graph', at: [5, 0, 0], tight: true,
      make: (r) => until(() => { const { at: at_, parts } = zigzag(r, false), S = parts.reduce((s, t) => s + t.area, 0); return !S ? null : { q: `This is the graph of f. What is ${m(integral('f(x)', 0, at_.at(-1)![0]))}?`, v: V({ xs: keep(at_.map((q) => q[0])), ys: keep(at_.map((q) => q[1])), parts: keep(parts.map((t) => t.area)), S }), fig: zag(at_), num: S } }),
      steps: (v) => ['It’s the area between the graph and the x-axis. Take it piece by piece.', ...pieceSteps(v), `Add them up: ${ADDED(nums(v, 'parts'))} = ${v.S}`],
      slips(v): Wrong[] { const xs = nums(v, 'xs'), ys = nums(v, 'ys'); return [[xs.slice(1).reduce((s, x, i) => s + (x - xs[i]) * Math.max(ys[i], ys[i + 1]), 0), 'A slanted piece makes a triangle or a trapezoid, not a whole rectangle.'], [ys.reduce((s, y) => s + y, 0), 'Those are heights added up. Each piece has a width too.'], [ys.at(-1)! - ys[0], 'That’s how much f changes. The area is under the graph.'], [v.S + 1, 'Count the squares under each piece again.']] },
    },
    {
      kind: 'one power', at: [4, 0, 0], apart: true,
      make: (r) => until(() => { const n = r.int(1, 3), k = r.int(1, 4), c = k * (n + 1), a = r.int(0, 3), b = a + r.int(1, 3), S = k * (b ** (n + 1) - a ** (n + 1)); return S > 400 ? null : { q: `What is ${m(integral(mono(c, n), a, b))}?`, v: { n, k, c, a, b, S }, num: S } }),
      steps: ({ n, k, c, a, b, S }) => { const F = (x: number) => k * x ** (n + 1); return [`Go backward: ${m(mono(c, n))} comes from ${m(mono(k, n + 1))}.`, `Put the top number in: ${m(`${put([k, ...Array.from({ length: n + 1 }, () => 0)], b)} = ${F(b)}`)}.`, `Put the bottom number in: ${m(`${put([k, ...Array.from({ length: n + 1 }, () => 0)], a)} = ${F(a)}`)}.`, `Subtract: ${F(b)} − ${F(a)} = ${S}`] },
      slips: ({ n, k, c, a, b }): Wrong[] => { const F = (x: number) => k * x ** (n + 1); return [[c * (b ** n - a ** n), 'Go backward first. That puts the numbers in the function itself.'], [F(b) + F(a), 'Subtract the bottom one. Don’t add it.'], [F(a) - F(b), 'Top number first, then take away the bottom one.'], ...(a ? [[F(b), `Take away what ${a} gives as well.`] as Wrong] : [[c * b ** (n + 1), `Divide by the new exponent, ${n + 1}.`] as Wrong])] },
    },
    {
      kind: 'a sum between two ends', at: [0, 5, 0], apart: true,
      make: (r) => until(() => { const p = whole_(r, r.int(1, 2), () => nz(r, 1, 3, 0.25)), a = r.int(-2, 2), b = a + r.int(1, 4), A = areaOf(p), [t, u] = [fat(A, b), fat(A, a)], S = Number(t.p) - Number(u.p); return p.filter((c) => c).length < 2 || !S || Math.abs(S) > 200 ? null : { q: `What is ${m(integral(poly(p), a, b))}?`, v: V({ p: keep(p), a, b, t: Number(t.p), u: Number(u.p), S }), num: S } }),
      steps(v) { const p = nums(v, 'p'), A = areaOf(p).map((f) => Number(f.p)), { a, b, t, u, S } = v; return [`Go backward: ${m(poly(p))} comes from ${m(poly(A))}.`, `Put ${N(b)} in: ${m(`${put(A, b)} = ${N(t)}`)}.`, `Put ${N(a)} in: ${m(`${put(A, a)} = ${N(u)}`)}.`, `Subtract: ${m(`${N(t)} − ${neg(u)} = ${N(S)}`)}`] },
      slips(v): Wrong[] { const p = nums(v, 'p'), { a, b, t, u } = v; return [[t + u, 'Subtract the bottom one. Watch its sign.'], [at(p, b) - at(p, a), 'Go backward first. That puts the numbers in the function itself.'], [u - t, 'Top number first, then take away the bottom one.'], [t, `Take away what ${N(a)} gives as well.`]] },
    },
    {
      kind: 'some of it below', at: [0, 3, 0], tight: true,
      make: (r) => until(() => { const { at: at_, parts } = zigzag(r, true), S = parts.reduce((s, t) => s + t.area, 0); return { q: `This is the graph of f. What is ${m(integral('f(x)', 0, at_.at(-1)![0]))}?`, v: V({ xs: keep(at_.map((q) => q[0])), ys: keep(at_.map((q) => q[1])), parts: keep(parts.map((t) => t.area)), S }), fig: zag(at_), num: S } }),
      steps: (v) => ['Area above the x-axis counts as positive, and below it as negative.', ...pieceSteps(v), `Add them up: ${ADDED(nums(v, 'parts'))} = ${N(v.S)}`],
      slips(v): Wrong[] { const S = nums(v, 'parts'); return [[S.reduce((s, x) => s + Math.abs(x), 0), 'Area below the axis counts as negative.'], [S.filter((x) => x > 0).reduce((s, x) => s + x, 0), 'The part below the axis counts too, as a negative.'], [-v.S || 1, 'Check the signs: above is positive, and below is negative.']] },
    },
    {
      kind: 'put pieces together', at: [0, 4, 0], apart: true, told: true, same: (v) => ['pieces', v.what, v.a, v.b, v.s, v.t],
      make: (r) => until(() => {
        const what = r.int(0, 2), [a, b, c] = [r.int(0, 3), r.int(4, 6), r.int(7, 9)], s = nz(r, 2, 12, 0.35), t = nz(r, 2, 12, 0.35), k = r.int(2, 5), F = (x: number, y: number) => m(integral('f(x)', x, y))
        if (what === 0) return { q: `Say that ${F(a, b)} is ${N(s)}, and ${F(b, c)} is ${N(t)}. What is ${F(a, c)}?`, v: { what, a, b, c, s, t, k }, num: s + t }
        if (what === 1) return s + t === s ? null : { q: `Say that ${F(a, c)} is ${N(s + t)}, and ${F(a, b)} is ${N(s)}. What is ${F(b, c)}?`, v: { what, a, b, c, s, t, k }, num: t }
        return { q: `Say that ${F(a, b)} is ${N(s)}. What is ${m(integral(`f(x) + ${k}`, a, b))}?`, v: { what, a, b, c, s, t, k }, num: s + k * (b - a) }
      }),
      steps: ({ what, a, b, c, s, t, k }) => (what === 2 ? [`Adding ${k} lifts the whole graph by ${k}.`, `That adds a rectangle, ${b - a} wide and ${k} tall: ${b - a} × ${k} = ${k * (b - a)}.`, `Add it on: ${N(s)} + ${k * (b - a)} = ${N(s + k * (b - a))}`] : what === 0 ? [`From ${a} to ${c} is ${a} to ${b}, and then ${b} to ${c}. The areas sit side by side.`, `Add them: ${N(s)} + ${neg(t)} = ${N(s + t)}`] : [`From ${a} to ${c} is ${a} to ${b}, and then ${b} to ${c}. The two parts add up to ${N(s + t)}.`, `So take the first part away: ${N(s + t)} − ${neg(s)} = ${N(t)}`]),
      slips: ({ what, a, b, s, t, k }): Wrong[] => (what === 2 ? [[s + k, `The ${k} is added at every x, so it adds a whole rectangle.`], [k * s, `The graph is lifted by ${k}, not stretched.`], [s + k * b, `The rectangle is only ${b - a} wide, from ${a} to ${b}.`]] : what === 0 ? [[s - t, 'The parts sit side by side, so add them.'], [s * t, 'Add the areas. Don’t multiply them.'], [Math.abs(s) + Math.abs(t), 'Keep the signs. A negative one takes away.']] : [[2 * s + t, 'The first part is inside the whole. Take it away.'], [-t, 'Take the part away from the whole, not the whole from the part.']]),
    },
    {
      kind: 'how much in all', at: [0, 0, 4], told: true, same: (v) => ['flow', v.i, v.S, v.a],
      make: (r) => until(() => { const i = r.int(0, FLOWS.length - 1), sq = r.bool(0.4), p = sq ? [3 * r.int(1, 2), 0, r.int(1, 9)] : [2 * r.int(1, 6), r.int(1, 12)], a = r.int(0, 3), b = a + r.int(2, 5), A = areaOf(p), t = Number(fat(A, b).p), u = Number(fat(A, a).p); return t - u > 600 ? null : { q: `${FLOWS[i].say(poly(p, 't'), a, b)} ${FLOWS[i].ask}`, v: V({ i, p: keep(p), a, b, t, u, S: t - u }), num: t - u } }),
      steps(v) { const p = nums(v, 'p'), A = areaOf(p).map((f) => Number(f.p)), { a, b, t, u, S } = v; return ['The rule says how fast. To get how much, add it all up: that’s an integral.', `It’s ${m(integral(poly(p, 't'), a, b, 't'))}.`, `Go backward: ${m(poly(p, 't'))} comes from ${m(poly(A, 't'))}.`, atEnd(areaOf(p), b), atEnd(areaOf(p), a), `Subtract: ${t} − ${u} = ${S}`] },
      slips(v): Wrong[] { const p = nums(v, 'p'), { a, b, t } = v; return [[at(p, b), `That’s how fast it is at the end. Add up all of it.`], [at(p, b) - at(p, a), 'That’s how much the speed changes. Add up all of it.'], [at(p, b) * (b - a), 'It isn’t that fast the whole time.'], ...(a ? [[t, `That counts from 0. It starts at ${a}.`] as Wrong] : [])] },
    },
    {
      kind: 'the slope of an area', at: [0, 0, 4], apart: true,
      make(r) { const p = [nz(r, 1, 6, 0.3), signed(r, 0, 9), nz(r, 1, 9)], a = r.int(0, 5), sq = r.bool(0.35), n = r.int(2, 4), f = (x: string) => sum([[p[0], `${x}^${n}`.replace(/^\(x\^2\)\^(\d)$/, (_, d: string) => `x^${2 * Number(d)}`)], [p[1], x === 'x' ? 'x' : 'x^2'], [p[2], '']]); return { q: `What is the derivative, ${m(`d/dx (${integral(sum([[p[0], `t^${n}`], [p[1], 't'], [p[2], '']]), a, sq ? 'x^2' : 'x', 't')})`)}?`, v: V({ p: keep(p), a, sq: sq ? 1 : 0, n }), ...RULE(sq ? `2x(${f('(x^2)')})` : f('x')) } },
      steps(v) { const p = nums(v, 'p'), { a, sq, n } = v, f = (x: string) => sum([[p[0], `${x}^${n}`], [p[1], x], [p[2], '']]), g = sum([[p[0], `x^${2 * n}`], [p[1], 'x^2'], [p[2], '']]); return [`The integral is the area from ${a} up to ${m(sq ? 'x^2' : 'x')}. The question is how fast it grows as x does.`, 'At its edge, the area grows by a thin strip. The strip is as tall as the function there.', `So put ${m(sq ? 'x^2' : 'x')} in for t: ${m(sq ? g : f('x'))}${sq ? '.' : ''}`, ...(sq ? [`The edge is ${m('x^2')}, so multiply by the derivative of that, ${m('2x')}: ${m(`2x(${g})`)}`] : [])] },
      slips(v) { const p = nums(v, 'p'), { a, sq, n } = v, f = sum([[p[0], `x^${n}`], [p[1], 'x'], [p[2], '']]), g = sum([[p[0], `x^${2 * n}`], [p[1], 'x^2'], [p[2], '']]); return wrongs([sum([[p[0] * n, pw(n - 1)], [p[1], '']]), 'That’s the derivative of the function. The integral undoes one step first.'], !!sq && [g, `Multiply by the derivative of the edge too, ${m('2x')}.`], !!sq && [f, `The edge is ${m('x^2')}, so put that in.`], [signedJoin(sq ? `2x(${g})` : f, N(-(p[0] * a ** n + p[1] * a + p[2]))), 'The bottom end stays where it is, so it doesn’t change anything.']) },
    },
    {
      kind: 'with e, a log or a wave', at: [0, 0, 4], apart: true,
      make(r) { const i = r.int(0, EXACT.length - 1), k = r.int(1, 9), x = EXACT[i], s = x.is(k); return { q: `What is the exact value of ${m(integral(x.f(k), x.a, x.b))}?`, v: { i, k }, text: s, form: 'exact-value', letters: 'xe', ...(s.includes('e') ? { exact: true as const } : {}) } },
      steps: ({ i, k }) => { const x = EXACT[i], minus = x.low.startsWith('−'); return [`Go backward: ${m(x.f(1).replace(/^1\//, '1/'))} comes from ${m(x.F)}.`, `At ${m(x.b)} that’s ${m(x.top)}, and at ${m(x.a)} it’s ${m(x.low)}.`, `Subtract: ${m(`${x.top} − ${minus ? `(${x.low})` : x.low}`)}.`, k === 1 ? `So it’s ${m(x.is(1))}` : `Times the ${k} in front, that’s ${m(x.is(k))}`] },
      slips({ i, k }) { const x = EXACT[i], minus = x.low.startsWith('−'), K = (s: string) => (k === 1 ? s : `${k}(${s})`); return wrongs([K(`${x.top} + ${minus ? `(${x.low})` : x.low}`), 'Subtract the bottom one. Don’t add it.'], x.low !== '0' && [K(x.top), `The bottom end gives ${m(x.low)}, not 0. Take it away.`], [K(`${minus ? x.low : `(${x.low})`} − ${x.top.startsWith('−') ? `(${x.top})` : x.top}`), 'Top number first, then take away the bottom one.'], x.F === '−cos x' && [K(i === 0 ? '0' : '√3/2'), 'Sine comes from minus cosine, not from sine.'], x.F === 'ln(x)' && [K('1'), 'Put both ends in the log.']) },
    },
  ])

// ---------- 25.16 Area between curves ----------

const AREA = { x: [-5, 5], y: [-5, 5] } as Pick<Grid, 'x' | 'y'>
const minus = (p: P, q: P): number[] => { const n = Math.max(p.length, q.length), g = (x: P, i: number) => x[x.length - n + i] ?? 0; return Array.from({ length: n }, (_, i) => g(p, i) - g(q, i)) }
const trim = (p: readonly number[]): number[] => { const i = p.findIndex((c) => c); return i < 0 ? [0] : p.slice(i) }
/** From one graph's rule less another's, the working to an area. */
function areaSteps(d: readonly number[], a: number, b: number): string[] {
  const A = areaOf(d), t = fat(A, b), u = fat(A, a), S = frac(t.p * u.q - u.p * t.q, t.q * u.q)
  return [`Go backward: ${m(poly(d))} comes from ${m(fpoly(A))}.`, atEnd(A, b), atEnd(A, a), `Subtract: ${m(`${N(t)} − ${neg(u)} = ${N(S)}`)}`]
}
const areaOf_ = (d: readonly number[], a: number, b: number): Frac => { const A = areaOf(d), t = fat(A, b), u = fat(A, a); return frac(t.p * u.q - u.p * t.q, t.q * u.q) }
const plot = (p: P): Plot => ({ f: 'poly', top: [...p] })
/** A line by where it meets the y-axis and the next grid point. */
const straight = ([s, b]: P): { a: At; b: At } => ({ a: [0, b], b: [1, b + s] })
const S2516 = skill('ma.s25.16', 'Finding the area of the space between two graphs.',
  'Take the top graph minus the bottom one, and integrate that. If no ends are given, they’re where the graphs cross. So set the two rules equal first. If the graphs trade places partway, split the area there. In each part, take whichever is on top minus the other.', [
    {
      kind: 'from a picture', at: [5, 0, 0], tight: true,
      make: (r) => until(() => {
        const a = r.pick([1, -1]), h = r.int(-1, 1), k = r.int(-4, 4), q = [a, -2 * a * h, a * h * h + k], l = [r.int(-1, 1), r.int(-4, 4)], lo = r.int(-3, 1), hi = lo + 3, top = a < 0 ? q : l, low = a < 0 ? l : q, d = trim(minus(top, low))
        const inside = Array.from({ length: hi - lo + 1 }, (_, i) => lo + i), S = areaOf_(d, lo, hi)
        if (d.length < 3 || inside.some((x) => at(d, x) < 0 || Math.abs(at(q, x)) > 5 || Math.abs(at(l, x)) > 5) || hi > 4 || S.q !== 1n) return null
        return { q: `The curve is ${m(`y = ${poly(q)}`)} and the line is ${m(`y = ${poly(l)}`)}. What is the shaded area?`, v: V({ top: keep(top), low: keep(low), curve: a < 0 ? 1 : 0, lo, hi, d: keep(d) }), fig: plane({ plots: [plot(q)], lines: [straight(l)], fill: [lo, hi] }, AREA), ...INT(S) }
      }),
      steps(v) { const top = nums(v, 'top'), low = nums(v, 'low'), d = nums(v, 'd'); return [`The ${v.curve ? 'curve' : 'line'} is on top, from ${N(v.lo)} to ${N(v.hi)}.`, `Top minus bottom: ${eq(`${poly(top)} − ${held(poly(low))}`, poly(d))}.`, ...areaSteps(d, v.lo, v.hi)] },
      slips(v): Wrong[] { const d = nums(v, 'd'), top = nums(v, 'top'), S = areaOf_(d, v.lo, v.hi); return [[frac(-S.p, S.q), 'That’s bottom minus top. An area is positive.'], [areaOf_(top, v.lo, v.hi), 'That’s only under the top one. Take away the bottom one.'], [at(d, v.hi) - at(d, v.lo), 'Go backward before you put the ends in.']] },
    },
    {
      kind: 'between two ends', at: [4, 0, 0], apart: true,
      make: (r) => until(() => { const top = [3 * r.int(0, 2), 2 * r.int(0, 3), r.int(1, 9)], low = [r.bool(0.4) ? 3 : 0, 2 * r.int(-2, 2), r.int(-9, 5)], a = r.int(0, 2), b = a + r.int(1, 3), d = trim(minus(top, low)), S = areaOf_(d, a, b), xs = Array.from({ length: 4 * (b - a) + 1 }, (_, i) => a + i / 4); return d.length < 2 || xs.some((x) => at(d, x) <= 0) || trim(top).join() === trim(low).join() || trim(low).join() === '0' ? null : { q: `From ${xIs(a)} to ${xIs(b)}, ${m(`y = ${poly(trim(top))}`)} is above ${m(`y = ${poly(trim(low))}`)}. What is the area between them?`, v: V({ top: keep(trim(top)), low: keep(trim(low)), a, b, d: keep(d) }), ...INT(S) } }),
      steps(v) { const top = nums(v, 'top'), low = nums(v, 'low'), d = nums(v, 'd'); return [`Top minus bottom: ${eq(`${poly(top)} − ${held(poly(low))}`, poly(d))}.`, 'That’s how tall the space is at each x. Now add it all up.', ...areaSteps(d, v.a, v.b)] },
      slips(v): Wrong[] { const top = nums(v, 'top'), low = nums(v, 'low'), d = nums(v, 'd'), S = areaOf_(d, v.a, v.b), T = areaOf_(top, v.a, v.b), L = areaOf_(low, v.a, v.b); return [[T, 'That’s only under the top one. Take away the bottom one.'], [frac(T.p * L.q + L.p * T.q, T.q * L.q), 'Take the bottom one away. Don’t add it.'], [frac(-S.p, S.q), 'That’s bottom minus top.'], [at(d, v.b) - at(d, v.a), 'Go backward before you put the ends in.']] },
    },
    {
      kind: 'find the ends first', at: [0, 5, 0], apart: true,
      make: (r) => until(() => {
        const a = r.int(-4, 2), b = a + r.int(1, 5), k = r.pick([1, 1, -1, 2, 3, -2, 6]), l = [signed(r, 0, 5), signed(r, 0, 9)], d = fromRoots([a, b], -Math.abs(k)), q = k > 0 ? minus(l, d) : minus(l, d.map((c) => -c)), S = areaOf_(d, a, b)
        if (q.some((c) => Math.abs(c) > 20) || !q[1] || (a === -b && r.bool(0.7))) return null
        return { q: `What is the area between ${m(`y = ${poly(q)}`)} and ${m(`y = ${poly(trim(l))}`)}?${lowest(S)}`, v: V({ q: keep(q), l: keep(trim(l)), a, b, k, d: keep(d) }), ...INT(S) }
      }),
      steps(v) { const q = nums(v, 'q'), l = nums(v, 'l'), d = nums(v, 'd'), { a, b, k } = v, e = minus(q, l), L = held(poly(l)); return [`They cross where the rules are equal, so where ${eq(`${poly(q)} − ${L}`, poly(e))} is 0.`, `Factor it: ${eq(poly(e), factored(k, [a, b]))}. They cross at ${N(a)} and ${N(b)}.`, `In between, the ${k > 0 ? 'line' : 'curve'} is on top. Top minus bottom is ${m(poly(d))}.`, ...areaSteps(d, a, b)] },
      slips(v): Wrong[] { const q = nums(v, 'q'), l = nums(v, 'l'), d = nums(v, 'd'), { a, b } = v, S = areaOf_(d, a, b); return [[frac(-S.p, S.q), 'That’s bottom minus top. An area is positive.'], [areaOf_(l, a, b), 'That’s only under the line.'], [areaOf_(q, a, b), 'That’s only under the curve.'], ...(a === 0 || b === 0 ? [] : [[areaOf_(d, 0, b), `They cross at ${N(a)}, so start there, not at 0.`] as Wrong])] },
    },
    {
      kind: 'two curves', at: [0, 4, 0], apart: true,
      make: (r) => until(() => { const a = r.int(-4, 1), b = a + r.int(1, 5), k = r.pick([2, 2, 3, 4, 6]), t = r.pick([-1, -1, 1, -2]), top = [t, nz(r, 0, 6), signed(r, 0, 9)], d = fromRoots([a, b], -k), low = minus(top, d), S = areaOf_(d, a, b); return !low[0] || !top[1] && !top[2] || low.some((c) => Math.abs(c) > 24) ? null : { q: `What is the area between ${m(`y = ${poly(top)}`)} and ${m(`y = ${poly(low)}`)}?${lowest(S)}`, v: V({ top: keep(top), low: keep(low), a, b, k, d: keep(d) }), ...INT(S) } }),
      steps(v) { const top = nums(v, 'top'), low = nums(v, 'low'), d = nums(v, 'd'), { a, b, k } = v, mid = a < 0 && b > 0 ? 0 : null; return [`They cross where one minus the other is 0: ${eq(`${poly(top)} − (${poly(low)})`, poly(d))}.`, `Factor it: ${eq(poly(d), factored(-k, [a, b]))}. They cross at ${N(a)} and ${N(b)}.`, mid === null ? 'In between, one factor is positive and one is negative. With the minus in front, that’s positive, so the first curve is on top.' : `At 0, in between, that’s ${N(d[2])}. It’s positive, so the first curve is on top.`, ...areaSteps(d, a, b)] },
      slips(v): Wrong[] { const top = nums(v, 'top'), low = nums(v, 'low'), d = nums(v, 'd'), { a, b } = v, S = areaOf_(d, a, b); return [[frac(-S.p, S.q), 'That’s bottom minus top. An area is positive.'], [areaOf_(top, a, b), 'That’s only under the top one.'], [areaOf_(low, a, b), 'That’s only under the bottom one.']] },
    },
    {
      kind: 'they trade places', at: [0, 0, 5], apart: true,
      make: (r) => until(() => {
        const cube = r.bool(0.6), c = r.int(1, 4), k = r.pick([1, 1, 2, 4])
        if (cube) { const d = [k, 0, -k * c * c, 0], S = frac(k * c ** 4, 2); return S.q !== 1n || Number(S.p) > 300 ? null : { q: `What is the total area between ${m(`y = ${mono(k, 3)}`)} and ${m(`y = ${mono(k * c * c, 1)}`)}?`, v: V({ cube: 1, a: -c, c: 0, b: c, d: keep(d), one: Number(S.p) / 2, two: Number(S.p) / 2, k }), num: Number(S.p) } }
        // A line and another line that cross inside the ends given.
        const s = 2 * r.int(1, 4), x = r.int(1, 3), hi = x + r.int(1, 4), l = [r.int(-3, 3), signed(r, 0, 6)], top = [l[0] + s, l[1] - s * x], one = (s * x * x) / 2, two = (s * (hi - x) ** 2) / 2
        return !top[0] || !l[0] ? null : { q: `What is the total area between ${m(`y = ${poly(top)}`)} and ${m(`y = ${poly(l)}`)}, from ${xIs(0)} to ${xIs(hi)}?`, v: V({ cube: 0, a: 0, c: x, b: hi, d: keep([s, -s * x]), one, two, k: s }), num: one + two }
      }),
      steps(v) { const d = nums(v, 'd'), A = areaOf(d), { cube, a, b, c, one, two, k } = v; return [`Take one minus the other: ${eq(poly(d), cube ? `${by(k)}x(x − ${b})(x + ${b})` : `${k}${fac(c)}`)}. It’s 0 at ${cube ? `${N(a)}, 0 and ${b}` : N(c)}.`, `So they cross at ${N(c)}, and there they trade places. Split the area there.`, `Go backward: ${m(poly(d))} comes from ${m(fpoly(A))}.`, ...(cube ? [atEnd(A, a), `At 0 it’s 0. Subtract: ${m(`0 − (−${one}) = ${one}`)}. That’s the area from ${N(a)} to 0.`, atEnd(A, b), `So from 0 to ${b} it comes to ${m(`−${two} − 0 = −${two}`)}. Now the other one is on top, and the area is ${two}.`] : [`At 0 it’s 0. ${atEnd(A, c)}`, `So from 0 to ${c} it comes to ${m(`−${one} − 0 = −${one}`)}. The area is ${one}.`, atEnd(A, b), `Subtract: ${m(`${N(two - one)} − (−${one}) = ${two}`)}. That’s the area from ${c} to ${b}, where the other one is on top.`]), `Add the two: ${one} + ${two} = ${one + two}`] },
      slips(v): Wrong[] { const { one, two, cube } = v; return [[two - one, 'Where they trade places, one part comes out negative, and the parts cancel. Split it there.'], [one, 'That’s only the first part.'], ...(cube ? [] : [[two, 'That’s only the second part.'] as Wrong]), [cube ? 4 * one : one * two, 'Add the two parts.']] },
    },
    {
      kind: 'set it up', at: [0, 0, 4], tight: true,
      make: (r) => until(() => {
        const a = r.pick([1, -1]), h = r.int(-1, 1), k = r.int(-4, 4), q = [a, -2 * a * h, a * h * h + k], l = [r.int(-1, 1), r.int(-4, 4)], d = minus(l, q), xs = Array.from({ length: 11 }, (_, i) => i - 5).filter((x) => at(d, x) === 0)
        if (xs.length !== 2 || xs.some((x) => Math.abs(x) > 4 || Math.abs(at(q, x)) > 4) || Math.abs(k) > 4) return null
        const [lo, hi] = xs, L = trim(l), top = a < 0 ? q : L, low = a < 0 ? L : q, I = (t: P, u: P, x = lo, y = hi) => m(integral(`${poly(t)} − ${held(poly(u))}`, x, y)), ys = [at(q, lo), at(q, hi)]
        const bad = lo < 0 && hi > 0 ? [[0, hi], `The shaded part starts at ${N(lo)}.`] as const : lo > 0 ? [[0, hi], `The shaded part starts at ${N(lo)}, where they cross.`] as const : [[lo, hi + 1], `The shaded part ends at ${N(hi)}, where they cross.`] as const
        const [S, T, other] = [areaOf_(d.map((x) => (a < 0 ? -x : x)), lo, hi), areaOf_(top, lo, hi), areaOf_(minus(top, low), bad[0][0], bad[0][1])]
        if ((ys[0] === lo && ys[1] === hi) || N(S) === N(T) || N(S) === N(other)) return null
        return { q: `Which integral gives the shaded area?`, v: V({ lo, hi, top: keep(top), low: keep(low), curve: a < 0 ? 1 : 0 }), fig: plane({ plots: [plot(q)], lines: [straight(l)], fill: [lo, hi] }, AREA), right: { text: I(top, low), why: `Right. The ${a < 0 ? 'curve' : 'line'} is on top, and they cross at ${N(lo)} and ${N(hi)}.` }, wrong: texts([[I(low, top), 'That’s bottom minus top, so it comes out negative.'], [I(top, low, bad[0][0], bad[0][1]), bad[1]], [m(integral(poly(top), lo, hi)), 'That’s only under the top one. Take away the bottom one.']]) }
      }),
      steps: (v, p) => [`The two graphs cross at ${N(v.lo)} and ${N(v.hi)}. Those are the ends.`, `In between, the ${v.curve ? 'curve' : 'line'} is on top.`, `Top minus bottom, from ${N(v.lo)} to ${N(v.hi)}: ${choice(p)}`],
    },
  ])

export const AREA_MAKERS: Readonly<Record<string, FullMaker>> = { 'ma.s25.13': S2513, 'ma.s25.14': S2514, 'ma.s25.15': S2515, 'ma.s25.16': S2516 }
