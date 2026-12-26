// Strand 13, first part: amounts that are multiplied by the same number at
// every step, their graphs, and telling them from amounts that have the same
// number added.

import {
  and, choice, frac, m, N, plotted, S, scaled, seen, signed, skill, str, three, until, words,
  type Ask, type FullMaker, type Grid, type Plot, type R, type Vals, type Wrong,
} from './kit.ts'

const texts = (xs: readonly (readonly [string, string])[]) => xs.map(([text, why]) => ({ text, why }))
/** A whole number of hundredths as a decimal: 108 is "1.08". */
const h = (n: number): string => S(scaled(n, 2))
/** a·b^x: "3(2)^x", "2^x", "500(1.08)^x", "8(1/2)^x". The pad has no key for ·, so it isn't used. `b` is text. */
export const grow = (a: number, b: string, x = 'x'): string => (a === 1 ? `${/^\d+$/.test(b) ? b : `(${b})`}^${x}` : a === -1 ? `−${/^\d+$/.test(b) ? b : `(${b})`}^${x}` : `${N(a)}(${b})^${x}`)

// ---------- 13.01 Growth and decay ----------

/** What changes, one step of time, and how it's said. */
const THINGS: readonly (readonly [what: string, step: string, up: 1 | -1, lo: number, hi: number])[] = [
  ['A town’s population', 'year', 1, 1, 9], ['A town’s population', 'year', -1, 1, 6], ['The value of a car', 'year', -1, 8, 25], ['The number of trees in a new forest', 'year', 1, 5, 30], ['A channel’s follower count', 'week', 1, 2, 40], ['The value of a rare stamp', 'year', 1, 2, 12],
  ['The charge in a flashlight left on', 'hour', -1, 5, 35], ['The number of bees in a hive', 'week', 1, 3, 20], ['The air in a leaky ball', 'day', -1, 4, 30], ['A phone’s battery capacity', 'year', -1, 5, 20], ['A game’s player count', 'month', 1, 5, 60], ['An old game’s player count', 'month', -1, 5, 40],
]
const RISES: readonly (readonly [start: string, step: string, times: number, how: string, lo: number, hi: number, by: number])[] = [
  ['A pond has # lily pads', 'week', 2, 'doubles', 2, 30, 1], ['A video has # views', 'day', 3, 'triples', 10, 60, 5], ['A jar starts with # yeast cells', 'hour', 2, 'doubles', 50, 400, 10], ['A game starts with # players', 'month', 4, 'is multiplied by 4', 5, 50, 5], ['A chain message is sent by # people', 'hour', 3, 'triples', 2, 9, 1],
]
const MEANS: readonly (readonly [what: string, unit: string, step: string, start: number[], up: 1 | -1, ps: number[]])[] = [
  ['the fish in a lake', 'fish', 'year', [400, 650, 900, 1200], 1, [2, 3, 4, 6, 8]], ['the students at a school', 'students', 'year', [350, 480, 720], 1, [2, 3, 5]], ['the dollars a used car is worth', 'dollars', 'year', [9000, 12000, 15000, 18000], -1, [8, 10, 12, 15]], ['the wolves in a park', 'wolves', 'year', [40, 60, 90], 1, [5, 7, 10]],
  ['the visitors to a website', 'visitors', 'month', [500, 800, 2500], -1, [3, 5, 6]], ['the butterflies in a valley', 'butterflies', 'year', [300, 700, 1500], -1, [2, 4, 9]],
]

