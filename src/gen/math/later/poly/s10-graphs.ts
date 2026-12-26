// Strand 10, the rest: what a polynomial's graph does at its ends and at its
// zeros, equations that hold for every number, and the binomial theorem.

import { picture, smallWidth, TALL } from '../../../../diagram/draw.ts'
import { crossingsOf } from '../../../../diagram/plots.ts'
import { N, skill, type FullMaker } from '../geo/kit.ts'
import { bin, br, choose, distinct, fac, facs, fitted, frac, fromRoots, gcd, keep, m, neg, numbersOf, nz, oneOf, poly, sum, textOf, until, valueOf, words, type Fault, type Grid, type P, type R, type Vals, type Wrong } from './kit.ts'

// ---------- 10.18 End behavior and sketching ----------

const ENDS: readonly Fault[] = [
  { text: 'Up on both sides', why: 'That takes an even power with a positive number in front.' },
  { text: 'Down on both sides', why: 'That takes an even power with a negative number in front.' },
  { text: 'Down on the left, up on the right', why: 'That takes an odd power with a positive number in front.' },
  { text: 'Up on the left, down on the right', why: 'That takes an odd power with a negative number in front.' },
]
const endOf = (a: number, n: number) => (n % 2 ? 2 : 0) + (a < 0 ? 1 : 0)
const sorted = (xs: readonly number[]): number[] => [...xs].sort((a, b) => a - b)
/** Whole zeros for a graph: up to three places, one of them twice or none. */
const zeros = (r: R, twice: boolean): number[] => { const xs = distinct(r, twice ? r.int(1, 2) + 1 : 3, () => r.int(-4, 4)); return sorted(twice ? [...xs, xs[0]] : xs) }
const front = (a: number): string => (a === 1 ? '' : a === -1 ? '−' : N(a))
const inFactors = (a: number, xs: readonly number[]): string => `${front(a)}${facs(xs)}`
const doubles = (xs: readonly number[]): number[] => [...new Set(xs.filter((x, i) => xs.indexOf(x) !== i))]
const flipOne = (xs: readonly number[]): number[] => sorted(xs.map((x) => -x))
/** The same places, with the double one somewhere else. */
const elsewhere = (xs: readonly number[]): number[] => { const at = [...new Set(xs)], [d] = doubles(xs), to = at.find((x) => x !== d)!; return sorted([...at, to]) }
const S1018 = skill('ma.s10.18',
  'Knowing the shape of a polynomial’s graph from its equation, and back.',
  'Far out, only the highest power matters. An odd one goes opposite ways at the two ends, and an even one the same way. A minus in front turns it upside down. A factor like `x − 3` gives a zero: the graph goes through the x-axis there. If the factor is squared, it touches and turns back.',
  [
    {
      kind: 'the ends', at: [5, 0, 0], same: (v) => ['ends', textOf(v, 'p')],
      make: (r) => until(() => {
        const n = r.int(3, 6), a = nz(r, 1, 6), mid = nz(r, 1, 9), k = r.int(1, n - 1), c = nz(r, 1, 9), ts = [[a, `x^${n}`], [mid, k === 1 ? 'x' : `x^${k}`], [c, '']] as const, e = endOf(a, n)
        const p = sum(r.bool(0.4) ? [ts[1], ts[0], ts[2]] : ts)
        return Math.sign(a) === Math.sign(mid) && r.bool(0.7) ? null : { q: `What does the graph of ${m(p)} do at its two ends?`, v: { n, a, e, p }, ...oneOf(ENDS, e, 'The highest power decides both ends.') }
      }),
      steps: (v) => [`Far from 0, the highest power is far bigger than the rest. Here that’s ${m(sum([[v.a, `x^${v.n}`]]))}.`, `${v.n} is ${v.n % 2 ? 'odd, so the two ends go opposite ways' : 'even, so both ends go the same way'}.`, `When x is big and positive, it’s ${v.a > 0 ? 'positive' : 'negative'}, so the right end goes ${v.a > 0 ? 'up' : 'down'}.`, `So: ${ENDS[v.e].text}`],
    },
    {
      kind: 'through or not', at: [4, 0, 0],
      make: (r) => until(() => { const xs = distinct(r, r.int(2, 3), () => r.int(-6, 6)), ns = xs.map(() => r.int(1, 3)), i = r.int(0, xs.length - 1), a = r.pick([1, 1, -1, 2]); return Math.max(...ns) > 1 && ns.reduce((s, n) => s + n, 0) < 7 ? { q: `Does the graph of ${m(`${front(a)}${xs.map((x, j) => `${fac(x)}${ns[j] > 1 ? `^${ns[j]}` : ''}`).join('')}`)} cross the x-axis at ${m(`x = ${N(xs[i])}`)}?`, v: { x: xs[i], n: ns[i] }, yes: ns[i] % 2 === 1 } : null }),
      steps: (v) => [`The factor that’s 0 there is ${m(fac(v.x))}, and its power is ${v.n}.`, v.n % 2 ? 'An odd power is negative on one side and positive on the other.' : 'An even power is never negative, so the sign is the same on both sides.', v.n % 2 ? 'So the graph goes through the axis: yes' : 'So the graph touches the axis and turns back: no'],
    },
    {
      kind: 'the lowest degree', at: [0, 5, 0], tight: true,
      make: (r) => until(() => { const xs = zeros(r, r.bool(0.75)), two = r.bool(0.25) ? sorted([...xs, xs.find((x) => !doubles(xs).includes(x)) ?? xs[0]]) : xs, a = r.pick([1, -1]), fig = fitted(fromRoots(two, a)); return fig && two.length > 2 && Math.max(...two.map((x) => two.filter((y) => y === x).length)) < 3 ? { q: 'All the zeros of a polynomial show in this graph. What is the lowest degree it could have?', v: { xs: keep(two) }, fig, num: two.length } : null }),
      steps(v) { const xs = numbersOf(v, 'xs'), d = doubles(xs), through = [...new Set(xs)].filter((x) => !d.includes(x)); return [...(through.length ? [`It goes through the axis at ${words(through.map(N))}. ${through.length > 1 ? 'Each of those needs' : 'That needs'} one factor.`] : []), ...(d.length ? [`It touches the axis and turns back at ${words(d.map(N))}. ${d.length > 1 ? 'Each of those needs' : 'That needs'} a squared factor, which counts as 2.`] : []), `Add them up: ${[...through.map(() => 1), ...d.map(() => 2)].join(' + ')} = ${xs.length}`] },
      slips(v) { const xs = numbersOf(v, 'xs'), n = new Set(xs).size; return [[n, 'Where it only touches the axis, the factor is squared, so it counts twice.'], [2 * n, 'Where it goes straight through, one factor is enough.'], [xs.length - 1, 'That’s how many times it turns. The degree is at least one more.']] },
    },
    {
      kind: 'its equation', at: [0, 6, 0], tight: true,
      make: (r) => until(() => { const xs = zeros(r, r.bool(0.65)), a = r.pick([1, 1, -1]), fig = fitted(fromRoots(xs, a)); return fig ? { q: `This is the graph of a polynomial that starts with ${m(sum([[a, `x^${xs.length}`]]))}. What is it in factored form?`, v: { xs: keep(xs), a }, fig, text: inFactors(a, xs), form: 'factored' } : null }),
      steps(v) { const xs = numbersOf(v, 'xs'), d = doubles(xs), once = [...new Set(xs)].filter((x) => !d.includes(x)); return ['Each place it meets the x-axis gives a factor.', ...(once.length ? [`It goes through at ${words(once.map(N))}, so ${words(once.map((x) => m(fac(x))))} ${once.length > 1 ? 'are factors' : 'is a factor'}.`] : []), ...(d.length ? [`It only touches at ${words(d.map(N))}, so that factor is squared: ${m(facs([d[0], d[0]]))}.`] : []), `${v.a < 0 ? 'There’s a minus in front, since it starts with one' : 'Multiply them'}: ${m(inFactors(v.a, xs))}`] },
      slips(v) { const xs = numbersOf(v, 'xs'), d = doubles(xs); return [[inFactors(v.a, xs.map((x) => -x)), 'A zero at 2 gives the factor x − 2: the sign is the opposite.'], [inFactors(-v.a, xs), `It starts with ${v.a > 0 ? 'a plus' : 'a minus'}, so check the sign in front.`], ...(d.length ? [[inFactors(v.a, [...new Set(xs)]), 'Where the graph touches the axis and turns back, the factor is squared.'] as Wrong, ...(new Set(xs).size > 1 ? [[inFactors(v.a, elsewhere(xs)), 'The squared factor goes with the place where the graph turns back.'] as Wrong] : [])] : [])] },
    },
    {
      kind: 'how many turns', at: [0, 3, 0],
      make: (r) => until(() => { const n = r.int(3, 8), a = nz(r, 1, 5), k = r.int(1, n - 1), ts = [[nz(r, 1, 9), k === 1 ? 'x' : `x^${k}`], [a, `x^${n}`], [nz(r, 1, 9), '']] as const; return { q: `Going by its degree alone, what is the most times the graph of ${m(sum(r.bool() ? ts : [ts[1], ts[0], ts[2]]))} could turn?`, v: { n, k }, num: n - 1 } }),
      steps: (v) => ['A polynomial’s graph turns at most one time fewer than its degree.', `The highest power is ${m(`x^${v.n}`)}, so the degree is ${v.n}.`, `One less than that: ${v.n} − 1 = ${v.n - 1}`],
      slips: (v): Wrong[] => [[v.n, 'That’s the degree. The graph turns at most one time fewer than that.'], [v.k, 'Look for the highest power, wherever it’s written.'], [v.n + 1, 'It’s one less than the degree, not one more.']],
    },
    {
      kind: 'a number in front', at: [0, 0, 5], tight: true,
      make: (r) => until(() => { const xs = zeros(r, r.bool(0.65)), a = r.pick([2, 3, -2, -3]), p = fromRoots(xs, a), fig = fitted(p); return fig && onIt(fig).some(([x, y]) => x === 0 && y) ? { q: `This is the graph of a polynomial of degree ${xs.length}. What is it in factored form?`, v: { xs: keep(xs), a, y: p.at(-1)!, w: fig.worth?.[1] ?? 1 }, fig, text: inFactors(a, xs), form: 'factored' } : null }),
      steps(v) { const xs = numbersOf(v, 'xs'), one = fromRoots(xs).at(-1)!; return [`Its zeros give the factors: ${m(facs(xs))}.${doubles(xs).length ? ' The squared one is where it only touches the axis.' : ''}`, 'The number in front stretches it, so use a point that isn’t a zero.', `When x is 0, those factors come to ${N(one)}. The graph is at ${N(v.y)} there${v.w > 1 ? `, since each square is worth ${v.w}` : ''}.`, `So the number in front is ${N(v.y)} ÷ ${neg(one)} = ${N(v.a)}.`, `All of it: ${m(inFactors(v.a, xs))}`] },
      slips(v) { const xs = numbersOf(v, 'xs'), d = doubles(xs); return [[facs(xs), `Those are the factors. When x is 0 they come to ${N(fromRoots(xs).at(-1)!)}, and the graph is at ${N(v.y)}.`], [inFactors(-v.a, xs), `The right end goes ${v.a > 0 ? 'up' : 'down'}, so the number in front is ${v.a > 0 ? 'positive' : 'negative'}.`], ...(v.w > 1 && v.a % v.w === 0 ? [[inFactors(v.a / v.w, xs), `Each square is worth ${v.w} upward.`] as Wrong] : []), ...(d.length ? [[inFactors(v.a, [...new Set(xs)]), 'Where the graph touches the axis and turns back, the factor is squared.'] as Wrong] : [])] },
    },
    {
      kind: 'which graph', at: [0, 0, 6],
      make: (r) => until(() => {
        const xs = zeros(r, true), a = r.pick([1, -1]), graph = (b: number, ys: readonly number[]) => fitted(fromRoots(ys, b)), right = graph(a, xs)
        const wrong = [{ graph: graph(-a, xs), why: 'That’s upside down. The number in front decides which way the ends go.' }, { graph: graph(a, elsewhere(xs)), why: 'That one turns back at the wrong zero. It touches the axis where the factor is squared.' }, { graph: graph(a, flipOne(xs)), why: 'Its zeros have the opposite signs. Each one has to make a factor 0.' }]
        const all = [right, ...wrong.map((w) => w.graph)]
        return all.every((g) => g && !picture(g, TALL, smallWidth(g)).crowded.length && (g.worth?.[1] ?? 1) === (right?.worth?.[1] ?? 1)) && new Set(all.map((g) => JSON.stringify(g))).size === 4 && new Set(xs).size > 1
          ? { q: `Which is the graph of ${m(inFactors(a, xs))}?`, v: { xs: keep(xs), a }, right: { graph: right!, why: 'Its zeros, its turn and its ends all match.' }, wrong: wrong.map((w) => ({ graph: w.graph!, why: w.why })) } : null
      }),
      steps(v, p) { const xs = numbersOf(v, 'xs'), d = doubles(xs), once = [...new Set(xs)].filter((x) => !d.includes(x)); return [`The factors are 0 at ${words(sorted([...new Set(xs)]).map(N))}, so it meets the x-axis there.`, `It touches and turns back at ${N(d[0])}, where the factor is squared. It goes through at ${words(once.map(N))}.`, `There are ${xs.length} factors in all, counting that one twice, and the number in front is ${v.a > 0 ? 'positive' : 'negative'}. So the right end goes ${v.a > 0 ? 'up' : 'down'}.`, `That’s ${p.answer.kind === 'choice' ? p.answer.text : ''}.`] },
    },
  ])
