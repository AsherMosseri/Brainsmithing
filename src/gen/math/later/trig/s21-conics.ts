// Strand 21: paths told by a time, and the curves with squares in them: ovals,
// hyperbolas, and telling all four kinds apart from an equation.

import { surd } from '../geo/kit.ts'
import { choice, exactly, frac, gcd, m, N, neg, pt, signed, skill, sum, until, type FullMaker, type R, type Wrong } from './kit.ts'
import type { Conic, Grid } from '../../../../diagram/types.ts'

const PAIR = { form: 'pair', letters: 'xy' } as const, CURVE = { form: 'curve', letters: 'xy' } as const
/** "x − 3", "y + 2", "x". */
const off = (v: string, h: number): string => (h ? `${v} ${h > 0 ? '−' : '+'} ${Math.abs(h)}` : v)
/** "(x − 3)^2", "y^2". */
const sq = (v: string, h: number): string => (h ? `(${off(v, h)})^2` : `${v}^2`)
/** One square over its number: "((x − 3)^2)/25". */
const over = (v: string, h: number, d: number): string => (d === 1 ? sq(v, h) : `(${sq(v, h)})/${d}`)
const line = (a: number, b: number, v = 't'): string => sum([[a, v], [b, '']])

// ---------- 21.19 Parametric equations ----------

