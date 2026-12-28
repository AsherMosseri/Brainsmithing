// Math for the top of a mixed set, where the second part of the real test goes:
// each of these turns on an idea, and none of them on longer arithmetic. A
// wrong answer is what someone gets who has all but that idea. check.ts works
// every one out again from what's printed.

import type { Rng } from '../../../engine/rng.ts'
import { frac, showFrac, type Frac } from '../../frac.ts'
import { good, num, opt } from '../../plain/kit.ts'
import { line, n, plus, times, until } from '../help.ts'
import { typed, type Area, type Body, type Item } from './kit.ts'
import { item, pickOf, spread, type Make } from './made.ts'

/** Algebra, to be drawn. */
const A = (s: string): string => `\`${s}\``
const f = (p: number, q: number): Frac => frac(p, q)
const S = (p: number, q = 1): string => showFrac(frac(p, q))
/** What it’s cut into, in lowest terms: 1 for a whole number. */
const parts = (p: number, q: number): number => Number(frac(p, q).q)
const not0 = (r: Rng, lo: number, hi: number): number => until(r, (q) => q.int(lo, hi) || null)
/** " + kx" for the letter k and a number: " + 3k", " − k", and nothing for 0. */
const more = (a: number, x: string): string => (a === 0 ? '' : a < 0 ? ` − ${times(-a, x)}` : ` + ${times(a, x)}`)
/** Both ways of asking: a number to type, and four to choose from. */
const both = (name: string, lesson: string, area: Area, make: Make, pick: Make = pickOf(make)): Item[] =>
  [item(name, lesson, area, 3, true, make), item(`${name}-pick`, lesson, area, 3, false, pick)].map((x) => ({ ...x, deep: true as const }))

// ---------- lines and systems ----------

/** a and b change places, so the two equations added give a + b at once. */
const swapped: Make = (r) => {
  const { a, b, x, y } = until(r, (q) => { const a = not0(q, -6, 9), b = not0(q, -6, 9), x = not0(q, -4, 7), y = not0(q, -4, 7); return a !== b && a + b !== 0 && x !== y && Math.abs(x + y) > 1 ? { a, b, x, y } : null }), u = a * x + b * y, v = b * x + a * y, s = x + y
  return {
    text: [A(`ax + by = ${n(u)}`), A(`bx + ay = ${n(v)}`), `${A('a')} and ${A('b')} are constants. The solution of this system is (${n(x)}, ${n(y)}).`], ask: 'What’s a + b?', drawn: true,
    typed: typed(a + b, [[u + v, `That’s ${n(s)} times a + b. Divide by ${n(s)}.`], [a - b, 'That’s a − b. Adding the two equations gives the sum.'], [a, 'That’s a alone. The question asks for a + b.'], [b, 'That’s b alone. The question asks for a + b.'], [s, 'That’s x + y.']]),
    why: [`Put the solution in: ${times(x, 'a')}${more(y, 'b')} = ${n(u)}, and ${times(y, 'a')}${more(x, 'b')} = ${n(v)}.`, `Add the two, and each letter comes ${n(s)} times: ${times(s, '(a + b)')} = ${n(u + v)}.`, `So a + b = ${n(a + b)}. There’s no need for a or b alone.`],
  }
}

/** The slope from how much a step of k changes it. */
const stride: Make = (r) => {
  const { k, d, x0, y0, x1 } = until(r, (q) => { const k = q.int(2, 6), d = not0(q, -15, 15), x0 = q.int(1, 6), y0 = q.int(-9, 12), x1 = x0 + q.int(4, 15); return (x1 - x0) % k && d % k && y0 !== 0 ? { k, d, x0, y0, x1 } : null }), go = x1 - x0
  return {
    text: [`f is a line, and ${A(`f(x + ${k}) − f(x) = ${n(d)}`)} for every x.`, A(`f(${x0}) = ${n(y0)}`)], ask: `What’s \`f(${x1})\`?`, drawn: true,
    typed: typed(f(y0 * k + d * go, k), [[y0 + d * go, `It moves by ${n(d)} for every ${k} that x goes, not for every 1.`], [y0 + d, `That’s f(${x0 + k}): one step of ${k} from ${x0}.`], [f(d * go, k), `That’s how far f moves from ${x0} to ${x1}. It starts from ${n(y0)}.`], [f(y0 * k + d * x1, k), `From ${x0} to ${x1}, x goes ${go}, not ${x1}.`]]),
    why: [`A step of ${k} in x moves f by ${n(d)}, so the slope is ${S(d, k)}.`, `From ${x0} to ${x1} is ${go}: ${n(y0)} + ${go} × ${d < 0 ? `(${S(d, k)})` : S(d, k)} = ${S(y0 * k + d * go, k)}.`],
  }
}
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a)

