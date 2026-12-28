// Math made for the mixed sets, where the app had nothing that fits: answers
// typed as a fraction or a decimal, inequalities, a scatter plot, and an angle
// between parallel lines. Each wrong answer is what one mistake gives, and says
// which. check.ts works every one out again from what's printed.

import type { Corner } from '../../../diagram/types.ts'
import { rng, type Rng } from '../../../engine/rng.ts'
import { frac, showFrac, type Frac } from '../../frac.ts'
import { good, num, opt, type Option } from '../../plain/kit.ts'
import { line, n, plus, square, times, until } from '../help.ts'
import { fourOf, laid, typed, type Area, type Body, type Item, type Level } from './kit.ts'

export type Make = (r: Rng) => Body
export const item = (name: string, lesson: string, area: Area, level: Level, types: boolean, make: Make): Item =>
  ({ from: `new.${name}`, lesson: `sat.${lesson}`, area, level, types, same: false, v: 1, make: (seed) => { const r = rng(`sat.set.${name}:${seed}`), b = make(r); return b.options ? { ...b, options: laid(b.options, r) } : b } })
/** Algebra, to be drawn. */
const A = (s: string): string => `\`${s}\``
const f = (p: number, q: number): Frac => frac(p, q)

// ---------- lines, systems, inequalities ----------

const FULL = [
  { say: (W: string, a: number, b: number) => `A freight elevator can hold ${W} pounds. A worker and a cart weigh ${a} pounds together. Each box weighs ${b} pounds.`, ask: 'What’s the most boxes that can go up with them at once?', once: 'the worker and the cart', thing: 'boxes', a: [21, 34], b: [35, 65], k: [12, 24] },
  { say: (W: string, a: number, b: number) => `A club has $${W} for a party. The room costs $${a}. Food is $${b} a person.`, ask: 'What’s the most people the club can pay for?', once: 'the room', thing: 'people', a: [15, 32], b: [11, 19], k: [22, 60] },
  { say: (W: string, a: number, b: number) => `A phone has room for ${W} megabytes more. An app takes up ${a}. Each song takes ${b}.`, ask: 'What’s the most songs that will fit beside the app?', once: 'the app', thing: 'songs', a: [18, 35], b: [6, 9], k: [40, 90] },
] as const
const NEED = [
  { say: (W: string, a: number, b: number) => `A team needs $${W} for a trip. It has $${a} already. Each car it washes brings in $${b}.`, ask: 'What’s the fewest cars it has to wash?', once: 'the money it has', thing: 'cars', a: [9, 30], b: [7, 14], k: [20, 70] },
  { say: (W: string, a: number, b: number) => `A writer wants a book of ${W} pages or more. The first ${a} are done. The plan is to write ${b} a week.`, ask: 'What’s the fewest weeks that will take?', once: 'the pages that are done', thing: 'weeks', a: [6, 16], b: [6, 13], k: [14, 36] },
] as const

const atMost: Make = (r) => {
  const most = r.bool(0.6), c = most ? r.pick(FULL) : r.pick(NEED), b = r.int(c.b[0], c.b[1]), a = r.int(c.a[0], c.a[1]) * 5, k = r.int(c.k[0], c.k[1]), over = r.int(1, b - 1), W = a + b * k + over, right = most ? k : k + 1
  return {
    text: [c.say(num(W), a, b)], ask: c.ask,
    typed: typed(right, [[most ? k + 1 : k, most ? `It comes to ${k} and a bit. One more would go over.` : `It comes to ${k} and a bit. With ${k}, it’s still short.`], [most ? Math.floor(W / b) : Math.ceil(W / b), `That leaves out ${c.once}.`], [most ? Math.floor((W + a) / b) : Math.ceil((W + a) / b), `Take away ${c.once} first. That adds instead.`], [frac(W - a, b), `It has to be a whole number of ${c.thing}.`]]),
    why: [`Take away ${c.once}: ${num(W)} − ${a} = ${num(W - a)}.`, `${num(W - a)} ÷ ${b} is a bit more than ${k}.`, most ? `So ${k} fit, and ${k + 1} would be too many.` : `So ${k} isn’t enough, and ${k + 1} is.`],
  }
}