const S1301 = skill('ma.s13.01', 'Amounts that are multiplied by the same number at every step.',
  'Growing 8% keeps all 100% and adds 8%. That’s 108%, so multiply by 1.08. Losing 8% leaves 92%, so multiply by 0.92. Each step multiplies again, so after x steps the start has been multiplied x times. That’s `a·b^x`, where a is the start and b is the number it’s multiplied by.', [
    {
      kind: 'multiplier', at: [6, 0, 0],
      make(r) { const i = r.int(0, THINGS.length - 1), [what, step, up, lo, hi] = THINGS[i], p = r.int(lo, hi); return { q: `${what} ${up > 0 ? 'grows' : 'falls'} by ${p}% every ${step}. What is it multiplied by each ${step}, as a decimal?`, v: { i, p, up }, num: scaled(100 + up * p, 2) } },
      steps: (v) => [v.up > 0 ? `All of it is still there, and ${v.p}% more: 100% + ${v.p}% = ${100 + v.p}%.` : `Losing ${v.p}% leaves the rest: 100% − ${v.p}% = ${100 - v.p}%.`, `As a decimal, ${100 + v.up * v.p}% is ${h(100 + v.up * v.p)}`],
      slips: (v) => [[scaled(v.p, 2), v.up > 0 ? 'That would leave only the part that’s added. Keep the 100% too.' : 'That’s the part that’s lost. Multiply by what’s left.'], [scaled(100 - v.up * v.p, 2), v.up > 0 ? 'That makes it smaller. It’s growing.' : 'That makes it bigger. It’s falling.'], ...(v.p < 10 ? [[scaled(10 + v.up * v.p, 1), `${v.p}% is ${h(v.p)}, not ${S(scaled(v.p, 1))}.`] as Wrong] : []), [100 + v.up * v.p, 'That’s the percent. As a decimal, move the point two places left.']],
    },
    {
      kind: 'percent', at: [4, 3, 0],
      make(r) { const up = r.bool() ? 1 : -1, p = r.int(2, 45), a = r.int(2, 90) * 10; return { q: `In ${m(`y = ${grow(a, h(100 + up * p))}`)}, by what percent does y go ${up > 0 ? 'up' : 'down'} each time x goes up by 1?`, v: { a, p, up }, num: p } },
      steps: (v) => [`Each step multiplies y by ${h(100 + v.up * v.p)}, which is ${100 + v.up * v.p}%.`, v.up > 0 ? `The first 100% is what was there already. The rest is new: ${100 + v.p} − 100 = ${v.p}` : `That’s what’s left. What’s gone is 100 − ${100 - v.p} = ${v.p}`],
      slips: (v) => [[100 + v.up * v.p, v.up > 0 ? 'That’s how much there is afterward. Take away the 100% that was there before.' : 'That’s how much is left. The question asks how much goes away.'], [scaled(v.p, 2), 'That’s right as a decimal. As a percent it’s 100 times as big.'], [v.a, 'That’s where y starts, at x = 0.']],
    },
    {
      kind: 'work it out', at: [3, 4, 0], apart: true,
      make(r, tier) {
        const [a, b, x] = until(() => { const b = r.pick(tier === 1 ? [2, 3, 5, 10] : [2, 3, 4]), x = tier === 1 ? r.int(2, 4) : r.int(3, 6), a = r.int(2, tier === 1 ? 9 : 12); return a * b ** x <= 5000 && a !== b ? [a, b, x] : null }), half = tier === 2 && r.bool()
        return half ? { q: `What is y when ${m(`x = ${x}`)}, if ${m(`y = ${grow(a * b ** x, `1/${b}`)}`)}?`, v: { a: a * b ** x, b, x, half: 1 }, num: a } : { q: `What is y when ${m(`x = ${x}`)}, if ${m(`y = ${grow(a, `${b}`)}`)}?`, v: { a, b, x, half: 0 }, num: a * b ** x }
      },
      steps: (v) => (v.half ? [`Multiplying by ${m(`1/${v.b}`)} is dividing by ${v.b}, and that happens ${v.x} times.`, `The power first: ${m(`${v.b}^${v.x} = ${v.b ** v.x}`)}.`, `Then ${S(v.a)} ÷ ${S(v.b ** v.x)} = ${S(v.a / v.b ** v.x)}`] : [`The power comes before the multiplying: ${m(`${v.b}^${v.x} = ${v.b ** v.x}`)}.`, `Then multiply by the start: ${v.a} × ${S(v.b ** v.x)} = ${S(v.a * v.b ** v.x)}`]),
      slips: (v) => (v.half ? [[frac(v.a, v.b * v.x), `The exponent says to divide by ${v.b} again and again, ${v.x} times. It doesn’t multiply the ${v.b}.`], [v.a * v.b ** v.x, `Each step takes ${m(`1/${v.b}`)} of it, so it gets smaller.`]] : [[(v.a * v.b) ** v.x, 'The exponent belongs to the base alone. Do the power first, then multiply.'], [v.a * v.b * v.x, `${m(`${v.b}^${v.x}`)} is ${v.b} multiplied by itself, not ${v.b} times ${v.x}.`], [v.b ** v.x, `That’s only the power. Multiply by the start, ${v.a}.`]]),
    },
    {
      kind: 'write it', at: [0, 6, 0], told: true, apart: true,
      make(r) {
        if (r.bool()) { const i = r.int(0, RISES.length - 1), [start, step, times, how, lo, hi, by] = RISES[i], a = r.int(lo / by, hi / by) * by; return { q: `${start.replace('#', S(a))}. The number of them ${how} every ${step}. What expression in x gives the number after x ${step}s?`, v: { i, a, b: times * 100, pct: 0, up: 1 }, text: grow(a, `${times}`), form: 'any', letters: 'x' } }
        const i = r.int(0, MEANS.length - 1), [, , step, , up, ps] = MEANS[i], a = i === 2 ? r.int(8, 30) * 1000 : r.int(3, 60) * 10, p = r.pick(ps)
        return { q: `${START[i].replace('#', S(a))}. That ${up > 0 ? 'grows' : 'falls'} by ${p}% every ${step}. What expression in x gives ${i === 2 ? 'its value, in dollars,' : 'the number'} after x ${step}s?`, v: { i, a, b: 100 + up * p, pct: p, up }, text: grow(a, h(100 + up * p)), form: 'any', letters: 'x' }
      },
      steps: (v) => [v.pct ? `Each step ${v.up > 0 ? `keeps 100% and adds ${v.pct}%` : `leaves 100% − ${v.pct}%`}, so it multiplies by ${h(v.b)}.` : `Each step multiplies by ${v.b / 100}.`, `It starts at ${S(v.a)} and is multiplied by that x times: ${m(grow(v.a, h(v.b)))}`],
      slips: (v) => [[`${v.a} + ${h(v.b)}x`, 'That adds the same amount each time. Here it’s multiplied each time.'], [`${v.a * v.b / 100}x`, 'The x counts how many times it’s multiplied, so it goes in the exponent.'], ...(v.pct ? [[grow(v.a, h(v.pct)), v.up > 0 ? 'That keeps only the part that’s added. All of the 100% is still there.' : 'That’s the part that’s lost. Multiply by what’s left.'] as Wrong, [grow(v.a, h(100 - v.up * v.pct)), v.up > 0 ? 'That makes it fall. It’s growing.' : 'That makes it grow. It’s falling.'] as Wrong] : [[grow(v.b / 100, `${v.a}`), 'Those are swapped. The start is multiplied, and what repeats has the exponent.'] as Wrong])],
    },
    {
      kind: 'two points', at: [0, 0, 6], apart: true,
      make(r) {
        const [a, b, p, q] = until(() => { const b = r.pick([2, 3, 4, 5, 10]), a = r.int(2, 9), p = r.pick([0, 0, 0, 1]), q = p + r.int(2, 3); return a * b ** q <= 2500 && a !== b ? [a, b, p, q] : null }), at = (x: number) => a * b ** x
        return { q: `${m('y = a·b^x')} is ${at(p)} when ${m(`x = ${p}`)}, and ${at(q)} when ${m(`x = ${q}`)}. For a positive b, what expression in x gives y?`, v: { a, b, p, q }, text: grow(a, `${b}`), form: 'any', letters: 'x' }
      },
      steps: (v) => [`From x = ${v.p} to x = ${v.q} there are ${v.q - v.p} steps, and each one multiplies by b.`, `y was multiplied by ${v.a * v.b ** v.q} ÷ ${v.a * v.b ** v.p} = ${v.b ** (v.q - v.p)} in all.`, `${m(`${v.b}^${v.q - v.p} = ${v.b ** (v.q - v.p)}`)}, so b is ${v.b}.`, v.p ? `One step back from ${v.a * v.b} is the start: ${v.a * v.b} ÷ ${v.b} = ${v.a}.` : `At x = 0 nothing has been multiplied yet, so the start is ${v.a}.`, `Put the start and b into the rule: ${m(grow(v.a, `${v.b}`))}`],
      slips: (v) => { const all = v.b ** (v.q - v.p), n = v.q - v.p, first = v.a * v.b ** v.p, add = (v.a * v.b ** v.q - first) / n; return [[grow(first, `${all}`), `It took ${n} steps to multiply by ${all}. Find what each one does.`], ...(all % n === 0 ? [[grow(v.a, `${all / n}`), `Dividing by ${n} is for steps that add. These multiply, so take a root.`] as Wrong] : []), ...(v.p ? [[grow(first, `${v.b}`), `${first} is y at x = 1, one step after the start.`] as Wrong] : []), ...(Number.isInteger(add) ? [[`${first} + ${add}x`, 'That’s a line, with the same amount added each step. Here each step multiplies.'] as Wrong] : [])] },
    },
    {
      kind: 'what it says', at: [0, 0, 4], told: true,
      make(r) {
        const i = r.int(0, MEANS.length - 1), [what, unit, step, starts, up, ps] = MEANS[i], a = r.pick(starts), p = r.pick(ps), b = 100 + up * p, more = up > 0 ? 'more' : 'fewer', cash = unit === 'dollars'
        const says = (n: string) => (cash ? `Every ${step} it’s worth ${n} less.` : `Every ${step} there are ${n} ${more} ${unit}.`)
        return {
          q: `The rule ${m(`y = ${grow(a, h(b))}`)} gives ${what} after x ${step}s. What does the ${h(b)} say?`, v: { i, a, b, p, up },
          right: { text: says(`${p}%`), why: `Multiplying by ${h(b)} ${up > 0 ? `keeps 100% and adds ${p}%` : `leaves ${b}%, so ${p}% is gone`}.` },
          wrong: texts([[says(cash ? `$${p}` : `${p}`), `It’s a part of what’s there, not a fixed number. So the change gets ${up > 0 ? 'bigger' : 'smaller'} as y does.`], [says(`${b}%`), up > 0 ? `${b}% is how much there is after a ${step}, counting what was there before.` : `${b}% is what’s left after a ${step}, not what’s lost.`], [cash ? `The car was worth $${h(b)} at the start.` : `There were ${h(b)} ${unit} at the start.`, `The start is the ${S(a)}, which is y at x = 0.`]]),
        }
      },
      steps: (v, p) => [`Each step multiplies y by ${h(v.b)}, so ${v.b}% is there after it.`, v.up > 0 ? `100% was there before, so ${v.p}% is new.` : `100% was there before, so ${v.p}% is gone.`, `So: ${choice(p)}`],
    },
  ])
