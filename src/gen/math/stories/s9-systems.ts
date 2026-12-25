// 9.05 Word problems with systems.

import { as, at, fr, gcd, m, Q, S, Say, sol, term, usd, type Frame, type Rng, type Solved, type Tier } from './kit.ts'

const D = (n: number) => usd(n * 100)
type V = Record<string, number>
const OTHER = 'That’s the other one. Read again which one the question asks for.'

/**
 * x of one kind and y of another, n in all, worth p and q each: T altogether.
 * `whole` says where T comes from, when the story doesn't give it. `letters` and `names` go with the kinds in that order; the answer is x, or y when `second`.
 */
function tally(v: V, letters: [string, string], names: [string, string], what: string, second = false, whole = ''): Solved {
  const { x, y, p, q } = v, n = x + y, T = p * x + q * y, [a, b] = letters
  // Take away as many of the cheaper kind as there are in all: what's left comes from the dearer ones.
  const big = p > q, [hi, lo, k, l] = big ? [p, q, x, a] : [q, p, y, b], want = second ? y : x, wantL = second ? b : a
  return sol(want, [
    `Let ${m(a)} be ${names[0]} and ${m(b)} ${names[1]}. ${whole ? `One equation counts them: ${m(`${a} + ${b} = ${S(n)}`)}. One adds up ${what}. ${whole} = ${S(T)}, so ${m(`${term(p, a)} + ${term(q, b)} = ${S(T)}`)}.` : `One equation counts them, and one adds up ${what}: ${m(`${a} + ${b} = ${S(n)}`)} and ${m(`${term(p, a)} + ${term(q, b)} = ${S(T)}`)}`}`,
    `${lo === 1 ? '' : `Multiply the first by ${S(lo)}: ${m(`${lo}${a} + ${lo}${b} = ${S(lo * n)}`)}. `}Take ${lo === 1 ? 'the first' : 'that'} from the second: ${m(`${term(hi - lo, l)} = ${S(T - lo * n)}`)}${hi - lo === 1 ? '' : `, so ${m(`${l} = ${S(k)}`)}`}.`,
    ...(wantL === l ? [] : [`Then ${m(`${wantL} = ${S(n)} − ${S(k)} = ${S(want)}`)}.`]),
  ], [[second ? x : y, OTHER], [Q(T, second ? q : p), 'That would be right if all of it came from one kind.'], [Q(T, p + q), `They don’t come in equal numbers. There are ${S(n)} in all.`], [Q(n, 2), 'Half and half fits the count, but check it against the other fact.']])
}
/** Two whole counts, not equal, n in all. */
const counts = (n: [number, number], p: [number, number], q: [number, number], ok: (v: V) => boolean = () => true): Frame['pick'] => (r: Rng, t: Tier) => {
  const c = r.int(n[0], Math.round(n[1] * at(t, 0.5, 1, 1.5))), x = r.int(2, c - 2), v = { x, y: c - x, p: r.int(...p), q: r.int(...q) }
  return v.x !== v.y && v.p !== v.q && ok(v) ? v : null
}
/** Two amounts from what they make together and how far apart they are. */
function apart(v: V, letters: [string, string], names: [string, string], second = false): Solved {
  const { x, y } = v, [a, b] = letters, n = x + y, d = x - y, want = second ? y : x
  return sol(want, [
    `Let ${m(a)} be ${names[0]} and ${m(b)} ${names[1]}: ${m(`${a} + ${b} = ${S(n)}`)} and ${m(`${a} − ${b} = ${S(d)}`)}`, `Add the two equations, and ${b} cancels: ${m(`2${a} = ${S(n + d)}`)}, so ${m(`${a} = ${S(x)}`)}.`, ...(second ? [`Then ${m(`${b} = ${S(n)} − ${S(x)} = ${S(y)}`)}.`] : []),
  ], [[second ? x : y, OTHER], [n + d, 'That’s two of them. Divide by 2.'], [Q(n, 2), `That would be equal shares. They’re ${S(d)} apart.`], [n - d, 'That’s what’s left once the difference comes off, and it’s still two equal parts.']])
}
const gap = (x: [number, number], y: [number, number]): Frame['pick'] => (r, t) => { const v = { x: r.int(x[0], Math.round(x[1] * at(t, 0.7, 1, 1.4))), y: r.int(...y) }; return v.x > v.y + 1 ? v : null }