const PLANS = [
  { up: false, say: (a: number, b: number, W: number) => `A tutor charges $${a} to start, and $${b} for each hour. Someone can spend $${W} at most.`, x: 'hours' },
  { up: false, say: (a: number, b: number, W: number) => `A bike costs $${a} to rent, and $${b} more for each hour. A rider wants to keep it to $${W} or less.`, x: 'hours' },
  { up: true, say: (a: number, b: number, W: number) => `A walker gets $${a} for a week, and $${b} more for each dog. The walker wants to make $${W} or more in a week.`, x: 'dogs' },
  { up: true, say: (a: number, b: number, W: number) => `A stand has $${a} in the box. Each jar of jam brings in $${b}. By noon it wants to have at least $${W}.`, x: 'jars' },
] as const
const inWords: Make = (r) => {
  const c = r.pick(PLANS), b = r.int(6, 19), a = until(r, (q) => { const a = q.int(4, 12) * 5; return a > b + 3 ? a : null }), W = a + b * r.int(5, 14) + r.pick([0, 0, 3, 5]), [is, not, strict] = c.up ? ['≥', '≤', '>'] : ['≤', '≥', '<']
  return {
    text: [c.say(a, b, W)], ask: `Which inequality says that, for x ${c.x}?`, drawn: true,
    options: [good(A(`${a} + ${b}x ${is} ${W}`)),
      opt(A(`${a} + ${b}x ${not} ${W}`), c.up ? `That says it comes to ${W} or less.` : `That says it comes to ${W} or more.`),
      opt(A(`${b} + ${a}x ${is} ${W}`), `The ${b} is for each one, so it goes with x. The ${a} comes once.`),
      r.bool() ? opt(A(`${a} + ${b}x ${strict} ${W}`), `That leaves out ${W} itself, and ${W} would do.`) : opt(A(`${a + b}x ${is} ${W}`), `That charges the ${a} again for each one. It comes once.`)],
    why: [`The $${a} comes once, and the $${b} once for each of the x ${c.x}.`, `Together that’s ${a} + ${b}x, and it has to be ${c.up ? `${W} or more` : `${W} or less`}.`],
  }
}

/** Which of two places a point is in: above or below a line, with its edge or without. */
const inBoth: Make = (r) => {
  const { a, b, c, d, pts } = until(r, (q) => {
    const a = q.pick([1, 2, 3]), b = q.int(-4, 3), c = q.pick([-3, -2, -1]), d = q.int(5, 11), up = (x: number) => a * x + b, down = (x: number) => c * x + d
    // One inside; one on the edge that doesn’t count; one that fits only the first, and one only the second.
    const x = q.int(-2, 2), x1 = q.int(-2, 2), x2 = q.int(-3, 3), x3 = q.int(-3, 3), y = q.int(-5, 10), y1 = up(x1), y2 = down(x2) + q.int(1, 4), y3 = up(x3) - q.int(1, 4)
    const ok = y > up(x) && y <= down(x) && y1 <= down(x1) && y2 > up(x2) && y3 <= down(x3)
    const pts: [number, number][] = [[x, y], [x1, y1], [x2, y2], [x3, y3]]
    return ok && b !== 0 && new Set(pts.map(String)).size === 4 && pts.every(([, v]) => Math.abs(v) < 13) ? { a, b, c, d, pts } : null
  })
  const P = ([x, y]: [number, number]) => `(${n(x)}, ${n(y)})`, at = (m: number, k: number, [x]: [number, number]) => n(m * x + k), first = `y > ${line(a, b)}`, second = `y ≤ ${line(c, d)}`
  return {
    text: [`${A(first)}`, `${A(second)}`], ask: 'Which point (x, y) fits both?', drawn: true,
    options: [good(P(pts[0])),
      opt(P(pts[1]), `It’s right on the first line: ${line(a, b)} is ${at(a, b, pts[1])} there. The sign “>” leaves the line out.`),
      opt(P(pts[2]), `It fits the first. In the second, y can’t be over ${at(c, d, pts[2])} there.`),
      opt(P(pts[3]), `It fits the second. In the first, y has to be over ${at(a, b, pts[3])} there.`)],
    why: [`Put it in the first: ${n(pts[0][1])} is more than ${at(a, b, pts[0])}.`, `Put it in the second: ${n(pts[0][1])} is ${pts[0][1] === c * pts[0][0] + d ? 'equal to' : 'less than'} ${at(c, d, pts[0])}.`],
  }
}

