// Strand 21: the graphs of the six functions. How tall a wave is, how long,
// where its middle is, and what the graph of 1 over a function looks like.

import type { Wave } from '../../../../diagram/types.ts'
import { lookOf } from '../../../../diagram/plane.ts'
import {
  at, choice, exactly, FIRST, flag, fOf, frac, inPi, m, N, NAME, piOf, said, Say, signed, skill, SLANTED, STRAIGHT, text, texts, until, value, word,
  type Fn, type Frac, type FullMaker, type Grid, type R, type Vals, type Wrong,
} from './kit.ts'

// ---------- a wave's rule and its picture ----------

/** y = a·f(bx) + k, with b = p/q. */
interface Rule { f: Fn; a: number; p: number; q: number; k: number }
const inside = (p: number, q: number, more = ''): string => `${q === 1 ? `${p === 1 ? '' : p}x` : p === 1 ? `x/${q}` : `(${p}x)/${q}`}${more}`
const front = (a: number): string => (a === 1 ? '' : a === -1 ? '−' : `${N(a)} `)
const tail = (k: number): string => (k ? ` ${k < 0 ? '−' : '+'} ${Math.abs(k)}` : '')
const rule = ({ f, a, p, q, k }: Rule): string => `${front(a)}${f}${p === 1 && q === 1 ? ' x' : `(${inside(p, q)})`}${tail(k)}`
/** How long one wave is, in parts of π: 2π over the number beside x. */
const long = ({ p, q }: Pick<Rule, 'p' | 'q'>): Frac => frac(2 * q, p)
const half = ({ p, q }: Pick<Rule, 'p' | 'q'>): Frac => frac(q, p)
/** Grids that suit a wave: how many squares there are to one π, so that a quarter of a turn is a whole number of squares. */
const SCALES: readonly { p: number; q: number; pi: number }[] = [
  { p: 1, q: 1, pi: 2 }, { p: 1, q: 1, pi: 4 }, { p: 2, q: 1, pi: 4 }, { p: 2, q: 1, pi: 8 }, { p: 1, q: 2, pi: 1 }, { p: 1, q: 2, pi: 2 }, { p: 3, q: 1, pi: 6 }, { p: 4, q: 1, pi: 8 }, { p: 1, q: 4, pi: 1 },
]
const wave = (r: Rule, pi: number, up = 1): Wave => ({ f: r.f, a: r.a / up, turn: (2 * pi * r.q) / r.p, h: 0, k: r.k / up })
/** Its picture, where a square is `up` high. */
const graph = (r: Rule, pi: number, box: { x: [number, number]; y: [number, number] }, up = 1): Grid => ({ kind: 'grid', x: [...box.x], y: [...box.y], ...(up > 1 ? { worth: [1, up] as [number, number] } : {}), pi, waves: [wave(r, pi, up)] })
const WIDE = { x: [-1, 8], y: [-4, 4] } as { x: [number, number]; y: [number, number] }
const fits = (r: Rule, most = 3): boolean => Math.abs(r.k) + Math.abs(r.a) <= most
const scale = (r: R) => r.pick(SCALES)
const top = (v: Vals | Rule) => v.k + Math.abs(v.a), low = (v: Vals | Rule) => v.k - Math.abs(v.a)
const ruleOf = (v: Vals, f: Fn = fOf(v)): Rule => ({ f, a: v.a, p: v.p, q: v.q, k: v.k })
/** "Divide 2π by what multiplies x". */
const longSteps = (v: Vals, whole = '2π'): string[] => {
  const wavy = fOf(v) === 'sin' || fOf(v) === 'cos', b = N(frac(v.p, v.q)), done = whole === 'π' ? half(ruleOf(v, 'tan')) : long(ruleOf(v, 'sin'))
  return [v.p === 1 && v.q === 1 ? `Nothing multiplies x, so it’s the plain length: ${m(whole)}` : `x is ${v.q > 1 && v.p === 1 ? `divided by ${v.q}, so it’s multiplied by ${m(b)}` : `multiplied by ${m(b)}`}. x gets there ${v.p > v.q ? 'sooner' : 'later'}, so ${wavy ? `each wave is ${v.p > v.q ? 'shorter' : 'longer'}` : `it repeats ${v.p > v.q ? 'sooner' : 'later'}`}.`,
    ...(v.p === 1 && v.q === 1 ? [] : [`Divide ${m(whole)} by ${m(b)}: ${m(piOf(done))}`])]
}

// ---------- 21.04 Sine and cosine graphs ----------

