// 11.12 Quadratic models from data: readings that go up by more each time, or
// up and then down, and what the curve through them says about the rest.

import { as, fr, m, N, Q, S, sol, term, type Frame, type Rng, type Solved } from './kit.ts'
import { frac, type Frac } from '../../frac.ts'

type V = Record<string, number>
/** ax² + bx + c, for whole numbers (a can be a half when b makes up for it). */
const f = (v: V, x: number): number => (v.a * x * x + v.b * x) / (v.half ? 2 : 1) + v.c
/** Whole readings at each x, all of them positive and different. */
const good = (v: V, xs: readonly number[], most: number): boolean => { const ys = xs.map((x) => f(v, x)); return ys.every((y) => Number.isInteger(y) && y > 0 && y <= most) && new Set(ys).size === ys.length }
const range = (n: number, from = 1): number[] => Array.from({ length: n }, (_, i) => i + from)
const list = (xs: readonly number[]): string => `${xs.slice(0, -1).map((x) => S(x)).join(', ')} and ${S(xs.at(-1)!)}`

// ---------- the next one, and how the change grows ----------

const pickRow = (a: [number, number], b: [number, number], c: [number, number], most: number, from = 1, half = false) => (r: Rng) => { const v = { a: r.int(...a), b: r.int(...b), c: r.int(...c), half: Number(half) }; return good(v, range(5, from), most) && f(v, from) < f(v, from + 1) ? v : null }
const changes = (ys: readonly number[]): number[] => ys.slice(1).map((y, i) => y - ys[i])
/** Four readings a step apart, and the fifth. */
const next = (v: V, from = 1): Solved => { const ys = range(4, from).map((x) => f(v, x)), d = changes(ys), up = d[1] - d[0], more = d[2] + up; return sol(ys[3] + more, [
  `Look at the changes: ${list(d)}.`, `Those go up by ${up} each time, and with a quadratic they keep doing that.`, `So the next change is ${d[2]} + ${up} = ${more}.`, `Add it on: ${S(ys[3])} + ${more} = ${S(ys[3] + more)}`,
], [[ys[3] + d[2], 'That uses the last change again. The change itself grows.'], [ys[3] + up, 'That’s how much the change grows by. Add the whole next change.'], [2 * ys[3] - ys[2] + 2 * up, 'The change grows by the same amount each time.']]) }
const grows = (v: V, from = 1): Solved => { const ys = range(4, from).map((x) => f(v, x)), d = changes(ys), up = d[1] - d[0]; return sol(up, [`First find each change: ${list(d)}.`, 'If those were all the same, the graph would be a straight line. They aren’t.', `See how much they go up by: ${d[1]} − ${d[0]} = ${up}, and ${d[2]} − ${d[1]} = ${up}`], [[d[0], 'That’s the first change. See how the changes themselves grow.'], [d[2], 'That’s the last change. See how the changes themselves grow.'], [Q(up, 2), 'That’s the number in front of the square. The question asks how much the change grows.']]) }
const four = (v: V, from = 1) => range(4, from).map((x) => f(v, x))
const NEXT = as('the next one', [
  fr('tiles', '1', pickRow([1, 3], [0, 4], [0, 3], 120), (v) => `Each picture in a tile pattern is a size bigger than the one before. The first four take ${list(four(v))} tiles, and a quadratic fits them.`, () => 'How many tiles does the fifth one take?', (v) => next(v)),
  fr('ramp', '12', pickRow([1, 4], [1, 9], [0, 0], 200), (v) => `A ball rolls down a ramp, and a quadratic fits how far it has gone. After 1, 2, 3 and 4 seconds, that’s ${list(four(v))} inches.`, () => 'How many inches has it gone after 5 seconds?', (v) => next(v)),
  fr('braking', '12', (r) => { const v = { a: r.int(4, 7), b: r.int(8, 14), c: 0, half: 0 }; return good(v, range(5), 300) ? v : null }, (v) => `At 10, 20, 30 and 40 miles per hour, a car needs about ${list(four(v))} feet to stop. A quadratic fits those distances.`, () => 'About how many feet does it need at 50 miles per hour?', (v) => next(v)),
  fr('league', '1', (r) => { const n = r.int(2, 8); return { a: 1, b: 2 * n - 1, c: (n * (n - 1)) / 2, half: 1, n } }, (v) => `In a league, every team plays every other team once. With ${v.n + 1}, ${v.n + 2}, ${v.n + 3} and ${v.n + 4} teams, that’s ${list(four(v))} games, and a quadratic fits.`, (v) => `How many games is it with ${v.n + 5} teams?`, (v) => next(v)),
  fr('videos', '12', pickRow([2, 9], [0, 20], [10, 60], 500), (v) => `A new song’s plays go up faster every day. In its first four days it had ${list(four(v))} plays a day, and a quadratic fits them well.`, () => 'How many plays does that give for the fifth day?', (v) => next(v)),
  fr('stack', '1', pickRow([1, 3], [0, 4], [0, 0], 100), (v) => `Cans are stacked against a wall, and each row down is longer. Stacks of 1, 2, 3 and 4 rows take ${list(four(v))} cans, and a quadratic fits.`, () => 'How many cans does a stack of 5 rows take?', (v) => next(v)),
  fr('glass', '12', pickRow([2, 6], [3, 12], [5, 25], 400), (v) => `A shop’s prices for square windows fit a quadratic. Sides of 1, 2, 3 and 4 feet cost $${four(v).slice(0, 3).map((x) => S(x)).join(', $')} and $${S(f(v, 4))}.`, () => 'What does a window with 5-foot sides cost, in dollars?', (v) => next(v)),
])
const GROWS = as('how the change grows', [
  fr('sprint', '1', pickRow([1, 3], [2, 6], [0, 0], 120), (v) => `A moving bike speeds up. After 1, 2, 3 and 4 seconds it has gone ${list(four(v))} feet. Each second it goes farther than in the one before, by the same amount.`, () => 'By how many feet is each second’s distance longer than the one before?', (v) => grows(v)),
  fr('rink', '1', pickRow([2, 5], [1, 9], [10, 40], 300), (v) => `A rink counted its skaters for four weeks: ${list(four(v))}. Each week’s rise was bigger than the last one, by the same amount.`, () => 'By how many skaters did the rise itself grow each week?', (v) => grows(v)),
  fr('spiral', '1', pickRow([1, 4], [2, 8], [0, 0], 200), (v) => `A spiral of beads gets longer with each turn. After 1, 2, 3 and 4 turns it has ${list(four(v))} beads in all.`, () => 'How many more beads does each new turn need than the turn before it?', (v) => grows(v)),
])