const crossing: Make = (r) => {
  const { m, b, x1, x2 } = until(r, (q) => { const m = q.pick([-6, -5, -4, -3, 3, 4, 5, 6]), b = q.int(-14, 14), x1 = q.int(-4, 2), x2 = x1 + q.int(2, 4); return b % m !== 0 && x1 !== 0 && x2 !== 0 && Math.abs(m * x1 + b) < 30 && Math.abs(m * x2 + b) < 30 ? { m, b, x1, x2 } : null })
  const y = (x: number) => m * x + b
  return {
    ask: `A line goes through (${n(x1)}, ${n(y(x1))}) and (${n(x2)}, ${n(y(x2))}). At which x does it cross the x-axis?`,
    typed: typed(f(-b, m), [[b, 'That’s where it crosses the y-axis. On the x-axis, y is 0.'], [f(b, m), 'Watch the sign: the x part has to undo the number at the end.'], [f(-m, b), 'That’s upside down. Divide by the slope.'], [m, 'That’s the slope.']]),
    why: [`The slope is ${n(y(x2) - y(x1))} ÷ ${x2 - x1} = ${n(m)}, so y = ${line(m, b)}.`, `Set y to 0: ${times(m)} = ${n(-b)}.`, `So x = ${showFrac(f(-b, m))}.`],
  }
}

const square1: Make = (r) => {
  const { a, b, c } = until(r, (q) => { const a = q.int(2, 9), b = q.int(2, 9) * (q.bool() ? 1 : -1), c = q.int(2, 30); return a % b !== 0 && b % a !== 0 && a !== Math.abs(b) ? { a, b, c } : null })
  return {
    text: [`Line p is ${A(`${times(a)} ${b < 0 ? '−' : '+'} ${times(Math.abs(b), 'y')} = ${c}`)}. Line q crosses it at a right angle.`], ask: 'What’s the slope of line q?', drawn: true,
    typed: typed(f(b, a), [[f(-a, b), 'That’s the slope of p.'], [f(a, b), 'Turn the slope of p upside down as well as changing its sign.'], [f(-b, a), 'Upside down is right. The sign has to change too.']]),
    why: [`Solve for y: the slope of p is ${showFrac(f(-a, b))}.`, `At a right angle, the slope is upside down with the other sign: ${showFrac(f(b, a))}.`],
  }
}

const sameLine: Make = (r) => {
  const { a, b, d, c, e } = until(r, (q) => { const a = q.pick([4, 6, 8, 10]), d = q.pick([3, 5, 6, 7, 9, 10, 14, 15]), b = q.int(3, 11), t = q.int(1, 4), c = a * t / 2, e = d * t / 2; return a !== d && b !== a && c !== a && Number.isInteger(c) && Number.isInteger(e) && b * d % a !== 0 && f(d, a).q > 1n ? { a, b, d, c, e } : null })
  return {
    text: [A(`${a}x + ${b}y = ${c}`), A(`${d}x + ky = ${e}`), `${A('k')} is a constant.`], ask: 'For which value of k does the system have infinitely many solutions?', drawn: true,
    typed: typed(f(b * d, a), [[b, `The y parts don’t have to match. The second line is ${showFrac(f(d, a))} of the first, all the way through.`], [b + d - a, `From ${a}x to ${d}x is times ${showFrac(f(d, a))}, not a matter of adding.`], [f(b * a, d), 'That goes from the second line to the first. Turn the fraction over.']]),
    why: ['Infinitely many solutions means that the two are the same line: every point on one is on the other. So one equation is the other times some number.', `${d} ÷ ${a} = ${showFrac(f(d, a))}, and ${e} ÷ ${c} is the same.`, `So k = ${b} × ${showFrac(f(d, a))} = ${showFrac(f(b * d, a))}.`],
  }
}

// ---------- curves and growth ----------