/** The slope of a line from the area it cuts off beside the axes. */
const closedIn: Make = (r) => {
  const { b, c } = until(r, (q) => { const b = q.int(2, 14), c = q.int(2, 16); return b * c % 2 === 0 && b !== c && b * c > 11 && 2 * b !== c ? { b, c } : null }), area = b * c / 2
  return {
    text: [`The line ${A(`y = mx + ${b}`)} meets the x-axis to the right of 0, and ${A('m')} is a constant. The line and the two axes form a triangle with an area of ${area}.`], ask: 'What’s m?', drawn: true,
    typed: typed(f(-b, c), [[f(-2 * b, c), `A triangle is half of its base times its height. That leaves out the half.`], [f(-c, b), 'That’s upside down. The slope is up over across.'], [f(b, c), `It goes from ${b} down to 0 as x goes up, so the slope is negative.`], [c, 'That’s where it meets the x-axis. The slope is still to find.']]),
    why: [`The line meets the y-axis at ${b}, so the triangle is ${b} tall: ${area} = ${b} × base ÷ 2.`, `The base is ${c}, so the line comes down ${b} while it goes ${c} across.`, `So m = ${S(-b, c)}.`],
  }
}

/** The highest corner of what's under two lines. */
const peak: Make = (r) => {
  const { a, b, c, d } = until(r, (q) => { const a = q.int(1, 4), c = -q.int(1, 4), b = not0(q, -6, 8), d = q.int(5, 20); return d > b + 2 && a - c < 8 ? { a, b, c, d } : null }), w = a - c, x = f(d - b, w), top = f(a * (d - b) + b * w, w)
  return {
    text: [A(`y ≤ ${line(a, b)}`), A(`y ≤ ${line(c, d)}`), 'The point (x, y) is a solution to the system.'], ask: 'What is the greatest possible value of y?', drawn: true,
    typed: typed(top, [[x, 'That’s the x of the corner. Put it into either line for y.'], [d, `That’s the second line where x is 0. There, the first keeps y down to ${n(b)}.`], [f(a * (d - b), w), `That leaves off the ${plus(b).trim()} at the end of the first line.`], [b, 'That’s the most y can be where x is 0. The lines meet higher up.']]),
    why: ['The first line goes up and the second comes down, so y can be greatest where they meet.', `${line(a, b)} = ${line(c, d)} gives ${times(w)} = ${n(d - b)}, so x = ${showFrac(x)}.`, `There, y = ${showFrac(top)}.`],
  }
}

// ---------- curves and growth ----------

/** k is in two places, and there's one solution. */
const twiceK: Make = (r) => {
  const { p, c, m } = until(r, (q) => { const p = not0(q, -5, 5), m = Math.abs(p) + q.int(1, 8); return { p, m, c: m * m - p * p } }), k = 2 * p + 2 * m, end = 4 * (p * k + c)
  return {
    text: [A(`x^2 + kx + (${p < 0 ? `${c} − ${times(-p, 'k')}` : `${times(p, 'k')} + ${c}`}) = 0`), `${A('k')} is a positive constant. The equation has exactly one solution.`], ask: 'What’s k?', drawn: true,
    typed: typed(k, [[k / 2, 'That’s half of k. It’s the half that you square.'], [2 * m, `Try it: ${2 * m} squared is ${4 * m * m}. It has to be 4 times the number at the end, and that has k in it too.`], [2 * m - 2 * p, `Try −${2 * m - 2 * p} and it works. So that’s the other k, with its sign lost.`], [m, `Half of k is ${m}${plus(p)}, and k is twice that.`]]),
    why: [`One solution means that k squared is 4 times what’s at the end: k² = ${p < 0 ? `${4 * c} − ${-4 * p}k` : `${4 * p}k + ${4 * c}`}.`, `So k²${more(-4 * p, 'k')} − ${4 * c} = 0, which is (k − ${k})(k + ${2 * m - 2 * p}) = 0.`, `k is positive, so it’s ${k}. Check: ${k}² = ${k * k}, and 4 × ${end / 4} is the same.`],
  }
}