const START = ['A lake has # fish', 'A school has # students', 'A used car is worth $#', 'A park has # wolves', 'A website has # visitors a month', 'A valley has # butterflies']

// ---------- 13.03 Exponential graphs and asymptotes ----------

const BASES = ['2', '3', '1/2', '1/3'] as const
const size = (b: string): number => (b.includes('/') ? 1 / Number(b.slice(2)) : Number(b))
export const curve = (a: number, b: string, k: number): Plot => ({ f: 'exp', a, b: size(b), h: 0, k })
const whole = (a: number, b: string, k: number): string => `${grow(a, b)}${and(k)}`
const yIs = (k: number): string => `y = ${N(k)}`
/** A picture with its asymptote dashed. */
const withLine = (a: number, b: string, k: number): Grid => plotted(curve(a, b, k), { lines: [{ a: [0, k], b: [1, k], dash: true }] })

const S1303 = skill('ma.s13.03', 'Reading and picturing a graph that levels off on one side and shoots away on the other.',
  '`2^x` gets as close to 0 as you like on the left, but it’s never 0. So `2^x + 3` gets close to 3, and never reaches it. The line `y = 3` is its asymptote. Where x is 0, any base gives 1. So `5(2)^x + 3` crosses the y-axis at 5 + 3, not at 5.', [
    {
      kind: 'asymptote', at: [6, 0, 0],
      make(r) { const a = r.pick([1, 1, 2, 3, 4, 5, -1, -2]), b = r.pick([...BASES, '4', '5', '0.8', '1.5']), k = signed(r, 1, 12); return { q: `What is the equation of the asymptote of the graph of ${m(`y = ${whole(a, b, k)}`)}?`, v: { a, b, k } as unknown as Vals, text: yIs(k), form: 'line', letters: 'yx' } },
      steps: (v, p) => [`On one side, ${m(grow(v.a, str(p, 'b')))} gets closer and closer to 0.`, `So y gets closer and closer to ${v.k < 0 ? `0 − ${-v.k}` : `0 + ${v.k}`}, and never reaches it.`, `That’s a flat line: ${m(yIs(v.k))}`],
      slips: (v) => [[`x = ${N(v.k)}`, 'That’s an upright line. It’s y that levels off.'], ['y = 0', `That’s without the ${v.k < 0 ? `− ${-v.k}` : `+ ${v.k}`}. It moves the whole graph, the asymptote too.`], [yIs(v.a + v.k), 'That’s where it crosses the y-axis. The asymptote is where it levels off.'], [yIs(-v.k), 'Check the sign: the number at the end moves the graph up or down as it says.']],
    },
    {
      kind: 'crosses', at: [4, 3, 0], apart: true,
      make(r, tier) { const a = signed(r, 2, 9, tier === 1 ? 0 : 0.3), b = r.pick(BASES), k = tier === 1 && r.bool(0.6) ? 0 : until(() => { const k = signed(r, 1, 9); return a + k ? k : null }); return { q: `Where does the graph of ${m(`y = ${whole(a, b, k)}`)} cross the y-axis? Give the y-value.`, v: { a, b, k } as unknown as Vals, num: a + k } },
      steps: (v) => ['On the y-axis x is 0, and any base to the power 0 is 1.', `So y is ${m(`${N(v.a)}(1)${and(v.k)} = ${N(v.a + v.k)}`)}`],
      slips: (v, p) => [...(v.k ? [[v.a, `Don’t leave out the ${v.k < 0 ? `− ${-v.k}` : `+ ${v.k}`} at the end.`] as Wrong, [v.k, 'That’s the asymptote, where it levels off. At x = 0 the power is 1, not 0.'] as Wrong] : [[0, 'The power is 1 when x is 0, not 0.'] as Wrong]), [str(p, 'b').includes('/') ? frac(v.a, Number(str(p, 'b').slice(2))) : v.a * Number(str(p, 'b')) + v.k, 'That’s y when x is 1.'], [1 + v.k, 'The power is 1 there, but there’s a number in front of it.']],
    },
    {
      kind: 'climbs', at: [3, 0, 0],
      make(r) { const up = r.bool(), a = r.int(2, 9), w = r.int(0, 2), n = r.int(2, 6), b = w === 0 ? h(up ? 100 + r.int(1, 90) : r.int(10, 98)) : w === 1 ? (up ? `${n + r.int(1, 3)}/${n}` : `${n}/${n + r.int(1, 3)}`) : `${n}`, flip = w === 2 && !up; return { q: `As x gets bigger, does y get bigger in ${m(`y = ${flip ? `${a}(${n})^(−x)` : grow(a, b)}`)}?`, v: { a, b, up: Number(up), flip: Number(flip) } as unknown as Vals, yes: up } },
      steps: (v, p) => [v.flip ? `A negative exponent means dividing: each step divides by ${str(p, 'b')}.` : `Each step multiplies y by ${str(p, 'b').includes('/') ? m(str(p, 'b')) : str(p, 'b')}, which is ${v.up ? 'more' : 'less'} than 1.`, v.up ? 'So yes, y gets bigger.' : 'So no, y gets smaller.'],
    },
    {
      kind: 'from its graph', at: [0, 6, 0],
      make(r) {
        const [a, b, k] = until(() => { const b = r.pick(BASES), a = r.int(1, 3), k = r.int(-4, 1), one = a * size(b) + k; return seen([0, a + k]) && Number.isInteger(a * (size(b) < 1 ? 1 / size(b) : size(b))) && a * (size(b) < 1 ? 1 / size(b) : size(b)) + k <= 5 && (Number.isInteger(one) || size(b) < 1) ? [a, b, k] : null })
        return { q: 'The dashed line is this curve’s asymptote. It has the form `y = a·b^x + k`. What expression in x gives y?', v: { a, b, k } as unknown as Vals, text: whole(a, b, k), form: 'any', letters: 'x', fig: withLine(a, b, k) }
      },
      steps(v, p) { const b = str(p, 'b'), down = b.includes('/'), n = down ? Number(b.slice(2)) : Number(b), x = down ? -1 : 1; return [`The asymptote is at the height ${N(v.k)}, so k is ${N(v.k)}. Measure every height from there.`, `Where x is 0 the curve is ${v.a} above the asymptote, so a is ${v.a}.`, `Where x is ${N(x)} it’s ${v.a * n} above, ${n} times as much. ${down ? `So a step to the right divides by ${n}: b is ${m(b)}` : `So b is ${n}`}.`, `Put together, that’s ${m(whole(v.a, b, v.k))}`] },
      slips(v, p) { const b = str(p, 'b'); return [...(v.k ? [[whole(v.a + v.k, b, 0), 'That measures heights from the x-axis. Measure them from the asymptote.'] as Wrong, [whole(v.a, b, 0), 'Right shape. The asymptote isn’t at 0, though, so there’s a number to add.'] as Wrong, [whole(v.a + v.k, b, v.k), `The curve crosses the y-axis at ${N(v.a + v.k)}, but that’s only ${v.a} above the asymptote.`] as Wrong] : []), [whole(v.a, b.includes('/') ? b.slice(2) : `1/${b}`, v.k), `Check which way it goes. ${b.includes('/') ? 'It falls' : 'It climbs'} from left to right.`]] },
    },
    {
      kind: 'range', at: [0, 4, 0],
      make(r) { const a = signed(r, 1, 6, 0.45), b = r.pick([...BASES, '5', '0.9']), k = signed(r, 0, 12); return { q: `What is the range of ${m(`y = ${whole(a, b, k)}`)}? Write it as an inequality in y.`, v: { a, b, k } as unknown as Vals, text: `y ${a > 0 ? '>' : '<'} ${N(k)}`, form: 'interval-any', letters: 'y' } },
      steps: (v) => ['The power is always more than 0, and it can be as big as you like.', v.a > 0 ? `So y is always more than ${N(v.k)}. It gets close to ${N(v.k)}, but never there.` : `The number in front is negative, so that part is always less than 0. So y is always less than ${N(v.k)}.`, `The range is ${m(`y ${v.a > 0 ? '>' : '<'} ${N(v.k)}`)}`],
      slips: (v) => [[`y ${v.a > 0 ? '≥' : '≤'} ${N(v.k)}`, `It never reaches ${N(v.k)}, so ${N(v.k)} itself isn’t in the range.`], [`y ${v.a > 0 ? '<' : '>'} ${N(v.k)}`, v.a > 0 ? 'The graph is above its asymptote here.' : 'The number in front is negative, so the graph is below its asymptote.'], ['all real numbers', 'That’s the domain. The heights stop at the asymptote.'], ...(v.k ? [[`y ${v.a > 0 ? '>' : '<'} 0`, 'That’s without the number at the end, which moves the whole graph.'] as Wrong] : [])],
    },
    {
      kind: 'its graph', at: [0, 0, 6],
      make(r) {
        const [a, b, k, right, wrong] = until(() => {
          const a = r.pick([1, 2, -1, -2]), b = r.pick(['2', '3', '1/2', '1/3']), k = signed(r, 1, 3), g = (a: number, b: string, k: number) => (seen([0, a + k]) && seen([size(b) < 1 ? -1 : 1, a * Math.round(Math.max(size(b), 1 / size(b))) + k]) ? plotted(curve(a, b, k)) : null), right = g(a, b, k), other = b.includes('/') ? b.slice(2) : `1/${b}`
          const wrong = right && three(right, r.shuffle([
            { graph: g(a, other, k), why: `This one goes the wrong way. Each step here should multiply by ${b.includes('/') ? 'less' : 'more'} than 1.` }, { graph: g(a, b, -k), why: `This one levels off at ${N(-k)}, not at ${N(k)}.` },
            { graph: g(-a, b, k), why: `This one is on the wrong side of its asymptote. The number in front is ${a > 0 ? 'positive' : 'negative'}.` }, { graph: g(a, b, 0), why: `This one levels off at 0, not at ${N(k)}.` },
          ]))
          return right && wrong ? [a, b, k, right, wrong] : null
        })
        return { q: `Which is the graph of ${m(`y = ${whole(a, b, k)}`)}?`, v: { a, b, k } as unknown as Vals, right: { graph: right, why: `It levels off at ${N(k)}, and crosses the y-axis at ${N(a + k)}.` }, wrong }
      },
      steps: (v, p) => [`It levels off at the number on the end, ${N(v.k)}.`, `Where x is 0 the power is 1, so it crosses the y-axis at ${m(`${N(v.a)}${and(v.k)} = ${N(v.a + v.k)}`)}.`, `Each step multiplies by ${str(p, 'b').includes('/') ? m(str(p, 'b')) : str(p, 'b')}, so it levels off on the ${str(p, 'b').includes('/') ? 'right' : 'left'}.`, `That’s ${choice(p)}`],
    },
    {
      kind: 'does it get there', at: [0, 0, 4],
      make(r) { const a = signed(r, 1, 6, 0.4), b = r.pick(['2', '3', '5', '1/2']), k = signed(r, 1, 9), d = r.pick([0, 0, 1, -1, 1, -1]) * r.int(1, 30), c = k + d; return { q: `Does the graph of ${m(`y = ${whole(a, b, k)}`)} ever reach a height of ${N(c)}?`, v: { a, b, k, c, d } as unknown as Vals, yes: d * a > 0 } },
      steps: (v) => [`The asymptote is at ${N(v.k)}. The number in front is ${v.a > 0 ? 'positive' : 'negative'}, so the whole graph is ${v.a > 0 ? 'above' : 'below'} it.`, v.d === 0 ? `It gets as close to ${N(v.c)} as you like, but never there. So no.` : v.d * v.a > 0 ? `${N(v.c)} is on that side, and the graph goes on ${v.a > 0 ? 'up' : 'down'} for good. So yes.` : `${N(v.c)} is on the other side. So no.`],
    },
  ])

