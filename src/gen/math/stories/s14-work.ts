// 14.10 Work-rate problems: how long a job takes together, alone, with
// something working against it, or when someone starts late or leaves early.
// Every whole job is 1, and what's done in one hour (or minute) is a fraction of it.

import { as, fr, m, N, parts, Q, sol, type Frame, type Frac, type Solved } from './kit.ts'
import { fadd, fsub } from '../../frac.ts'

type V = Record<string, number>
const F = (n: Frac | number): string => N(n)
/** "1/6". */
const per = (a: number): string => m(`1/${a}`)
/** Two whole times that make a whole time together. */
const pairs = (lo: number, hi: number): Frame['pick'] => (r, t) => { const a = r.int(lo, hi), b = r.int(lo, hi); return a < b && b <= 5 * a && (a * b) % (a + b) === 0 && (t === 1 || b !== 2 * a || r.bool(0.3)) ? { a, b, t: (a * b) / (a + b) } : null }
const swap = (p: Frame['pick']): Frame['pick'] => (r, t) => { const v = p(r, t); return v && r.bool() ? { ...v, a: v.b, b: v.a } : v }
const ONE = (unit: string) => `Think about one ${unit}. A whole job is 1, so each does a fraction of it in that time.`

/** a and b together. */
const both = (v: V, unit: string, A: string, B: string): Solved => { const sum = Q(v.a + v.b, v.a * v.b); return sol(v.t, [
  ONE(unit), `In one ${unit}, ${A} does ${per(v.a)} of it and ${B} does ${per(v.b)}.`, `Together that’s ${m(`1/${v.a} + 1/${v.b} = ${F(sum)}`)} of the job in one ${unit}.`, `So the whole job takes ${m(`1 ÷ (${F(sum)}) = ${v.t}`)}`,
], [[Q(v.a + v.b, 2), 'That’s between the two times. With both working, it takes less than either one alone.'], [v.a + v.b, 'That’s one after the other. Here they work at the same time.'], [Math.abs(v.a - v.b), 'The times don’t subtract. Add up what each does in one ' + unit + '.']]) }
/** b alone, from a alone and both together. */
const other = (v: V, unit: string, A: string, B: string): Solved => { const left = Q(1, v.b); return sol(v.b, [
  ONE(unit), `Together they do ${per(v.t)} of it in one ${unit}. ${A[0].toUpperCase()}${A.slice(1)} alone does ${per(v.a)} of it.`, `The rest is what ${B} does: ${m(`1/${v.t} − 1/${v.a} = ${F(left)}`)}.`, `At that rate, the whole job takes ${m(`1 ÷ (${F(left)}) = ${v.b}`)}`,
], [[v.a - v.t, 'The times don’t subtract. What each does in one ' + unit + ' does.'], [Q(v.a * v.t, v.a + v.t), 'That adds the two fractions. Take one from the other.'], [v.a + v.t, 'The times don’t add. Look at what’s done in one ' + unit + '.'], [2 * v.t, `That would be right if both were as fast as each other.`]]) }