/** A line under a curve: just below where they touch. */
const misses: Make = (r) => {
  const { b, c, m, h } = until(r, (q) => { const b = not0(q, -8, 8), m = not0(q, -7, 7), h = b - m, c = q.int(-9, 15); return h % 2 === 0 && h !== 0 && Math.abs(h) < 13 && c !== 0 ? { b, c, m, h } : null }), touch = c - h * h / 4
  return {
    text: [A(`y = x^2${more(b, 'x')}${plus(c)}`), A(`y = ${times(m)} + k`), 'The line never meets the curve, and k is an integer constant.'], ask: 'What’s the greatest that k can be?', drawn: true,
    typed: typed(touch - 1, [[touch, 'With that k, the line touches the curve at one point. It has to stay just below that.'], [touch + 1, 'With that k, the line cuts the curve twice. Go the other way from where they touch.'], [c + h * h / 4 - 1, 'Watch the sign: the square is taken away from the number at the end.'], [c - 1, 'That looks only at where x is 0. The curve and the line come closer elsewhere.']]),
    why: [`Where they meet, x²${more(h, 'x')}${plus(c)} = k.`, `The left side is least at x = ${n(-h / 2)}, where it’s ${n(touch)}. With k = ${n(touch)} they touch.`, `Any less and they miss, so the greatest integer is ${n(touch - 1)}.`],
  }
}

const rooted = (r: Rng) => {
  const { c, u, w } = until(r, (q) => { const c = not0(q, -4, 6), u = q.int(1, 9), w = q.int(1, 8); return u !== w && c + u !== 0 && c - w !== 0 && c * c - (c + u) * (c - w) !== 0 ? { c, u, w } : null }), yes = c + u, no = c - w, p = u - w, q = c * c - yes * no
  return { c, u, w, yes, no, p, q, text: [A(`√(${line(p, q)}) = x${plus(-c)}`)], why: [`Square both sides: ${line(p, q)} = (x${plus(-c)})². That gives x = ${n(yes)} and x = ${n(no)}.`, `Squaring can let in a false one, so try both. At ${n(yes)}, √${u * u} = ${u} is true.`, `At ${n(no)}, the left is √${w * w} = ${w} and the right is −${w}. That one is out.`] }
}
/** Squaring lets in a false solution. */
const falseRoot: Make = (r) => {
  const { c, w, yes, no, q, p, text, why } = rooted(r)
  return { text, ask: 'What’s the solution?', drawn: true, why, typed: typed(yes, [[no, `Put it in: the left side is ${w}, and the right side is −${w}. A root is never negative.`], [yes + no, 'That adds two numbers up, and only one of them is a solution.'], ...(p ? [[f(-q, p), 'That’s where the left side is 0. The right side isn’t 0 there.'] as const] : []), [c, 'That’s where the right side is 0. The left side isn’t 0 there.']]) }
}
const falseRootPick: Make = (r) => {
  const { u, w, yes, no, text, why } = rooted(r), [lo, hi] = [n(no), n(yes)]
  return { text, ask: 'Which numbers solve it?', drawn: true, why, options: [good(`Only ${hi}`), opt(`Only ${lo}`, `Put it in: the left side is ${w}, and the right side is −${w}.`), opt(`Both ${lo} and ${hi}`, `Squaring gives both. But put ${lo} in: the left side is ${w}, and the right side is −${w}.`), opt(`Neither ${lo} nor ${hi}`, `Put ${hi} in: both sides are ${u}.`)] }
}