const MEET: readonly ((a: string, b: string, c: string, d: string) => string)[] = [
  (a, b, c, d) => `Two drones fly over a field. After t seconds, one is at ${m(`x = ${a}`)}, ${m(`y = ${b}`)}. The other is at ${m(`x = ${c}`)}, ${m(`y = ${d}`)}. After how many seconds are they in the same place?`,
  (a, b, c, d) => `Two dots move on a screen. After t seconds, one is at ${m(`x = ${a}`)}, ${m(`y = ${b}`)}. The other is at ${m(`x = ${c}`)}, ${m(`y = ${d}`)}. After how many seconds do they meet?`,
  (a, b, c, d) => `Two robots roll across a mat. After t seconds, one is at ${m(`x = ${a}`)}, ${m(`y = ${b}`)}. The other is at ${m(`x = ${c}`)}, ${m(`y = ${d}`)}. After how many seconds do they bump?`,
]
/** Where a trip around an oval starts, and which way it goes. */
const STARTS = ['on the right', 'at the top', 'on the left', 'at the bottom'] as const
const WHIRL = STARTS.flatMap((s) => ['counterclockwise', 'clockwise'].map((w) => `Starts ${s}, goes ${w}`))
/** x and y as a sine or cosine with a sign, from the start (0 to 3 quarter turns) and the way. */
function going(start: number, back: boolean, a: number, b: number): [string, string] {
  const put = (k: number, f: string) => `${k < 0 ? '−' : ''}${Math.abs(k) === 1 ? '' : Math.abs(k)}${Math.abs(k) === 1 ? '' : ' '}${f} t`, w = back ? -1 : 1
  return start % 2 === 0 ? [put(start ? -a : a, 'cos'), put((start ? -b : b) * w, 'sin')] : [put((start === 1 ? -a : a) * w, 'sin'), put(start === 1 ? b : -b, 'cos')]
}
const S2119 = skill('ma.s21.19',
  'Following something that moves, with one rule for x and one for y.',
  'Both x and y go by a third number, t, often the time. Put in a t, and you get a point. To see the path’s own equation, get rid of t. Solve one rule for it, and put that into the other. With a sine and a cosine, use `sin^2 t + cos^2 t = 1`.', [
    {
      kind: 'where it is', at: [5, 0, 0], told: true, apart: true,
      make: (r) => { const a = signed(r, 1, 5, 0.3), b = signed(r, 1, 9, 0.5), c = signed(r, 1, 3, 0.4), d = signed(r, 1, 9, 0.5), t = r.int(1, 5), two = r.bool(0.6); return { q: `A dot moves so that ${m(`x = ${line(a, b)}`)} and ${m(`y = ${two ? sum([[c, 't^2'], [d, '']]) : line(c, d)}`)}. What point (x, y) is it at when t is ${t}?`, v: { a, b, c, d, t, two: Number(two) }, text: pt(a * t + b, c * (two ? t * t : t) + d), ...PAIR } },
      steps: ({ a, b, c, d, t, two }) => { const u = two ? t * t : t; return [`Put ${t} in for t in both rules.`, `For x: ${m(`${times(a, t)} ${plus(b)} = ${N(a * t + b)}`)}.`, `For y: ${m(`${two ? `${c === 1 ? '' : c === -1 ? '−' : `${N(c)} · `}${t}^2` : times(c, t)} ${plus(d)} = ${N(c * u + d)}`)}.`, `So it’s at ${m(pt(a * t + b, c * u + d))}`] },
      slips: ({ a, b, c, d, t, two }): Wrong[] => { const u = two ? t * t : t, x = a * t + b, y = c * u + d; return [[pt(y, x), 'The first rule gives x, and x comes first.'], ...(two && t !== 2 && t !== 1 ? [[pt(x, c * 2 * t + d), `Square the ${t}. That isn’t doubling it.`] as Wrong] : []), ...(two && Math.abs(c) > 1 ? [[pt(x, (c * t) ** 2 + d), 'Only t is squared, not the number in front.'] as Wrong] : []), [pt(a * t - b, c * u - d), 'Check the signs of the plain numbers.']] },
    },
    {
      kind: 'when it gets there', at: [4, 0, 0], told: true, apart: true,
      make: (r) => { const a = signed(r, 1, 5, 0.3), b = signed(r, 1, 9, 0.5), c = signed(r, 1, 5, 0.4), d = signed(r, 1, 9, 0.5), t = r.int(1, 9); return { q: `A dot moves so that ${m(`x = ${line(a, b)}`)} and ${m(`y = ${line(c, d)}`)}. At what t is it at ${m(pt(a * t + b, c * t + d))}?`, v: { a, b, c, d, t }, num: t } },
      steps: ({ a, b, c, d, t }) => [`Use the rule for x: ${m(line(a, b))} has to be ${N(a * t + b)}.`, `So ${m(line(a, 0))} is ${m(`${N(a * t + b)} − ${neg(b)} = ${N(a * t)}`)}. That gives t. Then check that it fits the rule for y.`, `${m(`${times(c, t)} ${plus(d)} = ${N(c * t + d)}`)}, and that fits. So t is ${t}`],
      slips: ({ a, b, c, d, t }): Wrong[] => [[a * t + b, 'That’s x. Find the t that gives it.'], [c * t + d, 'That’s y. Find the t that gives it.'], ...((a * t + 2 * b) % a === 0 ? [[(a * t + 2 * b) / a, 'Check the sign when you move the plain number over.'] as Wrong] : []), [a * t, `Divide by ${N(a)} too.`]],
    },
    {
      kind: 'without t', at: [0, 6, 0], told: true, apart: true,
      make: (r) => until(() => { const h = signed(r, 1, 6, 0.5), a = signed(r, 1, 4, 0.4), b = signed(r, 0, 8, 0.5), two = r.bool(); return { q: `A dot moves so that ${m(`x = ${line(1, h)}`)} and ${m(`y = ${two ? sum([[a, 't^2'], [b, '']]) : line(a, b)}`)}. What equation in x and y does its path have?`, v: { h, a, b, two: Number(two) }, text: path(h, a, b, two), ...CURVE } }),
      steps: ({ h, a, b, two }) => [`Solve the first rule for t: ${m(`t = ${off('x', h)}`)}.`, `Put that in for t in the other one: ${m(`y = ${a === 1 ? '' : a === -1 ? '−' : N(a)}(${off('x', h)})${two ? '^2' : ''}${b ? ` ${plus(b)}` : ''}`)}.`, two || Math.abs(a) === 1 && a > 0 && !b ? `So it’s ${m(path(h, a, b, !!two))}` : `Multiply it out: ${m(path(h, a, b, !!two))}`],
      slips: ({ h, a, b, two }): Wrong[] => [[path(-h, a, b, !!two), `Check the sign: ${m(`t = ${off('x', h)}`)}.`], [path(0, a, b, !!two), `That puts x in for t. But t is ${m(off('x', h))}.`], ...(two ? [[path(h, a, b, false), 'The t is squared there.'] as Wrong] : [[`y = ${sum([[a, 'x'], [b - h, '']])}`, `The ${N(a)} multiplies all of ${m(off('x', h))}.`] as Wrong])],
    },
    {
      kind: 'crossing an axis', at: [0, 4, 0], told: true, apart: true,
      make: (r) => until(() => { const a = signed(r, 1, 4, 0.4), t = r.int(1, 6), c = signed(r, 1, 5, 0.4), d = signed(r, 1, 9, 0.5), up = r.bool(), p = line(a, -a * t), q = line(c, d); return c * t + d === 0 ? null : { q: `A dot moves so that ${m(`x = ${up ? p : q}`)} and ${m(`y = ${up ? q : p}`)}. At what point does it cross the ${up ? 'y' : 'x'}-axis?`, v: { a, t, c, d, up: Number(up) }, text: up ? pt(0, c * t + d) : pt(c * t + d, 0), ...PAIR } }),
      steps: ({ a, t, c, d, up }) => [`On the ${up ? 'y' : 'x'}-axis, ${up ? 'x' : 'y'} is 0. So ${m(line(a, -a * t))} has to be 0.`, `That happens when t is ${t}.`, `Put ${t} in the other rule: ${m(`${times(c, t)} ${plus(d)} = ${N(c * t + d)}`)}.`, `So it’s at ${m(up ? pt(0, c * t + d) : pt(c * t + d, 0))}`],
      slips: ({ a, t, c, d, up }): Wrong[] => [[up ? pt(c * t + d, 0) : pt(0, c * t + d), `On the ${up ? 'y' : 'x'}-axis, it’s ${up ? 'x' : 'y'} that’s 0.`], [up ? pt(0, d) : pt(d, 0), 'That’s for t = 0. Find the t where it’s on the axis.'], [up ? pt(-a * t, d) : pt(d, -a * t), 'That’s where it is at t = 0.'], [up ? pt(0, t) : pt(t, 0), 'That’s t. Put it in the other rule.']],
    },
    {
      kind: 'around a circle or an oval', at: [0, 0, 5], told: true, apart: true,
      make: (r) => until(() => { const a = r.int(2, 7), b = r.bool(0.45) ? a : r.int(2, 7), h = a === b ? signed(r, 0, 5, 0.5) : 0, k = a === b ? signed(r, 0, 5, 0.5) : 0, swap = r.bool(0.4), f = (c: number, n: number, g: string) => `${c ? `${N(c)} + ` : ''}${n} ${g} t`; return { q: `A dot moves so that ${m(`x = ${f(h, a, swap ? 'sin' : 'cos')}`)} and ${m(`y = ${f(k, b, swap ? 'cos' : 'sin')}`)}. What equation in x and y does its path have?`, v: { a, b, h, k, swap: Number(swap) }, text: a === b ? `${sq('x', h)} + ${sq('y', k)} = ${a * a}` : `${over('x', 0, a * a)} + ${over('y', 0, b * b)} = 1`, ...CURVE } }),
      steps: ({ a, b, h, k, swap }) => { const [f, g] = swap ? ['sin', 'cos'] : ['cos', 'sin']; return [`Get the two alone. ${m(`${f} t`)} is ${m(`${h ? `(${off('x', h)})` : 'x'}/${a}`)}, and ${m(`${g} t`)} is ${m(`${k ? `(${off('y', k)})` : 'y'}/${b}`)}.`, 'Their squares add to 1.', a === b ? `Multiply by ${a * a} to clear the bottoms: ${m(`${sq('x', h)} + ${sq('y', k)} = ${a * a}`)}` : `So it’s ${m(`${over('x', 0, a * a)} + ${over('y', 0, b * b)} = 1`)}`] },
      slips: ({ a, b, h, k }): Wrong[] => (a === b ? [[`${sq('x', h)} + ${sq('y', k)} = ${a}`, `Square the ${a} too.`], ...(h || k ? [[`${sq('x', -h)} + ${sq('y', -k)} = ${a * a}`, 'Check the signs: the plain numbers move to the other side.'] as Wrong, [`x^2 + y^2 = ${a * a}`, 'The plain numbers move the center.'] as Wrong] : [])] : [[`x^2 + y^2 = ${a * b}`, 'The two numbers are different, so it isn’t a circle.'], [`${over('x', 0, b * b)} + ${over('y', 0, a * a)} = 1`, `The ${a} goes with x.`], [`${over('x', 0, a)} + ${over('y', 0, b)} = 1`, 'Square the numbers too.']]),
    },
    {
      kind: 'which way it goes', at: [0, 0, 4],
      make: (r) => until(() => { const s = r.int(0, 3), back = r.bool(), a = r.int(2, 9), b = r.int(2, 9), [x, y] = going(s, back, a, b), say = (q: number, w: boolean) => WHIRL[2 * q + Number(w)], o = (s + (s % 2 ? 3 : 1)) % 4, right = { text: say(s, back), why: 'That fits both where it is at t = 0 and where it goes next.' }; return a === b ? null : { q: `A dot moves so that ${m(`x = ${x}`)} and ${m(`y = ${y}`)}, from t = 0 on. What does it do?`, v: { s, back: Number(back), x, y }, right, wrong: [{ text: say(s, !back), why: 'It starts there, but look at a small t. It goes the other way.' }, { text: say(o, back), why: 'Put in t = 0. It isn’t there.' }, { text: say(o, !back), why: 'Put in t = 0. It isn’t there.' }] } }),
      steps: (v, p) => { const s = v.s, soon = (s + (v.back ? 3 : 1)) % 4; return [`At t = 0, the sine is 0 and the cosine is 1. So it starts ${STARTS[s]}.`, `A quarter turn on, the sine is 1 and the cosine is 0. By then it’s ${STARTS[soon]}.`, `So: ${choice(p)}`] },
    },
    {
      kind: 'when they meet', at: [0, 0, 4], told: true, apart: true,
      make: (r) => until(() => { const i = r.int(0, MEET.length - 1), t = r.int(1, 9), [a, c, e, g] = [signed(r, 1, 5, 0.3), signed(r, 1, 5, 0.3), signed(r, 1, 5, 0.3), signed(r, 1, 5, 0.3)], x = r.int(1, 30), y = r.int(1, 30), [b, d, f, h] = [x - a * t, y - c * t, x - e * t, y - g * t]; return a === e || c === g || [b, d, f, h].some((n) => Math.abs(n) > 25) ? null : { q: MEET[i](line(a, b), line(c, d), line(e, f), line(g, h)), v: { i, a, b, c, d, e, f, g, h, t }, num: t } }),
      steps: ({ a, b, c, d, e, f, g, h, t }) => ['They need the same x and the same y at the same time. Start with x.', `${m(line(a, b))} and ${m(line(e, f))} have to be equal. That’s when ${m(line(a - e, 0))} is ${N(f - b)}.`, `Find t from that. Then check that their y’s match too.`, `One y is ${m(`${times(c, t)} ${plus(d)} = ${N(c * t + d)}`.replace(' + 0', ''))}, and the other is ${m(`${times(g, t)} ${plus(h)} = ${N(g * t + h)}`.replace(' + 0', ''))}. So it’s ${t}`],
      slips: ({ a, b, e, f, t }): Wrong[] => [[a * t + b, 'That’s x where they meet. The question asks when.'], ...((f + b) % (a - e) === 0 ? [[(f + b) / (a - e), 'Check the signs when you bring the plain numbers together.'] as Wrong] : []), [f - b, `Divide by ${N(a - e)} too.`], [Math.abs(f - b), 'That’s how far apart their x’s are at the start.']],
    },
  ])