const touches: Make = (r) => {
  const { b, c, m, h } = until(r, (q) => { const b = q.int(-7, 7), c = q.int(-9, 12), m = q.int(-6, 6), h = b - m; return b !== 0 && m !== 0 && c !== 0 && h !== 0 && Math.abs(h) < 10 ? { b, c, m, h } : null }), k = f(4 * c - h * h, 4)
  return {
    text: [A(`y = ${square(b, c).replace('²', '^2')}`), A(`y = ${times(m)} + k`), `${A('k')} is a constant.`], ask: 'For which k do the curve and the line meet at just one point?', drawn: true,
    typed: typed(k, [[f(4 * c + h * h, 4), 'Watch the sign: k is taken away from the number at the end.'], [c - h * h, `One solution means that ${n(h)} squared is 4 times the number at the end. Divide by 4.`], [f(4 * c - b * b, 4), 'That leaves out the x in the line. Move it over first.'], [c, 'With that k they meet where x is 0, and at a second point too.']]),
    why: [`Where they meet, the two are equal: ${square(h, c)} − k = 0.`, `One solution means a perfect square, so ${n(c)} − k is half of ${n(h)}, squared: ${showFrac(f(h * h, 4))}.`, `So k = ${n(c)} − ${showFrac(f(h * h, 4))} = ${showFrac(k)}.`],
  }
}

const EVERY = [
  { say: (s: string, m: string, k: number) => `A forum starts with ${s} members. Every ${k} months, the number of members ${m}.`, ask: 'How many members does it have', unit: 'months' },
  { say: (s: string, m: string, k: number) => `A dish starts with ${s} cells. Every ${k} hours, the number of cells ${m}.`, ask: 'How many cells are there', unit: 'hours' },
  { say: (s: string, m: string, k: number) => `A rumor starts with ${s} people. Every ${k} days, the number who have heard it ${m}.`, ask: 'How many people have heard it', unit: 'days' },
] as const
const everyFew: Make = (r) => {
  const c = r.pick(EVERY), k = r.int(2, 6), start = r.int(2, 9) * 40, m = r.pick(['1.5', '2.5', '1.2', '3', '4']), more = Number(m) - 1, add = Math.round(start * more)
  return {
    text: [c.say(num(start), m === '3' ? 'triples' : `is multiplied by ${m}`, k)], ask: `${c.ask} after t ${c.unit}?`, drawn: true,
    options: [good(A(`${start}(${m})^(t/${k})`)), opt(A(`${start}(${m})^(${k}t)`), `At t = ${k}, that has multiplied ${k * k} times. It should have multiplied once.`), opt(A(`${start}(${m})^t`), `That grows every ${c.unit.slice(0, -1)}. It takes ${k} ${c.unit}.`), opt(A(`${start} + ${add}(t/${k})`), `That adds ${num(add)} each time. Here it multiplies.`)],
    why: [`In t ${c.unit} there are t ÷ ${k} steps, and each multiplies by ${m}.`, `Try t = ${k}: one step, so ${num(start)} × ${m}.`],
  }
}

const moved: Make = (r) => {
  const { a, b, h, k } = until(r, (q) => { const a = q.int(-6, 6), b = q.int(-6, 6), h = q.int(1, 6) * (q.bool() ? 1 : -1), k = q.int(1, 6) * (q.bool() ? 1 : -1); return a !== 0 && b !== 0 && a + h !== 0 && b + k !== 0 && a !== -h && !(a + h === a - h) ? { a, b, h, k } : null })
  const P = (x: number, y: number) => `(${n(x)}, ${n(y)})`
  return {
    text: [`The graph of ${A('y = f(x)')} has its lowest point at ${P(a, b)}.`], ask: `Where’s the lowest point of \`y = f(x${plus(-h)})${plus(k)}\`?`, drawn: true,
    options: [good(P(a + h, b + k)), opt(P(a - h, b + k), `Which x makes x${plus(-h)} come to ${n(a)}? It’s ${n(a + h)}.`), opt(P(a + h, b - k), `The number at the end is added to y, and here it’s ${n(k)}.`), opt(P(a - h, b - k), 'Both moves went the wrong way.')],
    why: [`f is lowest when what goes in is ${n(a)}. So x${plus(-h)} = ${n(a)}, and x = ${n(a + h)}.`, `What comes out is ${n(b)}, and then ${n(k)} is added: ${n(b + k)}.`],
  }
}