/** What a factor says: put in its zero and get 0. */
const aFactor: Make = (r) => {
  const { a, k, c, d, t } = until(r, (q) => { const a = q.int(1, 3), k = not0(q, -9, 9), c = not0(q, -9, 9), t = q.pick([-4, -3, -2, 2, 3, 4]), d = -(a * t ** 3 + k * t * t + c * t); return d !== 0 && Math.abs(d) < 80 ? { a, k, c, d, t } : null }), rest = a * t ** 3 + c * t + d
  return {
    text: [`${A(`x${plus(-t)}`)} is a factor of ${A(`${times(a, 'x^3')} + kx^2${more(c, 'x')}${plus(d)}`)}, and ${A('k')} is a constant.`], ask: 'What’s k?', drawn: true,
    typed: typed(k, [[f(a * t ** 3 + c * t - d, t * t), `x${plus(-t)} is 0 at ${n(t)}, not at ${n(-t)}.`], [-k, `Watch the sign: ${t * t}k and the rest have to add up to 0.`], [-rest, `That’s ${t * t} times k. Divide by ${t * t}.`], [f(-rest, t), `k goes with x squared, and ${n(t)} squared is ${t * t}.`]]),
    why: [`x${plus(-t)} is 0 at x = ${n(t)}, so all of it is 0 there.`, `Put ${n(t)} in: ${n(a * t ** 3)} + ${t * t}k${plus(c * t)}${plus(d)} = 0.`, `So ${t * t}k = ${n(-rest)}, and k = ${n(k)}.`],
  }
}

const CLOCKS = [
  { say: (e: string) => `A club has ${e} members t years after it opens.`, what: 'the number of members', big: 'year', small: 'months', by: 12 },
  { say: (e: string) => `A patch of weeds covers ${e} square feet of a pond, t weeks after it’s first seen.`, what: 'the patch', big: 'week', small: 'days', by: 7 },
  { say: (e: string) => `A dish has ${e} cells t days after the start.`, what: 'the number of cells', big: 'day', small: 'hours', by: 24 },
  { say: (e: string) => `A video has ${e} views t hours after it goes up.`, what: 'the number of views', big: 'hour', small: 'minutes', by: 60 },
] as const
/** How long one step of growth takes, in a smaller unit of time. */
const oneStep: Make = (r) => {
  const c = r.pick(CLOCKS), { u, d, p, start } = until(r, (q) => { const u = q.int(1, 8), d = q.int(1, 7), p = q.int(2, 15); return gcd(u, d) === 1 && u !== d && 12 % parts(c.by * d, u) === 0 ? { u, d, p, start: q.int(3, 40) * 20 } : null }), e = d === 1 ? times(u, 't') : `${times(u, 't')}/${d}`
  return {
    text: [c.say(A(`${start}(${(1 + p / 100).toFixed(2)})^(${e})`))], ask: `How many ${c.small} does it take for ${c.what} to grow by ${p}%?`, drawn: true,
    typed: typed(f(c.by * d, u), [[f(d, u), `That’s in ${c.big}s. The question asks for ${c.small}.`], [f(c.by * u, d), `That’s upside down. The power ${e} has to come to 1.`], [c.by, `In one ${c.big}, the power is ${S(u, d)}, not 1.`], [f(u, d), `That’s how many times it grows by ${p}% in one ${c.big}.`]]),
    why: [`It grows by ${p}% each time the power goes up by 1.`, `${e} = 1 when t = ${S(d, u)}, in ${c.big}s.`, `A ${c.big} has ${c.by} ${c.small}, and ${c.by} × ${S(d, u)} = ${S(c.by * d, u)}.`],
  }
}