const TOGETHER = as('together', [
  fr('fence', '12', swap(pairs(2, 24)), (v) => `It takes ${v.who} ${v.a} hours to paint a fence alone. It takes ${v.pal} ${v.b} hours.`, () => 'How many hours does it take if they paint it together?', (v) => both(v, 'hour', v.who, v.pal)),
  fr('printers', '12', swap(pairs(4, 60)), (v) => `One printer can print a yearbook in ${v.a} minutes. Another one needs ${v.b} minutes for the same book.`, () => 'How many minutes does it take with both of them printing?', (v) => both(v, 'minute', 'the first', 'the second')),
  fr('tub', '1', pairs(3, 40), (v) => `The hot tap fills a tub in ${v.b} minutes, and the cold tap fills it in ${v.a}. Someone turns on both.`, () => 'After how many minutes is the tub full?', (v) => both(v, 'minute', 'the cold tap', 'the hot tap')),
  fr('chairs', '1', swap(pairs(6, 60)), (v) => `After an assembly, ${v.who} can put away all the chairs in ${v.a} minutes. ${v.pal} takes ${v.b} minutes.`, () => 'How many minutes does it take the two of them together?', (v) => both(v, 'minute', v.who, v.pal)),
  fr('mowers', '12', swap(pairs(20, 90)), (v) => `The riding mower cuts a field in ${Math.min(v.a, v.b)} minutes. The push mower takes ${Math.max(v.a, v.b)} minutes.`, () => 'How many minutes does it take when both are used at once?', (v) => both({ ...v, a: Math.min(v.a, v.b), b: Math.max(v.a, v.b) } as unknown as V, 'minute', 'the riding mower', 'the push mower')),
  fr('drains', '1', pairs(2, 20), (v) => `A pool has two drains. With only the big one open, it’s empty in ${v.a} hours, and with only the small one, in ${v.b}.`, () => 'How many hours does it take to empty with both drains open?', (v) => both(v, 'hour', 'the big drain', 'the small one')),
  fr('render', '12', swap(pairs(6, 60)), (v) => `A computer can finish a video in ${v.a} minutes. A second computer would take ${v.b} minutes, and the work can be split between them.`, () => 'What is the shortest time it could take, in minutes?', (v) => both(v, 'minute', 'the first', 'the second')),
  fr('three', '23', (r) => { const [a, b, c] = [r.int(3, 30), r.int(3, 30), r.int(3, 30)], top = b * c + a * c + a * b; return a < b && b < c && (a * b * c) % top === 0 ? { a, b, c, t: (a * b * c) / top } : null }, (v) => `Three pumps empty a flooded basement. Alone, they would take ${v.a}, ${v.b} and ${v.c} hours.`, () => 'How many hours do they take if all three run at once?',
    (v) => { const two = Q(v.a + v.b, v.a * v.b), sum = Q(1, v.t); return sol(v.t, [ONE('hour'), `The first two do ${m(`1/${v.a} + 1/${v.b} = ${F(two)}`)} of it in an hour.`, `With the third: ${m(`${F(two)} + 1/${v.c} = ${F(sum)}`)}.`, `So the whole job takes ${m(`1 ÷ (${F(sum)}) = ${v.t}`)}`], [[Q(v.a * v.b, v.a + v.b), 'That leaves out the third pump.'], [Q(v.a + v.b + v.c, 3), 'That’s the average time. Together it takes less than the fastest one alone.'], [Q(v.a, 3), 'They aren’t all as fast as the first one.']]) }, [2, 9, (x) => `The basement has ${x} rooms.`, 1, 'the number of rooms']),
  fr('shares', '1', swap(pairs(3, 24)), (v) => `In one hour, ${v.who} can weed 1/${v.a} of a garden, and ${v.pal} can weed 1/${v.b} of it.`, () => 'How many hours does the whole garden take them together?', (v) => both(v, 'hour', v.who, v.pal)),
])

// ---------- part of the job ----------