// ---------- halfway between two equal readings ----------

const middle = (p: number, q: number, why: string): Solved => sol(Q(p + q, 2), ['A parabola is the same on both sides of its turn.', why, `So the turn is halfway between them: (${p} + ${q}) ÷ 2 = ${(p + q) / 2}`], [[Q(q - p, 2), 'That’s how far each one is from the middle.'], [q - p, 'That’s how far apart they are.'], [p + q, 'Halve that.']])
const even = (lo: number, hi: number, gap: [number, number]): Frame['pick'] => (r) => { const p = r.int(lo, hi), d = r.int(...gap); return { p, q: p + 2 * d } }
const HALF = as('where it turns', [
  fr('ball', '12', even(1, 4, [1, 3]), (v) => `A sensor reads the same height for a small rocket ${v.p} second${v.p === 1 ? '' : 's'} and ${v.q} seconds after its launch. A quadratic fits its height.`, () => 'After how many seconds is it highest?', (v) => middle(v.p, v.q, `It’s as high at ${v.p} as it is at ${v.q}, so the two are the same distance from the top.`)),
  fr('price', '12', even(1, 4, [1, 4]), (v) => `A stand makes the same profit on a day when lemonade is $${v.p} as when it’s $${v.q}. A quadratic fits its profit at each price.`, () => 'At what price is its profit greatest, in dollars?', (v) => middle(v.p, v.q, `The profits at $${v.p} and $${v.q} are equal, so the two prices are the same distance from the best one.`)),
  fr('arch', '1', even(2, 10, [3, 12]), (v) => `An arch follows a parabola. A bird sits on it ${v.p} feet from the left end, and another sits at the same height, ${v.q} feet from the left end.`, () => 'How many feet from the left end is the top of the arch?', (v) => middle(v.p, v.q, 'The birds are at the same height, so they’re the same distance from the top.')),
  fr('oven', '1', (r) => { const p = 5 * r.int(60, 72), d = 5 * r.int(2, 8); return { p, q: p + 2 * d } }, (v) => `A baker tries many oven settings, and a quadratic fits how high the bread rises. At ${v.p} and ${v.q} degrees, it rises the same amount.`, () => 'At how many degrees should it rise the most?', (v) => middle(v.p, v.q, 'Those two are equal, so they’re the same distance from the best setting.')),
  fr('engine', '1', even(20, 40, [4, 14]), (v) => `A car gets the same distance from a gallon at ${v.p} miles per hour as at ${v.q}. A quadratic fits how far it goes at each speed.`, () => 'At what speed does it go farthest on a gallon, in miles per hour?', (v) => middle(v.p, v.q, 'Those two are equal, so they’re the same distance from the best speed.')),
])

