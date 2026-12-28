// The hardest math of a mixed set, past hard.ts: a constant that stays a letter
// to the end, an answer in letters, or two ideas that have to be joined. Graphs
// and calculators don't get far with any of them. check-top.ts works every one
// out again from what's printed.

import type { Rng } from '../../../engine/rng.ts'
import { frac, showFrac, type Frac } from '../../frac.ts'
import { num, type Option } from '../../plain/kit.ts'
import { n, plus, times, until } from '../help.ts'
import { fourOf, typed, type Area, type Item } from './kit.ts'
import { item, pickOf, spread, type Make } from './made.ts'

/** Algebra, to be drawn. */
const A = (s: string): string => `\`${s}\``
const f = (p: number, q: number): Frac => frac(p, q)
const S = (p: number, q = 1): string => showFrac(frac(p, q))
/** What it's cut into, in lowest terms: 1 for a whole number. */
const parts = (p: number, q: number): number => Number(frac(p, q).q)
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a))
const not0 = (r: Rng, lo: number, hi: number): number => until(r, (q) => q.int(lo, hi) || null)
/** " + kx" for a letter and a number, and nothing for 0. */
const more = (a: number, x: string): string => (a === 0 ? '' : a < 0 ? ` − ${times(-a, x)}` : ` + ${times(a, x)}`)
/** p/q of a letter, in lowest terms: "3k", "−k/2", "(5k)/4". */
const of = (p: number, q: number, x: string): string => { const g = gcd(p, q) * Math.sign(q), a = p / g, b = q / g; return b === 1 ? times(a, x) : `${a < 0 ? '−' : ''}${Math.abs(a) === 1 ? x : `(${Math.abs(a)}${x})`}/${b}` }
/** Hundredths as a decimal: "0.35", "7.2", "14". */
const hundredths = (x: number): string => String(x / 100)
/** A number put in: "(−3)", and plain where it's not below 0. */
const br = (x: number): string => (x < 0 ? `(${n(x)})` : String(x))
/** The right one in letters, and three mistakes. */
const lettered = (right: string, wrong: readonly (readonly [string, string])[]): Option[] => { const o = fourOf(A(right), wrong.map(([t, why]) => [A(t), why])); if (!o) throw new Error(`too few beside ${right}`); return o }

// ---------- lines, systems, and stories to set up ----------

/** True for every x, or for none: the x parts settle one letter, and the numbers the other. */
const everyX: Make = (r) => {
  const { m, c, a, b, d } = until(r, (q) => { const m = q.int(2, 9), c = q.int(3, 24) * (q.bool(0.25) ? -1 : 1), d = not0(q, -40, 40), a = f(c, m), b = f(d * m, c); return c % m !== 0 && a.q <= 6n && b.q <= 3n && Math.abs(Number(b.p)) < 60 && Math.abs(d) > 2 ? { m, c, a, b, d } : null }), none = r.bool()
  return {
    text: [A(`a(${m}x − b) = ${times(c)}${plus(-d)}`), `${A('a')} and ${A('b')} are constants. ${none ? 'The equation has no solution.' : 'The equation is true for every x.'}`], ask: none ? `What’s the one value that ${A('b')} can’t have?` : `What’s ${A('b')}?`, drawn: true,
    typed: typed(b, [[d, 'That’s a × b. The a multiplies b too.'], [a, `That’s a, from the x parts. The numbers give b.`], [f(-d * m, c), 'Watch the sign: both sides take the number away.'], [f(d * c, m), 'a × b is known, so divide by a. That multiplies.'], [f(d, m), `${m} goes with x. It’s a that multiplies b.`]]),
    why: [none ? 'With no solution, the x parts match and the numbers don’t.' : 'True for every x means that both sides are the same: the x parts match, and so do the numbers.'],
    steps: [`Multiply out the left: ${times(m, 'ax')} − ab.`, `Match the x parts: ${m}a = ${n(c)}, so a = ${showFrac(a)}.`, none ? `The numbers can’t match, or every x would do. So ab isn’t ${n(d)}.` : `The numbers match too: ab = ${n(d)}.`, `${n(d)} ÷ ${a.p < 0n ? `(${showFrac(a)})` : showFrac(a)} = ${showFrac(b)}${none ? ', so b is anything but that' : ''}.`],
  }
}

/** A line at a right angle to one whose places are in letters. */
const leaning: Make = (r) => {
  const { m, w, k } = until(r, (q) => { const m = q.int(1, 9), w = not0(q, -9, 9), k = not0(q, -9, 9); return Math.abs(m) !== Math.abs(w) && gcd(m, w) === 1 && k !== m ? { m, w, k } : null })
  // s goes from (0, mc) to (wc, 0), so its slope is −m/w. t's is w/m.
  return {
    text: [`Line s goes through ${A(`(0, ${times(m, 'c')})`)} and ${A(`(${times(w, 'c')}, 0)`)}, and ${A('c')} is a positive constant.`, `Line t crosses line s at a right angle, and goes through ${A(`(0, ${times(k, 'c')})`)}.`], ask: `At which x does line t cross the x-axis, in terms of ${A('c')}?`, drawn: true,
    options: lettered(of(-k * m, w, 'c'), [[of(k * m, w, 'c'), 'The sign is off. Put it into line t: y doesn’t come to 0.'], [of(k * w, m, 'c'), 'That’s for a line with the same slope as s. At a right angle, the slope is upside down with the other sign.'], [of(-k * w, m, 'c'), 'That changes the sign of the slope of s, and doesn’t turn it upside down.']]),
    why: ['The c is in both points, so it cancels in the slope. The slope is a plain number.'],
    steps: [`From the first point of s to the second, y changes by ${times(-m, 'c')} and x by ${times(w, 'c')}.`, `The c’s cancel, so the slope of s is ${S(-m, w)}.`, `At a right angle, the slope of t is ${S(w, m)}.`, `So t is ${A(`y = ${of(w, m, 'x')}${more(k, 'c')}`)}.`, `Set y to 0: ${A(`x = ${of(-k * m, w, 'c')}`)}.`],
  }
}

/** Two equations with the letter in turn on x and on y. */
const turnAbout: Make = (r) => {
  const { u, v, what } = until(r, (q) => { const u = q.int(5, 30), v = q.int(2, u - 1); return { u, v, what: q.pick(['sum', 'gap', 'squares'] as const) } }), s = u + v, d = u - v
  const sum = `${s}/(a + 1)`, gap = `${d}/(a − 1)`, sq = (x: string) => `${s * d}/${x}`
  const by = {
    sum: { ask: 'x + y', right: sum, wrong: [[gap, 'That’s x − y, from taking one equation from the other.'], [`${s}/a`, 'Each letter comes a + 1 times: a times in one equation, and once in the other.'], [`${s}/(2a)`, 'In all there are a of x and one more x. That isn’t 2a of them.']], steps: [`Add the two equations: ${A(`(a + 1)x + (a + 1)y = ${s}`)}.`, `Take out what they share: ${A(`(a + 1)(x + y) = ${s}`)}.`, `Divide by a + 1: ${A(`x + y = ${sum}`)}.`] },
    gap: { ask: 'x − y', right: gap, wrong: [[sum, 'That’s x + y, from adding the equations.'], [`${d}/(a + 1)`, 'Take the second from the first, and x comes a times less once: that’s a − 1.'], [`${d}/a`, 'The x and the y that stand alone count too.']], steps: [`Take the second equation from the first: ${A(`(a − 1)x − (a − 1)y = ${d}`)}.`, `Take out what they share: ${A(`(a − 1)(x − y) = ${d}`)}.`, `Divide by a − 1: ${A(`x − y = ${gap}`)}.`] },
    squares: { ask: 'x^2 − y^2', right: sq('(a^2 − 1)'), wrong: [[sq('(a^2 + 1)'), 'a + 1 times a − 1 is a² − 1.'], [sum, 'That’s x + y. It still has to be multiplied by x − y.'], [sq('(a + 1)^2'), 'x + y has a + 1 under it, and x − y has a − 1.']], steps: [`x² − y² is ${A('(x + y)(x − y)')}.`, `Add the equations: ${A(`x + y = ${sum}`)}.`, `Take the second from the first: ${A(`x − y = ${gap}`)}.`, `Multiply the two: ${s} × ${d} = ${s * d}, over ${A('(a + 1)(a − 1)')}, which is ${A('a^2 − 1')}.`] },
  }[what]
  return { text: [A(`ax + y = ${u}`), A(`x + ay = ${v}`), `${A('a')} is a constant greater than 1.`], ask: `What’s ${A(by.ask)} in terms of ${A('a')}?`, drawn: true, options: lettered(by.right, by.wrong as [string, string][]), why: ['In one equation the a is beside x, and in the other beside y. So add the two, or take one from the other.'], steps: by.steps }
}