const some = (v: V) => { const each = Q(v.a + v.b, v.a * v.b); return { each, done: Q(v.k * (v.a + v.b), v.a * v.b) } }
const PART = as('how much is done', [
  fr('mural', '1', (r) => { const a = r.int(4, 15), b = r.int(4, 15), k = r.int(2, 4); return a !== b && k * (a + b) < a * b ? { a, b, k } : null }, (v) => `Alone, ${v.who} would finish a mural in ${v.a} hours and ${v.pal} in ${v.b}. They work on it together for ${v.k} hours.`, () => 'What fraction of the mural is done, in lowest terms?',
    (v) => { const { each, done } = some(v); return parts(done, [ONE('hour'), `In one hour they do ${m(`1/${v.a} + 1/${v.b} = ${F(each)}`)} of it.`, `In ${v.k} hours: ${m(`${v.k} · (${F(each)}) = ${F(done)}`)}`], [[each, 'That’s for one hour.'], [fsub(Q(1), done), 'That’s what’s left to do.'], [Q(v.k, v.a + v.b), 'The times don’t add. What’s done in an hour does.']]) }),
  fr('tank', '1', (r) => { const a = r.int(5, 20), b = r.int(5, 20), k = r.int(2, 6); return a !== b && k * (a + b) < a * b ? { a, b, k } : null }, (v) => `A big pipe fills a water tank in ${Math.min(v.a, v.b)} hours, and a small one fills it in ${Math.max(v.a, v.b)}. The tank starts empty, and both run for ${v.k} hours.`, () => 'What fraction of the tank is still empty, in lowest terms?',
    (v) => { const { each, done } = some(v), left = fsub(Q(1), done); return parts(left, [ONE('hour'), `In one hour the pipes fill ${m(`1/${Math.min(v.a, v.b)} + 1/${Math.max(v.a, v.b)} = ${F(each)}`)} of it.`, `In ${v.k} hours: ${m(`${v.k} · (${F(each)}) = ${F(done)}`)}.`, `The rest is empty: ${m(`1 − ${F(done)} = ${F(left)}`)}`], [[done, 'That’s how much is full.'], [fsub(Q(1), each), 'That’s after one hour.']]) }),
  fr('dishes', '1', (r) => ({ a: 2 * r.int(2, 6), b: 2 * r.int(2, 6), n: r.int(3, 12) }), (v) => `At a camp, ${v.who} washes ${v.a} plates a minute and ${v.pal} washes ${v.b}. There are ${(v.a + v.b) * v.n} plates.`, () => 'How many minutes does it take them together?',
    (v) => sol(v.n, ['Both are washing at the same time, so what they do in a minute adds up.', `${v.a} + ${v.b} = ${v.a + v.b} plates a minute.`, `${(v.a + v.b) * v.n} ÷ ${v.a + v.b} = ${v.n}`], [[Q((v.a + v.b) * v.n, v.a), `That’s ${v.who} alone.`], [Q((v.a + v.b) * v.n, v.b), `That’s ${v.pal} alone.`], [fadd(Q((v.a + v.b) * v.n, v.a), Q((v.a + v.b) * v.n, v.b)), 'That’s each of them washing all the plates.']])),
])

// ---------- one of them alone ----------