/** What multiplies x, a mistake for it, and a grid that shows both. */
const LENGTHS: readonly (readonly [readonly [number, number], readonly [number, number], number])[] = [[[1, 1], [2, 1], 4], [[2, 1], [1, 1], 4], [[1, 2], [1, 1], 2], [[1, 1], [1, 2], 2]]

const S2104 = skill('ma.s21.04', 'Reading how tall and how long a wave is, from its graph or its rule.',
  'Go around the circle and plot how high the point is: that’s a sine wave. In `y = a sin(bx) + k`, the middle is at `k`. It goes the size of `a` above and below that. A minus in front turns it upside down. One wave is `2π/b` long, so a bigger `b` fits more in.', [
    {
      kind: 'how tall', at: [5, 0, 0],
      make: (r) => until(() => { const s = scale(r), x: Rule = { f: r.pick(['sin', 'cos'] as const), a: signed(r, 1, 3, 0.3), p: s.p, q: s.q, k: r.pick([0, 0, 1, -1, 2, -2]) }, up = r.pick([1, 1, 2, 5, 10]); if (!fits(x)) return null; x.a *= up; x.k *= up; return { q: 'What is the amplitude of this wave?', v: { ...x }, fig: graph(x, s.pi, WIDE, up), num: Math.abs(x.a) } }),
      steps: (v) => ['The amplitude is how far the wave goes above its middle, or below it.', `Its highest places are at ${N(top(v))} and its lowest at ${N(low(v))}. That’s ${2 * Math.abs(v.a)} from bottom to top.`, `The amplitude is half of that: ${2 * Math.abs(v.a)} ÷ 2 = ${Math.abs(v.a)}`],
      slips: (v): Wrong[] => [[2 * Math.abs(v.a), 'That’s from the bottom to the top. Count from the middle.'], ...(v.k ? [[top(v), 'That’s the highest y. Count from the wave’s middle, not from 0.'] as Wrong] : [])],
    },
    {
      kind: 'how long', at: [5, 0, 0],
      make: (r) => until(() => { const s = scale(r), x: Rule = { f: r.pick(['sin', 'cos'] as const), a: r.pick([1, 2, 3, -2]), p: s.p, q: s.q, k: r.pick([0, 0, 1, -1]) }; return fits(x) ? { q: 'What is the period of this wave, in terms of π?', v: { ...x, pi: s.pi }, fig: graph(x, s.pi, WIDE), ...inPi(piOf(long(x))) } : null }),
      steps: (v) => { const n = (2 * v.pi * v.q) / v.p; return ['The period is how far along x it takes to do one whole wave, like from one top to the next.', `That’s ${n} squares here, and a square is ${m(piOf(frac(1, v.pi)))} across.`, `Multiply: ${m(piOf(long(ruleOf(v))))}`] },
      slips: (v): Wrong[] => [[piOf(half(ruleOf(v))), 'That’s from a top to a bottom, half a wave.'], [N(frac(2 * v.pi * v.q, v.p)), `Those are squares. Each one is ${m(piOf(frac(1, v.pi)))} across.`], [piOf(frac(v.q, 2 * v.p)), 'That’s only a quarter of a wave.']],
    },
    {
      kind: 'its period, from the rule', at: [0, 4, 0], apart: true,
      make: (r) => until(() => { const p = r.pick([1, 2, 3, 4, 5, 6, 8]), q = r.pick([1, 1, 2, 3, 4, 5]), x: Rule = { f: r.pick(['sin', 'cos'] as const), a: signed(r, 1, 6, 0.3), p, q, k: r.pick([0, 0, signed(r, 1, 9)]) }; return frac(p, q).q !== BigInt(q) || p === q ? null : { q: `What is the period of ${m(`y = ${rule(x)}`)}, in terms of π?`, v: { ...x }, ...inPi(piOf(long(x))) } }),
      steps: (v) => ['Only what multiplies x changes how long a wave is.', ...longSteps(v)],
      slips: (v): Wrong[] => [[piOf(frac(2 * v.p, v.q)), 'That multiplies. A bigger number beside x makes the wave shorter, so divide.'], [piOf(half(ruleOf(v))), 'Start from 2π, once around the circle, not from π.'], ...(Math.abs(v.a) > 1 ? [[piOf(frac(2, Math.abs(v.a))), `The ${Math.abs(v.a)} in front makes it taller, not longer.`] as Wrong] : [])],
    },
    {
      kind: 'highest and lowest', at: [0, 4, 0], apart: true,
      make: (r) => { const s = r.pick(SCALES), x: Rule = { f: r.pick(['sin', 'cos'] as const), a: signed(r, 2, 9), p: s.p, q: s.q, k: signed(r, 1, 12) }, up = flag(r.bool()); return { q: `What is the ${up ? 'greatest' : 'least'} value of ${m(`y = ${rule(x)}`)}?`, v: { ...x, up }, num: up ? top(x) : low(x) } },
      steps: (v) => [`A ${NAME[fOf(v)]} only goes from −1 to 1.`, `Times ${N(v.a)}, that’s from ${N(-Math.abs(v.a))} to ${Math.abs(v.a)}.${v.a < 0 ? ' The minus flips it over, and the ends stay the same.' : ''}`, `Then ${v.k < 0 ? `take away ${-v.k}` : `add ${v.k}`}. The ${v.up ? 'greatest' : 'least'} is ${N(v.up ? Math.abs(v.a) : -Math.abs(v.a))} ${v.k < 0 ? '−' : '+'} ${Math.abs(v.k)} = ${N(v.up ? top(v) : low(v))}`],
      slips: (v): Wrong[] => [[v.up ? low(v) : top(v), `That’s the ${v.up ? 'least' : 'greatest'}.${v.a < 0 ? ' A minus in front flips the wave, but it still goes just as far both ways.' : ''}`], [v.up ? Math.abs(v.a) : -Math.abs(v.a), `The ${N(v.k)} at the end moves the whole wave.`], ...(v.p > 1 ? [[v.a * v.p + v.k, 'What multiplies x changes how long the wave is, not how tall.'] as Wrong] : []), [v.k, 'That’s the middle of the wave.']],
    },
    {
      kind: 'write its rule', at: [0, 5, 0],
      make: (r) => until(() => { const s = scale(r), up = r.pick([1, 1, 2, 5]), x: Rule = { f: r.pick(['sin', 'cos'] as const), a: up * r.int(1, 3), p: s.p, q: s.q, k: 0 }; return s.p === s.q ? null : { q: 'What equation, starting with y =, has this graph?', v: { ...x, pi: s.pi }, fig: graph(x, s.pi, WIDE, up), text: `y = ${rule(x)}`, form: 'wave', letters: 'xyπ∿' } }),
      steps: (v) => writeSteps(v), slips: (v) => writeSlips(v),
    },
    {
      kind: 'a moved one', at: [0, 0, 5],
      make: (r) => until(() => { const s = r.pick(SCALES.filter((x) => x.q === 1)), x: Rule = { f: r.pick(['sin', 'cos'] as const), a: signed(r, 1, 3), p: s.p, q: s.q, k: signed(r, 1, 3) }; return fits(x) ? { q: 'What equation, starting with y =, has this graph?', v: { ...x, pi: s.pi }, fig: graph(x, s.pi, WIDE), text: `y = ${rule(x)}`, form: 'wave', letters: 'xyπ∿' } : null }),
      steps: (v) => writeSteps(v), slips: (v) => writeSlips(v),
    },
    {
      kind: 'where the first top is', at: [0, 0, 4], apart: true,
      make: (r) => until(() => {
        const f = r.pick(['sin', 'cos'] as const), a = r.int(1, 6), p = r.pick([1, 1, 2]), q = r.pick([2, 3, 4, 6]), left = r.bool(0.4), h = frac(left ? -1 : 1, q)
        // The first top above 0: a quarter of a wave past where a sine starts, or right where a cosine does.
        const wave_ = 2 / p, start = Number(h.p) / Number(h.q) + (f === 'sin' ? wave_ / 4 : 0), n = Math.round((((start % wave_) + wave_) % wave_) * 24), first = frac(n || 48 / p, 24)
        return n === 0 ? null : { q: `What is the smallest x above 0 where ${m(`y = ${front(a)}${f}(${p === 1 ? '' : p}${p === 1 ? '' : '('}x ${left ? '+' : '−'} π/${q}${p === 1 ? '' : ')'})`)} is as high as it goes${PI_}?`, v: { f, a, p, q, left: flag(left), n: Number(first.p), d: Number(first.q) }, ...inPi(piOf(first)) }
      }),
      steps(v) { const sine = fOf(v) === 'sin', len = frac(2, v.p), base = sine ? frac(1, 2 * v.p) : frac(0), move = frac(v.left ? -1 : 1, v.q), one = frac(base.p * move.q + move.p * base.q, base.q * move.q), done = frac(v.n, v.d); return [sine ? `Without the move, a sine is highest a quarter of a wave past 0. A wave here is ${m(piOf(len))}, so that’s at ${m(piOf(base))}.` : `Without the move, a cosine is highest at 0. A wave here is ${m(piOf(len))}.`, `${m(`x ${v.left ? '+' : '−'} π/${v.q}`)} moves the graph ${v.left ? 'left' : 'right'} by ${m(`π/${v.q}`)}. The top goes to ${m(piOf(one))}.`, one.p > 0n ? `That’s the first one above 0: ${m(piOf(done))}` : `That’s not above 0, so go one wave on: ${m(`${piOf(one)} + ${piOf(len)} = ${piOf(done)}`)}`] },
      slips(v) { const len = 48 / v.p, at_ = (x: number) => piOf(frac((((x % len) + len) % len) || len, 24)), sine = fOf(v) === 'sin', q = 24 / v.q, base = sine ? len / 4 : 0; return [[at_(base - (v.left ? -q : q)), `That moves it the wrong way. ${m(`x ${v.left ? '+' : '−'} π/${v.q}`)} moves the graph ${v.left ? 'left' : 'right'}.`], [at_(base), 'That’s before the graph is moved.'], [at_(base + (v.left ? -q : q) + len / 2), 'That’s where it’s lowest.']] },
    },
    {
      kind: 'pick the graph', at: [0, 0, 5],
      make: (r) => until(() => {
        const f = r.pick(['sin', 'cos'] as const), [mine, other, pi] = r.pick(LENGTHS), x: Rule = { f, a: signed(r, 1, 3, 0.35), p: mine[0], q: mine[1], k: r.pick([0, 0, 1, -1]) }
        if (!fits(x) || (Math.abs(x.a) === 1 && !x.k && x.p === x.q)) return null
        const g = (y: Rule) => graph(y, pi, WIDE), right = g(x)
        const wrong: [Rule, string][] = [[{ ...x, p: other[0], q: other[1] }, `One wave is too ${x.p / x.q > other[0] / other[1] ? 'long' : 'short'} there. It should be ${m(piOf(long(x)))}.`], [{ ...x, a: -x.a }, 'That one is upside down.'], [{ ...x, f: f === 'sin' ? 'cos' : 'sin' }, `That one is a ${f === 'sin' ? 'cosine: it starts at a top or a bottom' : 'sine: it starts from the middle'}.`], [{ ...x, a: Math.sign(x.a) * (Math.abs(x.a) > 1 ? 1 : 3), k: 0 }, `It should go ${Math.abs(x.a)} above and below its middle.`], [{ ...x, k: x.k ? -x.k : 1 }, x.k ? 'Its middle is on the wrong side of the x-axis.' : 'Its middle should be on the x-axis.']]
        const good = wrong.filter(([y]) => fits(y) && lookOf(g(y)) !== lookOf(right) && !(y.p === x.p && y.q === x.q && y.a === x.a && y.k === x.k && y.f === x.f)), three = good.slice(0, 1).concat(r.shuffle(good.slice(1))).slice(0, 3)
        return three.length < 3 ? null : { q: `Which is the graph of ${m(`y = ${rule(x)}`)}?`, v: { ...x }, right: { graph: right, why: `Right. Its middle is at ${N(x.k)}, it goes ${Math.abs(x.a)} above and below that, and one wave is ${m(piOf(long(x)))} long.` }, wrong: three.map(([y, why]) => ({ graph: g(y), why })) }
      }),
      steps: (v, p) => [`The middle is at ${N(v.k)}, and it goes ${Math.abs(v.a)} above and below that: up to ${N(top(v))} and down to ${N(low(v))}.`, `One wave is ${m(piOf(long(ruleOf(v))))} long.`, `At x = 0, a ${fOf(v) === 'sin' ? `sine is at its middle, going up.${v.a < 0 ? ' The minus flips this one, so it goes down.' : ''}` : `cosine is at its top.${v.a < 0 ? ' The minus flips this one, so it starts at its bottom.' : ''}`}`, `So it’s ${choice(p)}`],
    },
  ])