const hours = (min: number): string => { const h = Math.floor(min / 60), m = min % 60, H = `${h} hour${h === 1 ? '' : 's'}`; return !h ? `${m} minutes` : m ? `${H} and ${m} minutes` : H }
const TRIPS = [
  { say: (a: number, b: number, s: number, t: string) => `A rider goes from a town to a lake at a steady ${a} miles an hour, and comes back by the same road at a steady ${b} miles an hour. In between, there’s a stop of ${s} minutes at the lake. The whole trip, including the stop, takes ${t}.`, ask: 'How many miles is it from the town to the lake?', from: [8, 24], stop: 'the stop' },
  { say: (a: number, b: number, s: number, t: string) => `A hiker climbs a trail to a lookout at a steady ${a} miles an hour, and comes down the same trail at a steady ${b} miles an hour. At the top, the hiker rests for ${s} minutes. The whole hike, including the rest, takes ${t}.`, ask: 'How many miles long is the trail, one way?', from: [2, 6], stop: 'the rest' },
  { say: (a: number, b: number, s: number, t: string) => `A truck carries sand from a pit to a building site at a steady ${a} miles an hour, and drives back empty the same way at a steady ${b} miles an hour. Unloading takes ${s} minutes. The whole round trip, including the unloading, takes ${t}.`, ask: 'How many miles is it from the pit to the site?', from: [20, 60], stop: 'the unloading' },
] as const
const LATER = [
  { say: (a: number, b: number, s: number, t: string) => `A boat goes up a river to a bridge at a steady ${a} miles an hour, against the current. It ties up there for ${s} minutes. Then it goes back to where it started at a steady ${b} miles an hour. The way up took ${t} longer than the way back.`, ask: 'How many miles is it from the start to the bridge?', from: [6, 24] },
  { say: (a: number, b: number, s: number, t: string) => `A bus goes from one city to another at a steady ${a} miles an hour. It waits there for ${s} minutes. Then it comes back the same way at a steady ${b} miles an hour. The trip out took ${t} longer than the trip back.`, ask: 'How many miles apart are the two cities on that road?', from: [20, 60] },
] as const
/** Two rates over the same distance, and time that isn't spent moving. */
const sameRoad: Make = (r) => {
  const longer = r.bool(0.4), { c, a, b, s, d, move } = until(r, (q) => {
    const c = longer ? q.pick(LATER) : q.pick(TRIPS), a = q.int(c.from[0], c.from[1]), b = q.int(c.from[0], c.from[1]), s = q.int(3, 11) * 5
    // Only distances that come to fives of minutes.
    const by = a * b / gcd(a * b, 6 * (longer ? b - a : a + b)); if (a >= b || by > 240) return null
    const d = by * q.int(1, Math.floor(240 / by)) / 2, out = 60 * d / a, back = 60 * d / b, move = longer ? out - back : out + back
    return move % 5 === 0 && move * a * b % 60 === 0 && move >= 15 && out > 20 && back > 15 && out < 300 && b - a > a / 8 ? { c, a, b, s, d, move } : null
  })
  const total = longer ? move : move + s, stop = 'stop' in c ? c.stop : '', at = (min: number, up = longer) => f(min * a * b, 60 * (up ? b - a : a + b)), all = S(move * a * b, 60)
  return {
    text: [c.say(a, b, s, hours(total))], ask: c.ask,
    typed: typed(f(2 * d, 2), longer
      ? [[at(move + s), `The ${s} minutes aren’t part of either trip.`], [at(move, false), `${hours(move)} is how much longer one trip was, not the two together.`], [f(move * (b - a), 60), 'That multiplies the time by the difference of the speeds. Each trip has its own time.'], [2 * d, 'That’s there and back.'], [f(move * a, 60), `That’s how far it gets in the extra time alone, at ${a} miles an hour.`]]
      : [[at(total), `Take out ${stop} first: nothing moves then.`], [f(move * (a + b), 240), `That uses the speed halfway between. More of the time goes by at ${a}.`], [2 * d, 'That’s there and back.'], [f(move * (a + b), 120), 'That uses the speed halfway between, and it’s there and back.'], [f(move * a, 120), `That gives each way half of the time. The one at ${a} miles an hour takes longer than that.`]]),
    why: ['The distance is the same both ways, and the times aren’t. So write each time with the distance in it.'],
    steps: [
      ...(longer ? [`The ${s} minutes in between are part of neither trip.`] : [`Take away ${stop}: that leaves ${hours(move)}${move % 60 ? `, or ${S(move, 60)} hours` : ''}.`]),
      `Call the distance d. One way takes d ÷ ${a} hours, and the other d ÷ ${b}.`, `So d ÷ ${a} ${longer ? '−' : '+'} d ÷ ${b} = ${S(move, 60)}.`,
      `Multiply by ${a} and by ${b}: ${b}d ${longer ? '−' : '+'} ${a}d = ${all}.`, `${longer ? b - a : a + b}d = ${all}, so d = ${d}.`],
  }
}

const SWAPS = [
  { say: (V: number, a: number, b: number, c: number) => `A tank holds ${V} liters of a well-mixed drink that’s ${a}% juice. Some of it is drained off. Then the tank is filled up again with another well-mixed drink, one that’s ${b}% juice. Once it’s all stirred, what’s in the tank is ${c}% juice.`, ask: 'How many liters were drained off?', what: 'juice', one: 'liter', out: 'drained off', V: [6, 40] },
  { say: (V: number, a: number, b: number, c: number) => `A bin holds ${V} pounds of a well-mixed trail mix that’s ${a}% raisins by weight. Some of it is scooped out and sold. The bin is filled up again, to the same weight, with another well-mixed one that’s ${b}% raisins. Now the bin is ${c}% raisins.`, ask: 'How many pounds were sold?', what: 'raisins', one: 'pound', out: 'scooped out', V: [4, 30] },
  { say: (V: number, a: number, b: number, c: number) => `A gardener has ${V} pounds of well-mixed soil that’s ${a}% sand by weight. The gardener takes some of it away, and puts back the same weight of another well-mixed soil, one that’s ${b}% sand. When they’re stirred together, it’s ${c}% sand.`, ask: 'How many pounds were taken away?', what: 'sand', one: 'pound', out: 'taken away', V: [6, 60] },
] as const
/** What's taken out had some of it too. */
const refill: Make = (r) => {
  const w = r.pick(SWAPS), { V, a, b, c } = until(r, (q) => { const V = q.int(w.V[0], w.V[1]) * 2, a = q.int(2, 14) * 5, b = q.int(2, 19) * 5; if (Math.abs(b - a) < 10) return null; const c = q.int(Math.min(a, b) + 1, Math.max(a, b) - 1); return 4 % parts(V * (c - a), b - a) === 0 && 2 * (c - a) !== b - a && 2 * (b - c) !== b - a ? { V, a, b, c } : null }), up = b > a, gap = Math.abs(b - a), move = Math.abs(c - a), hold = (p: number) => hundredths(V * p)
  return {
    text: [w.say(V, a, b, c)], ask: w.ask,
    typed: typed(f(V * move, gap), [[f(V * Math.abs(b - c), gap), 'That’s how much of the first mix stayed.'], [f(V * move, b), `What was ${w.out} had ${a}% ${w.what} in it, so each ${w.one} changes less than that.`], [f(V * move, 100), `That’s how much the ${w.what} changed by, and not how much of the mix was swapped.`], [f(V * c, b), `That has all the ${w.what} coming from the second mix.`]].filter(([x]) => Number((x as Frac).p) <= V * Number((x as Frac).q)) as [Frac, string][]),
    why: [`What’s taken out has some ${w.what} in it too. So look at what one ${w.one} changes when it’s swapped.`],
    steps: [`At the start there are ${hold(a)} ${w.one}s of ${w.what}: ${a}% of ${V}. At the end there are ${hold(c)}.`, `So the ${w.what} went ${up ? 'up' : 'down'} by ${hold(move)}.`, `Swap one ${w.one}: ${a}% of it goes out and ${b}% comes in. That’s ${hundredths(gap)} ${up ? 'more' : 'less'}.`, `${hold(move)} ÷ ${hundredths(gap)} = ${S(V * move, gap)}.`],
  }
}

const AFTER = [
  { say: (k: number, F: number) => `A garage charges $${F} for the first ${k} hours together. Each hour after that costs ${A('p')} dollars. A driver parks for ${A('h')} hours, which is more than ${k}, and pays ${A('c')} dollars in all.`, one: 'hour', x: 'h' },
  { say: (k: number, F: number) => `A phone plan costs $${F} a month, and that covers the first ${k} gigabytes. Each gigabyte after that costs ${A('p')} dollars. One month, someone uses ${A('g')} gigabytes, which is more than ${k}, and the bill is ${A('c')} dollars.`, one: 'gigabyte', x: 'g' },
  { say: (k: number, F: number) => `A van costs $${F} for a day, and the first ${k} miles are free. Each mile after that costs ${A('p')} dollars. Someone drives it ${A('m')} miles in a day, which is more than ${k}, and pays ${A('c')} dollars.`, one: 'mile', x: 'm' },
] as const
/** A price that starts to count late, solved for a letter. */
const afterThat: Make = (r) => {
  const i = r.int(0, 2), w = AFTER[i], k = i === 2 ? r.int(4, 20) * 10 : r.int(2, 12), F = i === 2 ? r.int(35, 90) : until(r, (q) => { const F = q.int(6, 45); return F !== k ? F : null }), { x } = w, forX = r.bool(0.6)
  const steps = [`Only the ${w.one}s past ${k} cost p each, and there are ${x} − ${k} of them.`, `So ${A(`c = ${F} + p(${x} − ${k})`)}.`, `Take away the ${F}: ${A(`c − ${F} = p(${x} − ${k})`)}.`]
  return {
    text: [w.say(k, F)], drawn: true, ask: forX ? `What’s ${A(x)} in terms of ${A('p')} and ${A('c')}?` : `What’s ${A('p')} in terms of ${A(x)} and ${A('c')}?`,
    options: forX
      ? lettered(`(c − ${F})/p + ${k}`, [[`(c − ${F})/p − ${k}`, `(c − ${F})/p is only the ${w.one}s after the first ${k}. Add those ${k} on.`], [`(c − ${F} + ${k})/p`, `The ${k} are ${w.one}s already, so they aren’t divided by the price.`], r.bool() ? [`(c + ${F})/p + ${k}`, `The $${F} is part of c. Take it away to see what the rest cost.`] : [`c/p + ${k} − ${F}`, `The ${F} is dollars, so it comes off c before you divide.`]])
      : lettered(`(c − ${F})/(${x} − ${k})`, [[`(c − ${F})/${x}`, `The first ${k} aren’t charged p each. Only ${x} − ${k} are.`], [`c/(${x} − ${k}) − ${F}`, `The $${F} comes off c before you share it out.`], [`(c − ${F})/(${x} + ${k})`, `The ${w.one}s after the first ${k} are ${x} − ${k}.`]]),
    why: [`c has two parts: the $${F} at the start, and what the ${w.one}s after the first ${k} cost.`],
    steps: forX ? [...steps, `Divide by p: ${A(`(c − ${F})/p = ${x} − ${k}`)}.`, `Add ${k}: ${A(`${x} = (c − ${F})/p + ${k}`)}.`] : [...steps, `Divide by ${x} − ${k}: ${A(`p = (c − ${F})/(${x} − ${k})`)}.`],
  }
}

/** One line through three places, with k across in one and up in another. */
const threaded: Make = (r) => {
  const { m, b, p, k, q } = until(r, (z) => { const m = f(z.pick([2, 3, 4, 5, 3, 5]), z.pick([1, 1, 2])), b = not0(z, -9, 9), p = z.int(1, 8), M = Number(m.p) / Number(m.q), k = b + M * p, q = b + M * k; return Number.isInteger(k) && Number.isInteger(q) && k > 0 && k !== p && k !== b && q !== 0 && q < 200 && M > 1 ? { m, b, p, k, q } : null }), slope = r.bool(0.4), P = p * (q - b)
  return {
    text: [`A line goes through ${A(`(0, ${n(b)})`)}, ${A(`(${p}, k)`)} and ${A(`(k, ${q})`)}, and ${A('k')} is a positive constant.`], ask: slope ? 'What’s the slope of the line?' : 'What’s k?', drawn: true,
    typed: typed(slope ? m : k, [...(slope
      ? [[k, 'That’s k. The slope is still to find.'], [f(q, k), `The line starts from ${n(b)}, and not from 0. Take that off before you divide.`], [f(Number(m.q), Number(m.p)), 'That’s upside down: up over across.'], [f(k, p), `The line starts from ${n(b)}, and not from 0. Take that off before you divide.`]]
      : [[f(b + q, 2), `That puts k halfway up from ${n(b)} to ${q}. It would be there only if ${p} were halfway across.`], ...(k > b ? [[k - b, `Try −${k - b} and it works. So that’s the other k, with its sign lost.`] as const] : []), [m, 'That’s the slope of the line.'], [P, `That’s k(k${plus(-b)}). It still has to be solved for k.`], [q, 'That’s as high as the line is at k.']]) as [Frac | number, string][]]),
    why: ['A line has one slope, whichever two of its places it’s worked out from.'],
    steps: [`From the first place to the second, the slope is ${A(`(k${plus(-b)})/${p}`)}. From the first to the third, it’s ${A(`${q - b}/k`)}.`, `Those are the same, so ${A(`k(k${plus(-b)}) = ${P}`)}.`, `That’s ${A(`k^2${more(-b, 'k')} − ${P} = 0`)}, or ${A(`(k − ${k})(k${plus(k - b)}) = 0`)}.`, `k is positive, so k = ${k}.`, ...(slope ? [`The slope is ${q - b} ÷ ${k} = ${showFrac(m)}.`] : [])],
  }
}