const times = (a: number, t: number): string => (a === 1 ? String(t) : a === -1 ? `−${t}` : `${N(a)} · ${t}`)
const plus = (b: number): string => `${b < 0 ? '−' : '+'} ${Math.abs(b)}`
const path = (h: number, a: number, b: number, two: boolean): string => (two ? `y = ${a === 1 ? '' : a === -1 ? '−' : N(a)}${sq('x', h)}${b ? ` ${plus(b)}` : ''}` : `y = ${sum([[a, 'x'], [b - a * h, '']])}`)

// ---------- 21.20 Ellipses and hyperbolas ----------

/** An ellipse's or a hyperbola's equation, from its box: a across and b up from the middle. */
function eq({ h, k, a, b, open }: Conic, power = 2): string {
  const x = over('x', h, a ** power), y = over('y', k, b ** power)
  return open === 'up' ? `${y} − ${x} = 1` : `${x} ${open ? '−' : '+'} ${y} = 1`
}
const field = (c: Conic): Grid => ({ kind: 'grid', x: [-6, 6], y: [-5, 5], conics: [c] })
/** Two half-widths with a whole number, or a root, for the foci. */
const boxOf = (r: R, open: boolean): [number, number, number] => until(() => { const a = r.int(2, 13), b = r.int(1, 12), n = open ? a * a + b * b : a * a - b * b; return n > 0 && a !== b && (Number.isInteger(Math.sqrt(n)) || (a < 8 && r.bool(0.3))) ? [a, b, n] : null })
const STRINGS: readonly ((c: number, s: number) => string)[] = [
  (c, s) => `Two pins are stuck in a board, ${c} inches apart. A string ${s} inches long is tied from one to the other. A pencil keeps the string tight and goes all the way around, so it draws an oval.`,
  (c, s) => `A gardener puts two stakes in the ground, ${c} feet apart. A rope ${s} feet long is tied from one to the other. A stick keeps the rope tight and marks out an oval bed around them.`,
  (c, s) => `In a room shaped like an oval, a whisper at one special spot is heard at another, ${c} meters away. A sound that bounces once off the wall goes ${s} meters from one to the other, wherever it bounces.`,
]
const S2120 = skill('ma.s21.20',
  'Reading and writing the equations of ovals, and of the curves that open two ways.',
  '`(x^2)/25 + (y^2)/9 = 1` is an ellipse, or oval. From its center, it goes 5 across and 3 up. Its foci are two points inside, c from the center, where `c^2 = 25 − 9`. With a minus in the middle, it’s a hyperbola: two pieces that open apart. There, `c^2` is the two numbers added.', [
    {
      kind: 'how wide', at: [5, 0, 0],
      make: (r) => until(() => { const a = r.int(2, 12), b = r.int(2, 12), wide = r.bool(); return a === b ? null : { q: `How ${wide ? 'wide' : 'tall'} is the oval ${m(eq({ h: 0, k: 0, a, b }))}, all the way ${wide ? 'across' : 'up'}?`, v: { a, b, wide: Number(wide) }, num: 2 * (wide ? a : b) } }),
      steps: ({ a, b, wide }) => { const n = wide ? a : b, v = wide ? 'x' : 'y'; return [`${wide ? 'Across goes with x' : 'Up goes with y'}, and the number under ${m(`${v}^2`)} is ${n * n}.`, `Its root is ${n}. That’s how far it goes from the center to each side.`, `All the way ${wide ? 'across' : 'up'}: 2 × ${n} = ${2 * n}`] },
      slips: ({ a, b, wide }): Wrong[] => { const n = wide ? a : b, o = wide ? b : a; return [[n, 'That’s only from the center to one side.'], [n * n, 'Take the root of that, and then double it.'], [2 * n * n, 'Take the root first.'], [2 * o, `That’s how ${wide ? 'tall' : 'wide'} it is.`]] },
    },
    {
      kind: 'where its center is', at: [4, 0, 0], told: true, apart: true,
      make: (r) => { const h = signed(r, 1, 9, 0.5), k = signed(r, 1, 9, 0.5), open = r.bool(0.4), [p, q] = until(() => { const x = [r.int(2, 6) ** 2, r.int(2, 6) ** 2]; return x[0] === x[1] ? null : x }); return { q: `A curve has the equation ${m(`${over('x', h, p)} ${open ? '−' : '+'} ${over('y', k, q)} = 1`)}. What point is its center?`, v: { h, k, p, q, open: Number(open) }, text: pt(h, k), ...PAIR } },
      steps: ({ h, k }) => ['The center is where both squares are 0.', `${m(off('x', h))} is 0 when x is ${N(h)}. ${m(off('y', k))} is 0 when y is ${N(k)}.`, `So the center is ${m(pt(h, k))}`],
      slips: ({ h, k, p, q }): Wrong[] => [[pt(-h, -k), 'The signs turn around: each part has to come to 0.'], [pt(k, h), 'The one with x comes first.'], [pt(p, q), 'Those numbers say how far it goes, not where it is.']],
    },
    {
      kind: 'how far apart its pieces are', at: [3, 0, 0],
      make: (r) => until(() => { const a = r.int(1, 12), b = r.int(1, 12), up = r.bool(0.4); return a === b ? null : { q: `The curve ${m(eq({ h: 0, k: 0, a, b, open: up ? 'up' : 'across' }))} is in two pieces. How far apart are the points where they turn?`, v: { a, b, up: Number(up) }, num: 2 * (up ? b : a) } }),
      steps: ({ a, b, up }) => { const n = up ? b : a, v = up ? 'y' : 'x'; return [`The pieces turn on the ${v}-axis, since ${m(`${v}^2`)} is the one that’s positive.`, `There the other square is 0, so ${m(`${v}^2`)} is ${n * n}, and ${v} is ${n} or −${n}.`, `From one to the other: 2 × ${n} = ${2 * n}`] },
      slips: ({ a, b, up }): Wrong[] => { const n = up ? b : a, o = up ? a : b; return [[n, 'That’s only from the center to one of them.'], [2 * o, `The pieces turn where the ${up ? 'x' : 'y'} is 0. Use the other number.`], [2 * n * n, 'Take the root first.']] },
    },
    {
      kind: 'its equation from the graph', at: [0, 6, 0], apart: true,
      make: (r) => until(() => { const open = r.pick([undefined, undefined, 'across', 'up'] as const), a = r.int(1, 5), b = r.int(1, 4), one = r.bool(0.5), h = open || !one ? 0 : signed(r, 0, 3, 0.5), k = open || one ? 0 : signed(r, 0, 2, 0.5); return (a === b && !open) || Math.abs(h) + a > 6 || Math.abs(k) + b > 5 || (open === 'across' && a > 3) || (open === 'up' && b > 3) || (open && (a > 4 || a * b < 2)) ? null : { q: 'What equation has this graph?', v: { a, b, h, k, open: open === undefined ? 0 : open === 'across' ? 1 : 2 }, fig: field({ h, k, a, b, ...(open ? { open } : {}) }), text: eq({ h, k, a, b, open }), ...CURVE } }),
      steps: ({ a, b, h, k, open }) => { const c = conicOf(a, b, h, k, open); return open ? [`It’s in two pieces, so there’s a minus. They open ${open === 1 ? 'left and right, so x comes first' : 'up and down, so y comes first'}.`, `The turning points are ${open === 1 ? a : b} from the center. So ${m(`${open === 1 ? 'x' : 'y'}^2`)} is over ${(open === 1 ? a : b) ** 2}.`, `From there, the dashed lines are ${open === 1 ? `${b} up` : `${a} across`}. So the other square is over ${(open === 1 ? b : a) ** 2}.`, `So it’s ${m(eq(c))}`] : [`Its center is ${m(pt(h, k))}, halfway between its ends.`, `It goes ${a} to each side and ${b} up and down. Squared, those are ${a * a} and ${b * b}.`, `So it’s ${m(eq(c))}`] },
      slips: ({ a, b, h, k, open }): Wrong[] => { const c = conicOf(a, b, h, k, open); return [...(a === b ? [] : [[eq({ ...c, a: b, b: a }), 'The number across goes with x, and the number up goes with y.'] as Wrong]), ...(open ? [[eq({ ...c, open: undefined }), 'It’s in two pieces, so there’s a minus.'] as Wrong, [eq({ ...c, open: open === 1 ? 'up' : 'across' }), 'The square that comes first is the way it opens.'] as Wrong] : [[eq({ ...c, open: 'across' }), 'An oval has a plus.'] as Wrong, ...(h || k ? [[eq({ ...c, h: -h, k: -k }), 'Check the sign of the center.'] as Wrong] : [])]), ...(a * b > 1 ? [[eq(c, 1), 'Square those distances.'] as Wrong] : [])] },
    },
    {
      kind: 'its foci', at: [0, 5, 0], told: true, apart: true,
      make(r) { const open = r.bool(0.45), [a, b, n] = boxOf(r, open), t = surd(1, n), swap = !open && r.bool(0.4); return { q: `A curve has the equation ${m(eq({ h: 0, k: 0, a: swap ? b : a, b: swap ? a : b, ...(open ? { open: 'across' } : {}) }))}. How far is each focus from its center, in simplest radical form?`, v: { a, b, open: Number(open), swap: Number(swap) }, text: t, form: 'radical', ...(t.includes('√') ? { exact: true as const } : {}) } },
      steps: ({ a, b, open }) => { const n = open ? a * a + b * b : a * a - b * b; return [open ? 'It has a minus, so it’s a hyperbola. Its foci are out beyond the turns, so add the two numbers.' : 'It has a plus, so it’s an oval. Its foci are inside, so take the smaller number from the bigger one.', `${m(`${a * a} ${open ? '+' : '−'} ${b * b} = ${n}`)}. That’s the square of the distance.`, `Take the root: ${m(surd(1, n))}`] },
      slips: ({ a, b, open }): Wrong[] => { const n = open ? a * a + b * b : a * a - b * b, o = open ? Math.abs(a * a - b * b) : a * a + b * b; return [[surd(1, o), open ? 'With a minus in the middle, the two are added.' : 'With a plus in the middle, one is taken from the other.'], [String(n), 'That’s its square. Take the root.'], [String(open ? a + b : a - b), 'Do it with the squares, and take the root at the end.']] },
    },
    {
      kind: 'the lines it closes in on', at: [0, 0, 4], told: true, apart: true,
      make: (r) => until(() => { const a = r.int(1, 9), b = r.int(1, 9), up = r.bool(0.45); return a === b ? null : { q: `Far from its center, the curve ${m(eq({ h: 0, k: 0, a, b, open: up ? 'up' : 'across' }))} gets closer and closer to two lines. What is the exact value of the rising one’s slope?`, v: { a, b, up: Number(up) }, ...exactly(N(frac(b, a))) } }),
      steps: ({ a, b, up }) => [`Far out, the 1 hardly matters. So ${m(over('y', 0, b * b))} and ${m(over('x', 0, a * a))} are nearly equal.`, `Take roots: y over ${b} is nearly x over ${a}.${up ? ' It doesn’t matter which square has the minus.' : ''}`, `So y is x times ${m(N(frac(b, a)))}. The slope is ${m(N(frac(b, a)))}`],
      slips: ({ a, b }): Wrong[] => [[N(frac(a, b)), 'That’s upside down. Slope is up over across, so the root under y goes on top.'], [N(frac(b * b, a * a)), 'Take the roots first.'], [N(frac(-b, a)), 'That’s the line that falls.']],
    },
    {
      kind: 'pick the graph', at: [0, 0, 4],
      make: (r) => until(() => { const a = r.int(1, 3), b = r.int(1, 3), up = r.bool(); if (a === b) return null; const open = up ? 'up' : 'across', c: Conic = { h: 0, k: 0, a, b, open }; return { q: `Which is the graph of ${m(eq(c))}?`, v: { a, b, up: Number(up) }, right: { graph: field(c), why: 'It opens the right way, and it turns in the right places.' }, wrong: [{ graph: field({ ...c, open: up ? 'across' : 'up' }), why: 'This one opens the other way. The positive square says which way.' }, { graph: field({ ...c, a: b, b: a }), why: 'This one turns at the wrong distance. Look at the number under the positive square.' }, { graph: field({ h: 0, k: 0, a, b }), why: 'That’s an oval, and an oval has a plus.' }] } }),
      steps: ({ a, b, up }, p) => ['There’s a minus, so it’s in two pieces.', `${up ? 'The square with y is positive, so they open up and down' : 'The square with x is positive, so they open left and right'}. They turn ${up ? b : a} from the center.`, `So it’s ${choice(p)}`],
    },
    {
      kind: 'an oval from its foci', at: [0, 0, 4], told: true, apart: true,
      make: (r) => until(() => { const [a, b, n] = boxOf(r, false), c = Math.sqrt(n), up = r.bool(0.4); return !Number.isInteger(c) ? null : { q: `An oval has its center at the origin. It goes as far as ${m(up ? pt(0, a) : pt(a, 0))}, and its foci are at ${m(up ? pt(0, c) : pt(c, 0))} and ${m(up ? pt(0, -c) : pt(-c, 0))}. What equation does it have?`, v: { a, b, c, up: Number(up) }, text: eq({ h: 0, k: 0, a: up ? b : a, b: up ? a : b }), ...CURVE } }),
      steps: ({ a, b, c, up }) => [`It goes ${a} from the center along the ${up ? 'y' : 'x'}-axis, so ${m(`${up ? 'y' : 'x'}^2`)} is over ${a * a}.`, `The foci are ${c} from the center. The other number is ${m(`${a}^2 − ${c}^2 = ${b * b}`)}.`, `So it’s ${m(eq({ h: 0, k: 0, a: up ? b : a, b: up ? a : b }))}`],
      slips: ({ a, b, c, up }): Wrong[] => [[eq({ h: 0, k: 0, a: up ? c : a, b: up ? a : c }), `The ${c} is how far the foci are, not how far the oval goes.`], [eq({ h: 0, k: 0, a: up ? a : b, b: up ? b : a }), `The foci are on the ${up ? 'y' : 'x'}-axis, so it’s longer that way.`]],
    },
    {
      kind: 'drawn with a string', at: [0, 0, 4], told: true, apart: true,
      make: (r) => until(() => { const i = r.int(0, STRINGS.length - 1), [a, b, n] = boxOf(r, false), c = Math.sqrt(n), wide = r.bool(0.35); return !Number.isInteger(c) || c < 2 ? null : { q: `${STRINGS[i](2 * c, 2 * a)} How ${wide ? 'long' : 'wide'} is the oval, at its ${wide ? 'longest' : 'narrowest'}?`, v: { i, a, b, c, wide: Number(wide) }, num: wide ? 2 * a : 2 * b } }),
      steps: ({ a, b, c, wide }) => (wide ? ['The two fixed points are its foci. From one to the oval and on to the other is always the same length.', `Look at one end. From there it’s once to the near one and once to the far one, and that adds up to the whole oval’s length.`, `So it’s as long as that: ${2 * a}`] : [`The two fixed points are its foci, ${c} from the center each.`, `At the narrowest place, the two parts are equal: ${2 * a} ÷ 2 = ${a}. Each is the longest side of a right triangle with ${c} as one leg.`, `The other leg: ${m(`√(${a}^2 − ${c}^2) = ${b}`)}. That’s from the center to the edge.`, `All the way across: 2 × ${b} = ${2 * b}`]),
      slips: ({ a, b, c, wide }): Wrong[] => (wide ? [[2 * a + 2 * c, 'The two parts of the string overlap past the end. Don’t add the distance between the points.'], [a, 'That’s only from the center to one end.'], [2 * c, 'That’s how far apart the two points are.'], [2 * b, 'That’s how wide it is at its narrowest.']] : [[b, 'That’s only from the center to one side.'], [2 * a, 'That’s its length. It’s narrower than that.'], [2 * (a - c), 'Use the Pythagorean theorem.']]),
    },
  ])