const PI_ = ', in terms of π'
function writeSteps(v: Vals): string[] {
  const x = ruleOf(v), sine = x.f === 'sin', b = N(frac(v.p, v.q))
  return [
    `It goes from ${N(low(v))} up to ${N(top(v))}. So its middle is at ${N(v.k)}, and it goes ${Math.abs(v.a)} each way from there.`,
    `One wave is ${m(piOf(long(x)))} long. The number beside x is ${m('2π')} divided by that: ${m(b)}${b === '1' ? ', which isn’t written' : ''}.`,
    `At x = 0 it’s ${sine ? `at its middle and going ${v.a > 0 ? 'up, as a sine does' : 'down, so it’s a sine flipped over'}` : `at its ${v.a > 0 ? 'top, as a cosine is' : 'lowest, so it’s a cosine flipped over'}`}: ${m(`y = ${rule(x)}`)}`,
  ]
}
function writeSlips(v: Vals): Wrong[] {
  const x = ruleOf(v), y = (o: Partial<Rule>) => `y = ${rule({ ...x, ...o })}`
  return [
    [y({ f: x.f === 'sin' ? 'cos' : 'sin' }), x.f === 'sin' ? 'A cosine starts at a top or a bottom. This starts at the middle.' : 'A sine starts at the middle. This starts at a top or a bottom.'],
    ...(v.p !== v.q ? [[y({ p: v.q, q: v.p }), 'That’s upside down: a longer wave has a smaller number beside x.'] as Wrong, [y({ p: 1, q: 1 }), `One wave isn’t ${m('2π')} long here, so x is multiplied by something.`] as Wrong] : []),
    [y({ a: -x.a }), 'That one is upside down.'], ...(v.k ? [[y({ k: 0 }), 'Its middle isn’t on the x-axis.'] as Wrong, [y({ a: top(v), k: 0 }), 'Count from its middle, not from 0.'] as Wrong] : [[y({ a: 2 * x.a }), 'That’s from the bottom to the top. Count from the middle.'] as Wrong]),
  ]
}