// ---------- curves, powers and functions ----------

/** a, h and k of a parabola, from two places of one height and its turn. */
const threeOf: Make = (r) => {
  const { a, h, k, half } = until(r, (q) => { const half = q.int(2, 6), a = f(not0(q, -12, 12), q.pick([1, 2, 3, 4])), h = q.int(-6, 8), k = not0(q, -12, 12); return a.p !== 0n && Number(a.p) * half * half % Number(a.q) === 0 && Math.abs(Number(a.p) / Number(a.q)) <= 4 && h !== 0 && h - half !== 0 && h + half !== 0 ? { a, h, k, half } : null })
  const [p, q] = [Number(a.p), Number(a.q)], rise = p * half * half / q, v = k + rise, [l, m] = [h - half, h + half], sum = (u: number, w: number, rest: number) => f(u + rest * w, w), up = p > 0
  return {
    text: [`${A('f(x) = a(x − h)^2 + k')}, where ${A('a')}, ${A('h')} and ${A('k')} are constants.`, `${A(`f(${n(l)}) = ${n(v)}`)} and ${A(`f(${n(m)}) = ${n(v)}`)}.`, `The ${up ? 'least' : 'greatest'} that f(x) can be is ${n(k)}.`], ask: `What’s ${A('a + h + k')}?`, drawn: true,
    typed: typed(sum(p, q, h + k), [[sum(p, q, k - h), `h is ${n(h)}. In x − h the sign is there already.`], [f(rise + half * (h + k), half), `The ${half} from the middle to either place has to be squared.`], [f(rise + 4 * half * half * (h + k), 4 * half * half), `From the middle to either place is ${half}, not ${2 * half}.`], [a, 'That’s a alone. The question asks for all three added.'], [sum(p, q, h + v), `k is the ${up ? 'least' : 'greatest'} value, ${n(k)}.`], [h + k, 'That leaves out a.']]),
    why: ['A parabola is the same on both sides of its turn, and the turn is the point (h, k).'],
    steps: [`f is the same at ${n(l)} and ${n(m)}, so the curve turns halfway between them: h = ${n(h)}.`, `At the turn, f is ${n(k)}, so k = ${n(k)}.`, `Put x = ${n(m)} in: a × ${half}² ${k < 0 ? '−' : '+'} ${Math.abs(k)} = ${n(v)}.`, `So ${half * half}a = ${n(rise)}, and a = ${showFrac(a)}.`, `Together: ${showFrac(a)}${plus(h)}${plus(k)} = ${showFrac(sum(p, q, h + k))}.`],
  }
}

/** The number at the end of a quadratic, from how low it goes, with a left in. */
const endInA: Make = (r) => {
  const { h, m, up } = until(r, (q) => { const h = not0(q, -8, 8), m = not0(q, -15, 15); return Math.abs(h) > 2 && Math.abs(m) !== h * h ? { h, m, up: q.bool(0.6) } : null }), H = h * h
  return {
    text: [A(`y = ax^2${more(-2 * h, 'ax')} + c`), `${A('a')} and ${A('c')} are constants, and ${A('a')} is ${up ? 'positive' : 'negative'}. The ${up ? 'least' : 'greatest'} possible value of y is ${n(m)}.`], ask: `What’s ${A('c')} in terms of ${A('a')}?`, drawn: true,
    options: lettered(`${times(H, 'a')}${plus(m)}`, [[`${times(-H, 'a')}${plus(m)}`, `At the turn, y is c − ${H}a. To get c alone, add the ${H}a.`], [`${times(2 * Math.abs(h), 'a')}${plus(m)}`, `Put x = ${n(h)} into both x parts. They come to −${H}a.`], [`${times(4 * H, 'a')}${plus(m)}`, `The curve turns at x = ${n(h)}, and not at ${n(2 * h)}.`]]),
    why: [`The ${up ? 'least' : 'greatest'} y is at the turn, and that’s halfway between two places of the same height.`],
    steps: [`Without the c, it’s ${A(`ax(x${plus(-2 * h)})`)}. That’s 0 at x = 0 and at x = ${n(2 * h)}.`, `The curve turns halfway between those, at x = ${n(h)}.`, `Put ${n(h)} in: ${A(`y = ${times(H, 'a')} − ${times(2 * H, 'a')} + c`)}, which is ${A(`c − ${times(H, 'a')}`)}.`, `That has to be ${n(m)}, so ${A(`c = ${times(H, 'a')}${plus(m)}`)}.`],
  }
}

/** Something of the two solutions, without finding either. */
const twoRoots: Make = (r) => {
  const { m, B, t } = until(r, (q) => ({ m: q.int(2, 6), B: q.int(2, 9) * (q.bool() ? 1 : -1), t: q.int(2, 5) })), what = r.pick(['squares', 'over', 'moved'] as const), k = (p: number) => of(p, m, 'k'), s = `r + s = ${n(B)}`, p = `rs = ${k(1)}`
  const by = {
    squares: { ask: 'r^2 + s^2', right: `${B * B} − ${k(2)}`, wrong: [[`${B * B} + ${k(2)}`, '(r + s)² has 2rs too much in it, so take that away.'], [`${B * B} − ${k(1)}`, '(r + s)² has rs in it twice.'], [`${B * B} − ${of(1, m * m, 'k^2')}`, '(r + s)² is r² + 2rs + s². The rs isn’t squared there.']], steps: [`${A('(r + s)^2 = r^2 + 2rs + s^2')}, so take away 2rs.`, `${n(B)} squared is ${B * B}, and 2rs is ${A(k(2))}. That leaves ${A(`${B * B} − ${k(2)}`)}.`] },
    over: { ask: '1/r + 1/s', right: `${n(B * m)}/k`, wrong: [[of(1, B * m, 'k'), 'That’s upside down.'], [`${n(B)}/k`, `rs is ${k(1)}, and not k.`], [`${n(-B * m)}/k`, 'Watch the sign: r + s is the middle number with its sign changed.']], steps: [`Put them over one bottom: ${A('1/r + 1/s = (r + s)/(rs)')}.`, `That’s ${n(B)} divided by ${A(k(1))}, or ${A(`${n(B * m)}/k`)}.`] },
    moved: { ask: `(r + ${t})(s + ${t})`, right: `${k(1)}${plus(t * B + t * t)}`, wrong: [[`${k(1)} + ${t * t}`, `Multiplied out, there’s also ${t}r + ${t}s.`], [`${k(1)}${plus(t * t - t * B)}`, 'Watch the sign: r + s is the middle number with its sign changed.'], [`k${plus(t * B + t * t)}`, `rs is k divided by the ${m} in front.`]], steps: [`Multiply out: ${A(`rs + ${t}(r + s) + ${t * t}`)}.`, `That’s ${A(`${k(1)}${plus(t * B)} + ${t * t}`)}, or ${A(`${k(1)}${plus(t * B + t * t)}`)}.`] },
  }[what]
  if (what === 'moved' && (t * B + t * t === 0 || t * t - t * B === 0)) return twoRoots(r)
  return {
    text: [`${A(`${m}x^2${more(-m * B, 'x')} + k = 0`)} has two solutions, ${A('r')} and ${A('s')}. ${A('k')} is a constant, and it isn’t 0.`], ask: `What’s ${A(by.ask)} in terms of ${A('k')}?`, drawn: true, options: lettered(by.right, by.wrong as [string, string][]),
    why: ['What the solutions add up to and what they multiply to can both be read off. There’s no need to find them.'],
    steps: [`Divide by ${m}: ${A(`x^2${more(-B, 'x')} + ${k(1)} = 0`)}.`, `That’s ${A('(x − r)(x − s) = 0')}, so ${A(s)} and ${A(p)}.`, ...by.steps],
  }
}

/** Two clues about one polynomial, each an equation in a and b. */
const twoClues: Make = (r) => {
  const { a, b, c, t, s, v } = until(r, (q) => { const a = not0(q, -9, 9), b = not0(q, -12, 12), t = not0(q, -4, 4), s = not0(q, -4, 4), c = -(t ** 3 + a * t * t + b * t), v = s ** 3 + a * s * s + b * s + c; return s !== t && a !== b && c !== 0 && v !== 0 && Math.abs(c) < 70 && Math.abs(v) < 90 ? { a, b, c, t, s, v } : null }), forA = r.bool()
  // Two lines in a and b, from p(at one place) and p(at another).
  const solve = (t: number, at: number, s: number, v: number): Frac | null => { const E = at - c - t ** 3, F = v - c - s ** 3, det = t * t * s - s * s * t; return det === 0 ? null : forA ? f(E * s - F * t, det) : f(t * t * F - s * s * E, det) }
  const slips = ([[solve(-t, 0, s, v), `x${plus(-t)} is 0 at x = ${n(t)}, not at ${n(-t)}.`], [solve(t, 0, s, 0), `p(${n(s)}) is ${n(v)}, not 0.`], [f(forA ? b : a, 1), `That’s ${forA ? 'b' : 'a'}. The question asks for ${forA ? 'a' : 'b'}.`], [solve(t, 0, -s, v), `p(${n(s)}) has ${n(s)} in for x, and not ${n(-s)}.`], [f(forA ? -a : -b, 1), 'Check the sign: put it back in, and p isn’t 0 where it should be.']] as const).flatMap(([x, w]) => (x ? [[x, w] as const] : []))
  const E = t * a + b, F = s * a + b, put = (x: number) => `${n(x ** 3)}${more(x * x, 'a')}${more(x, 'b')}${plus(c)}`
  /** What a clue says once the plain numbers are together and x is divided out. */
  const over = (x: number, to: number) => [x === 1 ? `That’s ${A(`a + b = ${n(to)}`)}.` : `Put the numbers together and divide by ${n(x)}: ${A(`${times(x, 'a')} + b = ${n(to)}`)}.`]
  return {
    text: [`${A(`p(x) = x^3 + ax^2 + bx${plus(c)}`)}, where ${A('a')} and ${A('b')} are constants.`, `${A(`x${plus(-t)}`)} is a factor of ${A('p(x)')}, and ${A(`p(${n(s)}) = ${n(v)}`)}.`], ask: `What’s ${A(forA ? 'a' : 'b')}?`, drawn: true,
    typed: typed(forA ? a : b, slips),
    why: ['Each clue is an equation in a and b. Two clues are enough for two letters.'],
    steps: [`x${plus(-t)} is a factor, so p(${n(t)}) = 0: ${A(put(t))} = 0.`, ...over(t, E), `The other clue is p(${n(s)}) = ${n(v)}: ${A(put(s))} = ${n(v)}.`, ...over(s, F), `Take one from the other, and b is gone: ${A(`${times(t - s, 'a')} = ${n(E - F)}`)}, so a = ${n(a)}.`, ...(forA ? [] : [`Then b = ${n(E)} − ${br(t * a)} = ${n(b)}.`])],
  }
}