// ---------- 13.04 Linear or exponential ----------

const cells = (ys: readonly number[]): string[] => ys.map((y) => S(y).replace(/,/g, ''))
const table = (xs: readonly number[], ys: readonly (number | '?')[]): Ask['fig'] => ({ kind: 'table', rows: [{ name: 'x', cells: xs.map(N) }, { name: 'y', cells: ys.map((y) => (y === '?' ? '?' : cells([y])[0])) }] })
/** A line or a power, by its start and its step: whichever `line` says. */
const value = (line: number, a: number, b: number, x: number): number => (line ? a + b * x : a * b ** x)
const law = (line: number, a: number, b: number): string => (line ? `${b === 1 ? '' : b === -1 ? '−' : N(b)}x${and(a)}` : grow(a, `${b}`))
const pattern = (r: R, tier: number): { line: number; a: number; b: number } => until(() => {
  const line = Number(r.bool(0.45)), b = line ? signed(r, 2, 12, tier > 1 ? 0.3 : 0.15) : r.pick([2, 2, 3, 3, 4, 5]), a = line ? signed(r, 1, 30, 0.2) : r.int(1, 8)
  return a !== b && Math.abs(value(line, a, b, 4)) <= 999 ? { line, a, b } : null
})
const tell = (v: Vals): string[] => (v.line
  ? [`Subtract neighbors: each y is ${Math.abs(v.b)} ${v.b > 0 ? 'more' : 'less'} than the one before. The same amount each time, so it’s linear.`]
  : [`Subtract neighbors: ${words([0, 1, 2].map((x) => S(value(0, v.a, v.b, x + 1) - value(0, v.a, v.b, x))))}. They aren’t the same, so it isn’t linear.`, `Divide neighbors: each y is ${v.b} times the one before. So it’s exponential.`])