// ---------- from where it turns ----------

/** Turns at h with k there, and goes through (p, y): what it is at x, or the number in front. */
const turnAt = (v: V, x: number): number => v.k + v.a * (x - v.h) ** 2
const fromTurn = (v: V, t: string, best: string): Solved => { const y = turnAt(v, v.p), z = turnAt(v, v.x), d = v.p - v.h, e = v.x - v.h; return sol(z, [
  `The turn gives most of it: ${m(`a(${t} − ${v.h})^2 + ${v.k}`)}. Only a is missing.`, `The other reading is ${Math.abs(d)} away from the turn: ${Math.max(v.p, v.h)} − ${Math.min(v.p, v.h)} = ${Math.abs(d)}. The square of that is ${d * d}.`,
  `It’s ${Math.abs(y - v.k)} ${y < v.k ? 'under' : 'over'} ${best}, so a is ${N(y - v.k)} ÷ ${d * d} = ${N(v.a)}.`, `Now ${v.x} is ${Math.abs(e)} away, and the square of ${Math.abs(e)} is ${e * e}.`,
  `Times a: ${N(v.a)} × ${e * e} = ${N(v.a * e * e)}.`, `Count from ${best}: ${v.k} ${v.a < 0 ? '−' : '+'} ${Math.abs(v.a * e * e)} = ${z}`,
], [[v.k + (Math.abs(e) * (y - v.k)) / Math.abs(d), 'That treats it as a straight line. On a parabola it goes by the square of the distance.'] as const, [y, `That’s the reading at ${v.p}.`] as const, [Math.abs(v.a * e * e), 'That’s how far it is from the turn. Count from the turn’s own reading.'] as const].map(([n, s]): [number | Frac, string] => [Number.isInteger(n) ? n : Q(Math.round(n * d), d), s])) }
const pickTurn = (h: [number, number], k: [number, number], a: [number, number], reach: number, low = 1): ((r: Rng) => V | null) => (r) => { const v = { h: r.int(...h), k: r.int(...k), a: r.int(...a), p: 0, x: 0 }; v.p = v.h + r.int(1, reach) * (r.bool() ? 1 : -1); v.x = v.h + r.int(1, reach) * (r.bool() ? 1 : -1); return v.a && v.p > 0 && v.x > 0 && Math.abs(v.p - v.h) !== Math.abs(v.x - v.h) && turnAt(v, v.p) >= low && turnAt(v, v.x) >= low ? v : null }
/** One whose start, where the count is 0, is possible too. */
const from0 = (pick: (r: Rng) => V | null): ((r: Rng) => V | null) => (r) => { const v = pick(r); return v && turnAt(v, 0) >= 0 ? v : null }
const feet = (n: number): string => `${n} ${n === 1 ? 'foot' : 'feet'}`
const TURN = as('from where it turns', [
  fr('jet', '2', from0(pickTurn([3, 6], [18, 60], [-3, -1], 6, 2)), (v) => `A jet of water follows a parabola. Its highest point is ${v.k} inches up, ${v.h} feet from the nozzle. It’s ${turnAt(v, v.p)} inches up at ${feet(v.p)}.`, (v) => `How many inches up is it ${feet(v.x)} from the nozzle?`, (v) => fromTurn(v, 'x', 'the top')),
  fr('tent', '23', pickTurn([5, 7], [30, 45], [1, 1], 4), (v) => `A quadratic fits how warm a tent is overnight. It’s coldest ${v.h} hours after sunset, at ${v.k} degrees. ${v.p === 1 ? 'One hour' : `At ${v.p} hours`} after sunset it’s ${turnAt(v, v.p)} degrees.`, (v) => `How many degrees does that give at ${v.x} hour${v.x === 1 ? '' : 's'} after sunset?`, (v) => fromTurn(v, 'x', 'the lowest'), [2, 6, (x) => `The tent sleeps ${x} people.`, 1, 'the number of people']),
  fr('sales', '23', pickTurn([6, 15], [80, 300], [-5, -1], 5, 20), (v) => `A shop makes the most from its mugs at $${v.h} each: $${v.k} a month. At $${v.p}, it makes $${turnAt(v, v.p)}. A quadratic fits what it makes at each price.`, (v) => `How much a month does that give at $${v.x}, in dollars?`, (v) => fromTurn(v, 'x', 'the most'), [3, 9, (x) => `The mugs come in ${x} colors.`, 1, 'the number of colors']),
  fr('cable', '23', pickTurn([4, 6], [24, 36], [1, 1], 4), (v) => `The rope rail of a footbridge hangs close to a parabola. It’s lowest ${v.h} feet along, ${v.k} inches above the path. At ${feet(v.p)} along, it’s ${turnAt(v, v.p)} inches above it.`, (v) => `How many inches above the path is it ${feet(v.x)} along?`, (v) => fromTurn(v, 'x', 'the lowest')),
  fr('study', '23', pickTurn([6, 9], [60, 95], [-3, -1], 4, 20), (v) => `In a survey, people who slept ${v.h} hours got the best scores on a puzzle, ${v.k} on average. At ${v.p} hours, the average was ${turnAt(v, v.p)}. A quadratic fits.`, (v) => `What average does that give for ${v.x} hours?`, (v) => fromTurn(v, 'x', 'the best'), [2, 9, (x) => `The survey asked ${x * 100} people.`, 1, 'the number of people']),
])