/** A division with something left over, matched part by part. */
const leftOver: Make = (r) => {
  const { m, q, t, k } = until(r, (z) => { const m = z.int(2, 7), q = not0(z, -9, 9), t = not0(z, -6, 6), k = not0(z, -20, 20); return q - m * t !== 0 && k - q * t !== 0 && Math.abs(t) > 1 ? { m, q, t, k } : null }), b = q - m * t, c = k - q * t, what = r.pick(['k', 'b', 'all'] as const), sum = m + b + k
  const slips = { k: [[c - q * t, `Watch the sign: ${n(q)} times ${n(-t)} is on the right too, so add ${n(q * t)} back.`], [c, `That’s the number on the left. On the right, ${n(q)} × ${br(-t)} is in it too.`], [q, `That’s from the ${times(m)}${plus(q)}. k is what’s left over.`], [-k, 'Check the sign: put x = 0 into both sides.'], [c + q, `The ${n(q)} gets multiplied by ${n(-t)} first.`]], b: [[q, `That leaves out the ${times(m)} times ${n(-t)}.`], [q + m * t, `Watch the sign: ${times(m)} times ${n(-t)} is ${times(-m * t)}.`], [-m * t, `That leaves out the ${n(q)} times x.`], [k, 'That’s k. The question asks for b.'], [-b, 'Check the sign: put x = 0 and x = 1 into both sides.']], all: [[m + q + k, `b isn’t ${n(q)}: the ${times(m)} times ${n(-t)} is in it too.`], [m + b + c - q * t, `Watch the sign of k: add ${n(q * t)} to ${n(c)}.`], [m + q + m * t + k, `Watch the sign of b: ${times(m)} times ${n(-t)} is ${times(-m * t)}.`], [k, 'That’s k alone.'], [b + k, 'That leaves out a.']] }[what] as [number, string][]
  return {
    text: [A(`(ax^2 + bx${plus(c)})/(x${plus(-t)}) = ${times(m)}${plus(q)} + k/(x${plus(-t)})`), `That’s true for every x except ${n(t)}, and ${A('a')}, ${A('b')} and ${A('k')} are constants.`], ask: `What’s ${A(what === 'all' ? 'a + b + k' : what)}?`, drawn: true,
    typed: typed(what === 'k' ? k : what === 'b' ? b : sum, slips),
    why: ['Two sides that are equal for every x have the same x² part, the same x part and the same plain number.'],
    steps: [`Multiply both sides by x${plus(-t)}: ${A(`ax^2 + bx${plus(c)} = (${times(m)}${plus(q)})(x${plus(-t)}) + k`)}.`, `Multiply out the right: ${A(`${times(m, 'x^2')}${more(b, 'x')}${plus(-q * t)} + k`)}.`, ...(what === 'k' ? [] : [`Match the x parts: ${what === 'all' ? `a = ${m} and ` : ''}b = ${n(b)}.`]), ...(what === 'b' ? [] : [`Match the numbers: ${n(-q * t)} + k = ${n(c)}, so k = ${n(k)}.`]), ...(what === 'all' ? [`Together: ${m}${plus(b)}${plus(k)} = ${n(sum)}.`] : [])],
  }
}

const ROOT = { 2: { say: (x: string) => `√(${x})`, name: 'A square root' }, 3: { say: (x: string) => `cube root of (${x})`, name: 'A cube root' }, 4: { say: (x: string) => `4th root of (${x})`, name: 'A 4th root' }, 5: { say: (x: string) => `5th root of (${x})`, name: 'A 5th root' } } as const
/** Roots as powers, and one power in terms of the other. */
const rootPowers: Make = (r) => {
  const { m, w, p, c } = until(r, (q) => { const m = q.pick([2, 3, 4, 5] as const), w = q.pick([2, 3, 4, 5] as const), p = q.int(1, 7), c = q.int(2, 7); return m !== w && gcd(p, m) === 1 && gcd(w, m) === 1 ? { m, w, p, c } : null }), over = r.bool(), P = (a: number, b: number) => of(a, b, 'a')
  // p·a/m ∓ b/w = c, so b is ±w(p·a/m − c).
  const make = (x: string, y: number) => (over ? `${x} − ${y}` : `${y} − ${x}`)
  return {
    text: [A(over ? `(${ROOT[m].say(`x^${p === 1 ? 'a' : `(${p}a)`}`)})/(${ROOT[w].say('x^b')}) = x^${c}` : `${ROOT[m].say(`x^${p === 1 ? 'a' : `(${p}a)`}`)} · ${ROOT[w].say('x^b')} = x^${c}`), `That’s true for every x greater than 1, and ${A('a')} and ${A('b')} are constants.`], ask: `What’s ${A('b')} in terms of ${A('a')}?`, drawn: true,
    options: lettered(make(P(w * p, m), w * c), [[make(P(w * p, m), c), `The ${c} gets multiplied by ${w} too.`], [make(P(w * m * p, 1), w * c), `${ROOT[m].name} divides the power by ${m}. It doesn’t multiply it.`], r.bool() ? [over ? `${w * c} − ${P(w * p, m)}` : `${P(w * p, m)} − ${w * c}`, 'The sign is off: with that, the power on the left comes out wrong.'] : [make(P(p, m), w * c), `The a part gets multiplied by ${w} too.`]]),
    why: ['A root is a power that’s a fraction. With x on both sides, the powers have to match.'],
    steps: [`${ROOT[m].name} is the power 1/${m}, so the first one is x to the power ${A(P(p, m))}.`, `${ROOT[w].name} is the power 1/${w}, so the other is x to the power ${A(of(1, w, 'b'))}.`, `${over ? 'Dividing takes one power from the other' : 'Multiplying adds the powers'}: ${A(`${P(p, m)} ${over ? '−' : '+'} ${of(1, w, 'b')} = ${c}`)}.`, `Multiply by ${w}: ${A(`${P(w * p, m)} ${over ? '−' : '+'} b = ${w * c}`)}.`, `So ${A(`b = ${make(P(w * p, m), w * c)}`)}.`],
  }
}

const GROWS = [
  { say: (N: string, way: string, K: number) => `A dish starts with ${N} cells. The number of cells ${way} every ${K} minutes.`, ask: (N: string) => `Which gives the number of cells after ${N} hours?`, x: 'h', by: 60, big: 'hour', small: 'minutes', K: [15, 24, 25, 36, 40, 45, 48, 50, 75, 80, 90, 100] },
  { say: (N: string, way: string, K: number) => `A piano is worth ${N} dollars. What it’s worth ${way} every ${K} months.`, ask: (N: string) => `Which gives what it’s worth after ${N} years, in dollars?`, x: 't', by: 12, big: 'year', small: 'months', K: [5, 7, 8, 9, 10, 15, 16, 18, 20, 21, 30] },
  { say: (N: string, way: string, K: number) => `A lake has ${N} geese. The number of geese ${way} every ${K} days.`, ask: (N: string) => `Which gives the number of geese after ${N} weeks?`, x: 'w', by: 7, big: 'week', small: 'days', K: [2, 3, 4, 5, 6, 9, 10, 12] },
] as const
/** p percent every so often, all in letters, and the time in another unit. */
const everySo: Make = (r) => {
  const c = r.pick(GROWS), K = r.pick(c.K as readonly number[]), up = r.bool(0.65), N = r.bool(0.4) ? 'n' : String(r.int(2, 24) * 50), sign = up ? '+' : '−', base = `(1 ${sign} p/100)`, e = (p: number, q: number) => `^(${of(p, q, c.x)})`
  return {
    text: [c.say(A(N), `goes ${up ? 'up' : 'down'} by ${A('p')}%`, K)], ask: c.ask(A(c.x)), drawn: true,
    options: lettered(`${N}${base}${e(c.by, K)}`, [[`${N}${base}${e(K, c.by)}`, `That’s upside down. The power says how many times ${K} ${c.small} fit in the time.`], [`${N}${base}${e(1, K)}`, `The time is in ${c.big}s and the ${K} is in ${c.small}. Turn one into the other first.`], r.bool() ? [`${N}(p/100)${e(c.by, K)}`, 'That keeps only the change each time. What was there before has to stay in.'] : [`${N}(1 ${sign} p)${e(c.by, K)}`, 'p% is p out of a hundred, so p has to be divided by 100.']]),
    why: ['The power counts how many times it has changed. So the two times have to be in one unit.'],
    steps: [`Going ${up ? 'up' : 'down'} by p% multiplies by ${A(`1 ${sign} p/100`)}.`, `That happens once every ${K} ${c.small}.`, `${c.x} ${c.big}s are ${A(times(c.by, c.x))} ${c.small}, so it happens ${A(of(c.by, K, c.x))} times.`],
  }
}