const CASES: readonly (readonly [text: (a: number, b: number) => string, line: 0 | 1, a: [number, number, number], b: readonly number[]])[] = [
  [(a, b) => `A gym charges $${a} to join and $${b} a month. x is the number of months.`, 1, [2, 9, 10], [15, 20, 25, 30]], [(a, b) => `A plant is ${a} centimeters tall and grows ${b} centimeters a week. x is the number of weeks.`, 1, [4, 12, 1], [2, 3]],
  [(a, b) => `A rumor starts with ${a} people. Every hour, ${b} times as many people have heard it. x is the number of hours.`, 0, [4, 9, 1], [2, 3]], [(a, b) => `A sheet of ice has ${a} cracks, and the number is multiplied by ${b} every hour. x is the number of hours.`, 0, [4, 9, 1], [2, 3]],
  [(a, b) => `A tank has ${a} liters in it, and a pump adds ${b} liters a minute. x is the number of minutes.`, 1, [3, 9, 10], [4, 6, 8, 12]], [(a, b) => `A coin is worth $${a}, and its value is multiplied by ${b} every 10 years. x is how many times 10 years have gone by.`, 0, [5, 9, 1], [2, 3, 4]],
  [(a, b) => `A stack of ${a} chairs gets ${b} more each time a class ends. x is the number of classes.`, 1, [10, 19, 1], [4, 5, 6]], [(a, b) => `A tournament prize starts at ${a} points and is multiplied by ${b} each round. x is the number of rounds.`, 0, [5, 9, 10], [2, 3, 4]],
]