/** The grid points on a plane's curve. */
const onIt = (g: Grid): [number, number][] => crossingsOf(g, g.plots![0])

// ---------- 10.19 Polynomial identities ----------

const sq = (s: string) => `${br(s)}^2`
/** Equations that might hold for every x: the left side, what it comes to, and what someone could take it for. */
const CLAIMS: readonly ((a: number) => readonly [left: string, is: P, not: P])[] = [
  (a) => [`${sq(`x + ${a}`)} − ${sq(`x − ${a}`)}`, [4 * a, 0], [2 * a, 0]],
  (a) => [`${sq(`x + ${a}`)} − ${sq(`x − ${a}`)}`, [4 * a, 0], [2 * a * a]],
  (a) => [`${sq(`x + ${a}`)} + ${sq(`x − ${a}`)}`, [2, 0, 2 * a * a], [2, 0, 0]],
  (a) => [`${sq(`x + ${a}`)} − 2x^2`, [-1, 2 * a, a * a], [-1, 0, a * a]],
  (a) => [`${bin(1, a)}${bin(1, -a)} + ${a * a}`, [1, 0, 0], [1, 0, 2 * a * a]],
  (a) => [`${sq(`x + ${a}`)} − x^2`, [2 * a, a * a], [a * a]],
  (a) => [`(x + ${a})^3 − x^3`, [3 * a, 3 * a * a, a ** 3], [a ** 3]],
  (a) => [`x(x + ${2 * a}) + ${a * a}`, [1, 2 * a, a * a], [1, a, a * a]],
]
const HOW: Readonly<Record<string, readonly [is: string, name: string]>> = { diff: ['a^2 − b^2 = (a + b)(a − b)', 'a difference of two squares'], sum: ['(a + b)(a − b) = a^2 − b^2', 'a sum times a difference'] }
const S1019 = skill('ma.s10.19',
  'Telling what’s true for every number, and putting it to use.',
  'An identity is an equation that’s true whatever number you put in. To show one, multiply out one side until it matches the other. One number that fails is enough to show it isn’t one. An identity can save work: `(a + b)(a − b) = a^2 − b^2` turns 103 × 97 into 10,000 − 9.',
  [
    {
      kind: 'is it always true', at: [5, 0, 0],
      make(r) { const i = r.int(0, CLAIMS.length - 1), a = r.int(2, 9), yes = r.bool(), [left, is, not] = CLAIMS[i](a); return { q: `Is ${m(`${left} = ${poly(yes ? is : not)}`)} true for every x?`, v: { i, a, left }, yes } },
      steps(v, p) { const [left, is, not] = CLAIMS[v.i](v.a), x = [1, 2].find((t) => valueOf(is, t) !== valueOf(not, t))!, yes = p.answer.kind === 'yesno' && p.answer.value; return [`Multiply out the left side: ${m(`${left} = ${poly(is)}`)}.`, ...(yes ? ['That’s the right side exactly, so it’s true for every x: yes'] : [`The right side is something else. Try ${x} for x: the left side is ${N(valueOf(is, x))}, and the right is ${N(valueOf(not, x))}.`, 'One number that fails is enough: no'])] },
    },
    {
      kind: 'the missing number', at: [5, 0, 0],
      make(r) {
        const i = r.int(0, 4), a = r.int(2, 9), c = a ** 3
        const [eq, ans, left] = ([[`${sq(`x + ${a}`)} − ${sq(`x − ${a}`)} = ?x`, 4 * a, `${4 * a}x`], [`${sq(`x + ${a}`)} = ${sq(`x − ${a}`)} + ?x`, 4 * a, ''], [`x^2 + ${2 * a}x = ${sq(`x + ${a}`)} − ?`, a * a, ''], [`x^3 + ${c} = (x + ${a})(x^2 − ?x + ${a * a})`, a, ''], [`${sq(`x + ${a}`)} + ${sq(`x − ${a}`)} = 2x^2 + ?`, 2 * a * a, '']] as const)[i]
        return { q: `What number in place of ? makes ${m(eq)} true for every x?`, v: { i, a, left }, num: ans }
      },
      steps: (v) => ([
        [`The first square is ${m(poly([1, 2 * v.a, v.a * v.a]))}, and the second is ${m(poly([1, -2 * v.a, v.a * v.a]))}.`, `Take the second from the first. Only the middle terms are left: ${2 * v.a} + ${2 * v.a} = ${4 * v.a}`],
        [`The left side is ${m(poly([1, 2 * v.a, v.a * v.a]))}, and the square on the right is ${m(poly([1, -2 * v.a, v.a * v.a]))}.`, `The middle terms have to be made up: ${2 * v.a} + ${2 * v.a} = ${4 * v.a}`],
        [`Multiply out the square: ${m(poly([1, 2 * v.a, v.a * v.a]))}.`, `That has a number the left side doesn’t, so take it away: ${v.a} × ${v.a} = ${v.a * v.a}`],
        [`When the right side is multiplied out, there can’t be any ${m('x^2')} left.`, `${m(`${v.a}x^2`)} comes from ${v.a} times ${m('x^2')}, and x times the missing term has to cancel it. So the number is ${v.a}`],
        [`The two squares are ${m(poly([1, 2 * v.a, v.a * v.a]))} and ${m(poly([1, -2 * v.a, v.a * v.a]))}.`, `The middle terms cancel, and the plain numbers add: ${v.a * v.a} + ${v.a * v.a} = ${2 * v.a * v.a}`],
      ][v.i]),
      slips: (v): Wrong[] => ([[[2 * v.a, 'The middle terms are opposite, so taking one away makes twice as much.'], [0, 'The middle terms have opposite signs, so they don’t cancel when you subtract.'], [2 * v.a * v.a, 'The squares of the numbers cancel. It’s the middle terms that are left.']], [[2 * v.a, 'It has to go from minus to plus, so it’s twice that.'], [0, 'The two squares aren’t equal. Try 1 for x in both.']], [[v.a, 'Square it.'], [2 * v.a, 'That’s the middle term. What’s left over is the number squared.'], [4 * v.a * v.a, 'Halve the middle number before you square it.']], [[2 * v.a, 'That’s for a square. In a sum of cubes, the middle number isn’t doubled.'], [v.a * v.a, 'That’s the last number.'], [-v.a, 'The minus is already there.']], [[v.a * v.a, 'Both squares have that number in them.'], [0, 'The plain numbers are both positive, so they don’t cancel.'], [4 * v.a, 'The middle terms cancel here.']]] as Wrong[][])[v.i],
    },
    {
      kind: 'with numbers', at: [0, 4, 0],
      make: (r) => until(() => {
        if (r.bool()) { const a = r.int(26, 98), b = r.pick([100 - a, r.int(12, a - 3)]), s = a + b; return b < a && b > 1 && (s % 10 === 0 || (a - b) % 10 === 0) ? { q: `Use ${m(HOW.diff[0])}. What is ${a}² − ${b}²?`, v: { way: 'diff', a, b }, num: a * a - b * b } : null }
        const mid = r.int(3, 20) * 10, d = r.int(1, 5); return { q: `Use ${m(HOW.sum[0])}. What is ${mid + d} × ${mid - d}?`, v: { way: 'sum', a: mid, b: d }, num: mid * mid - d * d }
      }),
      steps: (v) => (textOf(v, 'way') === 'diff' ? [`It’s ${HOW.diff[1]}, so add the two numbers, and subtract them.`, `${v.a} + ${v.b} = ${v.a + v.b}, and ${v.a} − ${v.b} = ${v.a - v.b}.`, `Multiply: ${v.a + v.b} × ${v.a - v.b} = ${v.a * v.a - v.b * v.b}`] : [`Both are ${v.b} away from ${v.a}, so it’s ${HOW.sum[1]}.`, `So it’s ${v.a} squared, minus ${v.b} squared.`, `${v.a * v.a} − ${v.b * v.b} = ${v.a * v.a - v.b * v.b}`]),
      slips: (v): Wrong[] => (textOf(v, 'way') === 'diff' ? [[(v.a - v.b) ** 2, 'That squares the difference. The difference of the squares is something else.'], [v.a * v.a + v.b * v.b, 'That adds the squares.'], [2 * (v.a - v.b), 'Squaring isn’t doubling.']] : [[v.a * v.a + v.b * v.b, 'The small square is taken away.'], [v.a * v.a, `That leaves out the ${v.b} squared.`], [v.a * v.a - v.b, `Square the ${v.b} too.`]]),
    },
    {
      kind: 'whole-number triangles', at: [0, 3, 0],
      make: (r) => until(() => { const n = r.int(1, 7), k = r.int(n + 1, 10); return { q: `${m('(m^2 − n^2)^2 + (2mn)^2 = (m^2 + n^2)^2')} makes right triangles. With ${m(`m = ${k}`)} and ${m(`n = ${n}`)}, what is the longest side?`, v: { k, n }, num: k * k + n * n } }),
      steps: (v) => ['In a right triangle, the two short sides’ squares add to the longest side’s square.', `So the longest side is what’s squared on the right: ${m('m^2 + n^2')}.`, `Put the numbers in: ${v.k * v.k} + ${v.n * v.n} = ${v.k * v.k + v.n * v.n}`],
      slips: (v): Wrong[] => [[v.k * v.k - v.n * v.n, 'That’s one of the short sides.'], [2 * v.k * v.n, 'That’s one of the short sides.'], [(v.k * v.k + v.n * v.n) ** 2, 'That’s the longest side squared.'], [(v.k + v.n) ** 2, 'Square each number first, and then add.']],
    },
    {
      kind: 'match the two sides', at: [0, 5, 0],
      make: (r) => until(() => { const [p, q] = distinct(r, 2, () => nz(r, 1, 5)), a = nz(r, 1, 6), b = nz(r, 1, 6), first = r.bool(), one = [a + b, a * p + b * q]; return a + b && one[1] && Math.abs(a) !== Math.abs(b) ? { q: `${m(`${poly(one)} = a${bin(1, p)} + b${bin(1, q)}`)} is true for every x. What is ${m(first ? 'a' : 'b')}?`, v: { p, q, a, b, first: Number(first) }, num: first ? a : b } : null }),
      steps(v) { const [p, q, want, l] = v.first ? [v.p, v.q, v.a, 'a'] : [v.q, v.p, v.b, 'b'], x = -q, left = (v.a + v.b) * x + v.a * v.p + v.b * v.q; return ['It’s true for every x, so pick the one that helps most.', `When x is ${N(x)}, ${m(poly([1, q]))} is 0, and the other letter is gone.`, `The left side comes to ${N(left)}, and ${m(poly([1, p]))} comes to ${N(x + p)}.`, ...(x + p === 1 ? [] : [`So ${m(`${sum([[x + p, l]])} = ${N(left)}`)}.`]), `${x + p === 1 ? 'So' : `Divide by ${N(x + p)}:`} ${m(`${l} = ${N(want)}`)}`] },
      slips: (v): Wrong[] => { const [mine, other] = v.first ? [v.a, v.b] : [v.b, v.a]; return [[other, 'That’s the other letter.'], [-mine, 'Check the signs when you put the number in.'], [v.a + v.b, 'That’s what the two letters add up to.']] },
    },
    {
      kind: 'from a sum and a product', at: [0, 0, 6],
      make: (r) => until(() => {
        const s = nz(r, 2, 9), p = nz(r, 1, 12), i = r.int(0, 3), ans = [s * s - 2 * p, s * s - 4 * p, s ** 3 - 3 * s * p, 0][i]
        if (i === 3) { const d = r.int(2, 9), sum2 = d * d + 2 * p; return p > 0 ? { q: `If ${m(`x − y = ${d}`)} and ${m(`xy = ${p}`)}, what is ${m('x^2 + y^2')}?`, v: { s: d, p, i }, num: sum2 } : null }
        return Math.abs(ans) < 400 && ans && s * s >= 4 * p ? { q: `If ${m(`x + y = ${N(s)}`)} and ${m(`xy = ${N(p)}`)}, what is ${m(['x^2 + y^2', '(x − y)^2', 'x^3 + y^3'][i])}?`, v: { s, p, i }, num: ans } : null
      }),
      steps: (v) => ([
        ['Square the sum, and both squares are in it: `(x + y)^2 = x^2 + 2xy + y^2`.', `So take away twice the product: ${N(v.s * v.s)} − 2 × ${neg(v.p)} = ${N(v.s * v.s - 2 * v.p)}`],
        ['Compare the two squares: `(x + y)^2 − (x − y)^2 = 4xy`.', `So take four times the product from the sum squared: ${N(v.s * v.s)} − 4 × ${neg(v.p)} = ${N(v.s * v.s - 4 * v.p)}`],
        ['Cube the sum: `(x + y)^3 = x^3 + 3x^2y + 3xy^2 + y^3`.', 'The two middle terms share a factor: `3x^2y + 3xy^2 = 3xy(x + y)`.', `So take that away: ${neg(v.s)} × ${neg(v.s)} × ${neg(v.s)} − 3 × ${neg(v.p)} × ${neg(v.s)} = ${N(v.s ** 3 - 3 * v.s * v.p)}`],
        ['Square the difference: `(x − y)^2 = x^2 − 2xy + y^2`.', `The squares are short by twice the product, so add it: ${N(v.s * v.s)} + 2 × ${neg(v.p)} = ${N(v.s * v.s + 2 * v.p)}`],
      ][v.i]),
      slips: (v): Wrong[] => ([[[v.s * v.s, 'The square of a sum has 2xy in it too. Take that away.'], [v.s * v.s - v.p, 'It’s twice the product: x times y comes up two times.'], [v.s * v.s + 2 * v.p, 'The 2xy has to be taken away, not added.']], [[v.s * v.s, 'That’s the square of the sum.'], [v.s * v.s - 2 * v.p, 'That’s the two squares added. Another 2xy comes off for the difference squared.'], [v.s * v.s + 4 * v.p, 'The 4xy has to be taken away, not added.']], [[v.s ** 3, 'The cube of a sum has more in it than the two cubes.'], [v.s ** 3 - 3 * v.p, 'The middle terms are 3xy times the sum.'], [v.s * (v.s * v.s - v.p), 'It’s three times the product, not one.']], [[v.s * v.s, 'The square of a difference has −2xy in it. Put that back.'], [v.s * v.s - 2 * v.p, 'The square of a difference is already short by 2xy, so add it.'], [v.s * v.s + v.p, 'It’s twice the product: x times y comes up two times.']]] as Wrong[][])[v.i],
    },
    {
      kind: 'only sometimes true', at: [0, 0, 5],
      make: (r) => until(() => { const a = nz(r, 1, 9), x = r.int(-6, 6), b = r.bool(0.5) ? 0 : nz(r, 1, 9), c = (2 * a - b) * x + a * a; return 2 * a !== b && Math.abs(c) < 150 && c && (x || !b) ? { q: `${m(`${bin(1, a)}^2 = ${poly([1, b, c])}`)} isn’t true for every x, only for one. For what x is it true?`, v: { a, b, c, x }, num: x } : null }),
      steps: (v) => [`Multiply out the left side: ${m(`${bin(1, v.a)}^2 = ${poly([1, 2 * v.a, v.a * v.a])}`)}.`, `Both sides have ${m('x^2')}, so what’s left has to match: ${m(`${poly([2 * v.a, v.a * v.a])} = ${poly([v.b, v.c])}`)}.`, ...(v.x ? [`Get x on one side: ${m(`${sum([[2 * v.a - v.b, 'x']])} = ${N(v.c - v.a * v.a)}`)}.`, `Divide by ${N(2 * v.a - v.b)}: ${m(`x = ${N(v.x)}`)}`] : ['The plain numbers match already, so the x term has to be 0.', `So ${m('x = 0')}`])],
      slips: (v): Wrong[] => [[-v.x, 'Check the signs.'], [v.a, 'Put that in both sides and compare them.'], ...(v.x ? [[0, 'When x is 0, the two plain numbers would have to be equal.'] as Wrong, [frac(v.c - v.a * v.a, 2 * v.a), 'There’s an x term on the right too.'] as Wrong] : [])],
    },
  ])