// ---------- 21.05 Tangent and reciprocal graphs ----------

/** Eight squares to a turn, so that a tangent goes through a grid point halfway to its break. */
const ROOMY = [{ p: 1, q: 1, pi: 4 }, { p: 1, q: 2, pi: 2 }, { p: 2, q: 1, pi: 8 }] as const

type Other = 'tan' | 'cot' | 'sec' | 'csc'
const OTHERS = ['tan', 'cot', 'sec', 'csc'] as const
/** What's on the bottom of each, and where that's first 0 above 0, in quarter turns. */
const UNDER: Readonly<Record<Other, readonly ['sin' | 'cos', string]>> = { tan: ['cos', 'sine over cosine'], cot: ['sin', 'cosine over sine'], sec: ['cos', '1 over cosine'], csc: ['sin', '1 over sine'] }
const first = (f: Other, p: number, q: number): Frac => (UNDER[f][0] === 'cos' ? frac(q, 2 * p) : frac(q, p))
/** Which way a secant's or cosecant's first cup opens. */
const cup = (f: Other, a: number): string => `${f === 'sec' ? 'At x = 0 a cosine is positive' : 'Just past x = 0 a sine is positive'}, and the cup there opens ${a > 0 ? 'up' : 'down'}.`
const flat = (f: Other) => f === 'tan' || f === 'cot'
const S2105 = skill('ma.s21.05', 'Working with tangent, and with 1 over sine, cosine and tangent.',
  'Secant is `1/(cos x)` and cosecant is `1/(sin x)`. Cotangent is `(cos x)/(sin x)`, which is tangent upside down. Where the bottom is 0, there’s no value. The graph shoots up or down beside an upright line there. Tangent and cotangent repeat every `π`. Secant and cosecant repeat every `2π`, and never go between −1 and 1.', [
    {
      kind: 'one over', at: [5, 0, 0],
      make(r) { const f = r.pick(['sec', 'csc', 'cot'] as const), deg = r.pick(FIRST), u = flag(r.bool()); return { q: `What is the exact value of ${m(at(f, deg, u))}?`, v: { f, deg, u }, ...exactly(said(f, deg)) } },
      steps(v) { const f = fOf(v), g = FLIP[f]; return [`${Say(NAME[f])} is 1 over ${NAME[g]}, and ${m(`${at(g, v.deg, v.u)} = ${said(g, v.deg)}`)}.`, `Turn that upside down: ${m(overText(g, v.deg))}${said(f, v.deg) === overText(g, v.deg) ? '' : `, which is ${m(said(f, v.deg))}`}`] },
      slips: (v) => overSlips(fOf(v), v.deg),
    },
    {
      kind: 'where it breaks', at: [5, 0, 0], apart: true,
      make: (r) => until(() => { const f = r.pick(OTHERS), p = r.pick([1, 2, 3, 4]), q = r.pick([1, 1, 2, 3]); return frac(p, q).q !== BigInt(q) || (p > 1 && q > 1) ? null : { q: `What is the smallest x above 0 where ${m(`y = ${rule({ f, a: 1, p, q, k: 0 })}`)} has no value${PI_}?`, v: { f, p, q, a: 1, k: 0 }, ...inPi(piOf(first(f, p, q))) } }),
      steps(v) { const f = word(v, 'f') as Other, [u] = UNDER[f], one = u === 'cos' ? 'π/2' : 'π'; return [`${Say(NAME[f])} is ${UNDER[f][1]}. It has no value where the ${NAME[u]} is 0.`, `The first time ${NAME[u]} is 0, above 0, is at ${m(one)}.`, v.p === 1 && v.q === 1 ? `So that’s where it breaks: ${m(one)}` : `So ${m(inside(v.p, v.q))} has to be ${m(one)}. ${v.q > 1 ? `Multiply by ${v.q}` : `Divide by ${v.p}`}: ${m(piOf(first(f, v.p, v.q)))}`] },
      slips(v) { const f = word(v, 'f') as Other, [u] = UNDER[f], other = first(u === 'cos' ? 'cot' : 'tan', v.p, v.q), base = u === 'cos' ? frac(1, 2) : frac(1); return [[piOf(other), `There the ${NAME[u === 'cos' ? 'sin' : 'cos']} is 0. It’s the ${NAME[u]} that’s on the bottom.`], ...(v.p === v.q ? [] : [[piOf(frac(base.p * BigInt(v.p), base.q * BigInt(v.q))), `It’s ${m(inside(v.p, v.q))} that has to be ${m(piOf(base))}, so undo what’s done to x.`] as Wrong, [piOf(base), `That’s for plain x. Here it’s ${m(inside(v.p, v.q))}.`] as Wrong]), ['0', 'It has to be above 0.']] },
    },
    {
      kind: 'around the circle', at: [0, 5, 0],
      make(r) { const f = r.pick(['sec', 'csc', 'cot'] as const), deg = r.pick([...SLANTED, ...SLANTED, ...STRAIGHT, ...STRAIGHT]), u = flag(r.bool(0.6)); return { q: `Give the exact value of ${m(at(f, deg, u))}. If it has none, say undefined.`, v: { f, deg, u }, ...exactly(said(f, deg)) } },
      steps(v) {
        const f = fOf(v), g = FLIP[f], none = value(f, v.deg) === null
        if (f === 'cot') { const s = said('sin', v.deg), c = said('cos', v.deg); return [`Cotangent is cosine over sine. ${m(`${at('cos', v.deg, v.u)} = ${c}`)} and ${m(`${at('sin', v.deg, v.u)} = ${s}`)}.`, ...(none ? ['The bottom is 0, and nothing can be divided by 0.', 'So it is undefined'] : [`Divide: ${m(said(f, v.deg))}`])] }
        return [`${Say(NAME[f])} is 1 over ${NAME[g]}, and ${m(`${at(g, v.deg, v.u)} = ${said(g, v.deg)}`)}.`, ...(none ? ['Nothing can be divided by 0.', 'So it is undefined'] : [`Turn that upside down: ${m(overText(g, v.deg))}${said(f, v.deg) === overText(g, v.deg) ? '' : `, which is ${m(said(f, v.deg))}`}`])]
      },
      slips: (v) => overSlips(fOf(v), v.deg),
    },
    {
      kind: 'its period', at: [0, 5, 0], apart: true,
      make: (r) => until(() => { const f = r.pick(OTHERS), p = r.pick([1, 1, 2, 3, 4, 5, 6]), q = r.pick([1, 1, 2, 3, 4]), a = r.pick([1, 1, 2, 3, 5]), k = r.pick([0, 0, 1, -2, 4]); return frac(p, q).q !== BigInt(q) || p === q ? null : { q: `What is the period of ${m(`y = ${rule({ f, a, p, q, k })}`)}${PI_}?`, v: { f, a, p, q, k }, ...inPi(piOf(flat(f) ? frac(q, p) : frac(2 * q, p))) } }),
      steps: (v) => [flat(word(v, 'f') as Other) ? `${Say(NAME[fOf(v)])} is the same on opposite sides of the circle, so it repeats after half a turn: every ${m('π')}.` : `${Say(NAME[fOf(v)])} is 1 over ${NAME[FLIP[fOf(v)]]}, so it repeats when that does: every ${m('2π')}.`, ...longSteps(v, flat(word(v, 'f') as Other) ? 'π' : '2π')],
      slips(v) { const f = word(v, 'f') as Other, n = flat(f) ? 1 : 2; return [[piOf(frac((3 - n) * v.q, v.p)), flat(f) ? `That starts from ${m('2π')}. ${Say(NAME[f])} repeats twice as often.` : `That starts from ${m('π')}, which is for tangent and cotangent.`], [piOf(frac(n * v.p, v.q)), 'That multiplies. A bigger number beside x makes it repeat sooner, so divide.']] },
    },
    {
      kind: 'the gap', at: [0, 0, 5], told: true,
      make(r) { const f = r.pick(['sec', 'csc'] as const), a = signed(r, 1, 6, 0.3), k = r.pick([0, signed(r, 1, 7), signed(r, 1, 7)]), p = r.pick([1, 1, 2, 3]); return { q: `The graph of ${m(`y = ${rule({ f, a, p, q: 1, k })}`)} never goes between two heights. Which y are between them, as an inequality?`, v: { f, a, p, q: 1, k }, text: `${N(k - Math.abs(a))} < y < ${N(k + Math.abs(a))}`, form: 'between', letters: 'y' } },
      steps: (v) => { const g = FLIP[fOf(v)], A = Math.abs(v.a); return [`A ${NAME[g]} is never bigger than 1 in size. So 1 over it is never smaller than 1 in size: it skips everything between −1 and 1.`, `Times ${N(v.a)}, it skips from ${N(-A)} to ${A}.`, ...(v.k ? [`${v.k > 0 ? 'Adding' : 'Taking away'} ${Math.abs(v.k)} moves both ends: ${m(`${N(v.k - A)} < y < ${N(v.k + A)}`)}`] : [`Nothing is added, so that’s it: ${m(`${N(-A)} < y < ${A}`)}`])] },
      slips: (v): Wrong[] => { const A = Math.abs(v.a); return [...(v.k ? [[`${N(-A)} < y < ${A}`, `The ${N(v.k)} at the end moves the whole graph.`] as Wrong, [`${N(v.k - 1)} < y < ${N(v.k + 1)}`, `The ${N(v.a)} in front makes the gap bigger.`] as Wrong] : []), ...(A > 1 ? [['−1 < y < 1', 'That’s before anything is done to it.'] as Wrong] : [])] },
    },
    {
      kind: 'pick the graph', at: [0, 0, 5],
      make: (r) => until(() => {
        const f = r.pick(OTHERS), s = r.pick(ROOMY), x: Rule = { f, a: signed(r, 1, 3, 0.35), p: s.p, q: s.q, k: 0 }, box = { x: [0, 8] as [number, number], y: [-4, 4] as [number, number] }, g = (y: Rule) => graph(y, s.pi, box)
        const kin: Readonly<Record<Other, Other>> = { tan: 'cot', cot: 'tan', sec: 'csc', csc: 'sec' }, cups: Other = flat(f) ? (f === 'tan' ? 'sec' : 'csc') : f === 'sec' ? 'tan' : 'cot'
        const wrong: [Rule, string][] = [[{ ...x, f: kin[f] }, `It breaks where ${NAME[UNDER[kin[f]][0]]} is 0. ${Say(NAME[f])} breaks where ${NAME[UNDER[f][0]]} is 0.`], [{ ...x, a: -x.a }, 'That one is upside down.'], [{ ...x, f: cups }, flat(f) ? `Cups that open up and down are 1 over a wave. ${Say(NAME[f])} goes the same way in every piece.` : `Pieces that all go the same way are a ${NAME[cups]}. 1 over a wave makes cups.`]]
        return { q: `Which is the graph of ${m(`y = ${rule(x)}`)}?`, v: { ...x, pi: s.pi }, right: { graph: g(x), why: `Right. It breaks where ${m(inside(x.p, x.q))} makes the ${NAME[UNDER[f][0]]} 0.` }, wrong: wrong.map(([y, why]) => ({ graph: g(y), why })) }
      }),
      steps(v, p) { const f = word(v, 'f') as Other; return [`${Say(NAME[f])} is ${UNDER[f][1]}, so it breaks wherever that ${NAME[UNDER[f][0]]} is 0. The first is at ${m(piOf(first(f, v.p, v.q)))}${UNDER[f][0] === 'sin' ? ', and there’s one at 0 too' : ''}.`, flat(f) ? `${f === 'tan' ? 'A tangent rises' : 'A cotangent falls'} from left to right in every piece.${v.a < 0 ? ' The minus turns that around.' : ''}` : `It makes cups that turn at ${Math.abs(v.a)} and ${N(-Math.abs(v.a))}. ${cup(f, v.a)}`, `The one that does both is ${choice(p)}`] },
    },
    {
      kind: 'pick the rule', at: [0, 0, 5],
      make: (r) => until(() => {
        const f = r.pick(OTHERS), s = r.pick(ROOMY), x: Rule = { f, a: signed(r, 1, 3, 0.35), p: s.p, q: s.q, k: r.pick([0, 0, 1, -1]) }
        if (!fits(x, 3)) return null
        const swap: Readonly<Record<Other, Other>> = { tan: 'cot', cot: 'tan', sec: 'csc', csc: 'sec' }, wide = x.p === 1 && x.q === 1 ? { p: 2, q: 1 } : { p: x.q, q: x.p }
        const wrong: [Rule, string][] = [[{ ...x, f: swap[f] }, `That one breaks where ${NAME[UNDER[swap[f]][0]]} is 0, so its dashed lines are in other places.`], [{ ...x, ...wide }, `Its dashed lines would be ${wide.p / wide.q > x.p / x.q ? 'closer together' : 'farther apart'}.`], [{ ...x, a: -x.a }, 'That one is upside down.']]
        return { q: 'Which equation has this graph?', v: { ...x, pi: s.pi }, fig: graph(x, s.pi, WIDE), right: { text: m(`y = ${rule(x)}`), why: 'Right. It breaks in the right places, and turns the right way.' }, wrong: texts(wrong.map(([y, why]) => [m(`y = ${rule(y)}`), why] as const)) }
      }),
      steps(v, p) { const f = word(v, 'f') as Other; return [flat(f) ? `Every piece goes the same way, so it’s a tangent or a cotangent.` : 'It’s made of cups, so it’s a secant or a cosecant.', `${UNDER[f][0] === 'sin' ? 'It breaks at 0, where the sine is 0.' : 'It doesn’t break at 0. It breaks where the cosine is 0.'} So it’s a ${NAME[f]}.`, flat(f) ? `A ${NAME[f]} ${f === 'tan' ? 'rises' : 'falls'} from left to right. This one ${v.a > 0 ? 'does too, so there’s no minus' : 'does the opposite, so there’s a minus'} in front.` : `${cup(f, v.a)} So there’s ${v.a > 0 ? 'no' : 'a'} minus in front.`, `The first break above 0 is at ${m(piOf(first(f, v.p, v.q)))}, where ${m(inside(v.p, v.q))} is ${m(UNDER[f][0] === 'sin' ? 'π' : 'π/2')}. So it’s ${choice(p)}`] },
    },
  ])