const ARCHES = [
  { say: (w: number, h: number) => `A stone arch is a parabola. It’s ${w} feet wide at the ground, and ${h} feet tall in the middle.`, ask: (t: number) => `How many feet tall is it ${t} ${t === 1 ? 'foot' : 'feet'} in from one end?` },
  { say: (w: number, h: number) => `Water from a fountain follows a parabola. It lands ${w} feet from where it starts, at the same height, and it’s ${h} feet above that at its highest.`, ask: (t: number) => `How many feet above its start is it when it has gone ${t} ${t === 1 ? 'foot' : 'feet'} across?` },
  { say: (w: number, h: number) => `The opening of a tunnel is a parabola. It’s ${w} feet across at the road, and ${h} feet high in the middle.`, ask: (t: number) => `How many feet high is it ${t} ${t === 1 ? 'foot' : 'feet'} from one side?` },
] as const
/** A parabola from its zeros and its top. */
const arch: Make = (r) => arched(r).typing
/** To pick from: none as high as the top, and two or more between that and a straight line up to it, where a guess by eye lands. */
const archPick: Make = spread((r) => {
  const { typing, top, line, near } = arched(r), at = (x: Frac) => Number(x.p) / Number(x.q), slips = r.shuffle(typing.typed!.slips.filter(([x]) => x.p > 0n && at(x) < top)), first = slips.find(([x]) => near.some((y) => same(x, y)) && at(x) > at(line) && x.q <= 4n)
  return { ...typing, typed: { ...typing.typed!, slips: first ? [first, ...slips.filter((s) => s !== first)] : [] } }
}, showFrac, 4n)
const same = (a: Frac, b: Frac): boolean => a.p === b.p && a.q === b.q
function arched(r: Rng) {
  const c = r.pick(ARCHES), { w, h, t } = until(r, (q) => { const w = 2 * q.int(3, 15), h = q.int(4, 40), t = q.int(1, w / 2 - 1); return 4 % parts(4 * h * t * (w - t), w * w) === 0 ? { w, h, t } : null }), up = f(4 * h * t * (w - t), w * w), half = w / 2, line = f(h * t, half), fromMiddle = f(h * (half * half - t * t), half * half), wide = f(h * (w * w - (half - t) ** 2), w * w), halfway = f(h * (half + t), w)
  const typing: Body = {
    text: [c.say(w, h)], ask: c.ask(t),
    typed: typed(up, [[line, 'That goes straight from the ground to the top. A parabola climbs faster at first.'], [f(h * (half - t) ** 2, half * half), 'That’s how far it is below the top. Take it from the height.'], [fromMiddle, `That’s ${t} ${t === 1 ? 'foot' : 'feet'} from the middle, and not from the end.`], [wide, `From the middle down to 0 is ${half} feet across, and not all ${w}.`], [halfway, 'That’s halfway between a straight line up and the top. It’s a fair guess, but the parabola has a height of its own there.'], [t * (w - t), `That’s ${t} × ${w - t}. In the middle, the same thing gives ${half * half}, and it has to be ${h}.`]]),
    why: [`It’s 0 at both ends, so the height is a × x × (${w} − x).`, `In the middle, a × ${half} × ${half} = ${h}, so a = ${S(h, half * half)}.`, `At ${t}, that’s ${S(h, half * half)} × ${t} × ${w - t} = ${showFrac(up)}.`],
  }
  return { typing, top: h, line, near: [fromMiddle, wide, halfway] }
}

// ---------- percents and averages ----------

const MOVES = ['The price of a coat', 'The number of members in a club', 'The rent on a shop', 'The number of birds on an island', 'The crowd at a weekly game', 'The water in a tank'] as const
/** Two changes, and the one that undoes them. */
const undo: Make = (r) => {
  const { a, b, now } = until(r, (q) => { const a = q.pick([10, 20, 25, 40, 50, 60, 75, 80, 100, 150]) * (q.bool() ? 1 : -1), b = q.pick([10, 20, 25, 40, 50, 60, 75, 80, 100, 150]) * (q.bool() ? 1 : -1), now = (100 + a) * (100 + b) / 100; return a > -100 && b > -100 && now !== 100 && now >= 20 && Number.isInteger(now) && 8 % parts(10000, now) === 0 && a + b !== 0 ? { a, b, now } : null }), up = now < 100, W = (x: number) => `goes ${x > 0 ? 'up' : 'down'} by ${Math.abs(x)}%`
  const right = f(Math.abs(10000 - 100 * now), now)
  return {
    text: [`${r.pick(MOVES)} ${W(a)}. Then it ${W(b)}.`], ask: `By what percent does it have to go ${up ? 'up' : 'down'} now to be back where it started?`,
    typed: typed(right, [[Math.abs(100 - now), `That’s a percent of what it was at the start. The way back is a percent of what it is now.`], [Math.abs(a + b), 'The two percents aren’t of the same amount, so they don’t add.'], [f(10000, now), 'That’s what it was at the start, as a percent of now. The question asks only for the change.'], [now, 'That’s what it is now, as a percent of the start.']], '%'),
    why: [`Say it starts at 100. Then it’s ${n(100 + a)}, and then ${now}.`, `To get back it has to change by ${Math.abs(100 - now)}, and that’s out of ${now}.`, `${Math.abs(100 - now)} ÷ ${now} is ${Number(right.p) / Number(right.q)}%.`],
  }
}