/** A line put into itself. */
const twiceOver: Make = (r) => {
  const { a, b } = until(r, (q) => { const a = q.int(-7, 7), b = not0(q, -12, 12); return Math.abs(a) > 1 ? { a, b } : null }), t = r.bool(0.45) ? null : not0(r, -5, 6), B = a * b + b, says = a > 0 ? 'positive' : 'negative', out = (p: number, b: Frac) => f(t === null ? Number(b.p) : p * t * Number(b.q) + Number(b.p), Number(b.q))
  const slips: [Frac, string][] = [[out(-a, f(B, 1 - a)), `The x part is a times a. a is ${says}, so it’s ${n(a)} and not ${n(-a)}.`], [out(a, f(B, a)), `The number at the end is ab + b. That leaves out the b that’s added last.`], [out(a, f(B, 1)), `${n(B)} is ab + b, not b.`], ...(t === null ? [[f(a, 1), 'That’s a. The question asks for b.'] as [Frac, string], [f(-b, 1), 'Check the sign: put f into f with that b.'] as [Frac, string]] : [[f(b, 1), `That’s b. The question asks for f(${n(t)}).`] as [Frac, string], [f(a * a * t + B, 1), `That’s f(f(${n(t)})), with f done twice.`] as [Frac, string]])]
  return {
    text: [`${A('f(x) = ax + b')}, where ${A('a')} and ${A('b')} are constants and ${A('a')} is ${says}.`, `${A(`f(f(x)) = ${times(a * a)}${plus(B)}`)} for every x.`], ask: t === null ? `What’s ${A('b')}?` : `What’s ${A(`f(${n(t)})`)}?`, drawn: true,
    typed: typed(t === null ? b : a * t + b, slips),
    why: ['What comes out of f goes into f again. So the first b gets multiplied by a, and then another b is added.'],
    steps: [`Put f into itself: ${A('f(f(x)) = a(ax + b) + b')}, which is ${A('a^2x + ab + b')}.`, `The x parts match, so a² = ${a * a}. a is ${says}, so a = ${n(a)}.`, `The numbers match: ${A(`${times(a, 'b')} + b = ${n(B)}`)}, so ${times(a + 1, 'b')} = ${n(B)} and b = ${n(b)}.`, ...(t === null ? [] : [`So f(x) = ${times(a)}${plus(b)}, and f(${n(t)}) = ${n(a * t + b)}.`])],
  }
}

/** A line that meets a parabola once: the constant first, by way of where they touch, and then the point. */
const oneTouch: Make = (r) => {
  const { a, b, m, x, c, y, inLine } = until(r, (q) => { const a = q.pick([1, 1, 2, 3, -1, -2]), x = not0(q, -5, 6), m = not0(q, -9, 9), b = m - 2 * a * x, c = not0(q, -15, 15), inLine = q.bool(), y = inLine ? a * x * x + b * x + c : m * x + c; return b !== 0 && Math.abs(b) < 20 && y !== 0 && Math.abs(y) < 60 && x + y !== 0 ? { a, b, m, x, c, y, inLine } : null }), sum = x + y, k = inLine ? y - m * x : c + a * x * x, h = b - m, up = a > 0
  const bottom = f(-b, 2 * a), low = (end: number) => f(4 * a * end - b * b - 2 * b, 4 * a)
  return {
    text: [A(`y = ${times(a, 'x^2')}${more(b, 'x')}${inLine ? plus(c) : ' + k'}`), A(`y = ${times(m)}${inLine ? ' + k' : plus(c)}`), `${A('k')} is a constant. The system has exactly one solution, ${A('(x, y)')}.`], ask: `What’s ${A('x + y')}?`, drawn: true,
    typed: typed(sum, [[k, 'That’s k. The question asks for x + y.'], [x, 'That’s x alone.'], [y, 'That’s y alone.'], [y - x, `Check the sign of x: it’s ${n(x)}.`], ...(bottom.q === 1n ? [[low(inLine ? c : k), `That adds up the ${up ? 'lowest' : 'highest'} point of the parabola. The line is slanted, so it touches somewhere else.`] as const] : [])]),
    why: ['One solution means that the line only touches the parabola. That settles x, and x settles y.'],
    steps: [`Where they meet, the two are equal: ${A(`${times(a, 'x^2')}${more(b, 'x')}${inLine ? plus(c) : ' + k'} = ${times(m)}${inLine ? ' + k' : plus(c)}`)}.`, `Move all of it to the left. The x parts are ${A(`${times(a, 'x^2')}${more(h, 'x')}`)}, and the rest are numbers.`, `With just one solution, x is ${A('−b/(2a)')} of that: ${n(-h)} ÷ ${br(2 * a)} = ${n(x)}.`, `Put ${n(x)} into the one with no k: y = ${n(y)}.`, `So x + y = ${n(x)}${plus(y)} = ${n(sum)}.`],
  }
}

/** How far apart the two solutions are, and what they add up to or multiply to. */
const farApart: Make = (r) => {
  const { m, u, d, forC } = until(r, (q) => { const m = q.pick([1, 1, 2, 3]), forC = q.bool(0.6), d = q.int(2, 15), u = forC ? not0(q, -9, 9) : -q.int(d + 1, d + 12), v = u + d; return v !== 0 && u + v !== 0 && u * v !== 1 && Math.abs(m * u * v) < 200 && Math.abs(m * (u + v)) < 60 ? { m, u, d, forC } : null }), v = u + d, S = u + v, P = u * v, c = m * P, b = -m * S, over = (x: number, what: string) => (m === 1 ? what : `${n(x)} ÷ ${m}`)
  const text = [A(forC ? `${times(m, 'x^2')}${more(b, 'x')} + c = 0` : `${times(m, 'x^2')} + bx${plus(c)} = 0`), `${A(forC ? 'c' : 'b')} is a ${forC ? '' : 'positive '}constant. The equation has two solutions, and one of them is ${d} more than the other.`]
  return {
    text, ask: `What’s ${forC ? 'c' : 'b'}?`, drawn: true,
    typed: typed(forC ? c : b, forC
      ? [...(m > 1 ? [[P, `That’s what the two solutions multiply to. c is ${m} times that.`] as const] : []), [f(m * (S * S + d * d), 4), 'Watch the sign: the square of the gap is taken away from the square of the sum.'], [f(m * S * S, 4), `That c gives one solution, and no gap at all. The two have to be ${d} apart.`], [m * d * (S - d), `${d} is the gap between the two, and not one of them.`], [-c, 'Check the sign: multiply the two solutions.'], [f(m * (S * S - d), 4), `Square the ${d} as well.`], [u, 'That’s one of the solutions.'], [v, 'That’s one of the solutions.']]
      : [...(m > 1 ? [[-S, `That’s for ${A('x^2')} alone. b goes with ${times(m, 'x²')}, so it’s ${m} times that.`] as const] : []), [-u, 'That’s one of the solutions, with its sign lost. b comes from both.'], [-v, 'That’s one of the solutions, with its sign lost. b comes from both.'], [m * d, `${d} is the gap between the two. b comes from what they add up to.`], [m * (P + 1), `That’s for solutions of −1 and −${P}, and those are ${P - 1} apart.`]]),
    why: ['The two solutions add up to −b/a and multiply to c/a. The gap between them is the clue that’s missing.'],
    steps: forC
      ? [`Call the smaller one r. Then the other is ${A(`r + ${d}`)}.`, `The two add up to ${over(-b, `the middle number with its sign changed, ${n(S)}`)}${m === 1 ? '' : ` = ${n(S)}`}.`, `So ${A(`2r + ${d} = ${n(S)}`)}, and r = ${n(u)}. The other is ${n(v)}.`, `They multiply to ${n(P)}, and that’s ${m === 1 ? 'c' : `c ÷ ${m}, so c = ${n(c)}`}.`]
      : [`Call the smaller one r. Then the other is ${A(`r + ${d}`)}.`, `They multiply to ${over(c, 'the number at the end')}${m === 1 ? '' : ` = ${P}`}, so ${A(`r^2 + ${d}r − ${P} = 0`)}.`, `That’s ${A(`(r + ${-u})(r − ${-v}) = 0`)}, so r is ${n(u)} or ${-v}.`, `b is positive, so the two add up to less than 0. They’re ${n(u)} and ${n(v)}.`, `They add up to ${n(S)}, and b is ${m === 1 ? '' : `${m} times `}that with its sign changed: ${b}.`],
  }
}

/** Two sides that are the same for every x, and three letters to match. */
const matched: Make = (r) => {
  const { a, c, p, q, what } = until(r, (z) => { const a = z.int(2, 7), p = z.pick([1, 1, 2, 3]), q = not0(z, -9, 9), c = not0(z, -9, 9), what = z.pick(['ab', 'bc'] as const); return Math.abs(a * q + c * p) > 1 && Math.abs(q) > 1 && Math.abs(c) > 1 && gcd(p, q) === 1 && Math.abs(a * q + c * p) < 60 ? { a, c, p, q, what } : null }), b = a * q + c * p, e = c * q, one = what === 'ab' ? a : c, right = b * one, other = what === 'ab' ? c : a
  return {
    text: [A(`(ax + c)(${times(p)}${plus(q)}) = ${times(a * p, 'x^2')} + bx${plus(e)}`), `That’s true for every x, and ${A('a')}, ${A('b')} and ${A('c')} are constants.`], ask: `What’s ${A(what)}?`, drawn: true,
    typed: typed(right, [[one * a * q, `The x part has two pieces: ${n(q)} times ax, and ${p === 1 ? 'x' : times(p)} times c. That leaves out the second.`], [one * (a * q - c * p), `Check the sign of c: ${n(q)} times c is ${n(e)}.`], [b, `That’s b alone. The question asks for ${what}.`], [b * other, `That’s ${what === 'ab' ? 'bc' : 'ab'}.`], [a * c, 'That’s ac.'], [one * c * p, `The x part has two pieces, and that has only c times ${p === 1 ? 'x' : times(p)}.`]]),
    why: ['Two sides that are equal for every x match part by part: x², x, and the plain numbers.'],
    steps: [`The x² parts: ${p === 1 ? '' : `${p}a = ${a * p}, so `}a = ${a}.`, `The plain numbers: ${A(`${times(q, 'c')} = ${n(e)}`)}, so c = ${n(c)}.`, `The x parts: ${A(`b = ${times(q, 'a')}${more(p, 'c')}`)}, which is ${n(a * q)}${plus(c * p)} = ${n(b)}.`, `So ${what} = ${what === 'ab' ? `${a} × ${br(b)}` : `${n(b)} × ${br(c)}`} = ${n(right)}.`],
  }
}