// ---------- 10.20 The binomial theorem ----------

const row = (n: number): number[] => Array.from({ length: n + 1 }, (_, k) => choose(n, k))
const upTo = (s: string, k: number): string => (k === 0 ? '' : k === 1 ? s : `${s}^${k}`)
/** (ax + b)^n multiplied out. */
const opened = (a: number, b: number, n: number): number[] => row(n).map((c, j) => c * a ** (n - j) * b ** j)
/** One term before it's worked out: "10(2x)^2(−3)^3". */
const raw = (a: number, b: number, n: number, j: number, other = ''): string => { const c = choose(n, j), X = a === 1 ? 'x' : br(sum([[a, 'x']])), B = other ? (b === 1 ? other : br(sum([[b, other]]))) : br(N(b)); return `${c > 1 ? c : ''}${upTo(X, n - j)}${upTo(B, j)}` || '1' }
const expandSteps = (v: Vals): string[] => {
  const cs = opened(v.a, v.b, v.n), terms = row(v.n).map((_, j) => raw(v.a, v.b, v.n, j))
  return [`Row ${v.n} of Pascal’s triangle gives the numbers: ${row(v.n).join(', ')}.`, `Powers of ${m(sum([[v.a, 'x']]))} go down from ${v.n}, and powers of ${N(v.b)} go up from 0.`, `So it’s ${m(terms.join(' + '))}.`, `Work out each number: ${m(poly(cs))}`]
}
const expandSlips = (v: Vals): Wrong[] => [
  [poly(cs0(v)), 'There are more terms than the first and the last. Every power in between comes up too.'], [poly(row(v.n).map((c, j) => c * v.a ** (v.n - j) * Math.sign(v.b) ** j * (j ? Math.abs(v.b) : 1))), `The powers of ${N(v.b)} go up from term to term.`],
  ...(v.a > 1 ? [[poly(row(v.n).map((c, j) => c * (j < v.n ? v.a : 1) * v.b ** j)), `The ${v.a} is raised to each power too, along with x.`] as Wrong] : []), ...(v.b < 0 ? [[poly(opened(v.a, -v.b, v.n)), 'An odd power of a negative number is negative, so the signs alternate.'] as Wrong] : []), [poly(row(v.n).map((_, j) => v.a ** (v.n - j) * v.b ** j)), 'Each term is multiplied by its number from Pascal’s triangle.'],
]
/** Only the two ends: what "raise each part" gives. */
const cs0 = (v: Vals): number[] => row(v.n).map((_, j) => (j === 0 ? v.a ** v.n : j === v.n ? v.b ** v.n : 0))
const power = (v: { a: number; b: number; n: number }): string => `${bin(v.a, v.b)}^${v.n}`
const expand = (a: number, b: number, n: number) => ({ q: `Expand ${m(power({ a, b, n }))}. Answer in standard form.`, v: { a, b, n }, text: poly(opened(a, b, n)), form: 'standard' as const })
const oneTerm = (a: number, b: number, n: number, k: number) => ({ q: `What is the coefficient of ${m(upTo('x', k))} in ${m(power({ a, b, n }))}?`, v: { a, b, n, k }, num: opened(a, b, n)[n - k] })
const oneSteps = (v: Vals): string[] => { const j = v.n - v.k, c = choose(v.n, j), top = v.a ** v.k, low = v.b ** j; return [`For ${m(upTo('x', v.k))}, x is picked ${v.k === 1 ? 'once' : `${v.k} times`} out of ${v.n}, and ${N(v.b)} the other ${j === 1 ? 'time' : `${j} times`}.`, `There are ${c} ways to pick them.`, ...(v.a > 1 || v.b !== 1 ? [`So the term is ${m(raw(v.a, v.b, v.n, j))}.`, `Its number is ${[c, ...(v.a > 1 ? [top] : []), low].map((x, i) => (i ? neg(x) : N(x))).join(' × ')} = ${N(c * top * low)}`] : [`Each one adds 1 to the coefficient, so it’s ${c}`])] }
const oneSlips = (v: Vals): Wrong[] => { const j = v.n - v.k, c = choose(v.n, j); return [...(v.b !== 1 || v.a > 1 ? [[c, 'That’s only the number of ways. The numbers inside the parentheses are raised to their powers too.'] as Wrong] : []), ...(v.a > 1 ? [[c * v.a * v.b ** j, `The ${v.a} is raised to the power too, along with x.`] as Wrong] : []), ...(v.b < 0 && j % 2 ? [[c * v.a ** v.k * (-v.b) ** j, 'An odd power of a negative number is negative.'] as Wrong] : []), [v.a ** v.k * v.b ** j, 'That leaves out how many ways there are to pick them.'], [c * v.a ** j * v.b ** v.k, 'The two powers are swapped.'], [v.n * v.k, `Multiplying ${v.n} by ${v.k} doesn’t count the ways. Use Pascal’s triangle.`]] }
const S1020 = skill('ma.s10.20',
  'Multiplying out a power like `(x + 2)^5` without multiplying it out bit by bit.',
  'Each term of `(x + 2)^5` picks x from some of the five and 2 from the others. Pascal’s triangle says how many ways there are: 1, 5, 10, 10, 5, 1. The powers of x go down from 5 while the powers of 2 go up from 0. So you can write any one term without the rest.',
  [
    {
      kind: 'expand', at: [6, 0, 0],
      make(r) { const n = r.int(3, 5); return expand(1, n === 5 ? nz(r, 1, 1) : n === 4 ? nz(r, 1, 2) : nz(r, 1, 5), n) },
      steps: (v) => expandSteps(v), slips: expandSlips,
    },
    {
      kind: 'one coefficient', at: [5, 0, 0],
      make: (r) => { const n = r.int(5, 10); return oneTerm(1, 1, n, r.int(2, n - 1)) },
      steps: (v) => [...oneSteps(v).slice(0, 1), `Count the ways with row ${v.n} of Pascal’s triangle: ${row(v.n).join(', ')}. Start from 0, and it’s number ${v.n - v.k}.`, ...oneSteps(v).slice(2)],
      slips(v) { const j = v.n - v.k; return [[choose(v.n, j - 1), 'That’s the one before it in the row. The first number, 1, is number 0.'], [choose(v.n, j + 1), 'That’s the one after it in the row. The first number, 1, is number 0.'], [choose(v.n - 1, j), `That’s from row ${v.n - 1}. Row ${v.n} starts 1, ${v.n}.`], ...oneSlips(v)] },
    },
    {
      kind: 'a number with x', at: [0, 5, 0],
      make: (r) => until(() => { const n = r.int(3, 4), a = r.int(2, n === 3 ? 5 : 3), b = nz(r, 1, n === 3 ? 4 : 2); return gcd(a, b) === 1 ? expand(a, b, n) : null }),
      steps: (v) => expandSteps(v), slips: expandSlips,
    },
    {
      kind: 'one term', at: [0, 6, 0],
      make: (r) => until(() => { const n = r.int(5, 9), k = r.int(1, n - 1), b = nz(r, 2, 4), a = oneTerm(1, b, n, k); return Math.abs(a.num) <= 6000 ? a : null }),
      steps: oneSteps, slips: oneSlips,
    },
    {
      kind: 'a number on each', at: [0, 0, 5],
      make: (r) => until(() => { const n = r.int(4, 7), k = r.int(1, n - 1), x = r.int(2, 3), b = nz(r, 1, 5), a = oneTerm(x, b, n, k); return gcd(x, b) === 1 && Math.abs(a.num) <= 9000 ? a : null }),
      steps: oneSteps, slips: oneSlips,
    },
    {
      kind: 'where x cancels', at: [0, 0, 4],
      make: (r) => until(() => { const u = r.int(1, 2), n = u === 1 ? 2 * r.int(2, 4) : 3 * r.int(1, 2), b = nz(r, 1, 3), j = u === 1 ? n / 2 : (2 * n) / 3, c = choose(n, j) * b ** j; return Math.abs(c) <= 6000 ? { q: `Expand ${m(`(${upTo('x', u)} ${b < 0 ? '−' : '+'} ${Math.abs(b)}/x)^${n}`)}. Which number is on its own, with no x?`, v: { u, n, b, j }, num: c } : null }),
      steps(v) { const X = upTo('x', v.u), c = choose(v.n, v.j), B = `(${N(v.b)}/x)`; return [`Each term picks ${m(X)} from some of the ${v.n}, and ${m(`${N(v.b)}/x`)} from the rest.`, `${v.u === 1 ? 'The x’s cancel when both are picked equally often' : `One ${m('x^2')} cancels two of the others`}: ${v.n - v.j} and ${v.j}.`, `That term is ${m(`${c}${upTo(v.u === 1 ? 'x' : '(x^2)', v.n - v.j)}${upTo(B, v.j)}`)}.`, `Its number is ${c} × ${neg(v.b ** v.j)} = ${N(c * v.b ** v.j)}`] },
      slips: (v): Wrong[] => [[choose(v.n, v.j), `That’s only the number of ways. ${N(v.b)} is raised to a power too.`], [v.b ** v.j, 'That leaves out how many ways there are to pick them.'], [v.b ** v.n, 'There’s still an x on the bottom of that term.'], [choose(v.n, v.j) * v.b, `The ${N(v.b)} is picked ${v.j} times, so it’s raised to that power.`]],
    },
    {
      kind: 'all of them added', at: [0, 0, 3],
      make: (r) => until(() => { const n = r.int(4, 9), a = r.int(2, 6), b = nz(r, 1, 6), t = (a + b) ** n; return t && Math.abs(a + b) > 1 && Math.abs(t) <= 9999 ? { q: `When ${m(power({ a, b, n }))} is multiplied out, what do all its coefficients add up to?`, v: { a, b, n }, num: t } : null }),
      steps: (v) => ['When x is 1, every power of x is 1, and only the coefficients are left.', `So put 1 in, and there’s nothing to expand: ${m(`${v.a} ${v.b < 0 ? '−' : '+'} ${Math.abs(v.b)} = ${N(v.a + v.b)}`)}.`, `Raise that to the power: ${m(`${neg(v.a + v.b)}^${v.n} = ${N((v.a + v.b) ** v.n)}`)}`],
      slips: (v): Wrong[] => [[2 ** v.n, 'That’s what a row of Pascal’s triangle adds up to. The numbers inside the parentheses count too.'], [v.a ** v.n + v.b ** v.n, 'That’s only the first coefficient and the last.'], [(v.a + v.b) * v.n, 'Raise it to the power. Don’t multiply.']],
    },
  ])

export const GRAPH_MAKERS: Readonly<Record<string, FullMaker>> = { 'ma.s10.18': S1018, 'ma.s10.19': S1019, 'ma.s10.20': S1020 }