const MEANS = [
  { say: (n1: number, a: number, b: number, m: number) => `One class of ${n1} students averages ${a} on a test. A second class averages ${b}. All the students together average ${m}.`, ask: 'How many students are in the second class?', what: 'students', from: [55, 98] },
  { say: (n1: number, a: number, b: number, m: number) => `A truck has ${n1} boxes that weigh ${a} pounds on average. More boxes come on, and those average ${b} pounds. Now the average is ${m}.`, ask: 'How many boxes came on?', what: 'boxes', from: [5, 60] },
  { say: (n1: number, a: number, b: number, m: number) => `A reader finished ${n1} books last year, with ${a} pages on average. This year’s books average ${b} pages. Over both years, the average is ${m}.`, ask: 'How many books did the reader finish this year?', what: 'books', from: [120, 400] },
] as const
/** Two averages meet nearer the bigger group. */
const balance: Make = (r) => {
  const c = r.pick(MEANS), { n1, n2, d1, d2, m, a, b } = until(r, (q) => { const n1 = q.int(6, 32), d1 = q.int(2, 12), d2 = q.int(2, 12), n2 = n1 * d1 / d2, m = q.int(c.from[0], c.from[1]), s = q.bool() ? 1 : -1, a = m - s * d1, b = m + s * d2; return Number.isInteger(n2) && n2 > 3 && n2 < 60 && d1 !== d2 && Math.min(a, b) >= c.from[0] && Math.max(a, b) <= c.from[1] ? { n1, n2, d1, d2, m, a, b } : null })
  return {
    text: [c.say(n1, a, b, m)], ask: c.ask,
    typed: typed(n2, [[f(n1 * d2, d1), 'It’s the other way around. The bigger group pulls the average closer to its own.'], [n1, `Two groups of the same size would meet halfway, at ${S(a + b, 2)}.`], [n1 + n2, `That’s all the ${c.what} together.`], [f(n1 * b, a), 'That shares by the averages. It’s how far each is from the middle that counts.']]),
    why: [`The first group is ${d1} away from ${m}, each on average: ${n1} × ${d1} = ${n1 * d1} in all.`, `The second has to make up for that, and each of its ${c.what} is ${d2} away.`, `${n1 * d1} ÷ ${d2} = ${n2}.`],
  }
}

const TURNED = [
  { say: (p: number, a: number, b: number) => `At a school, ${p}% of the students take the bus. Of those, ${a}% play a sport. Of the others, ${b}% play one.`, ask: 'What percent of the students who play a sport take the bus?', in: 'bus riders', did: 'play a sport', all: 'students' },
  { say: (p: number, a: number, b: number) => `At a bookstore, ${p}% of the books are used. Of those, ${a}% are about travel. Of the others, ${b}% are.`, ask: 'What percent of the travel books are used?', in: 'used books', did: 'are about travel', all: 'books' },
  { say: (p: number, a: number, b: number) => `In an orchard, ${p}% of the trees are pear trees. Of those, ${a}% are in bloom. Of the others, ${b}% are.`, ask: 'What percent of the trees in bloom are pear trees?', in: 'pear trees', did: 'are in bloom', all: 'trees' },
] as const
/** A percent of one group, turned around into a percent of the other. */
const turned: Make = (r) => {
  const c = r.pick(TURNED), { p, a, b } = until(r, (q) => { const p = q.int(1, 9) * 10, a = q.int(1, 18) * 5, b = q.int(1, 18) * 5, inside = p * a, all = inside + (100 - p) * b; return a !== b && p !== 50 && 100 * inside % all === 0 && inside % 100 === 0 && all % 100 === 0 && 100 * inside / all !== p ? { p, a, b } : null }), x = p * a / 10, y = (100 - p) * b / 10
  return {
    text: [c.say(p, a, b)], ask: c.ask,
    typed: typed(f(100 * x, x + y), [[a, `That’s the percent of the ${c.in} that ${c.did}. The question turns it around.`], [x / 10, `That’s out of all the ${c.all}.`], [(x + y) / 10, `That’s how many percent of all the ${c.all} ${c.did}.`], [f(100 * a, a + b), 'That has the two groups the same size, and they aren’t.'], [p, 'That would be so if both groups did it equally often.']], '%'),
    why: [`Say there are 1,000 ${c.all}: ${num(p * 10)} ${c.in}, and ${num(1000 - p * 10)} others.`, `${a}% of ${p * 10} is ${x}, and ${b}% of ${1000 - p * 10} is ${y}. So ${x + y} ${c.did}.`, `${x} of those ${x + y} is ${100 * x / (x + y)}%.`],
  }
}