const SPANS = [
  { say: (t: number, u: number, y: string, z: string) => `The number of cells in a dish is multiplied by the same number every hour. There were ${y} cells ${t} ${t === 1 ? 'hour' : 'hours'} after the start, and ${z} cells ${u} hours after the start.`, ask: 'How many cells were there at the start?', one: 'hour', up: true },
  { say: (t: number, u: number, y: string, z: string) => `The number of people who have a new game is multiplied by the same number every week. ${t} ${t === 1 ? 'week' : 'weeks'} after it came out, ${y} people had it. ${u} weeks after it came out, ${z} people had it.`, ask: 'How many people had it on the day it came out?', one: 'week', up: true },
  { say: (t: number, u: number, y: string, z: string) => `What a machine is worth is multiplied by the same number every year. It was worth $${y} when it was ${t} ${t === 1 ? 'year' : 'years'} old, and $${z} when it was ${u} years old.`, ask: 'How many dollars was it worth when it was new?', one: 'year', up: false },
] as const
/** Growth from two times that aren't the start: the step first, by way of a root, and then back. */
const twoTimes: Make = (r) => {
  const { c, u, v, t, g, start } = until(r, (q) => {
    const c = q.pick(SPANS), [u, v] = c.up ? q.pick([[2, 1], [3, 1], [3, 2], [4, 1], [5, 1], [5, 2]] as const) : q.pick([[1, 2], [2, 3], [3, 4], [4, 5], [3, 5], [2, 5]] as const), t = q.int(1, 3), g = q.pick([2, 2, 3]), start = v ** (t + g) * q.int(1, 12) * (c.up ? (v === 1 ? 5 : 1) : q.pick([1, 5, 10, 20]))
    const last = start * u ** (t + g) / v ** (t + g); return t !== g && last >= 20 && last < 60000 && start < 60000 && (c.up || start > 500) ? { c, u, v, t, g, start } : null
  }), at = (k: number) => start * u ** k / v ** k, [y, z] = [at(t), at(t + g)], R = f(z, y), B = f(u, v), times2 = g === 2 ? 'squared' : 'cubed', by = (x: Frac) => (x.q === 1n ? showFrac(x) : `(${showFrac(x)})`)
  return {
    text: [c.say(t, t + g, num(y), num(z))], ask: c.ask,
    typed: typed(start, [[f(y * g - t * (z - y), g), `That goes ${c.up ? 'up' : 'down'} by the same amount each ${c.one}. This is multiplied by the same number.`], [f(y * v ** g, u ** g), `${showFrac(R)} covers ${g} ${c.one}s. The start is only ${t} ${c.one}${t === 1 ? '' : 's'} back.`], ...(t > 1 ? [[f(y * v, u), `That’s one ${c.one} back. The start is ${t} ${c.one}s back.`] as const] : []), [f(y * (g * v ** g) ** t, u ** (g * t)), `In ${g} ${c.one}s it’s multiplied by ${showFrac(R)}. For one ${c.one}, take the root of that, and not ${g === 2 ? 'half' : 'a third'} of it.`], [f(y * u ** t, v ** t), 'That goes on in time. To go back, divide.'], [y, `That’s after ${t} ${c.one}${t === 1 ? '' : 's'}, and not at the start.`]]),
    why: [`The two times give what it’s multiplied by in one ${c.one}. Then go back from the first of them.`],
    steps: [`From ${num(y)} to ${num(z)} it’s multiplied by ${num(z)} ÷ ${num(y)} = ${showFrac(R)}.`, `That’s ${g} ${c.one}s, so the number for one ${c.one}, ${times2}, is ${showFrac(R)}. It’s ${showFrac(B)}.`, `The start is ${t} ${c.one}${t === 1 ? '' : 's'} before the first count, so divide by ${showFrac(B)}${t === 1 ? '' : t === 2 ? ' twice' : ' three times'}.`, `${num(y)}${` ÷ ${by(B)}`.repeat(t)} = ${num(start)}.`],
  }
}

// ---------- surveys, percents and averages ----------

const SURVEYS = [
  { say: (T: string, G: string, s: number, p: number, e: number) => `A city has ${T} people, and ${G} of them have a library card. The library picks ${s} card holders at random, and asks if they’d come in on a Sunday. Of those asked, ${p}% say yes. The survey’s margin of error is ${e} percentage points.`, who: 'card holders', all: 'people in the city', yes: 'would come in on a Sunday' },
  { say: (T: string, G: string, s: number, p: number, e: number) => `A college has ${T} students, and ${G} of them live on campus. The cafeteria picks ${s} of the students on campus at random. Of the ones it picks, ${p}% say that they eat breakfast there. The margin of error is ${e} percentage points.`, who: 'students on campus', all: 'students', yes: 'eat breakfast there' },
  { say: (T: string, G: string, s: number, p: number, e: number) => `A club has ${T} members, and ${G} of them have been in it for over a year. An email goes to ${s} of those longtime members, picked at random, and all of them answer. ${p}% want a new logo. The margin of error is ${e} percentage points.`, who: 'longtime members', all: 'members', yes: 'want a new logo' },
] as const
/** Whom a survey speaks for, and how far it can be off. One end is given, and the margin is what that many asked would give: about 1 over the root of it. */
const giveOrTake: Make = (r) => {
  const c = r.pick(SURVEYS), { T, G, s, p, e } = until(r, (q) => { const G = q.int(8, 90) * 100, T = G + q.int(6, 80) * 100, s = q.int(4, 16) * 25, p = q.int(22, 84), e = Math.round(100 / Math.sqrt(s)); return s * p % 100 === 0 && s < G / 2 && p + e !== 50 && p - e !== 50 && p + 2 * e < 100 ? { T, G, s, p, e } : null }), low = r.bool(), end = low ? p - e : p + e, other = low ? p + e : p - e, sign = low ? '−' : '+', way = low ? -1 : 1, given = num(G * other / 100)
  return {
    text: [c.say(num(T), num(G), s, p, e)], ask: `Based on the survey, the number of ${c.who} who ${c.yes} is plausibly between ${low ? `what number and ${given}` : `${given} and what number`}?`,
    typed: typed(G * end / 100, [[G * p / 100, `That’s ${p}% on the dot. A survey can be off by its margin of error, to either side.`], [T * end / 100, `Only ${c.who} were asked, so it speaks for those ${num(G)} and not for all ${num(T)} ${c.all}.`], [f(G * p * (100 + way * e), 10000), `The margin is ${e} points of the hundred, and not ${e}% of the ${p}%.`], [G * (p + 2 * way * e) / 100, `That goes ${2 * e} points ${low ? 'down' : 'up'} from ${p}%. The margin is ${e} points to each side.`], [f(s * end, 100), `That’s out of the ${s} who were asked. The question is about all ${num(G)}.`]]),
    why: ['A survey speaks for the group it was picked from, give or take its margin.'],
    steps: [`Those asked were picked from the ${c.who}, so it speaks for all ${num(G)} of them, and for no one else.`, `The margin counts both ways, so the percent is plausibly from ${p - e}% to ${p + e}%.`, `The ${given} is one end: ${other}% of ${num(G)}.`, `The other end is ${p} ${sign} ${e} = ${end}%, and ${end}% of ${num(G)} is ${num(G * end / 100)}.`],
  }
}
/** Only what’s on the right side of the end that’s given. */
const giveOrTakePick: Make = (r) => pickOf((q) => { const b = giveOrTake(q), m = /between (what number and )?([\d,]+)/.exec(b.ask)!, given = Number(m[2].replace(/,/g, '')); return { ...b, typed: { ...b.typed!, slips: b.typed!.slips.filter(([x]) => { const v = Number(x.p) / Number(x.q); return m[1] ? v < given : v > given }) } } }, counted, 1n)(r)

const NESTED = [
  { say: (a: number, b: number, N: string) => `At a school, ${a}% of the students are in at least one club. Of the students who are in a club, ${b}% are in two clubs or more. That leaves ${N} students who are in exactly one club.`, ask: 'How many students does the school have?', of: 'students in a club', all: 'students' },
  { say: (a: number, b: number, N: string) => `In an orchard, ${a}% of the trees are apple trees. A late frost damaged ${b}% of the apple trees, and those gave no fruit this year. The other ${N} apple trees did. The frost didn’t damage any of the other kinds of trees.`, ask: 'How many trees does the orchard have?', of: 'apple trees', all: 'trees' },
  { say: (a: number, b: number, N: string) => `A theater sold every seat for a concert: ${a}% of the tickets online, and the rest at the door. Later, ${b}% of the online tickets were handed back for a refund. The other ${N} online tickets were used.`, ask: 'How many seats does the theater have?', of: 'online tickets', all: 'tickets' },
] as const
/** A percent of a percent, from the part that's left back to the whole. */
const backToAll: Make = (r) => {
  const c = r.pick(NESTED), { a, b, X } = until(r, (q) => { const a = q.int(5, 18) * 5, b = q.int(1, 17) * 5, X = q.int(4, 90) * 20; return b !== 50 && a !== 50 && a + b !== 100 && X * a % 100 === 0 && X * a * (100 - b) % 10000 === 0 && X * a * (100 - b) / 10000 > 9 ? { a, b, X } : null }), one = X * a / 100, N = one * (100 - b) / 100
  return {
    text: [c.say(a, b, num(N))], ask: c.ask,
    typed: typed(X, [[one, `That’s only the ${c.of}, and they’re ${a}% of the whole.`], [f(N * 10000, a * b), `The ${num(N)} are the other ${100 - b}%, and not the ${b}%.`], [f(N * 100, a), `The ${num(N)} are only ${100 - b}% of the ${c.of}.`], ...(a > b ? [[f(N * 100, a - b), `The ${b}% is of the ${c.of}, and not of all the ${c.all}. So it can’t be taken from ${a}%.`] as const] : []), [f(N * 100, 100 - b), `That’s the ${c.of}. Go on to the whole.`]]),
    why: ['The two percents are of two different wholes. So go back one whole at a time.'],
    steps: [`${100 - b}% of the ${c.of} are left, and that’s ${num(N)}.`, `So the ${c.of} are ${num(N)} ÷ ${hundredths(100 - b)} = ${num(one)}.`, `They’re ${a}% of all the ${c.all}: ${num(one)} ÷ ${hundredths(a)} = ${num(X)}.`],
  }
}

/** An average in letters that one number pulls on. */
const pulled: Make = (r) => {
  const { k, d, out, hi } = until(r, (q) => { const k = q.int(4, 13), d = q.int(2, 60), out = q.bool(), left = out ? k - 1 : k + 1; return d % left === 0 && d % k !== 0 && d / left < 9 && d !== left ? { k, d, out, hi: q.bool(0.6) } : null }), left = out ? k - 1 : k + 1, go = hi !== out ? '+' : '−', back = go === '+' ? '−' : '+', by = d / left
  return {
    text: [out ? `The average of ${k} numbers is ${A('m')}. One of them is ${A(`m ${hi ? '+' : '−'} ${d}`)}. That one is taken out.` : `The average of ${k} numbers is ${A('m')}. One more number is put with them, and it’s ${A(`m ${hi ? '+' : '−'} ${d}`)}.`], ask: `What’s the average of the ${left} numbers there are now, in terms of ${A('m')}?`, drawn: true,
    options: lettered(`m ${go} ${by}`, [[`m ${go} ${S(d, k)}`, `There are ${left} numbers now, so the ${d} is shared by ${left}.`], [`m ${back} ${by}`, out ? `A number ${hi ? 'above' : 'below'} the average is gone, so the average goes ${hi ? 'down' : 'up'}.` : `The new number is ${hi ? 'above' : 'below'} the average, so it pulls the average ${hi ? 'up' : 'down'}.`], r.bool() ? [`m ${go} ${d}`, `The ${d} is shared by all ${left} numbers.`] : [`m ${go} ${S(d, 2)}`, `That would be so with two numbers. Here ${left} of them share the ${d}.`]]),
    why: ['An average is a total that’s been shared out. So go by the totals.'],
    steps: [`The ${k} numbers add up to ${A(`${k}m`)}.`, out ? `Take out ${A(`m ${hi ? '+' : '−'} ${d}`)}, and that leaves ${A(`${left === 1 ? '' : left}m ${go} ${d}`)}.` : `Add ${A(`m ${hi ? '+' : '−'} ${d}`)}, and that’s ${A(`${left}m ${go} ${d}`)}.`, `Divide by ${left}: ${A(`m ${go} ${by}`)}.`],
  }
}