// ---------- the number in front ----------

/** From readings at 0, 1 and 2, or a step apart: a is half of how much the change grows. */
const lead = (v: V, from: number): Solved => { const ys = range(3, from).map((x) => f(v, x)), d = changes(ys), up = d[1] - d[0], a = Q(up, 2); return sol(a, [
  `The changes are ${d[0]} and ${d[1]}, so the change grows by ${up}.`, `For ${m('x^2')} alone, the readings go 0, 1, 4, 9, and the changes 1, 3, 5. They grow by 2.`, `So the number in front is half of ${up}: ${up} ÷ 2 = ${N(a)}`,
], [[up, 'Even with 1 in front, the change grows by 2. Halve it.'], [d[0], 'That’s the first change. Compare it with the next one.'], [2 * up, 'Halve it, not double it.']]) }
const LEAD = as('the number in front', [
  fr('drip', '2', pickRow([1, 9], [0, 9], [2, 12], 300, 0), (v) => `A quadratic fits how much water is in a bucket: ${f(v, 0)} ounces at the start, ${f(v, 1)} after 1 minute and ${f(v, 2)} after 2 minutes. It has the form ${m('at^2 + bt + c')}.`, () => 'What is a?', (v) => lead(v, 0)),
  fr('growth', '23', pickRow([1, 9], [1, 9], [2, 30], 400, 0), (v) => `A plant’s height fits ${m('h = at^2 + bt + c')}, with t in weeks. It was ${f(v, 0)} millimeters tall when it was planted, ${f(v, 1)} after a week and ${f(v, 2)} after two.`, () => 'What is a?', (v) => lead(v, 0), [2, 9, (x) => `It gets ${x} ounces of water a week.`, 1, 'the water']),
  fr('cost', '2', pickRow([2, 9], [5, 20], [20, 90], 500, 1), (v) => `Making signs costs $${f(v, 1)} for 1 sign, $${f(v, 2)} for 2 and $${f(v, 3)} for 3. The cost fits ${m('ax^2 + bx + c')} for x signs.`, () => 'What is a?', (v) => lead(v, 1)),
  fr('train', '2', pickRow([1, 6], [0, 12], [0, 0], 300, 1), (v) => `A model train speeds up along a track. It’s ${f(v, 1)}, ${f(v, 2)} and ${f(v, 3)} centimeters along after 1, 2 and 3 seconds, and ${m('d = at^2 + bt + c')} fits.`, () => 'What is a?', (v) => lead(v, 1)),
])

