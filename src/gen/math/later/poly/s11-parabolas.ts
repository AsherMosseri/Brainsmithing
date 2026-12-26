// Strand 11, the ones that need a graph: drawing a parabola from its equation
// and reading one back, and inequalities with a square in them.

import { picture, smallWidth, TALL } from '../../../../diagram/draw.ts'
import type { NumberLine } from '../../../../diagram/types.ts'
import { ALL_REALS, NO_SOLUTION } from '../../alg/expr.ts'
import { pt, skill, SMALL_FIELD, grid, type FullMaker } from '../geo/kit.ts'
import { bin, distinct, fac, facs, fitted, frac, fromRoots, gcd, listed, m, most, N, neg, nz, poly, sum, textOf, times, until, WIDTHS, type Frac, type Grid, type Vals, type Wrong } from './kit.ts'

// ---------- 11.07 Graphing parabolas ----------

/** "2(x − 1)^2 − 3", from a over b, h and k. */
const vertexForm = (a: number, b: number, h: number, k: number): string => { const sq = h ? `${bin(1, -h)}^2` : 'x^2'; return sum([[frac(a, b), sq], [k, '']]) }
const bowl = (a: number, b: number, h: number, k: number): Grid => grid({ curve: { a: a / b, h, k } }, SMALL_FIELD)
/** Whether a curve on the small grid shows its turn and two more grid points. */
const shows = (a: number, b: number, h: number, k: number): boolean => { const y = a > 0 ? 5 - k : k + 5, d = b === 1 ? 1 : 2; return y >= Math.abs(a / b) * d * d && Math.abs(h) + d <= 5 }
const across = (h: number, a: number, k: number, s: string) => ({ graph: bowl(a, 1, h, k), why: s })
const AXIS = 'A parabola is the same on both sides of its axis, so points at the same height are the same distance from it.'
const S1107 = skill('ma.s11.07',
  'Drawing a parabola from its equation, and reading one back.',
  'A parabola is the same on both sides of its vertex, where it turns. In `y = 2(x − 3)^2 + 1` the square can’t go below 0, so the lowest point is (3, 1). For `y = ax^2 + bx + c`, the turn is where x is −b over 2a. If `a` is negative, it opens down.',
  [
    {
      kind: 'mark the vertex', at: [5, 0, 0],
      make: (r) => until(() => { const [a, b] = r.pick(WIDTHS), h = r.int(-4, 4), k = r.int(-4, 4); return h && k && h !== k ? { q: `Mark the vertex of ${m(`y = ${vertexForm(a, b, h, k)}`)}.`, v: { a, b, h, k }, fig: { ...grid({}, SMALL_FIELD) }, spot: [h, k] } : null }),
      steps: (v) => [`${m(`${bin(1, -v.h)}^2`)} is never below 0, and it is 0 when x is ${N(v.h)}. That’s where the graph turns.`, `There, y is the number at the end, ${N(v.k)}.`, `So the vertex is ${pt(v.h, v.k)}`],
      slips: (v): Wrong[] => [[[-v.h, v.k], `Look for the x that makes the square 0. For ${m(poly([1, -v.h]))}, that’s ${N(v.h)}.`], [[v.k, v.h], 'The x comes first, then y.'], [[v.h, -v.k], 'The number at the end is y itself, with its own sign.']],
    },
    {
      kind: 'the axis', at: [5, 0, 0],
      make: (r) => until(() => { const h = r.int(-6, 6), d = r.int(2, 6), y = r.int(-9, 9), flip = r.bool(); return h ? { q: `A parabola opens ${r.bool() ? 'up' : 'down'} and goes through ${pt(flip ? h + d : h - d, y)} and ${pt(flip ? h - d : h + d, y)}. What is the equation of its axis of symmetry?`, v: { h, d, y }, text: `x = ${N(h)}`, form: 'line', letters: 'xy' } : null }),
      steps: (v) => ['The two points are at the same height, so the axis is halfway between them.', `Halfway between ${N(v.h - v.d)} and ${N(v.h + v.d)} is ${N(v.h)}: add them, and halve it.`, `It’s an upright line: ${m(`x = ${N(v.h)}`)}`],
      slips: (v): Wrong[] => [[`y = ${N(v.h)}`, 'The axis is upright, so every point on it has the same x.'], [`x = ${N(v.d)}`, 'That’s how far each point is from the axis.'], [`x = ${N(2 * v.h)}`, 'Halve that: the axis is in the middle.'], [`y = ${N(v.y)}`, 'That’s the line through the two points. The axis goes straight up between them.']],
    },
    {
      kind: 'its vertex', at: [0, 5, 0],
      make: (r) => until(() => { const a = r.pick([1, 1, 2, 3, -1, -1, -2]), h = nz(r, 1, 6), k = r.int(-12, 12), c = a * h * h + k; return c && Math.abs(c) < 60 ? { q: `What is the vertex of ${m(`y = ${poly([a, -2 * a * h, c])}`)}? Answer as a point, (x, y).`, v: { a, h, k, c }, text: pt(h, k), form: 'pair', letters: 'xy' } : null }),
      steps: (v) => [`The turn is where x is −b over 2a. Here b is ${N(-2 * v.a * v.h)} and a is ${N(v.a)}: ${N(2 * v.a * v.h)} ÷ ${neg(2 * v.a)} = ${N(v.h)}.`, `Put ${N(v.h)} in for x to get y: ${N(v.a * v.h * v.h)} + ${neg(-2 * v.a * v.h * v.h)} + ${neg(v.c)} = ${N(v.k)}.`, `So it’s ${m(pt(v.h, v.k))}`],
      slips: (v): Wrong[] => [[pt(-v.h, v.a * v.h * v.h + 2 * v.a * v.h * v.h + v.c), 'It’s the opposite of b on top.'], [pt(-v.h, v.k), 'Check the sign of x: it’s the opposite of b, over 2a.'], [pt(2 * v.h, v.c), 'Divide by twice a, not by a.'], [pt(v.h, v.c), 'That y is where the graph crosses the y-axis. Put the x of the vertex in.'], [pt(v.k, v.h), 'The x comes first, then y.']],
    },
    {
      kind: 'its equation', at: [0, 6, 0], tight: true,
      make: (r) => until(() => { const [a, b] = r.pick(WIDTHS), h = r.int(-3, 3), k = r.int(-4, 4); return shows(a, b, h, k) && (h || k) ? { q: 'What is the equation of this parabola?', v: { a, b, h, k }, fig: bowl(a, b, h, k), text: `y = ${vertexForm(a, b, h, k)}`, form: 'curve', letters: 'xy' } : null }),
      steps(v) {
        const d = v.b === 1 ? 1 : 2, up = (v.a * d * d) / v.b, base = vertexForm(1, 1, v.h, v.k)
        return [`Its vertex is ${pt(v.h, v.k)}. With nothing in front of the square, that’s ${m(`${base}`)}.`, ...(d === 1 ? [`From the vertex, go 1 square across: the graph is ${Math.abs(up)} ${up > 0 ? 'up' : 'down'}. ${m('x^2')} would be 1 up.`, `If that isn’t on a corner, go 2 across, where ${m('x^2')} would be 4 up.`] : [`From the vertex, 1 square across isn’t on a corner, so go 2.`, `The graph is ${Math.abs(up)} ${up > 0 ? 'up' : 'down'} there. ${m('x^2')} would be 4 up.`]), `So the number in front is ${m(`${N(up)} ÷ ${d * d} = ${N(frac(v.a, v.b))}`)}.`, `All of it: ${m(`y = ${vertexForm(v.a, v.b, v.h, v.k)}`)}`]
      },
      slips: (v): Wrong[] => [...(v.h ? [[`y = ${vertexForm(v.a, v.b, -v.h, v.k)}`, `The square has to be 0 when x is ${N(v.h)}, so it’s ${m(poly([1, -v.h]))}.`] as Wrong] : []), ...(v.a === 1 && v.b === 1 ? [] : [[`y = ${vertexForm(1, 1, v.h, v.k)}`, 'The vertex is right. Check how fast it rises or falls from there, and which way.'] as Wrong]), [`y = ${vertexForm(-v.a, v.b, v.h, v.k)}`, 'Check which way it opens.'], ...(v.k ? [[`y = ${vertexForm(v.a, v.b, v.h, -v.k)}`, 'The number at the end is the vertex’s height, with its own sign.'] as Wrong] : [])],
    },
    {
      kind: 'where it crosses', at: [0, 4, 0],
      make: (r) => until(() => { const a = r.pick([1, 1, 1, -1, 2]), [p, q] = distinct(r, 2, () => r.int(-7, 7)); return p + q && p * q ? { q: `At what x does the graph of ${m(`y = ${poly(fromRoots([p, q], a))}`)} cross the x-axis? List every one.`, v: { a, p, q }, text: listed([p, q]), form: 'set' } : null }),
      steps: (v) => ['On the x-axis, y is 0. So find where the right side is 0.', `Factor it: ${m(`${poly(fromRoots([v.p, v.q], v.a))} = ${v.a === 1 ? '' : v.a === -1 ? '−' : N(v.a)}${facs([v.p, v.q])}`)}.`, `A factor is 0 at each of these: ${m(listed([v.p, v.q]))}`],
      slips: (v): Wrong[] => [[listed([-v.p, -v.q]), 'Those have the opposite signs. Each one has to make its factor 0.'], [N(v.a * v.p * v.q), 'That’s where it crosses the y-axis.'], [N(v.p), 'There’s another one.'], [N(v.q), 'There’s another one.']],
    },
    {
      kind: 'which graph', at: [0, 0, 6],
      make: (r) => until(() => {
        const a = r.pick([1, 1, -1]), h = nz(r, 1, 3), k = nz(r, 1, 4), c = a * h * h + k
        if (!shows(a, 1, h, k) || !shows(a, 1, -h, k) || !shows(-a, 1, h, k) || !shows(a, 1, h, -k)) return null
        const wrong = [across(-h, a, k, `Its turn is on the wrong side. For this one, x is ${N(h)} there.`), across(h, -a, k, `It opens the wrong way. The number in front of ${m('x^2')} decides that.`.replace(/`/g, '').replace('x^2', 'x²')), across(h, a, -k, 'Its turn is at the wrong height. Put the x of the turn in to get y.'), ...(h !== k && shows(a, 1, k, h) ? [across(k, a, h, 'That swaps the vertex’s x and y.')] : [])]
        if ([[a, h, k], [a, -h, k], [-a, h, k], [a, h, -k], [a, k, h]].some(([b, u, v]) => shows(b, 1, u, v) && picture(bowl(b, 1, u, v), TALL, smallWidth(bowl(b, 1, u, v))).crowded.length)) return null
        return { q: `Which is the graph of ${m(`y = ${poly([a, -2 * a * h, c])}`)}?`, v: { a, h, k, c }, right: { graph: bowl(a, 1, h, k), why: 'It opens the right way, and its turn is in the right place.' }, wrong: r.shuffle(wrong).slice(0, 3) }
      }),
      steps: (v, p) => [`The number in front of ${m('x^2')} is ${v.a > 0 ? 'positive, so it opens up' : 'negative, so it opens down'}.`, `It turns where x is −b over 2a: ${N(2 * v.a * v.h)} ÷ ${neg(2 * v.a)} = ${N(v.h)}.`, `There, y is ${N(v.a * v.h * v.h)} + ${neg(-2 * v.a * v.h * v.h)} + ${neg(v.c)} = ${N(v.k)}.`, `Only ${p.answer.kind === 'choice' ? p.answer.text : ''} opens that way and turns at ${pt(v.h, v.k)}.`],
    },
    {
      kind: 'from where it crosses', at: [0, 0, 5], told: true,
      make: (r) => until(() => { const p = r.int(-6, 4), q = p + 2 * r.int(1, 4), a = r.pick([1, 2, -1, -2, 3]), h = (p + q) / 2, k = -a * (q - h) ** 2; return p * q && Math.abs(k) <= 50 ? { q: `A parabola crosses the x-axis at ${N(p)} and ${N(q)}. Its ${a > 0 ? 'lowest' : 'highest'} point is at a height of ${N(k)}. What is its equation?`, v: { p, q, a, h, k }, text: `y = ${v0(a)}${facs([p, q])}`, form: 'curve', letters: 'xy' } : null }),
      steps: (v) => [`Each crossing gives a factor: ${m(facs([v.p, v.q]))}, times some number.`, `The turn is halfway between ${N(v.p)} and ${N(v.q)}, where x is ${N(v.h)}.`, `The factors come to ${N(v.h - v.p)} × ${neg(v.h - v.q)} = ${N((v.h - v.p) * (v.h - v.q))} there.`, `The height there is ${N(v.k)}, so the number in front is ${N(v.k)} ÷ ${neg((v.h - v.p) * (v.h - v.q))} = ${N(v.a)}.`, `So it’s ${m(`y = ${v0(v.a)}${facs([v.p, v.q])}`)}`],
      slips: (v): Wrong[] => [...(v.a === 1 ? [] : [[`y = ${facs([v.p, v.q])}`, `That crosses in the right places, but at the turn it’s ${N((v.h - v.p) * (v.h - v.q))}, not ${N(v.k)}.`] as Wrong]), [`y = ${v0(v.a)}${facs([-v.p, -v.q])}`, 'Crossing at 2 gives the factor x − 2: the sign is the opposite.'], [`y = ${v0(-v.a)}${facs([v.p, v.q])}`, `A ${v.a > 0 ? 'lowest' : 'highest'} point means it opens ${v.a > 0 ? 'up' : 'down'}.`]],
    },
    {
      kind: 'the same height', at: [0, 0, 4], told: true,
      make: (r) => until(() => { const h = nz(r, 1, 5), k = r.int(-6, 6), d = r.int(2, 6), a = r.pick([1, -1, 2]), x = h + (r.bool() ? d : -d), y = k + a * d * d; return Math.abs(y) < 60 && x !== 2 * h - x ? { q: `A parabola has its vertex at ${pt(h, k)} and goes through ${pt(x, y)}. What other point (x, y) on it is at the same height?`, v: { h, k, x, y }, text: pt(2 * h - x, y), form: 'pair', letters: 'xy' } : null }),
      steps: (v) => [AXIS, `The axis is where x is ${N(v.h)}. The point is ${Math.abs(v.x - v.h)} to the ${v.x > v.h ? 'right' : 'left'} of it.`, `So the other is ${Math.abs(v.x - v.h)} to the ${v.x > v.h ? 'left' : 'right'}, as high up: ${m(pt(2 * v.h - v.x, v.y))}`],
      slips: (v): Wrong[] => [[pt(-v.x, v.y), 'That mirrors it in the y-axis. The mirror goes through the vertex.'], [pt(2 * v.h - v.x, 2 * v.k - v.y), 'The same height means the same y.'], [pt(v.x, -v.y), 'The same height means the same y.'], [pt(2 * v.x - v.h, v.y), 'That’s on the same side of the axis.']],
    },
  ])
function v0(a: number): string { return a === 1 ? '' : a === -1 ? '−' : N(a) }

// ---------- 11.10 Quadratic inequalities ----------

type Op = '<' | '>' | '≤' | '≥'
const OPS: readonly Op[] = ['<', '>', '≤', '≥']
const TURN: Readonly<Record<Op, Op>> = { '<': '>', '>': '<', '≤': '≥', '≥': '≤' }
const less = (o: Op) => o === '<' || o === '≤', strict = (o: Op) => o === '<' || o === '>'
const opOf = (v: Vals): Op => textOf(v, 'o') as Op
const sizes = (a: Frac | number, b: Frac | number): [Frac, Frac] => { const [x, y] = [a, b].map((c) => (typeof c === 'number' ? frac(c) : c)); return x.p * y.q < y.p * x.q ? [x, y] : [y, x] }
const inside = (a: Frac | number, b: Frac | number, o: Op): string => { const [x, y] = sizes(a, b), t = strict(o) ? '<' : '≤'; return `${N(x)} ${t} x ${t} ${N(y)}` }
const outside = (a: Frac | number, b: Frac | number, o: Op): string => { const [x, y] = sizes(a, b); return `x ${strict(o) ? '<' : '≤'} ${N(x)} or x ${strict(o) ? '>' : '≥'} ${N(y)}` }
/** What makes a(x − p)(x − q), compared with 0, true. */
const answerOf = (a: number, p: Frac | number, q: Frac | number, o: Op): string => (less(o) === a > 0 ? inside(p, q, o) : outside(p, q, o))
const askFor = (l: string, o: Op, right: string): string => `Solve ${m(`${l} ${o} ${right}`)}.`
const COUNTS = (o: Op): string => (strict(o) ? `The ${o} sign leaves out the places where it’s 0` : `The ${o} sign counts the places where it’s 0 too`)
/** From where it's 0 to the answer: which part is below the axis, which counts, and what it comes to. */
const readOff = (a: number, p: Frac | number, q: Frac | number, o: Op): string[] => {
  const [x, y] = sizes(p, q), mid = less(o) === a > 0
  return [`It’s 0 at ${m(N(x))} and ${m(N(y))}.`, `The graph is a U ${a > 0 ? 'opening up, so it’s below 0 between them and above 0 outside' : 'opening down, so it’s above 0 between them and below 0 outside'}.`, `This asks where it’s ${less(o) ? 'below' : 'above'} 0, so that’s ${mid ? 'between them' : 'outside them'}.`, `${COUNTS(o)}: ${m(answerOf(a, p, q, o))}`]
}
const wrongEnds = (a: number, p: Frac | number, q: Frac | number, o: Op): Wrong[] => {
  const other = answerOf(a, p, q, TURN[o]), flip: Op = ({ '<': '≤', '≤': '<', '>': '≥', '≥': '>' } as const)[o], minus = (x: Frac | number) => (typeof x === 'number' ? -x : frac(-x.p, x.q))
  return [[other, less(o) === a > 0 ? 'Those are the numbers outside. It’s between them that this is below 0.'.replace('below', a > 0 ? 'below' : 'above') : 'Those are the numbers in between. Try one of them and see.'], [answerOf(a, p, q, flip), strict(o) ? 'At the ends it’s exactly 0, and that isn’t allowed here.' : 'At the ends it’s exactly 0, and that’s allowed here.'], [answerOf(a, minus(p), minus(q), o), 'Those have the opposite signs. Each end has to make a factor 0.']]
}
const LINE = { kind: 'line', from: -7, to: 7, tick: [1, 1], show: [-6, -4, -2, 0, 2, 4, 6] } as const
const rail = (p: number, q: number, mid: boolean, open: boolean): NumberLine => { const o = (e: ('from' | 'to')[]) => (open ? { open: e } : {}); return { ...LINE, tick: [1, 1], show: [...LINE.show], spans: mid ? [{ from: p, to: q, ...o(['from', 'to']) }] : [{ to: p, ...o(['to']) }, { from: q, ...o(['from']) }] } }
const S1110 = skill('ma.s11.10',
  'Finding every x that makes a quadratic positive, or negative.',
  'First find where it’s 0. Those two numbers cut the line into three parts, and the sign stays the same inside each one. For a U that opens up, the middle part is negative and the two outside parts are positive. So the answer is one stretch between the numbers, or two stretches outside them.',
  [
    {
      kind: 'from the graph', at: [5, 0, 0], tight: true,
      make: (r) => until(() => { const [p, q] = distinct(r, 2, () => r.int(-4, 4)).sort((x, y) => x - y), a = r.pick([1, 1, -1]), o = r.pick(OPS), cs = fromRoots([p, q], a), fig = fitted(cs); return fig && q - p > 1 ? { q: `${askFor(poly(cs), o, '0')} The graph shows ${m(`y = ${poly(cs)}`)}.`, v: { p, q, a, o }, fig, text: answerOf(a, p, q, o), form: 'interval-any' } : null }),
      steps: (v) => [`${less(opOf(v)) ? 'Below' : 'Above'} 0 means the graph is ${less(opOf(v)) ? 'under' : 'over'} the x-axis.`, `It crosses at ${N(v.p)} and ${N(v.q)}. ${less(opOf(v)) === v.a > 0 ? 'Between' : 'Outside'} those, it’s ${less(opOf(v)) ? 'under' : 'over'} the axis.`, `${COUNTS(opOf(v))}: ${m(answerOf(v.a, v.p, v.q, opOf(v)))}`],
      slips: (v) => wrongEnds(v.a, v.p, v.q, opOf(v)),
    },
    {
      kind: 'already factored', at: [5, 0, 0],
      make: (r) => until(() => { const [p, q] = distinct(r, 2, () => r.int(-8, 8)), a = r.pick([1, 1, 2, -1]), o = r.pick(OPS); return { q: askFor(`${v0(a)}${facs([p, q])}`, o, '0'), v: { p, q, a, o }, text: answerOf(a, p, q, o), form: 'interval-any' } }),
      steps: (v) => ['The left side is 0 where a factor is 0.', ...readOff(v.a, v.p, v.q, opOf(v))],
      slips: (v) => [...wrongEnds(v.a, v.p, v.q, opOf(v)), [`x ${opOf(v)} ${N(Math.max(v.p, v.q))}`, 'Two negatives multiply to a positive, so each factor alone doesn’t decide it.']],
    },
    {
      kind: 'factor it first', at: [0, 5, 0],
      make: (r) => until(() => { const [p, q] = distinct(r, 2, () => r.int(-9, 9)), o = r.pick(OPS), cs = fromRoots([p, q]); return p + q || p * q > -50 ? { q: askFor(poly(cs), o, '0'), v: { p, q, o }, text: answerOf(1, p, q, o), form: 'interval-any' } : null }),
      steps: (v) => [`Factor the left side: ${m(`${poly(fromRoots([v.p, v.q]))} = ${facs([v.p, v.q])}`)}.`, ...readOff(1, v.p, v.q, opOf(v))],
      slips: (v) => wrongEnds(1, v.p, v.q, opOf(v)),
    },
    {
      kind: 'get 0 on one side', at: [0, 5, 0],
      make: (r) => until(() => { const [p, q] = distinct(r, 2, () => r.int(-8, 8)), o = r.pick(OPS), [, b, c] = fromRoots([p, q]), d = r.bool(0.5) ? nz(r, 1, 6) : 0, e = d && r.bool() ? 0 : -c; return (d || e) && [1, b + d, c + e].some((x, i) => i && x) ? { q: askFor(poly([1, b + d, c + e]), o, poly([d, e])), v: { p, q, d, e, o }, text: answerOf(1, p, q, o), form: 'interval-any' } : null }),
      steps: (v) => { const cs = fromRoots([v.p, v.q]); return [`${v.d < 0 || (!v.d && v.e < 0) ? `Add ${m(poly([-v.d, -v.e]))} to` : `Take ${m(poly([v.d, v.e]))} from`} both sides, so there’s 0 on the right: ${m(`${poly(cs)} ${opOf(v)} 0`)}.`, `Factor: ${m(`${facs([v.p, v.q])} ${opOf(v)} 0`)}.`, ...readOff(1, v.p, v.q, opOf(v))] },
      slips: (v) => wrongEnds(1, v.p, v.q, opOf(v)),
    },
    {
      kind: 'a minus in front', at: [0, 0, 4],
      make: (r) => until(() => { const [p, q] = distinct(r, 2, () => r.int(-7, 7)), o = r.pick(OPS), a = r.pick([-1, -1, -2]), cs = fromRoots([p, q], a); return most(cs) < 60 ? { q: askFor(poly(cs), o, '0'), v: { p, q, a, o }, text: answerOf(a, p, q, o), form: 'interval-any' } : null }),
      steps: (v) => { const cs = fromRoots([v.p, v.q], v.a), t = TURN[opOf(v)]; return [`Divide both sides by ${N(v.a)}. That’s a negative, so ${opOf(v)} turns into ${t}: ${m(`${poly(cs.map((c) => c / v.a))} ${t} 0`)}.`, `Factor: ${m(`${facs([v.p, v.q])} ${t} 0`)}.`, ...readOff(1, v.p, v.q, t)] },
      slips: (v): Wrong[] => { const ws = wrongEnds(v.a, v.p, v.q, opOf(v)); return [[ws[0][0], 'Dividing by a negative turns the sign around.'], ...ws.slice(1)] },
    },
    {
      kind: 'a number in front', at: [0, 0, 4],
      make: (r) => until(() => { const k = r.int(2, 4), b = nz(r, 1, 7), q = r.int(-5, 5), o = r.pick(OPS), cs = times([k, b], [1, -q]); return gcd(k, b) === 1 && most(cs) < 40 && -b !== k * q ? { q: askFor(poly(cs), o, '0'), v: { k, b, q, o }, text: answerOf(1, frac(-b, k), q, o), form: 'interval-any' } : null }),
      steps: (v) => [`Factor the left side: ${m(`${poly(times([v.k, v.b], [1, -v.q]))} = ${v.q ? `${bin(v.k, v.b)}${fac(v.q)}` : `x${bin(v.k, v.b)}`}`)}.`, ...readOff(1, frac(-v.b, v.k), v.q, opOf(v))],
      slips: (v): Wrong[] => [...wrongEnds(1, frac(-v.b, v.k), v.q, opOf(v)), [answerOf(1, -v.b, v.q, opOf(v)), `The ${v.k} matters: find where ${m(poly([v.k, v.b]))} is 0.`]],
    },
    {
      kind: 'always or never', at: [0, 0, 3],
      make: (r) => until(() => { const h = r.int(-5, 5), k = r.int(1, 9), o = r.pick(OPS), a = r.pick([1, 1, -1]), cs = [a, -2 * a * h, a * (h * h + k)]; return { q: askFor(poly(cs), o, '0'), v: { h, k, a, o }, text: less(o) === a > 0 ? NO_SOLUTION : ALL_REALS, form: 'interval-any' } }),
      steps: (v) => { const cs = [v.a, -2 * v.a * v.h, v.a * (v.h * v.h + v.k)]; return [...(v.h ? ['This doesn’t factor, so complete the square to see how low or high it goes.', `${m(`${poly(cs)} = ${sum([[v.a, `${bin(1, -v.h)}^2`], [v.a * v.k, '']])}`)}.`] : [`This doesn’t factor, so see how ${v.a > 0 ? 'low' : 'high'} it goes.`]), `The square is never below 0, so the whole thing is ${v.a > 0 ? `at least ${v.k}` : `at most ${N(-v.k)}`}.`, `It’s always ${v.a > 0 ? 'above' : 'below'} 0: ${less(opOf(v)) === v.a > 0 ? NO_SOLUTION : ALL_REALS}`] },
      slips: (v): Wrong[] => [[less(opOf(v)) === v.a > 0 ? ALL_REALS : NO_SOLUTION, 'Put 0 in for x, and compare the two sides.'], [`x ${opOf(v)} ${N(v.h)}`, 'Try a number on the other side of that. It works out the same.']],
    },
    {
      kind: 'which number line', at: [0, 0, 4],
      make: (r) => until(() => {
        const [p, q] = distinct(r, 2, () => r.int(-5, 5)).sort((x, y) => x - y), o = r.pick(OPS), mid = less(o), open = strict(o)
        if (q - p < 2 || p === -q) return null
        const wrong = r.shuffle([{ graph: rail(p, q, !mid, open), why: `That’s where it’s ${mid ? 'above' : 'below'} 0.` }, { graph: rail(-q, -p, mid, open), why: 'Its ends have the opposite signs.' }, { graph: rail(p, q, mid, !open), why: `The circles are the wrong kind: ${COUNTS(o).replace('The', 'the')}.` }])
        return { q: `Which number line shows the solution of ${m(`${poly(fromRoots([p, q]))} ${o} 0`)}?`, v: { p, q, o }, right: { graph: rail(p, q, mid, open), why: 'Its ends, its circles and the part between them all fit.' }, wrong }
      }),
      steps: (v, p) => { const o = opOf(v); return [`Factor it: ${m(`${facs([v.p, v.q])} ${o} 0`)}. It’s 0 at ${N(v.p)} and ${N(v.q)}.`, `The graph is a U opening up, so it’s ${less(o) ? 'below 0 between them' : 'above 0 outside them'}.`, `${COUNTS(o)}, so the circles are ${strict(o) ? 'open' : 'filled'}.`, `That’s ${p.answer.kind === 'choice' ? p.answer.text : ''}.`] },
    },
  ])

export const PARABOLA_MAKERS: Readonly<Record<string, FullMaker>> = { 'ma.s11.07': S1107, 'ma.s11.10': S1110 }