const S1304 = skill('ma.s13.04', 'Telling whether something grows by adding or by multiplying.',
  'Take equal steps in x. If y goes up by the same amount each time, it’s linear. If y is multiplied by the same number each time, it’s exponential. Subtract neighbors to test for the first. Divide neighbors to test for the second. In the end, an amount that’s multiplied by more than 1 each step passes any line.', [
    {
      kind: 'next number', at: [6, 3, 0],
      make(r, tier) { const v = pattern(r, tier), at = tier === 1 ? 4 : r.pick([2, 3]), ys = [0, 1, 2, 3, 4].map((x) => value(v.line, v.a, v.b, x)); return { q: 'This table is linear or exponential. What number belongs in place of the ?', v: { ...v, at }, num: ys[at], fig: table([0, 1, 2, 3, 4], ys.map((y, i) => (i === at ? '?' : y))) } },
      steps(v) {
        const y = (x: number) => value(v.line, v.a, v.b, x), was = y(v.at - 1), now = y(v.at)
        const how = v.line ? `The first step ${v.b > 0 ? 'adds' : 'takes away'} ${Math.abs(v.b)}${v.at === 2 ? `, and so does the last` : `, and so does the next`}. So it’s linear.` : `The first step goes from ${v.a} to ${v.a * v.b}. ${v.at === 2 ? `The last goes from ${S(y(3))} to ${S(y(4))}` : `The next goes from ${v.a * v.b} to ${v.a * v.b * v.b}`}. The amounts differ, but both multiply by ${v.b}. So it’s exponential.`
        return [how, v.line ? `One more step from ${N(was)}: ${N(was)} ${v.b < 0 ? '−' : '+'} ${Math.abs(v.b)} = ${N(now)}` : `One more step from ${S(was)}: ${S(was)} × ${v.b} = ${S(now)}`]
      },
      slips(v) { const y = (x: number) => value(v.line, v.a, v.b, x), was = y(v.at - 1); return v.line ? [[was - v.b, `Check which way it goes: each step ${v.b > 0 ? 'adds' : 'takes away'}.`], [frac(was * y(1), y(0)), 'That multiplies. Each step here adds the same amount.'], [was, 'That’s the number before it. Take one more step.']] : [[2 * was - (v.at > 1 ? y(v.at - 2) : 0), 'That adds the last difference again. Here the differences grow: each step multiplies.'], [was + v.a * v.b - v.a, 'That adds. Each step here multiplies by the same number.']] },
    },
    {
      kind: 'which kind', at: [4, 0, 0],
      make(r) {
        const kind = r.int(0, 2), ys = until(() => { if (kind < 2) { const v = pattern(r, 1); const out = [0, 1, 2, 3].map((x) => value(v.line, v.a, v.b, x)); return v.line === 1 - kind && !out.includes(0) ? out : null } const c = r.int(1, 20), d = r.int(1, 4), up = r.int(1, 4), out = [0, 1, 2, 3].map((x) => c + d * x + up * x * x); return out[1] / out[0] !== out[2] / out[1] ? out : null })
        const names = ['Linear', 'Exponential', 'Neither', 'Both'], why = ['Each step adds the same amount.', 'Each step multiplies by the same number.', 'The steps don’t add the same amount, and they don’t multiply by the same number.'][kind]
        return { q: 'What kind of function could this table come from?', v: { type: kind, ys: ys.map(String) } as unknown as Vals, fig: table([0, 1, 2, 3], ys), right: { text: names[kind], why }, wrong: texts([0, 1, 2, 3].filter((i) => i !== kind).map((i) => [names[i], why])) }
      },
      steps(_, p) { const ys = (p.params.ys as string[]).map(Number), d = [1, 2, 3].map((i) => ys[i] - ys[i - 1]), q = [1, 2, 3].map((i) => frac(ys[i], ys[i - 1])); return [`Subtract neighbors: ${words(d.map((x) => S(x)))}.`, `Divide neighbors: ${words(q.map((x) => N(x)))}.`, `${d.every((x) => x === d[0]) ? 'The differences are all the same' : q.every((x) => N(x) === N(q[0])) ? 'The quotients are all the same' : 'Neither list is all the same'}, so the answer is ${choice(p)}`] },
    },
    {
      kind: 'its rule', at: [0, 6, 0], apart: /is there once/,
      make(r) { const v = pattern(r, 2); return { q: 'This table is linear or exponential. What expression in x gives y?', v, text: law(v.line, v.a, v.b), form: 'any', letters: 'x', fig: table([0, 1, 2, 3], [0, 1, 2, 3].map((x) => value(v.line, v.a, v.b, x))) } },
      steps: (v) => [...tell(v), v.line ? `It starts at ${N(v.a)} and ${v.b > 0 ? 'adds' : 'takes away'} ${Math.abs(v.b)} x times: ${m(law(1, v.a, v.b))}` : `It starts at ${v.a} and is multiplied by ${v.b} x times: ${m(law(0, v.a, v.b))}`],
      slips: (v) => (v.line ? [[law(1, v.b, v.a), 'Those are swapped. The start stands alone, and what repeats goes with x.'], [law(1, -v.a, v.b), 'Check the start: it’s y where x is 0.'], [law(1, v.a, -v.b), 'Check whether y goes up or down.']] : [[law(1, v.a, v.a * v.b - v.a), 'That adds the first difference every time. The table fits it for one step only.'], [law(0, v.b, v.a), 'Those are swapped. The start is in front, and what repeats has the exponent.'], [`${v.a * v.b}^x`, `The ${v.a} is there once. Only the ${v.b} repeats.`]]),
    },
    {
      kind: 'wider steps', at: [0, 0, 4], apart: true,
      make(r) { const [a, b, gap] = until(() => { const b = r.pick([2, 3, 4, 5]), gap = r.int(2, 3), a = r.int(1, 6); return a !== b && a * b ** (2 * gap) <= 5000 ? [a, b, gap] : null }), xs = [0, gap, 2 * gap]; return { q: 'This table comes from an exponential function. What expression in x gives y?', v: { a, b, gap }, text: grow(a, `${b}`), form: 'any', letters: 'x', fig: table(xs, xs.map((x) => a * b ** x)) } },
      steps: (v) => [`x goes up by ${v.gap} at a time, and y is multiplied by ${v.b ** v.gap} each time.`, `So ${v.gap} steps of 1 multiply by ${v.b ** v.gap}. ${m(`${v.b}^${v.gap} = ${v.b ** v.gap}`)}, so each step of 1 multiplies by ${v.b}.`, `It starts at ${v.a}: ${m(grow(v.a, `${v.b}`))}`],
      slips: (v) => [[grow(v.a, `${v.b ** v.gap}`), `That’s what a step of ${v.gap} does. Find what a step of 1 does.`], ...(v.b ** v.gap % v.gap === 0 ? [[grow(v.a, `${v.b ** v.gap / v.gap}`), 'Dividing is for steps that add. These multiply, so take a root.'] as Wrong] : [])],
    },
    {
      kind: 'from words', at: [3, 0, 3], told: true,
      make(r) { const i = r.int(0, CASES.length - 1), [text, line, [lo, hi, by], bs] = CASES[i], [a, b] = until(() => { const a = r.int(lo, hi) * by, b = r.pick(bs); return a !== b ? [a, b] : null }), rules = [`${a} + ${b}x`, `${b} + ${a}x`, `${a}(${b})^x`, `${b}(${a})^x`], right = line ? 0 : 2, why = ['This one adds the same amount every time.', 'This one swaps the start and what repeats.', 'This one multiplies by the same number every time.', 'This one swaps the start and what repeats.']; return { q: `${text(a, b)} Which rule gives the amount?`, v: { i, a, b, line }, right: { text: m(rules[right]), why: line ? 'The same amount is added each time.' : 'It’s multiplied by the same number each time.' }, wrong: texts([0, 1, 2, 3].filter((j) => j !== right).map((j) => [m(rules[j]), j === 2 - right ? `${why[j]} Here ${line ? 'an amount is added' : 'it’s multiplied'}.` : why[j]])) } },
      steps: (v, p) => [v.line ? `Each step adds ${v.b}, so ${v.b} goes with x.` : `Each step multiplies by ${v.b}, so ${v.b} gets the exponent x.`, `The start, ${v.a}, is there once.`, `That’s ${choice(p)}`],
    },
    {
      kind: 'who wins', at: [0, 0, 5],
      make(r) {
        const [m0, c, a, b, x] = until(() => { const m0 = r.int(2, 30) * 10, c = r.int(0, 20) * 10, a = r.int(1, 5), b = r.pick([2, 2, 3]), first = Array.from({ length: 20 }, (_, i) => i).filter((x) => a * b ** x > m0 * x + c), x = first[0]; return x >= 4 && x <= 12 && a * b ** x < 40000 && first.length === 20 - x ? [m0, c, a, b, x] : null })
        return { q: `What is the first whole number x where ${m(grow(a, `${b}`))} is more than ${m(`${m0}x${and(c)}`)}?`, v: { m: m0, c, a, b, x }, num: x }
      },
      steps(v) { const e = (x: number) => v.a * v.b ** x, l = (x: number) => v.m * x + v.c; return [`The line starts ahead, but the other one keeps multiplying by ${v.b}. So try whole numbers.`, `Where x is ${v.x - 1}, the power gives ${S(e(v.x - 1))} and the line gives ${S(l(v.x - 1))}. It’s still behind${e(v.x - 1) === l(v.x - 1) ? ', or level' : ''}.`, `Where x is ${v.x}, it’s ${S(e(v.x))} against ${S(l(v.x))}. So the first is ${v.x}`] },
      slips: (v) => [[v.x - 1, 'It isn’t ahead yet there. One more step.'], [v.x + 1, 'It’s already ahead one step sooner.']],
    },
  ])

export const GROWTH_MAKERS: Readonly<Record<string, FullMaker>> = { 'ma.s13.01': S1301, 'ma.s13.03': S1303, 'ma.s13.04': S1304 }