// ---------- three readings ----------

/** Readings at 0, p and q: what it is at x. */
const three = (v: V, t: string): Solved => { const y = (x: number) => f(v, x), [u, w] = [(y(v.p) - v.c) / v.p, (y(v.q) - v.c) / v.q], z = y(v.x), F = (n: number) => N(Number.isInteger(n) ? n : frac(Math.round(n * v.p * v.q), v.p * v.q)); return sol(z, [
  `Write it as ${m(`a${t}^2 + b${t} + c`)}. The reading at 0 is c, so ${m(`c = ${v.c}`)}.`, ...[[v.p, u], [v.q, w]].flatMap(([x, k]) => [
    `At ${x}: ${m(`${term(x * x, 'a')} + ${term(x, 'b')} + ${v.c} = ${y(x)}`)}.`, `Take away ${v.c}: ${m(`${term(x * x, 'a')} + ${term(x, 'b')} = ${N(y(x) - v.c)}`)}.`, ...(x === 1 ? [] : [`Divide by ${x}: ${m(`${term(x, 'a')} + b = ${F(k)}`)}.`]),
  ]),
  `Take the first of those from the second: ${m(`${term(v.q - v.p, 'a')} = ${F(w - u)}`)}.`, ...(v.q - v.p === 1 ? [] : [`Divide by ${v.q - v.p}: ${m(`a = ${N(v.a)}`)}.`]), `Put that back in: ${m(`${N(v.a * v.p)} + b = ${F(u)}`)}, so ${m(`b = ${N(v.b)}`)}.`,
  `Put ${v.x} in: ${N(v.a * v.x * v.x)} ${v.b < 0 ? '−' : '+'} ${Math.abs(v.b * v.x)} + ${v.c} = ${S(z)}`,
], [[Q((y(v.q) - y(v.p)) * (v.x - v.q) + y(v.q) * (v.q - v.p), v.q - v.p), 'That goes on in a straight line. A quadratic bends.'], [z - v.c, `Add the ${v.c} it had at 0.`], [v.a * v.x * v.x + v.c, 'That leaves out the middle term.']]) }
const pickThree = (a: [number, number], b: [number, number], c: [number, number], far: number, most: number): ((r: Rng) => V | null) => (r) => { const p = r.int(1, 3), q = p + r.int(1, 3), v = { a: r.int(...a), b: r.int(...b), c: r.int(...c), half: 0, p, q, x: r.int(q + 1, q + far) }; return v.a && v.b && good(v, [0, p, q, v.x], most) ? v : null }
/** One that keeps going down as far as it's asked about. */
const falling = (...how: Parameters<typeof pickThree>): ((r: Rng) => V | null) => (r) => { const v = pickThree(...how)(r); return v && 2 * v.a * v.x + v.b <= 0 ? v : null }
/** A meter that never reads lower than a quiet room. */
const quiet = (pick: (r: Rng) => V | null): ((r: Rng) => V | null) => (r) => { const v = pick(r); return v && f(v, v.x) >= 25 ? v : null }
const THREE = as('three readings', [
  fr('toss', '3', (r) => { const v = pickThree([-16, -16], [40, 120], [3, 9], 2, 400)(r); return v && v.b % 4 === 0 ? v : null }, (v) => `A camera reads the height of a ball: ${v.c} feet at the start, ${f(v, v.p)} feet after ${v.p} second${v.p === 1 ? '' : 's'} and ${f(v, v.q)} feet after ${v.q} seconds. A quadratic fits.`, (v) => `How many feet up is it after ${v.x} seconds?`, (v) => three(v, 't')),
  fr('visits', '3', pickThree([1, 6], [-9, 20], [20, 90], 4, 900), (v) => `A new website had ${v.c} visitors in week 0, ${f(v, v.p)} in week ${v.p} and ${f(v, v.q)} in week ${v.q}. A quadratic fits those counts.`, (v) => `How many visitors does that give for week ${v.x}?`, (v) => three(v, 'x'), [3, 9, (x) => `The site has ${x} pages.`, 1, 'the number of pages']),
  fr('tank', '3', falling([1, 3], [-40, -10], [100, 300], 4, 400), (v) => `A tank drains more and more slowly, and a quadratic fits it. It has ${v.c} liters at first, ${f(v, v.p)} after ${v.p} minute${v.p === 1 ? '' : 's'} and ${f(v, v.q)} after ${v.q} minutes.`, (v) => `How many liters are left after ${v.x} minutes?`, (v) => three(v, 't')),
  fr('ship', '3', pickThree([1, 5], [2, 20], [5, 40], 4, 900), (v) => `Shipping a crate costs $${v.c} plus an amount that depends on its width, and a quadratic fits. It’s $${f(v, v.p)} in all for ${v.p} ${v.p === 1 ? 'foot' : 'feet'} and $${f(v, v.q)} for ${v.q} feet.`, (v) => `What does it cost for ${v.x} feet, in dollars?`, (v) => three(v, 'x'), [2, 9, (x) => `It takes ${x} days to get there.`, 1, 'the number of days']),
  fr('bacteria', '3', pickThree([2, 9], [1, 15], [10, 60], 3, 900), (v) => `A colony covers ${v.c} square millimeters at noon. After ${v.p} hour${v.p === 1 ? '' : 's'} it covers ${f(v, v.p)}, and after ${v.q} hours ${f(v, v.q)}. A quadratic fits.`, (v) => `How many square millimeters does that give after ${v.x} hours?`, (v) => three(v, 't')),
  fr('noise', '3', quiet(falling([1, 4], [-30, -8], [60, 110], 3, 110)), (v) => `A quadratic fits how loud a fan reads on a meter. Right beside it, the meter says ${v.c}. It says ${f(v, v.p)} at ${v.p} ${v.p === 1 ? 'yard' : 'yards'} and ${f(v, v.q)} at ${v.q} yards.`, (v) => `What reading does that give at ${v.x} yards?`, (v) => three(v, 'x')),
])