const highest: Make = (r) => {
  const { a, p, q } = until(r, (x) => { const a = x.int(1, 4), p = x.int(-7, 3), q = p + x.int(3, 9); return p !== 0 && q !== 0 && p !== -q ? { a, p, q } : null }), half = f(q - p, 2), top = f(a * (q - p) ** 2, 4), mid = f(p + q, 2)
  return {
    text: [A(`y = −${a === 1 ? '' : a}(x${plus(-p)})(x${plus(-q)})`)], ask: 'What’s the greatest value of y?', drawn: true,
    typed: typed(top, [[mid, 'That’s the x where it’s highest. Now put it in.'], [f(-a * (q - p) ** 2, 4), 'One factor is negative there, and there’s a minus sign in front. That makes a plus.'], [-a * p * q, 'That’s y where x is 0. The top is halfway between the zeros.'], [a * (q - p) ** 2, `Each factor is ${showFrac(half)} in size there, half the way from one zero to the other.`]]),
    why: [`y is 0 at ${n(p)} and at ${n(q)}, so it’s highest halfway: x = ${showFrac(mid)}.`, `There, the factors are ${showFrac(half)} and ${showFrac(frac(p - q, 2))}.`, `So y = ${a === 1 ? '' : `${a} × `}${showFrac(half)} × ${showFrac(half)} = ${showFrac(top)}.`],
  }
}

const twoRows: Make = (r) => {
  const { a, u, v, at } = until(r, (q) => { const [u, v] = q.pick([[2, 1], [3, 1], [4, 1], [1, 2], [1, 3], [3, 2], [2, 3], [5, 2]] as const), a = v * v * q.int(1, 6) * (v > 1 ? 2 : 3), at = q.pick([3, 4]); return a * u ** at / v ** at < 1000 ? { a, u, v, at } : null })
  const y2 = a * u ** 2 / v ** 2, right = f(a * u ** at, v ** at), step = f(u, v)
  return {
    text: [`${A('f(x) = a·b^x')}, where ${A('a')} and ${A('b')} are constants and ${A('b')} is positive.`], rows: [['x', 'f(x)'], ['0', String(a)], ['2', String(y2)]], ask: `What’s f(${at})?`, drawn: true,
    typed: typed(right, [[f(2 * a + at * (y2 - a), 2), 'That goes up or down by the same amount each time. This multiplies.'], [f(y2 * u ** 2 * (at === 4 ? u : 1), v ** 2 * (at === 4 ? v : 1)), `From x = 0 to 2 there are two steps, so ${showFrac(f(y2, a))} is b squared.`], [f(a * at * u, v), `Multiply by b ${at} times over, not by ${at} times b.`]]),
    why: [`From 0 to 2 it multiplies by ${showFrac(f(y2, a))}. That’s two steps, so b = ${showFrac(step)}.`, at === 3 ? `One more step from ${y2}: ${y2} × ${showFrac(step)} = ${showFrac(right)}.` : `Two more steps from ${y2}: ${y2} × ${showFrac(f(y2, a))} = ${showFrac(right)}.`],
  }
}

// ---------- data ----------