const FLIP: Readonly<Record<Fn, Fn>> = { sin: 'csc', csc: 'sin', cos: 'sec', sec: 'cos', tan: 'cot', cot: 'tan' }
/** An exact value turned upside down, before it's tidied: "2/√3". */
function overText(g: Fn, deg: number): string {
  const v = value(g, deg)!, [f, r] = v, neg = f.p < 0n, p = neg ? -f.p : f.p, bottom = r === 1 ? `${p}` : `${p === 1n ? '' : p}√${r}`
  return `${neg ? '−' : ''}${bottom === '1' ? f.q : `${f.q}/${bottom.includes('√') && p !== 1n ? `(${bottom})` : bottom}`}`
}
function overSlips(f: Fn, deg: number): Wrong[] {
  const g = FLIP[f], v = value(f, deg), w = value(g, deg), other: Fn = f === 'sec' ? 'csc' : f === 'csc' ? 'sec' : 'tan', o = value(other, deg)
  return [
    ...(w && w[0].p !== 0n ? [[text(w), `That’s the ${NAME[g]}. Turn it upside down.`] as Wrong] : []), ...(f === 'cot' && !w ? [['undefined', 'The tangent has no value there. But cotangent is cosine over sine, and that’s 0 over 1.'] as Wrong] : []), ...(o && f !== 'cot' ? [[text(o), `That’s the ${NAME[other]}. ${Say(NAME[f])} is 1 over ${NAME[g]}, even though their first letters don’t match.`] as Wrong] : []),
    ...(v && v[0].p !== 0n ? [[text([frac(-v[0].p, v[0].q), v[1]]), 'Turning a number upside down keeps its sign.'] as Wrong] : [['0', '1 over 0 isn’t 0. It has no value.'] as Wrong]),
  ]
}

export const GRAPH_TRIG: Readonly<Record<string, FullMaker>> = { 'ma.s21.04': S2104, 'ma.s21.05': S2105 }