const conicOf = (a: number, b: number, h: number, k: number, open: number): Conic => ({ h, k, a, b, ...(open ? { open: open === 1 ? ('across' as const) : ('up' as const) } : {}) })

// ---------- 21.21 Telling conics apart ----------

const NAMES = ['Circle', 'Ellipse', 'Parabola', 'Hyperbola'] as const
const TELL = ['Both squares have the same number in front, on the same side.', 'Both squares are there, with different numbers of the same sign.', 'Only one of the letters is squared.', 'The two squares have opposite signs, once they’re on the same side.'] as const
const ODD = ['For a circle, both squares need the same number in front.', 'For an ellipse, both squares need the same sign, and different numbers.', 'A parabola has only one letter squared.', 'For a hyperbola, the two squares have opposite signs.'] as const
/** Ax² + Cy² + Dx + Ey = F for a kind of curve, with small numbers and a graph that's really there. */
function general(r: R, i: number): [number, number, number, number, number] {
  return until(() => {
    const s = r.int(1, 6), t = r.int(1, 6), h = signed(r, 0, 4, 0.5), k = signed(r, 0, 4, 0.5)
    if (i === 2) { const up = r.bool(), d = signed(r, 1, 9, 0.5), e = signed(r, 1, 9, 0.5), f = signed(r, 0, 20, 0.5); return up ? [s, 0, d, e, f] : [0, s, e, d, f] }
    if (i !== 0 && s === t) return null
    const [A, C] = i === 0 ? [s, s] : i === 1 ? [s, t] : r.bool() ? [s, -t] : [-s, t], left = r.int(1, 30)
    // From A(x − h)² + C(y − k)² = left, opened up.
    const F = left - A * h * h - C * k * k
    return Math.abs(F) > 60 || gcd(gcd(A, C), gcd(gcd(2 * A * h, 2 * C * k), F)) > 1 ? null : [A, C, -2 * A * h, -2 * C * k, F]
  })
}
const written = ([A, C, D, E, F]: readonly number[]): string => `${sum([[A, 'x^2'], [C, 'y^2'], [D, 'x'], [E, 'y']])} = ${N(F)}`
/** The same equation with its parts moved around the equals sign, the two squares on different sides. Null when no such one starts with a plus on each side. */
function hidden(r: R, [A, C, D, E, F]: readonly number[]): string | null {
  const all: [number, string][] = [[A, 'x^2'], [C, 'y^2'], [D, 'x'], [E, 'y'], [-F, '']], on = all.filter(([n]) => n)
  // Whatever's positive goes first on its side.
  const tidy = (ts: [number, string][]) => [...ts].sort((p, q) => Number(q[0] > 0) - Number(p[0] > 0)), alone = (ts: [number, string][]) => ts.length === 1 && ts[0][1] === ''
  for (let i = 0; i < 40; i++) {
    const side = on.map(() => r.bool()), l = tidy(on.filter((_, i) => side[i])), t = tidy(on.filter((_, i) => !side[i]).map(([n, v]): [number, string] => [-n, v])), squares = on.flatMap(([, v], i) => (v.endsWith('2') ? [side[i]] : []))
    if (l.length && t.length && (squares.length < 2 || squares[0] !== squares[1]) && l[0][0] > 0 && t[0][0] > 0 && !alone(l) && !alone(t)) return `${sum(l)} = ${sum(t)}`
  }
  return null
}
/** A(x − h)² + C(y − k)² = A·C·n², so that it goes a whole number each way. */
function square(r: R): { A: number; C: number; h: number; k: number; a: number; b: number } {
  return until(() => { const a = r.int(2, 5), b = r.int(1, 5), g = gcd(a, b), A = (b / g) ** 2, C = (a / g) ** 2, h = signed(r, 1, 4, 0.5), k = signed(r, 1, 4, 0.5), F = A * a * a - A * h * h - C * k * k; return a === b || g > 1 || Math.abs(F) > 400 || A > 25 || C > 25 ? null : { A, C, h, k, a, b } })
}
const four = (i: number) => ({ right: { text: NAMES[i], why: TELL[i] }, wrong: NAMES.flatMap((t, k) => (k === i ? [] : [{ text: t, why: ODD[k] }])) })
/** Finishing both squares: the working up to the form that shows the center. */
function finish(A: number, C: number, h: number, k: number, F: number): string[] {
  const inside = (v: string, c: number) => `${v}^2 ${c > 0 ? '−' : '+'} ${Math.abs(2 * c)}${v}`, front = (n: number) => (n === 1 ? '' : String(n)), left = F + A * h * h + C * k * k
  return [`Put the x’s together and the y’s together: ${m(`${front(A)}(${inside('x', h)})`)} and ${m(`${front(C)}(${inside('y', k)})`)}.`, `Finish each square. The first needs ${h * h} inside, and the second ${k * k}. That adds ${m(`${A === 1 ? '' : `${A} · `}${h * h} + ${C === 1 ? '' : `${C} · `}${k * k} = ${A * h * h + C * k * k}`)} to both sides.`, `Now it’s ${m(`${front(A)}${sq('x', h)} + ${front(C)}${sq('y', k)}`)} on the left, and ${left} on the right.`]
}
const S2121 = skill('ma.s21.21',
  'Knowing which curve an equation draws without drawing it.',
  'Get everything with a letter on one side, and look at the two squares. If only one letter is squared, it’s a parabola. If the numbers in front are the same, it’s a circle. Same sign but different numbers make an ellipse, and opposite signs make a hyperbola. To find its center, finish both squares.', [
    {
      kind: 'name it', at: [6, 0, 0],
      make(r) { const i = r.int(0, 3), g = general(r, i); return { q: `What kind of curve is ${m(written(g))}?`, v: { i }, ...four(i) } },
      steps: ({ i }, p) => ['Look only at the squares, and the numbers in front of them.', TELL[i], `So it’s this: ${choice(p)}`],
    },
    {
      kind: 'make it a circle', at: [4, 0, 0], told: true, apart: true,
      make(r) { const s = r.int(2, 9), d = signed(r, 1, 9, 0.5) * 2, on = r.bool(), e = signed(r, 1, 9, 0.5) * 2, f = r.int(1, 40); return { q: `The graph of ${m(`${on ? `${s}x^2 + ky^2` : `kx^2 + ${s}y^2`} ${plus(d)}x ${plus(e)}y = ${f}`)} is a circle. What is k?`, v: { s, d, e, f }, num: s } },
      steps: ({ s }) => ['In a circle’s equation, both squares have the same number in front.', `The other one has ${s}.`, `So k is ${s}`],
      slips: ({ s, d, e }): Wrong[] => [[1, `The other square has ${s} in front, so this one needs it too.`], [-s, 'With opposite signs, it would be a hyperbola.'], [d, 'The numbers with x and y alone only move the center.'], [e, 'The numbers with x and y alone only move the center.']],
    },
    {
      kind: 'find the center', at: [0, 5, 0], told: true, apart: true,
      make: (r) => until(() => { const A = r.pick([1, 1, 2, 4, 9]), C = r.pick([1, 1, 3, 4, 9]), h = signed(r, 1, 5, 0.5), k = signed(r, 1, 5, 0.5), left = r.int(1, 6) ** 2 * (A === C ? A : 1), F = left - A * h * h - C * k * k; return gcd(A, C) > 1 && (A !== C || A > 1) ? null : { q: `A curve has the equation ${m(written([A, C, -2 * A * h, -2 * C * k, F]))}. What point is its center?`, v: { A, C, h, k, F }, text: pt(h, k), ...PAIR } }),
      steps: ({ A, C, h, k, F }) => [...finish(A, C, h, k, F), `Both squares are 0 at the center: ${m(pt(h, k))}`],
      slips: ({ A, C, h, k }): Wrong[] => [[pt(-h, -k), 'The signs turn around: each part has to come to 0.'], [pt(-2 * A * h, -2 * C * k), 'Those are the numbers in front of x and y. Finish the squares first.'], [pt(2 * h, 2 * k), 'Take half of each one.']],
    },
    {
      kind: 'its radius', at: [0, 5, 0], told: true, apart: true,
      make(r) { const h = signed(r, 1, 7, 0.5), k = signed(r, 1, 7, 0.5), n = r.int(1, 12); return { q: `A circle has the equation ${m(written([1, 1, -2 * h, -2 * k, n * n - h * h - k * k]))}. How long is its radius?`, v: { h, k, n }, num: n } },
      steps: ({ h, k, n }) => [...finish(1, 1, h, k, n * n - h * h - k * k), `That’s the radius squared. Take the root: ${m(`√${n * n} = ${n}`)}`],
      slips: ({ h, k, n }): Wrong[] => { const F = n * n - h * h - k * k; return [[n * n, 'That’s the radius squared. Take the root.'], ...(F > 0 && Number.isInteger(Math.sqrt(F)) ? [[Math.sqrt(F), 'What you add to finish the squares goes on the right side too.'] as Wrong] : []), [2 * n, 'That’s all the way across.'], [F, 'Finish both squares first.']] },
    },
    {
      kind: 'in disguise', at: [0, 0, 6],
      make(r) { const i = r.int(0, 3), t = until(() => hidden(r, general(r, i))); return { q: `What kind of curve is ${m(t)}?`, v: { i }, ...four(i) } },
      steps: ({ i }, p) => ['Bring everything with a letter to one side first. A part that crosses the equals sign changes its sign.', TELL[i], `So it’s this: ${choice(p)}`],
    },
    {
      kind: 'how wide it is', at: [0, 0, 5], told: true, apart: true,
      make: (r) => { const { A, C, h, k, a, b } = square(r), wide = r.bool(); return { q: `An ellipse has the equation ${m(written([A, C, -2 * A * h, -2 * C * k, A * a * a - A * h * h - C * k * k]))}. How ${wide ? 'wide' : 'tall'} is it, all the way ${wide ? 'across' : 'up'}?`, v: { A, C, h, k, a, b, wide: Number(wide) }, num: 2 * (wide ? a : b) } },
      steps: ({ A, C, h, k, a, b, wide }) => { const n = A * a * a; return [...finish(A, C, h, k, n - A * h * h - C * k * k), `Divide by ${n}, so that the right side is 1. Then the square with ${wide ? 'x' : 'y'} is over ${m(`${n} ÷ ${wide ? A : C} = ${wide ? a * a : b * b}`)}.`, `Its root is ${wide ? a : b}, from the center to one side. All the way: 2 × ${wide ? a : b} = ${2 * (wide ? a : b)}`] },
      slips: ({ A, C, a, b, wide }): Wrong[] => { const n = wide ? a : b, o = wide ? b : a; return [[n, 'That’s only from the center to one side.'], [2 * o, `That’s how ${wide ? 'tall' : 'wide'} it is.`], [2 * n * n, 'Take the root first.'], [2 * Math.sqrt(wide ? A : C), 'Divide by the number on the right first, so that it’s 1.']] },
    },
  ])

export const CONIC_TRIG: Readonly<Record<string, FullMaker>> = { 'ma.s21.19': S2119, 'ma.s21.20': S2120, 'ma.s21.21': S2121 }