const DOTS = [
  { across: 'Weeks', up: 'Height in cm', ask: 'how many cm does the height go up each week?', worth: [1, 5] }, { across: 'Tables', up: 'Setup in minutes', ask: 'how many minutes does each extra table add?', worth: [2, 5] },
  { across: 'Visitors', up: 'Cups of tea', ask: 'how many cups does each extra visitor add?', worth: [5, 2] }, { across: 'Miles', up: 'Feet climbed', ask: 'how many feet does the climb go up each mile?', worth: [2, 100] }, { across: 'Pages', up: 'Minutes to read', ask: 'how many minutes does each extra page add?', worth: [10, 5] },
] as const
/** Dots around a line through (0, b) and (p, b + q), all in whole squares. */
function cloud(r: Rng, b: number, q: number, p: number): [number, number][] {
  const out: [number, number][] = []
  let sign = r.bool() ? 1 : -1
  for (const x of r.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 7).sort((u, v) => u - v)) { const y = Math.round(b + x * q / p) + (r.bool(0.7) ? sign : 0); sign = -sign; if (y >= 0 && y <= 10) out.push([x, y]) }
  return out
}
const perOne: Make = (r) => {
  const c = r.pick(DOTS), [wx, wy] = c.worth, { b, q, p, dots } = until(r, (z) => { const p = z.pick([5, 8, 10]), q = z.int(3, 8), b = z.int(0, 3), dots = cloud(z, b, q, p); return b + q <= 10 && q !== p && q * wy !== p * wx && dots.length >= 6 ? { b, q, p, dots } : null })
  return {
    text: ['The line is the line of best fit.'], chart: { kind: 'scatter', across: c.across, up: c.up, size: [10, 10], worth: [wx, wy], dots, line: [[0, b], [p, b + q]] },
    ask: `By the line, ${c.ask}`,
    typed: typed(f(q * wy, p * wx), [[f(q, p), 'That counts squares. Read the numbers along each side.'], [f(p * wx, q * wy), 'That’s upside down: up over across.'], [f((b + q) * wy, p * wx), 'That’s the height at one place over how far along it is. The line doesn’t start from 0, so take two places.']]),
    why: [`The line goes through (0, ${b * wy}) and (${p * wx}, ${(b + q) * wy}).`, `It climbs ${q * wy} while it goes ${p * wx} across.`, `${q * wy} ÷ ${p * wx} = ${showFrac(f(q * wy, p * wx))}.`],
  }
}
const bestLine: Make = (r) => {
  const c = r.pick(DOTS), [wx, wy] = c.worth
  const { b, q, p, down, dots } = until(r, (z) => {
    const p = z.pick([2, 3, 4]), q = z.pick([1, 2, 3]), down = z.bool(0.35), b = down ? z.int(8, 10) : z.int(2, 4), dots = cloud(z, b, down ? -q : q, p)
    const end = b + (down ? -1 : 1) * 9 * q / p
    // The line that comes from counting squares has to be plainly worse.
    const off = (slope: number) => dots.reduce((t, [x, y]) => t + (y - b - (down ? -1 : 1) * slope * x) ** 2, 0); if (off(q * wx / (p * wy)) < 4 * off(q / p)) return null
    return q < p && end >= 0 && end <= 10 && Number.isInteger(1000 * q * wy / (p * wx)) && Number.isInteger(1000 * q / p) && dots.length >= 6 ? { b, q, p, down, dots } : null
  })
  const s = q * wy / (p * wx), k = b * wy, eq = (m: number, i: number) => A(`y = ${m < 0 ? '−' : ''}${times(Number(Math.abs(m).toFixed(4)))} + ${i}`), m = down ? -s : s
  return {
    chart: { kind: 'scatter', across: c.across, up: c.up, size: [10, 10], worth: [wx, wy], dots }, ask: 'Which line fits these dots best?', drawn: true,
    options: [good(eq(m, k)), opt(eq(-m, k), down ? 'That one goes up. The dots go down.' : 'That one goes down. The dots go up.'), opt(eq(m, (down ? 3 : b + 4) * wy), `Go back to x = 0. The dots point to about ${k} there.`), opt(eq((down ? -q : q) / p, k), 'That counts squares. Read what a square is worth along each side.')],
    why: [`Go back to where x is 0. The dots point to about ${k}.`, `Then see how y moves: about ${num(q * wy)} ${down ? 'down' : 'up'} for every ${p * wx} across.`],
  }
}
const chain: Make = (r) => {
  const { p, q, up1, up2, v } = until(r, (z) => { const p = z.pick([10, 20, 25, 30, 40, 50, 60]), q = z.pick([10, 20, 25, 30, 40, 50, 60, 75]), up1 = z.bool(), up2 = z.bool(), v = (100 + (up1 ? p : -p)) * (100 + (up2 ? q : -q)) / 100; return p !== q && v !== 100 && !(up1 && up2) && Number.isInteger(2 * v) ? { p, q, up1, up2, v } : null }), sum = 100 + (up1 ? p : -p) + (up2 ? q : -q)
  const W = (up: boolean) => (up ? 'more' : 'fewer')
  return {
    text: [`A hall has ${p}% ${W(up1)} seats than a theater. The theater has ${q}% ${W(up2)} seats than a stadium stand.`], ask: 'The hall’s seats are what percent of the stand’s?',
    typed: typed(f(2 * v, 2), [[sum, 'The two percents aren’t of the same number, so they don’t add.'], [f(Math.abs(200 - 2 * v), 2), 'That’s how far it is from the stand. The question asks for all of it.'], [f(p * q, 100), `That’s ${p}% of ${q}%. Start from 100 seats, and follow them.`]], '%'),
    why: ['Say the stand has 100 seats.', `The theater has ${100 + (up2 ? q : -q)}.`, `The hall has ${p}% ${W(up1)} than that: ${showFrac(f(2 * v, 2)).includes('/') ? v : showFrac(f(2 * v, 2))}. So it’s ${v}%.`],
  }
}