const ALONE = as('one of them alone', [
  fr('room', '12', swap(pairs(3, 30)), (v) => `Painting a room takes ${v.who} ${v.a} hours alone. With ${v.pal} helping the whole time, it takes ${v.t} hours.`, (v) => `How many hours would ${v.pal} take alone?`, (v) => other(v, 'hour', v.who, v.pal)),
  fr('cisterns', '12', swap(pairs(6, 60)), (v) => `Two pipes fill a fish pond in ${v.t} minutes. The first one alone would need ${v.a} minutes.`, () => 'How many minutes would the second pipe need alone?', (v) => other(v, 'minute', 'the first', 'the second')),
  fr('robots', '12', swap(pairs(10, 90)), (v) => `Two robots sort a day’s packages in ${v.t} minutes. When the older one was being fixed, the newer one did it all in ${v.a} minutes.`, () => 'How many minutes would the older robot take alone?', (v) => other(v, 'minute', 'the newer one', 'the older one')),
  fr('farm', '23', swap(pairs(4, 40)), (v) => `One machine picks a field of corn in ${v.a} hours. The farm rents a second machine, and with both the field is done in ${v.t} hours.`, () => 'How many hours would the rented machine need by itself?', (v) => other(v, 'hour', 'the farm’s own', 'the rented one'), [2, 9, (x) => `The field is ${x * 10} acres.`, 1, 'the size of the field']),
  fr('plows', '12', swap(pairs(4, 30)), (v) => `A town’s snow plow clears the main roads in ${v.a} hours. When the next town sends its plow too, the roads are clear in ${v.t} hours.`, () => 'How many hours would the other plow take alone?', (v) => other(v, 'hour', 'the town’s own plow', 'the other one')),
  fr('half', '3', (r) => { const a = r.int(4, 40), t = r.int(2, 20), b = (a * t) / (a - t); return t < a && Number.isInteger(b) && b <= 60 && a !== b ? { a, b, t } : null }, (v) => `Working together, ${v.who} and ${v.pal} have finished half of a puzzle in ${v.t} minutes. Alone, ${v.who} would need ${2 * v.a} minutes for the whole puzzle.`, (v) => `How many minutes would ${v.pal} need alone for the whole puzzle?`,
    (v) => { const left = Q(1, 2 * v.b); return sol(2 * v.b, [`Half takes ${v.t} minutes, so the whole puzzle takes them ${2 * v.t} together.`, `In one minute they do ${per(2 * v.t)} of it, and ${v.who} does ${per(2 * v.a)}.`, `The rest is ${v.pal}: ${m(`1/${2 * v.t} − 1/${2 * v.a} = ${F(left)}`)}.`, `At that rate it takes ${m(`1 ÷ (${F(left)}) = ${2 * v.b}`)}`], [[v.b, 'That’s for half of the puzzle.'], [Q(2 * v.a * v.t, 2 * v.a - v.t), `The ${v.t} minutes were for half of it, not all of it.`], [2 * v.a - 2 * v.t, 'The times don’t subtract. What each does in a minute does.']]) }, [2, 9, (x) => `The puzzle has ${x * 100} pieces.`, 1, 'the number of pieces']),
])

// ---------- one works against the other ----------

/** Fills in a, empties in b: full in ab/(b − a). */
const against = (lo: number, hi: number): Frame['pick'] => (r) => { const a = r.int(lo, hi), b = r.int(lo, hi); return a < b && b < 4 * a && (a * b) % (b - a) === 0 && (a * b) / (b - a) <= 3 * hi ? { a, b, t: (a * b) / (b - a) } : null }
const minus = (v: V, unit: string, up: string, down: string): Solved => { const net = Q(v.b - v.a, v.a * v.b); return sol(v.t, [
  `Think about one ${unit}. One works against the other, so subtract what they do.`, `In one ${unit}, ${up} does ${per(v.a)}, and ${down} undoes ${per(v.b)}.`, `What’s gained is ${m(`1/${v.a} − 1/${v.b} = ${F(net)}`)}.`, `So it takes ${m(`1 ÷ (${F(net)}) = ${v.t}`)}`,
], [[Q(v.a * v.b, v.a + v.b), 'That’s with both of them helping. Here one works against the other.'], [v.b - v.a, 'The times don’t subtract. What’s done in one ' + unit + ' does.'], [v.a, `That’s with nothing working against ${up}.`]]) }
const AGAINST = as('one against the other', [
  fr('sink', '2', against(3, 24), (v) => `A sink fills in ${v.a} minutes with the drain closed. A full sink drains in ${v.b} minutes. Someone turns the tap on and forgets to close the drain.`, () => 'After how many minutes does the empty sink fill up?', (v) => minus(v, 'minute', 'the tap', 'the drain')),
  fr('leak', '23', (r) => { const a = r.int(3, 24), c = r.int(4, 40), t = (a * c) / (c - a); return a < c && Number.isInteger(t) && t < 150 && t > c ? { a, c, t } : null }, (v) => `A pump used to fill a tank in ${v.a} hours. Now the tank leaks, and it takes ${v.c} hours.`, () => 'With the pump off, how many hours would the leak take to empty a full tank?',
    (v) => { const lost = Q(1, v.t); return sol(v.t, [ONE('hour').replace('each does a fraction of it in that time', 'the pump does a fraction of it in that time'), `The pump puts in ${per(v.a)} of the tank, but only ${per(v.c)} stays.`, `So the leak takes out ${m(`1/${v.a} − 1/${v.c} = ${F(lost)}`)}.`, `At that rate, a full tank takes ${m(`1 ÷ (${F(lost)}) = ${v.t}`)}`], [[v.c - v.a, 'That’s the extra time. Look at what’s lost in one hour.'], [Q(v.a * v.c, v.a + v.c), 'That adds the two fractions. The leak is the difference.'], [v.c, 'That’s how long filling it takes now.']]) }, [2, 9, (x) => `The tank is ${x} feet tall.`, 1, 'the height']),
  fr('phone', '2', against(40, 240), (v) => `An empty phone charges fully in ${v.a} minutes if it’s left alone. Playing a video would drain a full battery in ${v.b} minutes. Someone charges an empty phone while it plays a video.`, () => 'How many minutes does it take to charge fully?', (v) => minus(v, 'minute', 'the charger', 'the video')),
  fr('sand', '3', against(4, 30), (v) => `Workers can pile up a load of sand in ${v.a} minutes. The conveyor belt under it carries a load away in ${v.b} minutes, and it never stops.`, () => 'How many minutes do they need to build up a full load?', (v) => minus(v, 'minute', 'the crew', 'the belt'), [3, 9, (x) => `There are ${x} workers.`, 1, 'the number of workers']),
])