// ---------- shapes ----------

/** How far a circle reaches, from its equation multiplied out. */
const reach: Make = (r) => {
  const { h, k, q: rad, F } = until(r, (z) => { const h = not0(z, -8, 8), k = not0(z, -8, 8), q = z.int(2, 12), F = q * q - h * h - k * k; return F !== 0 && Math.abs(h) !== Math.abs(k) ? { h, k, q, F } : null }), [letter, great] = r.pick([['y', true], ['y', false], ['x', true], ['x', false]] as const)
  const at = letter === 'y' ? k : h, other = letter === 'y' ? h : k, s = great ? 1 : -1, L = letter
  return {
    text: [`A circle has the equation ${A(`x^2 + y^2${more(-2 * h, 'x')}${more(-2 * k, 'y')} = ${n(F)}`)}.`], ask: `What’s the ${great ? 'greatest' : 'least'} value of ${L} on the circle?`, drawn: true,
    typed: typed(at + s * rad, [[-at + s * rad, `Watch the sign: ${L}²${more(-2 * at, L)} belongs to (${L}${plus(-at)})², so the center is at ${L} = ${n(at)}.`], [at, `That’s the ${L} of the center. The circle goes ${rad} past it.`], [other + s * rad, `That uses the ${L === 'y' ? 'x' : 'y'} of the center.`], [at + s * rad * rad, `${rad * rad} is the radius squared.`], [-2 * at + s * rad, 'Take half of the number beside the letter.']]),
    why: [`Complete both squares: (x${plus(-h)})² + (y${plus(-k)})² = ${n(F)} + ${h * h} + ${k * k} = ${rad * rad}.`, `The center is (${n(h)}, ${n(k)}), and the radius is ${rad}.`, `So the ${great ? 'greatest' : 'least'} ${L} is ${n(at)} ${great ? '+' : '−'} ${rad} = ${n(at + s * rad)}.`],
  }
}

/** Lengths grow by one number, and areas by its square. */
const partOf: Make = (r) => {
  const { a, b, s, whole } = until(r, (q) => { const a = q.int(1, 9), b = q.int(1, 9), s = q.int(2, 40); return a !== b && s * (a + b) ** 2 % (a * a) === 0 && s * (a + b) ** 2 / (a * a) < 500 ? { a, b, s, whole: s * (a + b) ** 2 / (a * a) } : null }), all = r.bool(), right = all ? whole : whole - s
  return {
    text: [`In triangle ABC, D is on AB and E is on AC. DE is parallel to BC. AD is ${a} and DB is ${b}. The area of triangle ADE is ${s}.`], ask: all ? 'What’s the area of triangle ABC?' : 'What’s the area of DBCE, the part of the triangle that’s left?',
    typed: typed(right, [[all ? f(s * (a + b), a) : f(s * (a + b) - s * a, a), `The sides grow by ${S(a + b, a)}. An area grows by that number twice over.`], [all ? whole - s : whole, all ? 'That’s only the part outside ADE.' : 'That’s all of ABC. Take ADE away.'], [f(s * b * b, a * a), `Compare AD with all of AB, which is ${a + b}. DB is only the rest of it.`]]),
    why: [`AB is ${a} + ${b} = ${a + b}, so each side of ABC is ${S(a + b, a)} times the one in ADE.`, `Its area is that number squared times as big: ${s} × ${S((a + b) ** 2, a * a)} = ${whole}.`, ...(all ? [] : [`Without ADE, that’s ${whole} − ${s} = ${whole - s}.`])],
  }
}