// ---------- from where it's 0 ----------

/** 0 at both ends, w apart, and y high p from one end: how high in the middle, or somewhere else. */
const ends = (v: V, what: string): Solved => { const y = v.k * v.p * (v.w - v.p), z = v.k * v.x * (v.w - v.x), F = (a: number, b: number) => `${a} × ${b} = ${S(a * b)}`; return sol(z, [
  `It’s 0 at 0 and at ${v.w}, so it’s some number times ${m(`x(${v.w} − x)`)}.`, `At ${v.p}, that part is ${F(v.p, v.w - v.p)}.`, `There, ${what} is ${S(y)}, so the number is ${S(y)} ÷ ${S(v.p * (v.w - v.p))} = ${N(v.k)}.`,
  `At ${v.x}, the same part is ${F(v.x, v.w - v.x)}.`, `Times ${N(v.k)}: ${N(v.k)} × ${S(v.x * (v.w - v.x))} = ${S(z)}`,
], [[Q(y * v.x, v.p), 'That treats it as a straight line up from the end. A parabola bends.'], [y, `That’s at ${v.p}.`], [v.x * (v.w - v.x), 'There’s a number in front, too. The reading you have tells you what it is.']]) }
const pickEnds = (w: [number, number], k: [number, number], mid: boolean): ((r: Rng) => V | null) => (r) => { const v = { w: 2 * r.int(...w), k: r.int(...k), p: 0, x: 0 }; v.p = r.int(1, v.w / 2 - 1); v.x = mid ? v.w / 2 : r.int(1, v.w - 1); return v.x !== v.p && v.x + v.p !== v.w && (mid || v.x !== v.w / 2) && v.k * v.x * (v.w - v.x) <= 2000 ? v : null }
const ENDS = as('from where it’s 0', [
  fr('hoop', '3', pickEnds([4, 12], [1, 3], true), (v) => `A parabola-shaped arch is ${v.w} feet wide at the ground. It’s ${v.k * v.p * (v.w - v.p)} inches high at a spot ${v.p} ${v.p === 1 ? 'foot' : 'feet'} in from one end.`, () => 'How many inches high is it in the middle?', (v) => ends(v, 'the arch'), [2, 9, (x) => `It’s made of ${x * 10} stones.`, 1, 'the number of stones']),
  fr('profit', '3', pickEnds([5, 12], [2, 9], true), (v) => `A band sells shirts. It makes nothing at $0, and nothing at $${v.w}, since nobody buys one. At $${v.p} it makes $${v.k * v.p * (v.w - v.p)}, and a quadratic fits.`, () => 'What is the most it can make, in dollars?', (v) => ends(v, 'the money')),
  fr('jump', '3', (r) => { const v = pickEnds([4, 15], [1, 2], false)(r); return v && v.k * v.w * v.w <= 1000 ? v : null }, (v) => `A cricket’s jump is a parabola ${v.w} centimeters long. The cricket is ${v.k * v.p * (v.w - v.p)} millimeters off the ground when it has gone ${v.p} centimeter${v.p === 1 ? '' : 's'} forward.`, (v) => `How many millimeters up is it when it has gone ${v.x} centimeter${v.x === 1 ? '' : 's'} forward?`, (v) => ends(v, 'its height')),
  fr('river', '3', pickEnds([5, 18], [1, 2], true), (v) => `A river is ${v.w} meters wide, and a quadratic fits how deep it is from bank to bank. It’s ${v.k * v.p * (v.w - v.p)} centimeters deep ${v.p} meter${v.p === 1 ? '' : 's'} from the bank.`, () => 'How many centimeters deep is it in the middle?', (v) => ends(v, 'the depth')),
])

export const S1112: readonly Frame[] = [...NEXT, ...GROWS, ...HALF, ...TURN, ...LEAD, ...THREE, ...ENDS]