/** Two shopping lists: ax + by = c and dx + ey = f, with the price of x or y asked for. */
function lists(v: V, letters: [string, string], names: [string, string], second = false): Solved {
  const { a, b, d, e, x, y } = v, [p, q] = letters, c = a * x + b * y, f = d * x + e * y, g = second ? gcd(a, d) : gcd(b, e), k1 = (second ? d : e) / g, k2 = (second ? a : b) / g
  const [u, w] = second ? [b * k1, e * k2] : [a * k1, d * k2], [U, W] = [c * k1, f * k2], want = second ? y : x, wl = second ? q : p, gone = second ? p : q
  const times = [[k1, 'first', a, b, c], [k2, 'second', d, e, f]].filter(([k]) => (k as number) > 1).map(([k, w, s, t, z]) => `Multiply the ${w} by ${k}: ${m(`${term((k as number) * (s as number), p)} + ${term((k as number) * (t as number), q)} = ${S((k as number) * (z as number))}`)}`)
  return sol(want, [
    `Let ${m(p)} be ${names[0]} and ${m(q)} ${names[1]}: ${m(`${term(a, p)} + ${term(b, q)} = ${S(c)}`)} and ${m(`${term(d, p)} + ${term(e, q)} = ${S(f)}`)}`, ...times,
    `Now the ${gone} parts match, so take one equation from the other: ${m(`${term(Math.abs(u - w), wl)} = ${S(Math.abs(U - W))}`)}${Math.abs(u - w) === 1 ? '' : `, so ${m(`${wl} = ${S(want)}`)}`}.`,
  ], [[second ? x : y, OTHER], [Math.abs(U - W), `That’s for ${Math.abs(u - w)} of them. Divide.`], [Q(c, a + b), 'That shares it out equally, but the two kinds aren’t worth the same.'], [Q(c + f, a + b + d + e), 'That shares it out equally, but the two kinds aren’t worth the same.'], [x + y, 'That’s one of each. The question asks for one kind.']])
}
/** Numbers for two lists: the same count of y at tier 1, a multiple at tier 2, neither at tier 3. */
const orders = (x: [number, number], y: [number, number], second = false): Frame['pick'] => (r, t) => {
  const v = { a: r.int(1, 5), b: r.int(1, 5), d: r.int(1, 5), e: r.int(1, 5), x: r.int(...x), y: r.int(...y) }, [s, u, o, w] = second ? [v.a, v.d, v.b, v.e] : [v.b, v.e, v.a, v.d]
  const fits = t === 1 ? s === u && o !== w : t === 2 ? s !== u && (s % u === 0 || u % s === 0) : s % u !== 0 && u % s !== 0
  return fits && v.a * v.e !== v.b * v.d && v.x !== v.y ? v : null
}
const some = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`
const Some = (n: number, one: string) => `${Say(n)} ${n === 1 ? one : `${one}s`}`
/** With and against: speeds that add and take away. */
function stream(v: V, thing: string, flow: string, second: boolean): Solved {
  const { s, c, t, u } = v, fast = s + c, slow = s - c
  return sol(second ? c : s, [
    `Speed is distance over time: ${S(v.g)} ÷ ${t} = ${S(fast)} with ${flow}, and ${S(v.g)} ÷ ${u} = ${S(slow)} against it.`, `Let ${m('s')} be ${thing} and ${m('c')} the speed of ${flow}: ${m(`s + c = ${fast}`)} and ${m(`s − c = ${slow}`)}`, `Add them: ${m(`2s = ${2 * s}`)}, so ${m(`s = ${s}`)}.`, ...(second ? [`Then ${m(`c = ${fast} − ${s} = ${c}`)}.`] : []),
  ], [[second ? s : c, OTHER], [fast, `That’s the speed with ${flow} helping.`], [slow, `That’s the speed against ${flow}.`], [2 * (second ? c : s), 'Divide by 2: that’s two of them.']])
}
const streams = (slow: [number, number], c: [number, number], step = 1): Frame['pick'] => (r) => {
  const flow = r.int(...c) * step, s = r.int(...slow) * step + flow, fast = s + flow, back = s - flow, t = r.int(2, 6), g = fast * t
  return back > 0 && g % back === 0 && g / back <= 9 ? { s, c: flow, t, u: g / back, g } : null
}

export const S905: Frame[] = [
  // ----- how many, and what they're worth -----
  ...as('worth', [
  fr('concert2', '123', counts([20, 80], [9, 15], [4, 8], (v) => 5 * v.x >= v.x + v.y && 5 * v.x <= 3 * (v.x + v.y)), (v) => `A school concert sells ${v.x + v.y} tickets. Adults pay ${D(v.p)} and students pay ${D(v.q)}, and the tickets bring in ${D(v.p * v.x + v.q * v.y)}.`, () => 'How many adult tickets were sold?', (v) => tally(v, ['a', 's'], ['the adult tickets', 'the student tickets'], 'the money'), [45, 90, (x) => `The concert lasts ${x} minutes.`]),
  fr('hoops', '123', (r, t) => { const n = r.int(8, at(t, 14, 24, 32)), x = r.int(3, n - 3); return x * 2 !== n ? { x, y: n - x, p: 3, q: 2 } : null }, (v) => `${v.who} made ${v.x + v.y} shots in a basketball practice game. Some were worth 3 points, and the rest were worth 2. ${v.who} scored ${3 * v.x + 2 * v.y} points in all.`, () => 'How many of the shots were worth 3 points?', (v) => tally(v, ['t', 'w'], ['the 3-point shots', 'the 2-point shots'], 'the points'), [35, 60, (x) => `The game took ${x} minutes.`]),
  fr('farm', '12', (r, t) => { const n = r.int(12, at(t, 20, 45, 45)), x = r.int(3, n - 3); return x * 2 !== n ? { x, y: n - x, p: 4, q: 2 } : null }, (v) => `A farm has goats and chickens. There are ${v.x + v.y} heads and ${4 * v.x + 2 * v.y} legs.`, () => 'How many goats are there?', (v) => tally(v, ['g', 'c'], ['the goats', 'the chickens'], 'the legs')),
  fr('test', '12', (r) => { const n = r.pick([20, 25, 30]), x = r.int(4, n - 4); return x * 2 !== n ? { x, y: n - x, p: 5, q: 2 } : null }, (v) => `A test has ${v.x + v.y} questions, some worth 5 points and the rest worth 2. All of them together are worth ${5 * v.x + 2 * v.y} points.`, () => 'How many questions are worth 2 points?', (v) => tally(v, ['f', 't'], ['the 5-point questions', 'the 2-point questions'], 'the points', true)),
  fr('vans', '23', (r) => { const n = r.int(7, 16), x = r.int(2, n - 2); return x * 2 !== n ? { x, y: n - x, p: 12, q: 5 } : null }, (v) => `A camp takes ${12 * v.x + 5 * v.y} people on a trip in ${v.x + v.y} vehicles. Each van holds 12 people, each car holds 5, and all of them are full.`, () => 'How many vans are there?', (v) => tally(v, ['v', 'c'], ['the vans', 'the cars'], 'the people'), [18, 60, (x) => `The trip is ${x} miles long.`]),
  fr('plants3', '23', counts([10, 30], [6, 9], [2, 5]), (v) => `${v.who} buys ${v.x + v.y} plants for ${D(v.p * v.x + v.q * v.y)}. Ferns cost ${D(v.p)} each and herbs cost ${D(v.q)} each.`, () => 'How many of the plants are herbs?', (v) => tally(v, ['f', 'h'], ['the ferns', 'the herbs'], 'the cost', true), [2, 8, (x) => `They fill ${x} shelves.`]),
  fr('jobs', '23', counts([8, 16], [14, 20], [10, 13]), (v) => `${v.who} worked ${v.x + v.y} hours last week at two jobs. Tutoring pays ${D(v.p)} an hour, and the bakery pays ${D(v.q)}. ${v.who} earned ${D(v.p * v.x + v.q * v.y)} in all.`, (v) => `How many hours did ${v.who} spend tutoring?`, (v) => tally(v, ['t', 'c'], ['the hours of tutoring', 'the hours at the bakery'], 'the pay')),
  fr('coins2', '23', (r) => { const n = r.int(12, 40), x = r.int(3, n - 3); return x * 2 !== n ? { x, y: n - x, p: 25, q: 5 } : null }, (v) => `A parking meter holds ${v.x + v.y} coins, all quarters and nickels, worth ${usd(25 * v.x + 5 * v.y)}.`, () => 'How many of the coins are nickels?', (v) => tally(v, ['q', 'n'], ['the quarters', 'the nickels'], 'the cents', true)),
  fr('boxes', '12', (r) => { const n = r.int(8, 20), x = r.int(2, n - 2); return x * 2 !== n ? { x, y: n - x, p: 8, q: 3 } : null }, (v) => `A truck carries ${v.x + v.y} boxes. Big ones are 8 cubic feet and small ones are 3, and together they fill ${8 * v.x + 3 * v.y} cubic feet.`, () => 'How many big boxes are there?', (v) => tally(v, ['b', 's'], ['the big boxes', 'the small boxes'], 'the space')),
  fr('download', '3', counts([12, 24], [7, 12], [3, 5]), (v) => `${v.who} downloads ${v.x + v.y} files. Each video is ${v.p} megabytes and each song is ${v.q} megabytes, which makes ${v.p * v.x + v.q * v.y} megabytes.`, () => 'How many of the files are videos?', (v) => tally(v, ['v', 's'], ['the videos', 'the songs'], 'the megabytes'), [3, 25, (x) => `It takes ${x} minutes.`]),
  ]),

  // ----- together, and how far apart -----
  ...as('apart', [
  fr('numbers', '1', gap([12, 60], [2, 30]), (v) => `Two numbers add up to ${v.x + v.y}, and one is ${v.x - v.y} more than the other.`, () => 'What is the bigger number?', (v) => apart(v, ['x', 'y'], ['the bigger number', 'the smaller one'])),
  fr('sum', '1', gap([15, 60], [3, 30]), (v) => `The sum of two numbers is ${v.x + v.y}. Their difference is ${v.x - v.y}.`, () => 'What is the smaller number?', (v) => apart(v, ['x', 'y'], ['the bigger number', 'the smaller one'], true)),
  fr('orchestra', '12', gap([20, 48], [8, 40]), (v) => `An orchestra has ${v.x + v.y} players. There are ${v.x - v.y} more string players than wind players, and nobody plays anything else.`, () => 'How many string players are there?', (v) => apart(v, ['s', 'w'], ['the string players', 'the wind players'])),
  fr('photos2', '1', gap([20, 90], [6, 60]), (v) => `${v.who} and ${v.pal} took ${v.x + v.y} photos between them. ${v.who} took ${v.x - v.y} more than ${v.pal}.`, (v) => `How many photos did ${v.pal} take?`, (v) => apart(v, ['w', 'p'], [`${v.who}’s photos`, `${v.pal}’s`], true)),
  fr('jacket', '1', gap([30, 90], [15, 60]), (v) => `A jacket and a pair of jeans cost ${D(v.x + v.y)} together. The jacket costs ${D(v.x - v.y)} more than the jeans.`, () => 'How much is the jacket, in dollars?', (v) => apart(v, ['j', 'p'], ['the price of the jacket', 'the price of the jeans'])),
  fr('field', '123', (r) => { const y = r.int(12, 60), x = y + r.int(4, 40); return { x, y } }, (v) => `A rectangular field is ${v.x - v.y} feet longer than it is wide. A fence all the way around it is ${2 * (v.x + v.y)} feet long.`, () => 'How many feet wide is the field?', (v) => { const { x, y } = v, P = 2 * (x + y); return sol(y, [`Let ${m('a')} be the length and ${m('b')} the width: ${m(`2a + 2b = ${P}`)} and ${m(`a − b = ${x - y}`)}`, `Half the first is ${m(`a + b = ${x + y}`)}. Take the second from that: ${m(`2b = ${2 * y}`)}`, `Divide both sides by 2: ${m(`b = ${y}`)}`], [[x, 'That’s the length. The question asks for the width.'], [Q(P - x + y, 2), 'The fence goes along two lengths and two widths. Halve it first.'], [Q(P, 4), `That would be right for a square. This one is ${x - y} feet longer than it is wide.`], [2 * y, 'That’s two widths. Divide by 2.']]) }, [4, 7, (x) => `The fence is ${x} feet high.`]),
  fr('halls', '12', gap([90, 300], [40, 200]), (v) => `Two schools have ${v.x + v.y} students in a chess league. Hill School has ${v.x - v.y} more of them than Lake School.`, () => 'How many are from Lake School?', (v) => apart(v, ['x', 'y'], ['the students from Hill School', 'those from Lake School'], true)),
  ]),

  // ----- two orders -----
  ...as('orders', [
  fr('tacos', '123', orders([3, 6], [2, 5]), (v) => `${Some(v.a, 'taco')} and ${some(v.b, 'drink')} cost ${D(v.a * v.x + v.b * v.y)}. ${Some(v.d, 'taco')} and ${some(v.e, 'drink')} cost ${D(v.d * v.x + v.e * v.y)}.`, () => 'How much is one taco, in dollars?', (v) => lists(v, ['t', 'd'], ['the price of a taco', 'the price of a drink']), [10, 25, (x) => `The line takes ${x} minutes.`]),
  fr('supplies', '123', orders([2, 5], [6, 12], true), (v) => `One class buys ${some(v.a, 'glue stick')} and ${some(v.b, 'paint set')} for ${D(v.a * v.x + v.b * v.y)}. Another buys ${some(v.d, 'glue stick')} and ${some(v.e, 'paint set')} for ${D(v.d * v.x + v.e * v.y)}.`, () => 'How much is one paint set, in dollars?', (v) => lists(v, ['g', 'p'], ['the price of a glue stick', 'the price of a paint set'], true), [18, 32, (x) => `The first class has ${x} students.`]),
  fr('museum2', '12', orders([10, 18], [5, 9]), (v) => `At an aquarium, tickets for ${some(v.a, 'adult')} and ${some(v.b, 'child', 'children')} cost ${D(v.a * v.x + v.b * v.y)}. For ${some(v.d, 'adult')} and ${some(v.e, 'child', 'children')} they cost ${D(v.d * v.x + v.e * v.y)}.`, () => 'How much is an adult ticket, in dollars?', (v) => lists(v, ['a', 'c'], ['the price for an adult', 'the price for a child'])),
  fr('fruit', '12', orders([2, 5], [1, 4]), (v) => `${v.who} pays ${D(v.a * v.x + v.b * v.y)} for ${some(v.a, 'pound')} of cherries and ${some(v.b, 'pound')} of apples. ${v.pal} pays ${D(v.d * v.x + v.e * v.y)} for ${some(v.d, 'pound')} of cherries and ${some(v.e, 'pound')} of apples.`, () => 'How much is a pound of cherries, in dollars?', (v) => lists(v, ['c', 'a'], ['the price of a pound of cherries', 'a pound of apples'])),
  fr('beads', '23', orders([4, 9], [2, 6], true), (v) => `Beads come in big and small bags. ${Some(v.a, 'big bag')} and ${some(v.b, 'small bag')} hold ${10 * (v.a * v.x + v.b * v.y)} beads, and ${some(v.d, 'big bag')} and ${some(v.e, 'small bag')} hold ${10 * (v.d * v.x + v.e * v.y)}.`, () => 'How many beads are in a small bag?', (v) => lists({ a: v.a, b: v.b, d: v.d, e: v.e, x: 10 * v.x, y: 10 * v.y }, ['b', 's'], ['the beads in a big bag', 'the beads in a small one'], true)),
  fr('trucks', '23', orders([5, 12], [2, 6]), (v) => `${Some(v.a, 'big truck')} and ${some(v.b, 'small truck')} carry ${v.a * v.x + v.b * v.y} tons of sand. ${Some(v.d, 'big truck')} and ${some(v.e, 'small truck')} carry ${v.d * v.x + v.e * v.y} tons.`, () => 'How many tons does one big truck carry?', (v) => lists(v, ['b', 's'], ['what a big truck carries', 'what a small one carries']), [6, 30, (x) => `The sand goes ${x} miles.`]),
  fr('piano', '3', orders([4, 9], [5, 12], true), (v) => `${v.who} practices scales and songs on the piano. ${Some(v.a, 'scale')} and ${some(v.b, 'song')} take ${v.a * v.x + v.b * v.y} minutes, and ${some(v.d, 'scale')} and ${some(v.e, 'song')} take ${v.d * v.x + v.e * v.y} minutes.`, () => 'How many minutes does one song take?', (v) => lists(v, ['a', 'b'], ['the minutes for a scale', 'the minutes for a song'], true)),
  fr('levels2', '12', orders([20, 50], [5, 15]), (v) => `In a game, ${some(v.a, 'gem')} and ${some(v.b, 'star')} are worth ${v.a * v.x + v.b * v.y} points. ${Some(v.d, 'gem')} and ${some(v.e, 'star')} are worth ${v.d * v.x + v.e * v.y} points.`, () => 'How many points is one gem worth?', (v) => lists(v, ['g', 's'], ['what a gem is worth', 'what a star is worth'])),
  ]),

  // ----- speeds that add and take away -----
  ...as('speeds', [
  fr('boat', '23', streams([4, 12], [2, 4]), (v) => `A boat goes ${v.g} miles down a river in ${v.t} hours, with the current. The trip back, against the current, takes ${v.u} hours.`, () => 'How fast does the boat go in still water, in miles per hour?', (v) => stream(v, 'the boat’s own speed', 'the current', false), [2, 9, (x) => `There are ${x} people on board.`]),
  fr('plane', '23', streams([18, 40], [1, 6], 10), (v) => `A plane flies ${S(v.g)} miles in ${v.t} hours with the wind behind it. Flying back against the same wind takes ${v.u} hours.`, () => 'How fast is the wind, in miles per hour?', (v) => stream(v, 'the plane’s own speed', 'the wind', true)),
  fr('walkway', '3', streams([1, 4], [1, 3]), (v) => `Walking along a moving walkway, ${v.who} covers ${v.g} feet in ${v.t} seconds. Walking against it at the same pace, the same distance takes ${v.u} seconds.`, () => 'How many feet does the walkway itself move each second?', (v) => stream(v, `${v.who}’s walking speed`, 'the walkway', true)),
  ]),

  // ----- mixing -----
  ...as('mixing', [
  fr('nuts', '3', counts([8, 20], [7, 10], [3, 6], (v) => (v.p * v.x + v.q * v.y) % (v.x + v.y) === 0), (v) => `A shop mixes almonds that cost ${D(v.p)} a pound with raisins that cost ${D(v.q)} a pound. It makes ${v.x + v.y} pounds that cost ${D((v.p * v.x + v.q * v.y) / (v.x + v.y))} a pound.`, () => 'How many pounds of almonds are in the mix?', (v) => tally(v, ['a', 'r'], ['the pounds of almonds', 'the pounds of raisins'], 'the cost', false, `The whole mix costs ${v.x + v.y} × ${(v.p * v.x + v.q * v.y) / (v.x + v.y)}`), [8, 10, (x) => `The shop opens at ${x}.`]),
  fr('juice', '3', (r) => { const p = 10 * r.int(6, 9), q = 10 * r.int(1, 4), n = r.int(4, 20), x = r.int(1, n - 1), z = (p * x + q * (n - x)) / n; return Number.isInteger(z) && z % 5 === 0 && x * 2 !== n ? { x, y: n - x, p, q, z } : null }, (v) => `One drink is ${v.p} percent juice and another is ${v.q} percent juice. Mixing some of each makes ${v.x + v.y} liters that are ${v.z} percent juice.`, () => 'How many liters of the first drink go in?', (v) => tally(v, ['a', 'b'], ['the liters of the first drink', 'the liters of the second'], 'the percents, liter by liter', false, `The whole mix comes to ${v.x + v.y} × ${v.z}`)),
  fr('digits', '3', (r) => { const a = r.int(1, 7), b = r.int(a + 1, 9); return a + b > 4 ? { a, b } : null }, (v) => `The two digits of a number add up to ${v.a + v.b}. Swapping the digits makes the number ${9 * (v.b - v.a)} bigger.`, () => 'What is the number, before the digits are swapped?', (v) => { const { a, b } = v, z = 10 * a + b; return sol(z, [`Let ${m('t')} be the first digit and ${m('u')} the second, so the number is ${m('10t + u')}: ${m(`t + u = ${a + b}`)}`, `Swapped, it’s ${m('10u + t')}. The change is ${m(`9u − 9t = ${9 * (b - a)}`)}, so ${m(`u − t = ${b - a}`)}.`, `Add the two equations: ${m(`2u = ${2 * b}`)}, so ${m(`u = ${b}`)} and ${m(`t = ${a}`)}.`, `The number is ${z}.`], [[10 * b + a, 'That’s the number after the swap.'], [b, 'That’s one digit. Put the two together.'], [b - a, 'That’s how far apart the digits are.']]) }),
  ]),
]