const TRIPLES = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29]] as const
/** A ratio of sides and an area: how many times the smallest triangle is it? */
const tanArea: Make = (r) => {
  const { p, q, h, k } = until(r, (z) => { const [a, b, h] = z.pick(TRIPLES), k = z.int(2, 9), [p, q] = z.bool() ? [a, b] : [b, a]; return a * b * k * k / 2 < 2500 ? { p, q, h, k } : null }), area = p * q * k * k / 2, round = r.bool(0.35)
  return {
    text: [`A right triangle has an area of ${num(area)}. The tangent of one of its acute angles is ${p}/${q}.`], ask: round ? 'How long are its three sides together?' : 'How long is its hypotenuse?',
    typed: typed(round ? k * (p + q + h) : k * h, [[round ? p + q + h : h, `That’s for sides of ${p}, ${q} and ${h}. Their area is only ${p * q / 2}.`], [round ? k * k * (p + q + h) : k * k * h, `The area is ${k * k} times that of ${p}, ${q}, ${h}. The sides are only ${k} times as long.`], [round ? k * (p + q) : k * (p + q), round ? 'That leaves out the hypotenuse.' : 'That adds the legs. Square them, add, and take the root.'], [k * Math.max(p, q), 'That’s the longer leg.']]),
    why: [`The legs are ${p}k and ${q}k, so the area is ${p}k × ${q}k ÷ 2 = ${S(p * q, 2)}k².`, `${S(p * q, 2)}k² = ${num(area)} gives k = ${k}. The legs are ${p * k} and ${q * k}.`, `The hypotenuse is ${h} × ${k} = ${h * k}.${round ? ` Together: ${k * (p + q + h)}.` : ''}`],
  }
}

/** The share of a circle, from the length of its edge. */
const wedge: Make = (r) => {
  const { rad, arc } = until(r, (q) => { const rad = q.int(3, 20), arc = q.int(1, 2 * rad - 1); return arc !== rad && parts(arc, 2 * rad) <= 12 && arc !== 2 ? { rad, arc } : null })
  return {
    text: [`A slice is cut from a circle with a radius of ${rad}. Its curved edge is ${times(arc, 'π')} long, and its area is kπ.`], ask: 'What’s k?',
    typed: typed(f(arc * rad, 2), [[arc * rad, `That’s twice too much. Try it on the whole circle: ${2 * rad} × ${rad} isn’t ${rad * rad}.`], [rad * rad, 'That’s the whole circle.'], [f(arc * rad, 4), 'That halves it once too often.'], [f(arc, 2 * rad), 'That’s what share of the circle it is. Take that share of the area.']]),
    why: [`The whole edge is 2 × ${rad} = ${2 * rad}, times π. So the slice is ${S(arc, 2 * rad)} of the circle.`, `The whole area is ${rad * rad}π, and ${S(arc, 2 * rad)} of ${rad * rad} is ${S(arc * rad, 2)}.`],
  }
}

const whole = (make: Make): Make => pickOf(make, showFrac, 1n)
export const DEEP: readonly Item[] = [
  ...both('swapped', 'systems', 'algebra', swapped),
  ...both('stride', 'linear', 'algebra', stride),
  ...both('closed-in', 'linear', 'algebra', closedIn),
  ...both('peak', 'systems', 'algebra', peak),
  ...both('twice-k', 'quadratics', 'advanced', twiceK),
  ...both('misses', 'quadratics', 'advanced', misses),
  ...both('false-root', 'quadratics', 'advanced', falseRoot, falseRootPick),
  ...both('a-factor', 'quadratics', 'advanced', aFactor),
  ...both('one-step', 'growth', 'advanced', oneStep),
  ...both('arch', 'quadratics', 'advanced', arch, archPick),
  ...both('undo', 'percents', 'data', undo, pickOf(undo, (x) => `${Number(x.p) / Number(x.q)}%`, 8n)),
  ...both('balance', 'data', 'data', balance, whole(balance)),
  ...both('turned', 'percents', 'data', turned, pickOf(turned, (x) => `${showFrac(x)}%`, 1n)),
  ...both('reach', 'shapes', 'figures', reach),
  ...both('part-of', 'shapes', 'figures', partOf),
  ...both('tan-area', 'shapes', 'figures', tanArea),
  ...both('wedge', 'shapes', 'figures', wedge),
]