// ---------- not the whole time ----------

/** One starts alone for h, then both work: how long after that. */
const late = (lo: number, hi: number, most: number): Frame['pick'] => (r) => { const a = r.int(lo, hi), b = r.int(lo, hi), h = r.int(1, most), left = (a - h) * b, t = left / (a + b); return a !== b && h < a && Number.isInteger(t) && t > 0 ? { a, b, h, t } : null }
const after = (v: V, unit: string, A: string, B: string, total: boolean): Solved => { const done = Q(v.h, v.a), left = Q(v.a - v.h, v.a), each = Q(v.a + v.b, v.a * v.b); return sol(total ? v.t + v.h : v.t, [
  `Alone, ${A} does ${per(v.a)} of it in one ${unit}. After ${v.h} ${unit}${v.h === 1 ? '' : 's'}, that’s ${m(F(done))}.`, `What’s left is ${m(`1 − ${F(done)} = ${F(left)}`)}.`, `Together they do ${m(`1/${v.a} + 1/${v.b} = ${F(each)}`)} in one ${unit}.`, `The rest takes ${m(`${F(left)} ÷ (${F(each)}) = ${v.t}`)}${total ? '.' : ''}`, ...(total ? [`Add the time before that: ${v.t} + ${v.h} = ${v.t + v.h}`] : []),
], [[total ? v.t : v.t + v.h, total ? `That’s how long they work together. ${A[0].toUpperCase()}${A.slice(1)} was working before that.` : `That counts the time before ${B} came.`], [Q(v.a * v.b, v.a + v.b), 'That’s for the whole job together. Part of it was done already.'], [v.a - v.h, `That’s with ${A} finishing alone.`]]) }
const PARTLY = as('not the whole time', [
  fr('joins', '3', late(4, 24, 6), (v) => `Alone, ${v.who} can stock a store’s shelves in ${v.a} hours, and ${v.pal} can in ${v.b}. ${v.who} works alone for ${v.h} hour${v.h === 1 ? '' : 's'}, and then ${v.pal} comes to help.`, () => 'How many more hours does it take them together?', (v) => after(v, 'hour', v.who, v.pal, false)),
  fr('opens', '3', late(6, 40, 12), (v) => `An empty tank fills in ${v.a} minutes from one valve, or in ${v.b} from another. The first valve is opened. The second one is opened ${v.h} minute${v.h === 1 ? '' : 's'} later.`, () => 'How many minutes after the first valve is opened is the tank full?', (v) => after(v, 'minute', 'the first valve', 'the second one', true)),
  fr('leaves', '3', (r) => { const a = r.int(4, 24), b = r.int(4, 24), h = r.int(1, 8), left = b - h - (h * b) / a; return a !== b && Number.isInteger(left) && left > 0 ? { a, b, h, t: left } : null }, (v) => `Sorting a pile of books would take ${v.who} ${v.a} hours or ${v.pal} ${v.b} hours. They work together for ${v.h} hour${v.h === 1 ? '' : 's'}. Then ${v.who} has to go.`, (v) => `How many more hours does ${v.pal} need to finish?`,
    (v) => { const each = Q(v.a + v.b, v.a * v.b), done = Q(v.h * (v.a + v.b), v.a * v.b), left = fsub(Q(1), done); return sol(v.t, [`Together they do ${m(`1/${v.a} + 1/${v.b} = ${F(each)}`)} of it in one hour.`, `After ${v.h} hour${v.h === 1 ? '' : 's'}, ${m(F(done))} is done.`, `What’s left is ${m(`1 − ${F(done)} = ${F(left)}`)}.`, `${v.pal} does ${per(v.b)} in an hour, so the rest takes ${m(`${F(left)} ÷ (1/${v.b}) = ${v.t}`)}`], [[v.b - v.h, `That leaves out what ${v.who} did.`], [Q(v.a * v.b - v.h * (v.a + v.b), v.a + v.b), `That’s with both of them staying.`], [v.t + v.h, 'That counts the time they worked together too.']]) }, [2, 9, (x) => `There are ${x * 100} books.`, 1, 'the number of books']),
  fr('breaks', '3', late(10, 60, 20), (v) => `One copier does a job in ${v.a} minutes, and another does it in ${v.b}. The first one starts, and the second is switched on ${v.h} minute${v.h === 1 ? '' : 's'} later.`, () => 'For how many minutes are both running?', (v) => after(v, 'minute', 'the first copier', 'the second one', false)),
])