// ---------- shapes ----------

const CORNERS: readonly Corner[] = ['above left', 'above right', 'below left', 'below right']
/** At one crossing, the corners across from each other are the same size. */
const twins = (a: Corner, b: Corner): boolean => a === b || (a.startsWith('above') !== b.startsWith('above') && a.endsWith('left') !== b.endsWith('left'))
/** The line goes up to the right at `slant`: that's the size of the corner above on its right. */
const sizeOf = (c: Corner, slant: number): number => (twins(c, 'above right') ? slant : 180 - slant)
const theAngle: Make = (r) => {
  const { slant, c1, c2, m1, k1, m2, k2, x } = until(r, (q) => {
    const slant = q.bool() ? q.int(40, 75) : q.int(105, 140), c1 = q.pick(CORNERS), c2 = q.pick(CORNERS), one = sizeOf(c1, slant), two = sizeOf(c2, slant), x = q.int(8, 34), m1 = q.int(2, 6), m2 = q.int(2, 6), k1 = one - m1 * x, k2 = two - m2 * x
    return m1 !== m2 && k1 !== 0 && k2 !== 0 && Math.abs(k1) <= 40 && Math.abs(k2) <= 40 && one !== x && two !== x && !(c1 === c2 && q.bool(0.5)) ? { slant, c1, c2, m1, k1, m2, k2, x } : null
  })
  const same = twins(c1, c2), right = m1 * x + k1, L = (m: number, k: number) => line(m, k)
  // As if they were equal when they add up to 180, or the other way about.
  const off = same ? f(180 - k1 - k2, m1 + m2) : f(k2 - k1, m1 - m2), wrong = frac(BigInt(m1) * off.p + BigInt(k1) * off.q, off.q)
  return {
    text: ['The two lines with arrows are parallel. Both labels are in degrees.'], chart: { kind: 'parallels', slant, marks: [{ line: 'top', corner: c1, text: L(m1, k1) }, { line: 'bottom', corner: c2, text: L(m2, k2) }] },
    ask: `How many degrees is the angle marked ${L(m1, k1)}?`,
    typed: typed(right, [[x, 'That’s x. The question asks for the angle.'], [180 - right, same ? 'That’s the angle beside it.' : `That’s the one marked ${L(m2, k2)}.`], ...(wrong.p > 0n ? [[wrong, same ? 'That has the two adding up to 180. Here they’re equal.' : 'That has the two equal. Here they add up to 180.'] as const] : [])], '°'),
    why: [`Both crossings have the same four angles. ${c1 === c2 ? 'These two are at the same corner, so they’re equal.' : same ? 'At one crossing, these two would be across from each other, so they’re equal.' : 'At one crossing, these two would be side by side on a straight line, so they add up to 180°.'}`, same ? `${L(m1, k1)} = ${L(m2, k2)}, so x = ${x}.` : `${times(m1 + m2)}${plus(k1 + k2)} = 180, so x = ${x}.`, `The angle is ${m1} × ${x}${plus(k1)} = ${right}.`],
  }
}
const CANS = [['A can', 'A second can', 'radius', 'height'], ['A candle', 'A second candle', 'radius', 'height']] as const
const SIZES = [[1, 2, 'half'], [1, 3, 'a third'], [2, 1, 'twice'], [3, 1, '3 times'], [3, 2, '1.5 times']] as const, TALLS = [[2, 1, 'twice'], [3, 1, '3 times'], [5, 1, '5 times'], [1, 2, 'half'], [1, 3, 'a third']] as const
const stretched: Make = (r) => {
  const [one, two, R, H] = r.pick(CANS), { a, b, c, d, wide, tall } = until(r, (q) => { const [a, b, wide] = q.pick(SIZES), [c, d, tall] = q.pick(TALLS); return (a > b) !== (c > d) && a * a * c !== b * b * d ? { a, b, c, d, wide, tall } : null })
  return {
    text: [`${one} is a cylinder. ${two} has ${wide} the ${R}, and ${tall} the ${H}.`], ask: 'The second one’s volume is how many times the first one’s?',
    typed: typed(f(a * a * c, b * b * d), [[f(a * c, b * d), 'The radius is squared, so what happens to it counts twice.'], [f(a * c * c, b * d * d), 'It’s the radius that’s squared, not the height.'], [f(b * b * d, a * a * c), 'That’s upside down: the first one’s volume over the second’s.'], [f(a * d + c * b, b * d), 'Those two multiply. They don’t add.']]),
    why: ['The volume is π times the radius squared, times the height.', `The radius part changes by ${showFrac(f(a, b))} × ${showFrac(f(a, b))} = ${showFrac(f(a * a, b * b))}.`, `Times ${showFrac(f(c, d))} for the height, that’s ${showFrac(f(a * a * c, b * b * d))}.`],
  }
}