const RATES = [
  { say: () => `A machine fills ${A('b')} bottles every ${A('s')} seconds.`, ask: (N: string) => `How many hours does it take to fill ${N} bottles, in terms of ${A('b')} and ${A('s')}?`, b: 'b', s: 's', by: 3600, small: 'seconds', mid: 'minutes', midBy: 60, big: 'hours', thing: 'bottles' },
  { say: () => `A pump moves ${A('g')} gallons of water every ${A('m')} minutes.`, ask: (N: string) => `How many days does it take to move ${N} gallons, in terms of ${A('g')} and ${A('m')}?`, b: 'g', s: 'm', by: 1440, small: 'minutes', mid: 'hours', midBy: 60, big: 'days', thing: 'gallons' },
  { say: () => `A knitter makes ${A('r')} rows of a scarf every ${A('m')} minutes.`, ask: (N: string) => `How many hours do ${N} rows take, in terms of ${A('r')} and ${A('m')}?`, b: 'r', s: 'm', by: 60, small: 'minutes', mid: 'minutes', midBy: 1, big: 'hours', thing: 'rows' },
] as const
/** How long a job takes, from a rate in letters. */
const inLetters: Make = (r) => {
  const c = r.pick(RATES), { N, p, q } = until(r, (z) => { const N = c.by === 60 ? z.int(5, 60) * 5 : z.int(2, 60) * 300, g = gcd(N, c.by), p = N / g, q = c.by / g; return p > 1 && q > 1 && p <= 25 && q <= 25 ? { N, p, q } : null }), { b, s } = c, over = (u: number, x: string, v: number, y: string) => `(${times(u, x)})/${v === 1 ? y : `(${v}${y})`}`, g = gcd(N, c.midBy)
  return {
    text: [c.say()], ask: c.ask(num(N)), drawn: true,
    options: lettered(over(p, s, q, b), [[over(N / g, s, c.midBy / g, b), `That’s in ${c.mid}. The question asks for ${c.big}.`], [over(p, b, q, s), `Try more ${c.thing} at a time: a bigger ${b} should make it quicker.`], [over(q, b, p, s), 'That’s upside down.']]),
    why: [`Find how long one of the ${c.thing} takes. Then multiply, and change the unit last.`],
    steps: [`One of the ${c.thing} takes ${A(`${s}/${b}`)} ${c.small}.`, `${num(N)} of them take ${num(N)} times that: ${A(`(${N}${s})/${b}`)} ${c.small}.`, `There are ${num(c.by)} ${c.small} in ${c.big === 'days' ? 'a day' : 'an hour'}, so divide by ${num(c.by)}.`, `${num(N)} ÷ ${num(c.by)} = ${S(p, q)}, so it’s ${A(over(p, s, q, b))} ${c.big}.`],
  }
}

// ---------- circles and triangles ----------

const LEGS = [[3, 4], [4, 3], [6, 8], [8, 6], [5, 12], [12, 5], [8, 15], [15, 8], [2, 1], [1, 2], [1, 3], [3, 1], [2, 3], [3, 2], [2, 5], [5, 2], [4, 1], [1, 4]] as const
/** A line that touches a circle, from the equation multiplied out. */
const touching: Make = (r) => {
  const { h, k, dx, dy, F } = until(r, (z) => { const h = not0(z, -7, 7), k = not0(z, -7, 7), [a, b] = z.pick(LEGS), dx = a * (z.bool() ? 1 : -1), dy = b * (z.bool() ? 1 : -1), F = dx * dx + dy * dy - h * h - k * k; return F !== 0 && h + dx !== 0 && k + dy !== 0 && h !== k ? { h, k, dx, dy, F } : null }), x = h + dx, y = k + dy, cross = r.bool(0.4) && 6 >= parts(dx * x, dy)
  return {
    text: [`A circle has the equation ${A(`x^2 + y^2${more(-2 * h, 'x')}${more(-2 * k, 'y')} = ${n(F)}`)}. A line touches the circle at ${A(`(${n(x)}, ${n(y)})`)} and nowhere else.`], ask: cross ? 'At which y does the line cross the y-axis?' : 'What’s the slope of the line?', drawn: true,
    typed: typed(cross ? f(y * dy + dx * x, dy) : f(-dx, dy), cross
      ? [[f(y * dx - dy * x, dx), 'That’s for the line through the center. The one that touches is at a right angle to it.'], [f(y * dy - dx * x, dy), 'Watch the sign of the slope: at a right angle it’s the other one.'], [f(y * dx + dy * x, dx), 'The slope has to be turned upside down as well.'], [f(-dx, dy), 'That’s the slope. Go on from the point to where x is 0.'], [y, 'That’s the y where it touches.']]
      : [[f(dy, dx), 'That’s the slope from the center to the point. The line is at a right angle to that.'], [f(dx, dy), 'Upside down is right. The sign has to change too.'], [f(-dy, dx), 'The sign is changed. Turn it upside down too.'], ...(y + k ? [[f(-(x + h), y + k), `Watch the signs: the center is at (${n(h)}, ${n(k)}).`] as const] : [])]),
    why: ['A line that touches a circle is at a right angle to the radius there.'],
    steps: [`Complete both squares: ${A(`(x${plus(-h)})^2 + (y${plus(-k)})^2 = ${dx * dx + dy * dy}`)}. The center is (${n(h)}, ${n(k)}).`, `From there to (${n(x)}, ${n(y)}) is ${n(dx)} across and ${n(dy)} up, a slope of ${S(dy, dx)}.`, `A line that only touches is at a right angle to that, so its slope is ${S(-dx, dy)}.`, ...(cross ? [`From x = ${n(x)} to 0, y goes from ${n(y)} to ${n(y)} − ${dx * dy > 0 ? `(${S(-dx, dy)})` : S(-dx, dy)} × ${br(x)} = ${S(y * dy + dx * x, dy)}.`] : [])],
  }
}

/** How long a line is inside a circle, with its place a letter. */
const across: Make = (r) => {
  const { h, v, R, flat } = until(r, (q) => ({ h: not0(q, -9, 9), v: not0(q, -9, 9), R: q.bool(0.6) ? q.int(3, 12) ** 2 : q.int(10, 90), flat: q.bool() })), at = flat ? v : h, far = `(k${plus(-at)})^2`, axis = flat ? 'y' : 'x'
  return {
    text: [`A circle has the equation ${A(`(x${plus(-h)})^2 + (y${plus(-v)})^2 = ${R}`)}. The line ${A(`${axis} = k`)} cuts it in two places.`], ask: `How far apart are the two places, in terms of ${A('k')}?`, drawn: true,
    options: lettered(`2√(${R} − ${far})`, [[`√(${R} − ${far})`, 'That’s from the middle to one of them. The other is as far again.'], [`2√(${R} + ${far})`, 'A radius to one of the places is the longest side of a right triangle. So the other square is taken away from its square.'], r.bool() ? [`2√(${R} − k^2)`, `The center is at ${axis} = ${n(at)}, so the line is k${plus(-at)} from it, and not k.`] : [`2√(${R} − (k${plus(at)})^2)`, `Watch the sign: the center is at ${axis} = ${n(at)}.`]]),
    why: ['Put the line into the circle. What’s left says how far each place is from the middle.'],
    steps: [`Put k in for ${axis}: ${A(flat ? `(x${plus(-h)})^2 = ${R} − ${far}` : `(y${plus(-v)})^2 = ${R} − ${far}`)}.`, `So ${A(`${flat ? `x${plus(-h)}` : `y${plus(-v)}`}`)} is ${A(`√(${R} − ${far})`)}, or the same with a minus sign.`, 'The two places are that far from the middle on either side, so it counts twice.'],
  }
}

/** An angle in radians, and the whole way round a slice. */
const roundSlice: Make = (r) => {
  const { p, q, rad } = until(r, (z) => { const q = z.pick([1, 2, 3, 4, 5]), p = z.int(1, 4 * q), rad = z.int(2, 16); return gcd(p, q) === 1 && p / q > 0.4 && p / q !== 2 && p * rad % q === 0 && 2 % parts(rad * rad * p, 2 * q) === 0 ? { p, q, rad } : null }), arc = p * rad / q, P = 2 * rad + arc, area = (x: Frac) => f(Number(x.p * x.p) * p, Number(x.q * x.q) * 2 * q)
  return {
    text: [`A slice is cut from a circle, from the center out. Its angle at the center is ${A(p === 1 && q === 1 ? '1' : S(p, q))} radian${p <= q ? '' : 's'}. The perimeter of the slice (its two straight edges and its curved edge) is ${P} inches.`], ask: 'What’s the area of the slice, in square inches?', drawn: true,
    typed: typed(f(rad * rad * p, 2 * q), [[f(rad * rad * p, q), 'Take half of that. A whole circle is 2π radians, and its area is π times the radius squared.'], [area(f(P * q, p)), `The ${P} has the two straight edges in it too, not only the curved one.`], [area(f(P * q, p + q)), 'There are two straight edges, each as long as the radius.'], [arc, 'That’s how long the curved edge is.'], [rad, 'That’s the radius. Go on to the area.']]),
    why: ['An angle in radians says how many times the radius fits along the curved edge.'],
    steps: [`In radians, a curved edge is the radius times the angle: ${A(of(p, q, 'r'))}.`, `All the way around: ${A(`2r + ${of(p, q, 'r')} = ${P}`)}.`, `That’s ${A(`${of(2 * q + p, q, 'r')} = ${P}`)}, so r = ${rad}.`, `The area is half of the radius squared times the angle: ${S(1, 2)} × ${rad * rad}${p === q ? '' : ` × ${S(p, q)}`} = ${S(rad * rad * p, 2 * q)}.`],
  }
}