// ---------- one is faster ----------

const FASTER = as('one is so much faster', [
  fr('twice', '23', (r) => ({ k: 2, t: r.int(2, 8) }), (v) => `A new oven bakes a day’s bread twice as fast as the old one. With both going, it takes ${v.t} hours.`, () => 'How many hours would the old oven take alone?', (v) => times(v, 'hour', 'the old oven', 'the new one', true)),
  fr('triple', '23', (r) => ({ k: r.int(3, 5), t: r.int(2, 15) }), (v) => `One garden hose takes ${v.k} times as long as another to fill a wading pool. With both of them, it’s full in ${v.t * v.k} minutes.`, () => 'How many minutes does the faster hose take alone?', (v) => times({ ...v, t: v.t * v.k } as unknown as V, 'minute', 'the slower hose', 'the faster one', false), [2, 3, (x) => `The pool is ${x} feet deep.`, 1, 'the depth']),
])
/** One takes k times as long as the other; both take t. */
function times(v: V, unit: string, slow: string, fast: string, old: boolean): Solved {
  const x = (v.t * (v.k + 1)) / v.k, want = old ? v.t * (v.k + 1) : x
  return sol(want, [`Call the faster time x. The slower one takes ${m(`${v.k}x`)}.`, `In one ${unit}, ${fast} does ${m('1/x')} and ${slow} does ${m(`1/(${v.k}x)`)}.`, `So ${m(`1/x + 1/(${v.k}x) = 1/${v.t}`)}.`, `Multiply every term by ${m(`${v.k}x`)}: ${m(`${v.k} + 1 = (${v.k}x)/${v.t}`)}.`, `Multiply both sides by ${v.t}: ${m(`${v.k}x = ${v.t * (v.k + 1)}`)}.`, old ? `That’s the slower one’s time: ${want}` : `Divide by ${v.k}: ${v.t * (v.k + 1)} ÷ ${v.k} = ${want}`],
    [[old ? Q(v.t * (v.k + 1), v.k) : x * v.k, `That’s ${old ? fast : slow} alone.`], [v.t * v.k, `Alone, each takes longer than both together, but the two parts add up to 1/${v.t}.`], [Q(v.t, v.k), 'That’s less than both take together. Alone, it takes longer.']])
}
/** Alone, one takes d longer than the other; together t. */
const slower = (lo: number, hi: number): Frame['pick'] => (r) => { const x = r.int(lo, hi), d = r.int(1, hi), t = (x * (x + d)) / (2 * x + d); return Number.isInteger(t) && d < 4 * x ? { x, d, t } : null }
const quad = (v: V, unit: string, fast: string, slow: string, big: boolean): Solved => { const { x, d, t } = v, b = d - 2 * t, c = t * d, q = c / x; return sol(big ? x + d : x, [
  `Call ${fast}’s time x. Then ${slow} takes ${m(`x + ${d}`)}.`, `Add what each does in one ${unit}: ${m(`1/x + 1/(x + ${d}) = 1/${t}`)}.`,
  `Multiply every term by ${m(`${t}x(x + ${d})`)}: ${m(`${t}(x + ${d}) + ${t}x = x(x + ${d})`)}.`, `Multiply out: ${m(`${t}x + ${c} + ${t}x = x^2 + ${d === 1 ? '' : d}x`)}.`, `Add up the x terms: ${m(`${2 * t}x + ${c} = x^2 + ${d === 1 ? '' : d}x`)}.`,
  `Get 0 on one side: ${m(`x^2${b ? ` ${b < 0 ? '−' : '+'} ${Math.abs(b) === 1 ? '' : Math.abs(b)}x` : ''} − ${c} = 0`)}.`, `Factor: ${m(`(x − ${x})(x + ${q}) = 0`)}.`,
  ...(big ? [`A time can’t be negative, so ${m(`x = ${x}`)}.`, `The slower one takes longer: ${x} + ${d} = ${x + d}`] : [`A time can’t be negative, so ${m(`x = ${x}`)}`]),
], [[big ? x : x + d, `That’s ${big ? fast : slow}.`], [2 * t, 'That would be right if both were as fast as each other.'], [Q(2 * t + d, 2), 'The times don’t split like that. Add up what each does in one ' + unit + '.']]) }
const QUAD = as('a difference between them', [
  fr('newer', '3', slower(4, 60), (v) => `A new machine fills an order ${v.d} minute${v.d === 1 ? '' : 's'} faster than the old one does. Running both, the order is done in ${v.t} minutes.`, () => 'How many minutes does the new machine take alone?', (v) => quad(v, 'minute', 'the new machine', 'the old one', false), [2, 9, (x) => `The order is for ${x * 100} parts.`, 1, 'the size of the order']),
  fr('siblings', '3', slower(3, 30), (v) => `Raking the leaves alone takes ${v.pal} ${v.d} minute${v.d === 1 ? '' : 's'} longer than it takes ${v.who}. Together they need ${v.t} minutes.`, (v) => `How many minutes does ${v.pal} take alone?`, (v) => quad(v, 'minute', v.who, v.pal, true)),
  fr('ditch', '3', slower(3, 40), (v) => `Two diggers can clear a ditch in ${v.t} hours. The small one would take ${v.d} hour${v.d === 1 ? '' : 's'} more than the big one to do it alone.`, () => 'How many hours would the big digger take alone?', (v) => quad(v, 'hour', 'the big digger', 'the small one', false)),
  fr('trucks', '3', slower(4, 40), (v) => `A small truck needs ${v.d} hour${v.d === 1 ? '' : 's'} longer than a large one to move a pile of dirt. When both work, the pile is gone in ${v.t} hours.`, () => 'How many hours would the small truck need alone?', (v) => quad(v, 'hour', 'the large truck', 'the small one', true), [20, 90, (x) => `The pile is ${x} tons.`, 1, 'the size of the pile']),
])

export const S1410: readonly Frame[] = [...TOGETHER, ...PART, ...ALONE, ...AGAINST, ...FASTER, ...PARTLY, ...QUAD]