/** The same question with four numbers to choose from, where there are three slips that are easy to read: cut into no more than `parts`. Another seed is tried until there are. */
export const pickOf = (make: Make, show: (x: Frac) => string = showFrac, parts = 12n): Make => (r) => until(r, (q) => {
  const { typed: t, ...b } = make(q), slips = t!.slips.filter(([x]) => x.q <= parts)
  const options: Option[] | null = fourOf(show(t!.value), slips.map(([x, why]) => [show(x), why]))
  return options && t!.value.q <= 12n ? { ...b, options } : null
})
/** To pick from, with the right one as often the smallest or the biggest as anywhere between, as far as its slips go both ways. The first slip is always there. */
export const spread = (make: Make, show: (x: Frac) => string = showFrac, parts = 12n): Make => (r) => {
  const place = r.int(0, 3), at = (x: Frac) => Number(x.p) / Number(x.q)
  let body: Body | undefined
  for (let i = 0; i < 2000 && (i < 40 || !body); i++) {
    const { typed: t, ...b } = make(r), [first, ...rest] = t!.slips.filter(([x]) => x.q <= parts); if (!first || rest.length < 2 || t!.value.q > parts) continue
    const wrong = [first, ...r.shuffle(rest).slice(0, 2)], options = fourOf(show(t!.value), wrong.map(([x, why]) => [show(x), why])); if (!options) continue
    body = { ...b, options }; if (wrong.filter(([x]) => at(x) < at(t!.value)).length === place) break
  }
  if (!body) throw new Error('never three slips'); return body
}
const percent = (x: Frac): string => `${Number(x.p) / Number(x.q)}%`.replace('-', '−')

export const MADE: readonly Item[] = [
  item('at-most', 'linear', 'algebra', 1, true, atMost),
  item('in-words', 'linear', 'algebra', 1, false, inWords),
  item('in-both', 'systems', 'algebra', 3, false, inBoth),
  item('crossing', 'linear', 'algebra', 3, true, crossing),
  item('crossing-pick', 'linear', 'algebra', 3, false, pickOf(crossing)),
  item('square', 'linear', 'algebra', 2, true, square1),
  item('square-pick', 'linear', 'algebra', 2, false, pickOf(square1)),
  item('same-line', 'systems', 'algebra', 3, true, sameLine),
  item('same-line-pick', 'systems', 'algebra', 3, false, pickOf(sameLine)),
  item('touches', 'quadratics', 'advanced', 3, true, touches),
  item('touches-pick', 'quadratics', 'advanced', 3, false, pickOf(touches)),
  item('every-few', 'growth', 'advanced', 3, false, everyFew),
  item('moved', 'functions', 'advanced', 2, false, moved),
  item('highest', 'quadratics', 'advanced', 2, true, highest),
  item('highest-pick', 'quadratics', 'advanced', 2, false, pickOf(highest)),
  item('two-rows', 'growth', 'advanced', 3, true, twoRows),
  item('two-rows-pick', 'growth', 'advanced', 3, false, pickOf(twoRows)),
  item('per-one', 'data', 'data', 3, true, perOne),
  item('best-line', 'data', 'data', 2, false, bestLine),
  item('chain', 'percents', 'data', 3, true, chain),
  item('chain-pick', 'percents', 'data', 3, false, pickOf(chain, percent)),
  item('the-angle', 'shapes', 'figures', 3, true, theAngle),
  item('the-angle-pick', 'shapes', 'figures', 3, false, pickOf(theAngle, (x) => `${showFrac(x)}°`, 1n)),
  item('stretched', 'shapes', 'figures', 3, true, stretched),
  item('stretched-pick', 'shapes', 'figures', 2, false, pickOf(stretched)),
]