/** The sine of one angle is the cosine of another: together they're 90 degrees. */
const toNinety: Make = (r) => {
  const { a, b, c, d, x, one, two } = until(r, (q) => { const a = q.int(2, 9), c = q.int(2, 9), x = q.int(4, 24), one = q.int(12, 78), two = 90 - one, b = one - a * x, d = two - c * x; return a !== c && one !== two && b !== 0 && d !== 0 && Math.abs(b) < 45 && Math.abs(d) < 45 && Math.abs(one - two) > 3 ? { a, b, c, d, x, one, two } : null }), big = r.bool(), right = big ? Math.max(one, two) : Math.min(one, two), alike = (d - b) / (a - c), E = (m: number, k: number) => `${times(m)}${plus(k)}`
  return {
    text: [A(`sin((${E(a, b)})°) = cos((${E(c, d)})°)`), 'Both angles are between 0° and 90°.'], ask: `What is the measure of the ${big ? 'larger' : 'smaller'} angle?`, drawn: true,
    typed: typed(right, [[90 - right, `That’s the ${big ? 'smaller' : 'larger'} one.`], [x, 'That’s x. Put it into the two angles.'], [f(a * (d - b) + b * (a - c), a - c), 'That has the two angles equal. A sine and a cosine match when the angles add up to 90°.'], ...(alike > 0 ? [[f(d - b, a - c), 'That has the two angles equal, and it’s x.'] as const] : []), [f(a * (180 - b - d) + b * (a + c), a + c), 'The two angles add up to 90°, not to 180°.']], '°'),
    why: ['The sine of an angle is the cosine of what’s left to 90°. So the two angles add up to 90°.'],
    steps: [`Add the two angles: ${times(a + c)}${plus(b + d)} = 90, so x = ${x}.`, `The angles are ${a} × ${x}${plus(b)} = ${one} and ${c} × ${x}${plus(d)} = ${two}.`, `The ${big ? 'larger' : 'smaller'} is ${right}°.`],
  }
}

/** To pick from: two pairs that each add up to 90, so that no one of them stands out. In half of them the right one is at an end, and in half it isn’t. */
const toNinetyPick: Make = (r) => { const end = r.bool(); return until(r, (q) => {
  const { typed: t, ...b } = toNinety(q), right = Number(t!.value.p), [other, ...slips] = t!.slips, fair = slips.filter(([x]) => x.q === 1n && x.p > 0n && x.p < 90n && x.p !== 45n); if (!fair.length) return null
  const [u, why] = q.pick(fair), at = Number(u.p), all = [right, 90 - right, at, 90 - at], most = /larger/.test(b.ask) ? Math.max(...all) : Math.min(...all)
  return (right === most) === end ? { ...b, options: fourOf(`${right}°`, [[`${90 - right}°`, other[1]], [`${at}°`, why], [`${90 - at}°`, `That’s what ${at}° leaves of 90°, and neither angle is ${at}°.`]])! } : null
}) }

/** The height onto the longest side cuts a right triangle into two more of the same shape. */
const dropped: Make = (r) => {
  const { p, what } = until(r, (q) => ({ p: q.int(2, 24), what: q.pick(['times', 'height', 'near', 'areas'] as const) })), P = p * p, long = `√(k^2 + ${P})`
  const twice = [[`k/${p}`, 'That’s BC over AC. Both AD and DB come from CD by that ratio, so it counts twice.'], [`${P}/k^2`, 'That’s upside down.'], [`(k^2 + ${P})/${P}`, 'That’s for the whole of it over the part with A.']] as [string, string][]
  const by = {
    times: { ask: 'What’s DB divided by AD, in terms of', right: `k^2/${P}`, wrong: twice, steps: [`ACD and CBD have the same angles as ABC. In each, one short side is ${A(`k/${p}`)} times the other.`, `So CD is ${A(`k/${p}`)} times AD, and DB is ${A(`k/${p}`)} times CD.`, `Together, DB is ${A(`k^2/${P}`)} times AD.`] },
    areas: { ask: 'What’s the area of triangle CBD divided by the area of triangle ACD, in terms of', right: `k^2/${P}`, wrong: twice.map(([t, w], i) => [t, i ? w : 'That’s how the sides compare. An area goes by the square of that.'] as [string, string]), steps: ['CBD and ACD have the same angles, so one is a copy of the other in another size.', `The longest side of CBD is BC, or k. The longest side of ACD is AC, or ${p}.`, `So the sides are ${A(`k/${p}`)} times as long, and the area is the square of that: ${A(`k^2/${P}`)}.`] },
    height: { ask: 'What’s the length of CD, in terms of', right: `(${p}k)/${long}`, wrong: [[`(${p}k)/(k + ${p})`, `AB isn’t k + ${p}. It’s the square root of the two squares added.`], [`${P}/${long}`, 'That’s AD.'], [`k^2/${long}`, 'That’s DB.']] as [string, string][], steps: [`AB is ${A(long)}, from its two squares.`, `The area is half of ${p} × k. It’s also half of AB × CD.`, `So AB × CD = ${A(`${p}k`)}, and CD is ${A(`(${p}k)/${long}`)}.`] },
    near: { ask: 'What’s the length of AD, in terms of', right: `${P}/${long}`, wrong: [[`${p}/${long}`, `That’s AC over AB. AD is that part of AC, so multiply by ${p}.`], [`(${p}k)/${long}`, 'That’s CD.'], [`k^2/${long}`, 'That’s DB.']] as [string, string][], steps: [`AB is ${A(long)}, from its two squares.`, 'ACD and ABC have the same angles, so AD over AC is the same as AC over AB.', `AD = ${p} × ${p} ÷ AB = ${A(`${P}/${long}`)}.`] },
  }[what]
  return { text: [`In triangle ABC, the angle at C is a right angle. AC is ${p} and BC is ${A('k')}. D is on AB, and CD is at a right angle to AB.`], ask: `${by.ask} ${A('k')}?`, drawn: true, options: lettered(by.right, by.wrong), why: ['The two small triangles have the same angles as the big one. So their sides all go by the same ratio.'], steps: by.steps }
}

/** A circle that only touches an axis: its radius is how far the center is from there. */
const axisTouch: Make = (r) => {
  const { h, k, onX, left } = until(r, (q) => { const h = not0(q, -11, 11), k = not0(q, -11, 11); return Math.abs(h) !== Math.abs(k) && Math.abs(h) > 1 && Math.abs(k) > 1 ? { h, k, onX: q.bool(), left: q.bool(0.6) } : null }), rad = Math.abs(onX ? k : h), H = h * h, K = k * k, end = onX ? H : K, s = left ? 1 : -1, right = s * end
  return {
    text: [`A circle has the equation ${A(`x^2 + y^2${more(-2 * h, 'x')}${more(-2 * k, 'y')}${left ? ' + c = 0' : ' = c'}`)}, and ${A('c')} is a constant. The circle touches the ${onX ? 'x' : 'y'}-axis at exactly one point.`], ask: 'What’s c?', drawn: true,
    typed: typed(right, [[s * (onX ? K : H), `That’s for a circle that touches the ${onX ? 'y' : 'x'}-axis.`], [-right, `Check the sign: the radius squared has to come to ${rad * rad}.`], [s * (H + K - rad), `The radius is ${rad}. It’s the radius squared that’s on the other side of the equation.`], [s * (H + K), 'With that c, the radius is 0.'], [rad, 'That’s the radius. Go on to c.'], [s * (4 * H + 4 * K - 4 * rad * rad), 'Take half of the number beside each letter before you square it.']]),
    why: [`The circle only touches the ${onX ? 'x' : 'y'}-axis, so its radius is as long as the center is far from that axis.`],
    steps: [`Complete both squares: ${A(`(x${plus(-h)})^2 + (y${plus(-k)})^2 = ${left ? `${H + K} − c` : `c + ${H + K}`}`)}.`, `The center is (${n(h)}, ${n(k)}), and that’s ${rad} from the ${onX ? 'x' : 'y'}-axis. So the radius is ${rad}.`, `The right side is the radius squared: ${A(left ? `${H + K} − c = ${rad * rad}` : `c + ${H + K} = ${rad * rad}`)}.`, `So c = ${n(right)}.`],
  }
}

const slipsThat = (ok: (x: Frac) => boolean) => (make: Make): Make => (r) => { const b = make(r); return { ...b, typed: { ...b.typed!, slips: b.typed!.slips.filter(([x]) => ok(x)) } } }
/** Only slips that are whole or a short decimal, to have choices that look alike. */
const short = slipsThat((x) => 4n % x.q === 0n)
/** How many there are is never 0 or less. */
const countable = slipsThat((x) => x.p > 0n)
const decimal = (x: Frac): string => num(Number(x.p) / Number(x.q)), counted = (x: Frac): string => num(Number(x.p))
const top = (x: Item): Item => ({ ...x, deep: true, top: true })
/** To pick from, in letters. */
const pick = (name: string, lesson: string, area: Area, make: Make): Item => top(item(name, lesson, area, 3, false, make))
/** Both ways: a number to type, and four to choose from. */
const both = (name: string, lesson: string, area: Area, make: Make, choose: Make = pickOf(make)): Item[] => [top(item(name, lesson, area, 3, true, make)), pick(`${name}-pick`, lesson, area, choose)]
export const TOP: readonly Item[] = [
  ...both('every-x', 'linear', 'algebra', everyX),
  pick('leaning', 'linear', 'algebra', leaning),
  pick('turn-about', 'systems', 'algebra', turnAbout),
  ...both('same-road', 'linear', 'algebra', sameRoad, pickOf(short(sameRoad), decimal, 4n)),
  ...both('refill', 'systems', 'algebra', refill, pickOf(short(refill), decimal, 4n)),
  pick('after-that', 'linear', 'algebra', afterThat),
  ...both('threaded', 'linear', 'algebra', threaded, spread(threaded)),
  ...both('three-of', 'quadratics', 'advanced', threeOf),
  pick('end-in-a', 'quadratics', 'advanced', endInA),
  pick('two-roots', 'quadratics', 'advanced', twoRoots),
  ...both('two-clues', 'quadratics', 'advanced', twoClues),
  ...both('left-over', 'functions', 'advanced', leftOver),
  pick('root-powers', 'growth', 'advanced', rootPowers),
  pick('every-so', 'growth', 'advanced', everySo),
  ...both('twice-over', 'functions', 'advanced', twiceOver),
  ...both('one-touch', 'quadratics', 'advanced', oneTouch, spread(oneTouch)),
  ...both('far-apart', 'quadratics', 'advanced', farApart, spread(farApart, showFrac, 1n)),
  ...both('matched', 'functions', 'advanced', matched, spread(matched)),
  ...both('two-times', 'growth', 'advanced', twoTimes, spread(countable(twoTimes), counted, 1n)),
  ...both('give-or-take', 'data', 'data', giveOrTake, giveOrTakePick),
  ...both('back-to-all', 'percents', 'data', backToAll, pickOf(backToAll, counted, 1n)),
  pick('pulled', 'data', 'data', pulled),
  pick('in-letters', 'ratios', 'data', inLetters),
  ...both('touching', 'shapes', 'figures', touching),
  pick('across', 'shapes', 'figures', across),
  ...both('round-slice', 'shapes', 'figures', roundSlice),
  ...both('to-ninety', 'shapes', 'figures', toNinety, toNinetyPick),
  ...both('axis-touch', 'shapes', 'figures', axisTouch, spread(axisTouch)),
  pick('dropped', 'shapes', 'figures', dropped),
]
