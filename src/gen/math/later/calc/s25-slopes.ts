// Strand 25: slopes. Two points sliding together, the power rule, the line that
// touches a graph, and what a slope says about where a graph rises and falls.

import type { Plot } from '../../../../diagram/types.ts'
import { picture, TALL } from '../../../../diagram/draw.ts'
import { scaled } from '../../build.ts'
import {
  and, at, choice, eq, fac, factored, fn, frac, fromRoots, keep, lim, m, N, neg, numbered, nums, nz, plane, poly, roomy, RULE, signed, skill, slopeOf, smooth, sum, texts, three, until, V, value, worked, wrongs, xIs,
  type At, type Frac, type FullMaker, type Grid, type P, type R, type Wrong,
} from './kit.ts'

const Q = 'f\'(x)', DQ = '(f(x + h) − f(x))/h'
const slopeAt = (a: number | string): string => m(`f'(${typeof a === 'number' ? N(a) : a})`)
const list = (xs: readonly number[]): string => [...xs].sort((a, b) => a - b).map((x) => N(x)).join(', ')

// ---------- 25.05 The difference quotient ----------

/** What a slope says about a thing, and what it's often taken to say. */
const MEANS: readonly { say: string; name: string; unit: string; time: string; up: string; down: string; was: string }[] = [
  { say: 'A tank holds V(t) liters of water after t minutes.', name: 'V', unit: 'liters', time: 'minute', up: 'the tank is gaining', down: 'the tank is losing', was: 'the tank holds' },
  { say: 'A drone is h(t) meters up after t seconds.', name: 'h', unit: 'meters', time: 'second', up: 'the drone is climbing', down: 'the drone is dropping', was: 'the drone is up' },
  { say: 'A video has N(t) thousand views after t days.', name: 'N', unit: 'thousand views', time: 'day', up: 'the video is gaining', down: '', was: 'the video has' },
  { say: 'An oven is T(t) degrees after t minutes.', name: 'T', unit: 'degrees', time: 'minute', up: 'the oven is warming by', down: 'the oven is cooling by', was: 'the oven is at' },
  { say: 'A battery is at P(t) percent after t hours.', name: 'P', unit: 'percent', time: 'hour', up: 'the battery is gaining', down: 'the battery is losing', was: 'the battery is at' },
  { say: 'A runner has gone s(t) meters after t seconds.', name: 's', unit: 'meters', time: 'second', up: 'the runner is covering', down: '', was: 'the runner has gone' },
]
const a_ = (time: string) => `${time === 'hour' ? 'an' : 'a'} ${time}`
const quad = (r: R): number[] => [r.pick([1, 1, 1, 2, 2, 3, -1, -2, 4]), signed(r, 0, 9), signed(r, 0, 9)]
/** "x^2 + 2xh + h^2 + 3x + 3h − 1": a quadratic with x + h put in, multiplied out. */
const spread = ([a, b, c]: P): string => sum([[a, 'x^2'], [2 * a, 'xh'], [a, 'h^2'], [b, 'x'], [b, 'h'], [c, '']])
/** The same before anything is multiplied out: "2(x + h)^2 + 3(x + h) − 1". */
const shifted = ([a, b, c]: P, x: string): string => sum([[a, `(${x} + h)^2`], [b, `(${x} + h)`], [c, '']])
const S2505 = skill('ma.s25.05', 'Finding how steep a graph is right at one point.',
  'Take two points on a graph, h apart. The slope between them is `(f(x + h) − f(x))/h`. Now slide the second point closer, so that h goes to 0. The slope settles on one number. That’s how steep the graph is right at x. It’s called the derivative, `f\'(x)`.', [
    {
      kind: 'closing in', at: [5, 0, 0], apart: true,
      make(r) { const c = r.int(1, 9), L = signed(r, 1, 12, 0.35), a = nz(r, 1, 5, 0.4), hs = [100, 10, 1]; return { q: `s is the slope from ${xIs(c)} to ${m(`x = ${c} + h`)}. What whole number does ${slopeAt(c)} look like?`, v: { c, L, a }, fig: { kind: 'table', rows: [{ name: 'h', cells: ['1', '0.1', '0.01'] }, { name: 's', cells: hs.map((h) => decimal(100 * L + a * h)) }] }, num: L } },
      steps: (v) => ['As h gets smaller, the two points slide together.', `The slopes go ${[100, 10, 1].map((h) => decimal(100 * v.L + v.a * h)).join(', ')}.`, `They’re closing in on one number, ${N(v.L)}`],
      slips: (v): Wrong[] => [[v.L + v.a, 'That’s the slope with the points 1 apart. They keep getting closer.'], [scaled(100 * v.L + v.a, 2), 'That’s the last slope in the table. It’s still moving, so say where it’s heading.'], [v.c, 'That’s the x. The question asks for the slope there.'], [0, 'It’s h that goes to 0, not the slope.']],
    },
    {
      kind: 'one slope between two', at: [5, 0, 0], apart: true,
      make: (r) => until(() => { const [a, b, c] = quad(r), x = r.int(0, 5), h = r.int(1, 4), p = [a, b, c]; return at(p, x + h) === at(p, x) ? null : { q: `Work out ${m(DQ)} for ${fn('f', p)}, when ${xIs(x)} and ${m(`h = ${h}`)}. What do you get?`, v: { a, b, c, x, h }, num: a * (2 * x + h) + b } }),
      steps: (v) => { const p = [v.a, v.b, v.c], [u, w] = [at(p, v.x + v.h), at(p, v.x)]; return [`${m('x + h')} is ${v.x + v.h}. There, f is ${m(value(p, v.x + v.h))}.`, `At ${v.x}, f is ${m(value(p, v.x))}.`, `f changes by ${m(`${N(u)} − ${neg(w)} = ${N(u - w)}`)}.`, `Divide by h: ${m(`${N(u - w)}/${v.h}${v.h === 1 || (u - w) % v.h === 0 ? ` = ${N((u - w) / v.h)}` : ''}`)}`] },
      slips: (v): Wrong[] => { const p = [v.a, v.b, v.c], [u, w] = [at(p, v.x + v.h), at(p, v.x)]; return [[u - w, 'That’s only how much f changes. Divide it by h.'], [frac(w - u, v.h), 'Take the later value minus the earlier one.'], [frac(u, v.h), `Take away ${m(`f(${v.x})`)} first.`], [frac(at(p, v.h), v.h), `The second point is at ${m('x + h')}, not at h.`]] },
    },
    {
      kind: 'simplify it', at: [0, 5, 0], apart: true,
      make(r) { const p = until(() => { const p = quad(r); return p[1] || p[2] ? p : null }); return { q: `Simplify ${m(DQ)}, where ${fn('f', p)}.`, v: { a: p[0], b: p[1], c: p[2] }, text: sum([[2 * p[0], 'x'], [p[0], 'h'], [p[1], '']]), form: 'simplest', letters: 'xh' } },
      steps(v) { const p = [v.a, v.b, v.c], top = sum([[2 * v.a, 'xh'], [v.a, 'h^2'], [v.b, 'h']]); return [`Put ${m('x + h')} in for x: ${m(shifted(p, 'x'))}.`, `The square is ${eq('(x + h)^2', 'x^2 + 2xh + h^2')}.`, `So it all comes to ${m(spread(p))}.`, `Take away ${m(poly(p))}. Everything with no h in it goes, and ${m(top)} is left.`, `Divide each part by h: ${m(sum([[2 * v.a, 'x'], [v.a, 'h'], [v.b, '']]))}`] },
      slips: (v): Wrong[] => wrongs([sum([[v.a, 'h'], [v.b, '']]), `The square of ${m('x + h')} is ${m('x^2 + 2xh + h^2')}. The middle part is missing.`], [sum([[2 * v.a, 'x'], [v.b, '']]), 'That’s after h goes to 0. Here h is still there.'], [sum([[2 * v.a, 'xh'], [v.a, 'h^2'], [v.b, 'h']]), 'Now divide by h.'], !!v.b && [sum([[2 * v.a, 'x'], [v.a, 'h']]), `The ${m(poly([v.b, 0]))} changes too. It adds ${N(v.b)} to the slope.`]),
    },
    {
      kind: 'let h go to 0', at: [0, 5, 0], apart: true,
      make(r) { const [p, c] = until(() => { const p = quad(r), c = r.int(1, 6); return p[1] || p[2] ? [p, c] : null }); return { q: `${fn('f', p)}. What is ${m(lim(0, `(f(${N(c)} + h) − f(${N(c)}))/h`, undefined, 'h'))}?`, v: { a: p[0], b: p[1], c: p[2], x: c }, num: 2 * p[0] * c + p[1] } },
      steps(v) { const { a, b, c, x } = v, L = 2 * a * x + b, y = at([a, b, c], x), square = `${x * x} + ${2 * x}h + h^2`, rest = sum([[b * x, ''], [b, 'h'], [c, '']]), whole = a === 1 ? square : `${a === -1 ? '−' : N(a)}(${square})`; return [`Put ${m(`${N(x)} + h`)} in for x: ${m(shifted([a, b, c], N(x)))}.`, `Multiply out: ${m(rest === '0' ? whole : `${whole} ${rest.startsWith('−') ? '−' : '+'} ${rest.replace(/^−/, '')}`)}.`, `Put the like parts together: ${m(sum([[y, ''], [L, 'h'], [a, 'h^2']]))}.`, `Take away ${m(`f(${N(x)}) = ${N(y)}`)}, and ${m(sum([[L, 'h'], [a, 'h^2']]))} is left.`, `Divide by h: ${m(sum([[L, ''], [a, 'h']]))}.`, `Let h go to 0, and only the first part is left: ${N(L)}`] },
      slips: ({ a, b, c, x }): Wrong[] => [[at([a, b, c], x), `That’s ${m(`f(${N(x)})`)}, the height. The question asks how steep it is there.`], [a * x + b, `Squaring gives the middle part twice, so there’s ${m(`2(${N(x)})h`)}.`], [2 * a * x + b + a, 'That has h at 1. Let it go to 0.'], ...(b ? [[2 * a * x, `The ${m(poly([b, 0]))} has a slope too: ${N(b)}.`] as Wrong] : []), [0, 'The top goes to 0, but so does the bottom.']],
    },
    {
      kind: 'from scratch', at: [0, 0, 5], apart: true,
      make: (r) => until(() => {
        const what = r.pick([0, 0, 1, 1, 2]), k = nz(r, 1, 9, 0.3), b = signed(r, 0, 9)
        const [rule, text] = what === 0 ? [`${k < 0 ? '−' : ''}${Math.abs(k)}/x${and(b)}`, `${k > 0 ? '−' : ''}${Math.abs(k)}/x^2`] : what === 1 ? [sum([[k, 'x^3'], [b, 'x']]), sum([[3 * k, 'x^2'], [b, '']])] : [`${k === 1 ? '' : k === -1 ? '−' : N(k)}√x${and(b)}`, `${k < 0 ? '−' : ''}${Math.abs(k)}/(2√x)`]
        return { q: `${m(`f(x) = ${rule}`)}. What is ${m(Q)}, the limit of ${m(DQ)} as h goes to 0?`, v: { what, k, b }, ...RULE(what === 2 && k % 2 === 0 ? `${N(k / 2)}/√x` : text) }
      }),
      steps(v) {
        const { what, k, b } = v, K = k === 1 ? '' : k === -1 ? '−' : N(k), extra = b && what !== 1 ? [`The ${N(b)} is in both values, so it goes when you subtract.`] : []
        if (what === 0) return [...extra, `Put both fractions over ${m('x(x + h)')}. The tops give ${eq(sum([[k, 'x'], [-k, '(x + h)']]), sum([[-k, 'h']]))}.`, `So the difference is this: ${eq(`${N(k)}/(x + h) − ${neg(k)}/x`, `${N(-k)}h/(x(x + h))`.replace('−1h', '−h').replace(/^1h/, 'h').replace(/^(\S+h)\//, '($1)/'))}.`, `Divide by h: ${m(`${N(-k)}/(x(x + h))`)}.`, `Let h go to 0: ${m(`${N(-k)}/x^2`)}`]
        if (what === 1) return [`Multiply out: ${eq('(x + h)^3', 'x^3 + 3x^2h + 3xh^2 + h^3')}.`, `So ${m('f(x + h)')} is ${m(sum([[k, 'x^3'], [3 * k, 'x^2h'], [3 * k, 'xh^2'], [k, 'h^3'], [b, 'x'], [b, 'h']]))}.`, `Take away ${m('f(x)')}. That leaves ${m(sum([[3 * k, 'x^2h'], [3 * k, 'xh^2'], [k, 'h^3'], [b, 'h']]))}.`, `Divide by h: ${m(sum([[3 * k, 'x^2'], [3 * k, 'xh'], [k, 'h^2'], [b, '']]))}.`, `Let h go to 0: ${m(sum([[3 * k, 'x^2'], [b, '']]))}`]
        return [...extra, `The top is ${m(`${K}√(x + h) − ${neg(k) === '1' ? '' : neg(k)}√x`.replace('− (−1)√x', '+ √x').replace(/− \(−(\d+)\)√x/, '+ $1√x'))}. Multiply it and the bottom by ${m('√(x + h) + √x')}.`, `The roots go: ${eq('(√(x + h) − √x)(√(x + h) + √x)', '(x + h) − x', 'h')}.`, `That h cancels the one below. ${m(`${N(k)}/(√(x + h) + √x)`)} is left.`, `Let h go to 0: ${eq(`${N(k)}/(√x + √x)`, k % 2 ? `${N(k)}/(2√x)` : `${N(k / 2)}/√x`)}`]
      },
      slips: ({ what, k, b }): Wrong[] => (what === 0 ? [[`${N(k)}/x^2`, k > 0 ? 'Check the sign. As x grows, the bottom grows, so the fraction shrinks.' : `Check the sign. As x grows, ${m(`${N(k)}/x`)} climbs toward 0, so its slope is positive.`], [`${N(-k)}/x`, `There’s an x and an ${m('x + h')} on the bottom. With h gone, that’s ${m('x^2')}.`], [N(k), 'The x is on the bottom, so it isn’t a straight line.']] : what === 1 ? wrongs([sum([[k, 'x^2'], [b, '']]), `There are three parts with ${m('x^2h')} in the cube.`], [sum([[3 * k, 'x^2'], [b, 'x']]), `The slope of ${m(poly([b || 1, 0]))} is a plain number.`], [sum([[3 * k, 'x'], [b, '']]), `Check the power that’s left on the x.`]) : [[`${N(k)}/√x`, `With h gone, the two roots on the bottom make ${m('2√x')}.`], [`${N(k)}/2`, 'The roots stay on the bottom.'], [`(${N(k)}√x)/2`, 'The root ends up on the bottom.']]),
    },
    {
      kind: 'which line breaks', at: [0, 0, 4], told: true, same: (v) => ['breaks', v.a, v.b, v.c, v.bad],
      make: (r) => until(() => {
        const a = r.pick([1, 2, 3]), b = nz(r, 1, 7), c = nz(r, 1, 9), bad = r.pick([1, 1, 2, 3, 4]), p = [a, b, c], full = spread(p), top = sum([[2 * a, 'xh'], [a, 'h^2'], [b, 'h']]), cut = sum([[2 * a, 'x'], [a, 'h'], [b, '']])
        const l1 = bad === 1 ? sum([[a, 'x^2'], [a, 'h^2'], [b, 'x'], [b, 'h'], [c, '']]) : full, l2 = bad === 1 ? sum([[a, 'h^2'], [b, 'h']]) : bad === 2 ? sum([[2 * a, 'xh'], [a, 'h^2'], [b, 'h'], [2 * c, '']]) : top
        const l3 = bad === 1 ? sum([[a, 'h'], [b, '']]) : bad === 2 ? `${cut} + ${2 * c}/h`.replace('+ −', '− ') : bad === 3 ? sum([[2 * a, 'x'], [a, 'h^2'], [b, '']]) : cut, l4 = bad === 1 ? N(b) : bad === 4 ? sum([[2 * a, 'x'], [a + b, '']]) : bad === 2 ? '' : sum([[2 * a, 'x'], [b, '']])
        if (bad === 2 || (bad === 4 && a + b === 0)) return null
        return { q: numbered(`Someone finds ${m(Q)} from ${m(DQ)}, for ${fn('f', p)}.`, [`${m('f(x + h)')} comes to ${m(l1)}.`, `Take away ${m('f(x)')}, and ${m(l2)} is left.`, `Divide by h: ${m(l3)}.`, `Let h go to 0: ${m(l4)}.`]), v: { a, b, c, bad }, num: bad }
      }),
      steps(v) { const { a, b, c, bad } = v, p = [a, b, c]; return [...(bad === 1 ? [`Line 1 should be ${m(spread(p))}. The square of ${m('x + h')} has a middle part, ${m('2xh')}.`] : ['Line 1 is right. The square has its middle part.', 'Line 2 is right. Only the parts with an h in them are left.']), ...(bad === 3 ? [`In line 3, every part loses one h. So ${m(sum([[a, 'h^2']]))} turns into ${m(sum([[a, 'h']]))}, and it doesn’t stay as it was.`] : bad === 4 ? ['Line 3 is right. Every part has lost one h.', `In line 4, h goes to 0, not to 1. So the ${m(sum([[a, 'h']]))} is gone, and ${m(sum([[2 * a, 'x'], [b, '']]))} is left.`] : []), `So the first mistake is in line ${bad}`] },
      slips: (v): Wrong[] => [[1, 'Line 1 is right. Multiply it out and see.'], [2, v.bad === 1 ? 'Line 2 follows from line 1. The mistake is before it.' : 'Line 2 is right. Everything with no h in it goes.'], [3, v.bad === 1 ? 'Line 3 follows from the ones before. The mistake is earlier.' : 'Line 3 is right. Every part loses one h.'], [4, 'Line 4 follows from the one before. The mistake is earlier.']],
    },
    {
      kind: 'what it tells you', at: [0, 0, 4], told: true, same: (v) => ['means', v.i, v.t, v.k],
      make(r) {
        const i = r.int(0, MEANS.length - 1), x = MEANS[i], t = r.int(2, 12), k = r.int(2, 9), minus = !!x.down && r.bool(), verb = minus ? x.down : x.up, unit = `${k} ${x.unit}`
        return {
          q: `${x.say} In numbers, ${m(`${x.name}'(${t}) = ${N(minus ? -k : k)}`)}. What does that tell you?`, v: { i, t, k, minus: minus ? 1 : 0 },
          right: { text: `Right at ${x.time} ${t}, ${verb} ${unit} ${a_(x.time)}.`, why: `Right. A derivative is a speed of change, at one moment.` },
          wrong: texts([[`After ${t} ${x.time}s, ${x.was} ${unit}.`, `That would be ${x.name}(${t}), without the mark. The mark means how fast it’s changing.`], [`In its first ${t} ${x.time}s, ${verb.replace(' is ', ' has been ')} ${unit} ${a_(x.time)}.`, 'It’s about one moment. Nothing is said about the time before.'], [`Over the first ${t} ${x.time}s, there’s ${minus ? 'a loss' : 'a gain'} of ${unit} in all.`, 'It says how fast it’s changing at that moment, not how much it has changed.']]),
        }
      },
      steps: (v, p) => { const x = MEANS[v.i]; return [`The mark in ${m(`${x.name}'`)} means how fast ${x.name} is changing.`, `The ${v.t} says when: right at ${x.time} ${v.t}.`, `Its unit is ${x.unit} for each ${x.time}. ${v.minus ? 'The minus means that it’s going down.' : 'It’s positive, so it’s going up.'}`, `So: ${choice(p)}`] },
    },
  ])
/** So many hundredths. */
function decimal(n: number): string { const s = `${Math.abs(n)}`.padStart(3, '0'); return `${n < 0 ? '−' : ''}${`${s.slice(0, -2)}.${s.slice(-2)}`.replace(/\.?0+$/, '')}` }

// ---------- 25.06 The power rule ----------

const power = (c: number | Frac, n: number): string => sum([[c, n === 0 ? '' : n === 1 ? 'x' : `x^${n}`]])
/** "Bring the 5 down: 3 × 5 = 15. The new exponent is 4." */
const down = (c: number, n: number): string => (n === 0 ? `${m(N(c))} never changes, so it gives 0.` : n === 1 ? `${m(power(c, 1))} gives ${m(N(c))}.` : `${m(power(c, n))}: bring the ${n} down, and the exponent is one less. That gives ${m(power(c * n, n - 1))}.`)
const S2506 = skill('ma.s25.06', 'Finding the derivative of any power, in one step.',
  'Bring the exponent down in front. Then take 1 from the exponent. So `x^5` gives `5x^4`. A number in front stays and multiplies. Do a sum one term at a time. A plain number gives 0, since it never changes. Roots and fractions work too, once they’re written as powers.', [
    {
      kind: 'one power', at: [4, 0, 0], apart: true,
      make(r) { const c = r.pick([1, 1, nz(r, 2, 9), nz(r, 2, 9)]), n = r.int(2, 9); return { q: `What is the derivative of ${m(power(c, n))}?`, v: { c, n }, ...RULE(power(c * n, n - 1)) } },
      steps: ({ c, n }) => [`Bring the exponent, ${n}, down in front.${c === 1 ? '' : ` Times the ${N(c)} that’s there, that’s ${N(c * n)}.`}`, `The new exponent is one less: ${n - 1}.`, `Together: ${m(power(c * n, n - 1))}`],
      slips: ({ c, n }): Wrong[] => [[power(c * n, n), 'The exponent goes down by 1 as well.'], [power(c, n - 1), `The ${n} comes down in front and multiplies.`], [power(c + n, n - 1), 'The exponent multiplies the number in front. It isn’t added.'], [power(frac(c, n + 1), n + 1), 'That goes the other way, up a power.']],
    },
    {
      kind: 'a sum', at: [5, 0, 0], apart: true,
      make: (r) => until(() => { const n = r.int(2, 4), p = Array.from({ length: n + 1 }, (_, i) => (i ? signed(r, 0, 9) : nz(r, 1, 6, 0.3))); return p.filter((c) => c).length < 3 || !p.at(-1) ? null : { q: `${fn('f', p)}. What is ${m(Q)}?`, v: V({ p: keep(p) }), ...RULE(poly(slopeOf(p))) } }),
      steps(v) { const p = nums(v, 'p'), n = p.length - 1; return ['Take it one term at a time.', ...p.flatMap((c, i) => (c ? [down(c, n - i)] : [])), `Put them together: ${m(poly(slopeOf(p)))}`] },
      slips(v) { const p = nums(v, 'p'), n = p.length - 1, d = slopeOf(p); return [[poly([...d.slice(0, -1), d.at(-1)! + p.at(-1)!]), 'The plain number at the end never changes, so its slope is 0.'], [poly(p.slice(0, -1)), 'The exponents come down in front too.'], [poly([...d, 0]), 'Every exponent goes down by 1.'], ...(p[n - 1] ? [[poly([...d.slice(0, -1), 0]), `${m(power(p[n - 1], 1))} has a slope of ${N(p[n - 1])}, not 0.`] as Wrong] : [])] },
    },
    {
      kind: 'a power on the bottom', at: [0, 4, 2], apart: true,
      make(r) { const c = nz(r, 1, 9, 0.3), n = r.int(1, 5), a = signed(r, 0, 7), k = r.int(2, 3); return { q: `What is the derivative of ${m(`${a ? `${power(a, k)} ${c < 0 ? '−' : '+'} ` : c < 0 ? '−' : ''}${Math.abs(c)}/${n === 1 ? 'x' : `x^${n}`}`)}?`, v: { c, n, a, k }, ...RULE(`${a ? `${power(a * k, k - 1)} ${c > 0 ? '−' : '+'} ` : c > 0 ? '−' : ''}${Math.abs(c * n)}/x^${n + 1}`) } },
      steps: ({ c, n, a, k }) => [`Write it as a power: ${eq(`${N(c)}/${n === 1 ? 'x' : `x^${n}`}`, `${c === 1 ? '' : c === -1 ? '−' : N(c)}x^(−${n})`)}.`, `Bring the ${N(-n)} down: ${m(`${N(c)}(−${n}) = ${N(-c * n)}`)}. Then take 1 from the exponent: ${m(`−${n} − 1 = −${n + 1}`)}.`, ...(a ? [`The other term, ${m(power(a, k))}, gives ${m(power(a * k, k - 1))}.`] : []), `Write it with the power back below: ${m(`${a ? `${power(a * k, k - 1)} ${c > 0 ? '−' : '+'} ` : c > 0 ? '−' : ''}${Math.abs(c * n)}/x^${n + 1}`)}`],
      slips({ c, n, a, k }) { const front = a ? `${power(a * k, k - 1)} ` : '', join = (v: number, s: string) => `${a ? `${front}${v < 0 ? '−' : '+'} ` : v < 0 ? '−' : ''}${Math.abs(v)}${s}`; return [[join(c * n, `/x^${n + 1}`), 'The exponent is negative, so bringing it down changes the sign.'], ...(n > 1 ? [[join(-c * n, `/${n === 2 ? 'x' : `x^${n - 1}`}`), `Take 1 from ${N(-n)}. That’s ${N(-n - 1)}, so the power below gets bigger.`] as Wrong, [join(c, `/(${n === 2 ? '2x' : `${n}x^${n - 1}`})`), 'You can’t use the rule on the bottom alone. Write it as a negative power first.'] as Wrong] : [[join(c, ''), 'You can’t use the rule on the bottom alone. Write it as a negative power first.'] as Wrong])] },
    },
    {
      kind: 'a root', at: [0, 4, 2], apart: true,
      make(r) {
        const what = r.int(0, 2), c = nz(r, 1, 9, 0.25) * (what === 2 ? 3 : 1), b = signed(r, 0, 8), C = Math.abs(c) === 1 ? '' : `${Math.abs(c)}`, g = c < 0 ? '−' : ''
        // c√x, cx√x, or c times the cube root of x.
        const [rule, text] = what === 0 ? [`${g}${C}√x`, c % 2 ? `${g}${Math.abs(c)}/(2√x)` : `${g}${Math.abs(c) / 2}/√x`] : what === 1 ? [`${g}${C}x√x`, c % 2 ? `(${g}${3 * Math.abs(c)}√x)/2` : `${g}${(3 * Math.abs(c)) / 2}√x`] : [`${g}${C} cube root of (x)`.trim().replace('− ', '−'), `${g}${Math.abs(c) / 3}/(x^(2/3))`]
        return { q: `What is the derivative of ${m(`${rule}${b ? ` ${b < 0 ? '−' : '+'} ${Math.abs(b) === 1 ? '' : Math.abs(b)}x` : ''}`)}?`, v: { what, c, b }, ...RULE(`${text}${and(b)}`) }
      },
      steps({ what, c, b }) {
        const e = what === 0 ? '1/2' : what === 1 ? '3/2' : '1/3', less = what === 0 ? '−1/2' : what === 1 ? '1/2' : '−2/3', C = c === 1 ? '' : c === -1 ? '−' : N(c), k = what === 0 ? frac(c, 2) : what === 1 ? frac(3 * c, 2) : frac(c, 3), G = Math.abs(c)
        const done = what === 0 ? (c % 2 ? `${c < 0 ? '−' : ''}${G}/(2√x)` : `${N(c / 2)}/√x`) : what === 1 ? (c % 2 ? `(${N(3 * c)}√x)/2` : `${N((3 * c) / 2)}√x`) : `${N(c / 3)}/(x^(2/3))`
        return [`Write it as a power: ${eq(what === 0 ? `${C}√x` : what === 1 ? `${C}x√x` : `${C} cube root of (x)`.trim(), `${C}x^(${e})`)}.`, `Bring ${m(e)} down: ${eq(`${N(c)}(${e})`, N(k))}.`, `Take 1 from the exponent: ${eq(`${e} − 1`, less)}.`, ...(b ? [`${m(power(b, 1))} gives ${m(N(b))}.`] : []), `${what === 1 ? `${m(`x^(${less})`)} is a root again` : `A negative exponent goes below`}: ${m(`${done}${and(b)}`)}`]
      },
      slips({ what, c, b }) { const tail = and(b), n = N(c); return what === 0 ? [[`${n}/√x${tail}`, `The ${m('1/2')} comes down in front, so it’s half of that.`], [`(${n}√x)/2${tail}`, `The exponent goes from ${m('1/2')} to ${m('−1/2')}, so the root goes below.`]] : what === 1 ? [[`${N(frac(c, 2))}√x${tail}`.replace(/^(−?)(\d+\/\d+)√/, '$1($2)√'), `Put the powers together first: ${m('x√x')} is ${m('x^(3/2)')}.`], [`${n}/(2√x)${tail}`, `That’s for ${m('√x')} alone. There’s an x in front as well.`]] : [[`${n}/(x^(2/3))${tail}`, `The ${m('1/3')} comes down in front.`], [`${n}/(2√x)${tail}`, 'That’s for a square root. This is a cube root.']] },
    },
    {
      kind: 'how steep at one place', at: [0, 5, 0], apart: true,
      make: (r) => until(() => { const n = r.int(2, 4), p = Array.from({ length: n + 1 }, (_, i) => (i ? signed(r, 0, 9) : nz(r, 1, 4, 0.3))), c = nz(r, 1, n === 2 ? 6 : 3, 0.35), k = at(slopeOf(p), c); return p.filter((x) => x).length < 3 || Math.abs(k) > 200 ? null : { q: `${fn('f', p)}. What is ${slopeAt(c)}?`, v: V({ p: keep(p), c, k }), num: k } }),
      steps(v) { const p = nums(v, 'p'), d = slopeOf(p); return [`Find the derivative first: ${m(`${Q} = ${poly(d)}`)}.`, `Then put ${N(v.c)} in: ${m(value(d, v.c))}`] },
      slips(v): Wrong[] { const p = nums(v, 'p'), d = slopeOf(p); return [[at(p, v.c), `That’s ${m(`f(${N(v.c)})`)}, the height there. The mark asks for the slope.`], [at(d, -v.c), 'Check the sign of the number that goes in.'], [at([...d.slice(0, -1), d.at(-1)! + p.at(-1)!], v.c), 'The plain number at the end has a slope of 0.'], [0, 'Put the number in after you take the derivative. A number on its own has a slope of 0.']] },
    },
    {
      kind: 'multiply out first', at: [0, 0, 3], apart: true,
      make: (r) => until(() => { const a = nz(r, 1, 7), b = nz(r, 1, 7), k = r.int(1, 3), sq = r.bool(0.3), p = sq ? fromRoots([a, a], k) : [...fromRoots([a, b], k), ...(r.bool(0.4) ? [0] : [])]; if (!sq && (a === b || !p[1])) return null; const front = `${k === 1 ? '' : k}${!sq && p.length === 4 ? 'x' : ''}`; return { q: `What is the derivative of ${m(sq ? `${front}${fac(a)}^2` : `${front}${fac(a)}${fac(b)}`)}?`, v: V({ p: keep(p), sq: sq ? 1 : 0, a, b, k }), ...RULE(poly(slopeOf(p))) } }),
      steps(v) { const p = nums(v, 'p'); const front = `${v.k === 1 ? '' : v.k}${p.length === 4 ? 'x' : ''}`, two = v.sq ? [v.a, v.a] : [v.a, v.b]; return [...(front ? [`Multiply the parentheses first: ${eq(factored(1, two), poly(fromRoots(two)))}.`, `Times ${m(front)}: ${m(poly(p))}.`] : [`Multiply it out first: ${m(poly(p))}.`]), 'Now take it one term at a time, bringing each exponent down.', `That gives ${m(poly(slopeOf(p)))}`] },
      slips(v) { const p = nums(v, 'p'); return [[N(v.k), 'The derivative of a product isn’t the two derivatives multiplied. Multiply out first.'], [poly(p), 'That’s the rule multiplied out. Now take its derivative.'], ...(v.sq ? [[poly([v.k * 1, 0, v.k * v.a * v.a].map((c, i) => (i === 0 ? 2 * c : c)).slice(0, 2)), 'A square has a middle part too.'] as Wrong] : []), [poly([...slopeOf(p).slice(0, -1), 0]), 'The x term has a slope too.']] },
    },
    {
      kind: 'where it’s that steep', at: [0, 0, 4], apart: true,
      make: (r) => until(() => { const a = nz(r, 1, 5, 0.3), x = nz(r, 1, 6, 0.4), b = nz(r, 1, 12), c = signed(r, 0, 9), s = 2 * a * x + b; return s === 0 || s === x ? null : { q: `For what x is the slope of ${m(`y = ${poly([a, b, c])}`)} equal to ${N(s)}?`, v: { a, b, c, x, s }, num: x } }),
      steps: ({ a, b, s, x }) => [`The slope at x is the derivative: ${m(poly([2 * a, b]))}.`, `Set it equal to ${N(s)}: ${m(`${poly([2 * a, b])} = ${N(s)}`)}.`, `${b < 0 ? `Add ${-b} to` : `Take ${b} from`} both sides: ${m(`${power(2 * a, 1)} = ${N(s - b)}`)}.`, `Divide by ${N(2 * a)}: ${m(`x = ${N(x)}`)}`],
      slips: ({ a, b, c, s }): Wrong[] => [[2 * a * s + b, `That’s the slope where x is ${N(s)}. Here ${N(s)} is the slope.`], [frac(s + b, 2 * a), 'Check the sign when you move the plain number.'], [frac(s, 2 * a), `The ${m(power(b, 1))} has a slope too: ${N(b)}.`], [a * s * s + b * s + c, `That puts ${N(s)} in for x. It’s the slope.`]],
    },
    {
      kind: 'work back', at: [0, 0, 3], apart: true,
      make: (r) => until(() => { const n = r.int(2, 4), a = nz(r, 1, 6, 0.3), b = nz(r, 1, 9), x = r.int(1, n === 4 ? 2 : 3), s = a * n * x ** (n - 1) + b; return s === 0 ? null : { q: `${m(`f(x) = ax^${n}${b < 0 ? ' − ' : ' + '}${Math.abs(b) === 1 ? '' : Math.abs(b)}x`)}, and ${m(`f'(${x}) = ${N(s)}`)}. What is a?`, v: { a, n, b, x, s }, num: a } }),
      steps: ({ a, n, b, x, s }) => { const k = n * x ** (n - 1), A = `${k === 1 ? '' : k}a`; return [`Take the derivative, with a as a plain number: ${m(`${n}ax^${n - 1}${and(b)}`.replace('x^1', 'x'))}.`, `Put ${x} in for x: ${m(`${A}${and(b)}`)}. That has to be ${N(s)}.`, `So ${m(`${A} = ${N(s)}${and(-b)} = ${N(s - b)}`)}.`, `Divide by ${k}: ${m(`a = ${N(a)}`)}`] },
      slips: ({ n, b, x, s }): Wrong[] => [[frac(s - b * x, x ** n), `That uses ${m(`f(${x})`)}. The mark means the derivative.`], [frac(s - b, x ** (n - 1)), `The ${n} comes down in front, so divide by it as well.`], [frac(s, n * x ** (n - 1)), `The other term has a slope of ${N(b)}. Take that away first.`], [frac(s + b, n * x ** (n - 1)), 'Check the sign when you move the plain number.']],
    },
  ])

// ---------- 25.09 Tangent lines ----------

const line = (s: number | Frac, b: number | Frac): string => `y = ${sum([[s, 'x'], [b, '']])}`
const LINE = (s: number | Frac, b: number | Frac) => ({ text: line(s, b), form: 'line', letters: 'xy' }) as const
/** From a slope and a point to a line, one move at a time. */
const toLine = (k: number, c: number, y: number): string[] => [`Start from the slope: ${m(`y = ${k === 1 ? '' : k === -1 ? '−' : k === 0 ? '0' : N(k)}x + b`)}. It goes through ${m(`(${N(c)}, ${N(y)})`)}.`, `Put that point in: ${m(`${N(y)} = ${N(k * c)} + b`)}. So b is ${N(y - k * c)}.`, `That gives ${m(line(k, y - k * c))}`]
const S2509 = skill('ma.s25.09', 'Finding the straight line that a graph follows, close up.',
  'A tangent line touches a graph and goes the way it’s going there. So it needs two things. The point comes from the function, `f(a)`. The slope comes from the derivative, `f\'(a)`. Close to that point, the line and the graph are almost the same. So the line gives a quick estimate.', [
    {
      kind: 'from two numbers', at: [5, 0, 0], apart: true,
      make(r) { const c = nz(r, 1, 6, 0.35), y = signed(r, 0, 9, 0.35), k = nz(r, 1, 6, 0.4); return { q: `${m(`f(${N(c)}) = ${N(y)}`)} and ${m(`f'(${N(c)}) = ${N(k)}`)}. What is the equation of the tangent line at ${xIs(c)}?`, v: { c, y, k }, ...LINE(k, y - k * c) } },
      steps: ({ c, y, k }) => [`${m(`f(${N(c)}) = ${N(y)}`)} gives the point. ${m(`f'(${N(c)}) = ${N(k)}`)} gives the slope.`, ...toLine(k, c, y)],
      slips: ({ c, y, k }): Wrong[] => [[line(k, y), `That puts ${N(y)} at x = 0. It’s the height at x = ${N(c)}.`], [line(k, y + k * c), 'Check the sign when you find b.'], [line(y || 1, k - (y || 1) * c), 'Those are the wrong way round. The one with the mark is the slope.'], [line(k, c - k * y), `The point is ${m(`(${N(c)}, ${N(y)})`)}, with x first.`]],
    },
    {
      kind: 'read the slope', at: [4, 0, 0], tight: true,
      make: (r) => until(() => {
        const a = r.pick([1, -1, 1, -1, 2, -2]) / 2, h = r.int(-2, 2), k = r.int(-3, 3), c = h + r.pick([-2, -1, 1, 2]), s = 2 * a * (c - h), y = a * (c - h) ** 2 + k
        if (!Number.isInteger(y) || !Number.isInteger(s) || !s || Math.abs(y) > 4 || Math.abs(c) > 4) return null
        const p: Plot = { f: 'poly', top: [2 * a, -4 * a * h, 2 * a * h * h + 2 * k], over: 2 }, two = [-1, 1].map((d): At => [c + d, y + s * d])
        if (two.some((q) => q.some((x) => Math.abs(x) > 5))) return null
        return { q: `The straight line touches the graph of f at ${xIs(c)}. What is ${slopeAt(c)}?`, v: { c, s, y }, fig: plane({ plots: [p], lines: [{ a: two[0], b: two[1] }] }), num: s }
      }),
      steps: ({ c, s, y }) => [`${slopeAt(c)} is how steep the graph is at x = ${N(c)}. The line that touches it there is as steep.`, `Read the line. It goes through ${m(`(${N(c - 1)}, ${N(y - s)})`)} and ${m(`(${N(c)}, ${N(y)})`)}.`, `For 1 across, it goes ${s > 0 ? 'up' : 'down'} ${Math.abs(s)}. So the slope is ${N(s)}`],
      slips: ({ c, s, y }): Wrong[] => [[y, `That’s how high the graph is there, ${m(`f(${N(c)})`)}. The mark asks for the slope.`], [-s, `Check the sign. The line goes ${s > 0 ? 'up' : 'down'} to the right.`], [frac(1, s), 'That’s across over up. A slope is up over across.'], [c, 'That’s the x where they touch.']],
    },
    {
      kind: 'the whole thing', at: [0, 5, 0], apart: true,
      make: (r) => until(() => { const cube = r.bool(0.3), p = cube ? [r.pick([1, 1, 2]), 0, nz(r, 1, 9), signed(r, 0, 6)] : [nz(r, 1, 3, 0.35), nz(r, 1, 8), signed(r, 0, 9)], c = nz(r, 1, cube ? 2 : 4, 0.4), y = at(p, c), k = at(slopeOf(p), c); return !k || Math.abs(y) > 60 ? null : { q: `What is the equation of the line tangent to ${m(`y = ${poly(p)}`)} at ${xIs(c)}?`, v: V({ p: keep(p), c, y, k }), ...LINE(k, y - k * c) } }),
      steps(v) { const p = nums(v, 'p'); return [`The point: at x = ${N(v.c)}, y is ${m(value(p, v.c))}.`, `The slope: the derivative is ${m(poly(slopeOf(p)))}, and at ${N(v.c)} that’s ${N(v.k)}.`, ...toLine(v.k, v.c, v.y)] },
      slips(v): Wrong[] { const { c, y, k } = v, p = nums(v, 'p'); return [[line(k, y), `That puts ${N(y)} at x = 0. It’s the height at x = ${N(c)}.`], [line(k, y + k * c), 'Check the sign when you find b.'], [`y = ${poly(slopeOf(p))}`, `That’s the derivative at every x. Put ${N(c)} in, and it’s one slope.`], [line(k, p.at(-1)!), 'The line doesn’t cross the y-axis where the graph does.']] },
    },
    {
      kind: 'estimate with it', at: [0, 5, 0], apart: true,
      make(r) { const c = r.int(1, 30), y = r.int(2, 40), s = r.pick([-40, -25, -20, -15, -5, 5, 10, 15, 20, 25, 30, 40, 50, 60]), d = r.pick([-3, -2, -1, 1, 2, 3, 4]), est = 100 * y + s * d; return { q: `${m(`f(${c}) = ${y}`)} and ${m(`f'(${c}) = ${decimal(s * 10)}`)}. Use the tangent line to estimate ${m(`f(${decimal(100 * c + 10 * d)})`)}, as a decimal.`, v: { c, y, s, d }, num: scaled(est, 2) } },
      steps: ({ c, y, s, d }) => [`Close to x = ${c}, f changes about ${decimal(s * 10)} for each 1 across.`, `From ${c} to ${decimal(100 * c + 10 * d)} is ${decimal(10 * d)}.`, `So f changes by about ${decimal(s * 10)} × ${d < 0 ? `(${decimal(10 * d)})` : decimal(10 * d)} = ${decimal(s * d)}.`, `Add that on: ${y} + ${s * d < 0 ? `(${decimal(s * d)})` : decimal(s * d)} = ${decimal(100 * y + s * d)}`],
      slips: ({ c, y, s, d }): Wrong[] => [[scaled(100 * y - s * d, 2), 'Check the sign of the change.'], [scaled(10 * y + s, 1), `That’s for 1 across. Here it’s only ${decimal(10 * d)}.`], [y, 'The value isn’t the same there. It has moved a little.'], [scaled(1000 * y + s * (100 * c + 10 * d), 3), `Count from x = ${c}, not from 0.`]],
    },
    {
      kind: 'straight across it', at: [0, 0, 3], apart: true,
      make: (r) => until(() => { const p = [nz(r, 1, 2, 0.3), nz(r, 1, 7), signed(r, 0, 9)], c = nz(r, 1, 4, 0.4), y = at(p, c), k = at(slopeOf(p), c); return Math.abs(k) < 2 || Math.abs(y) > 30 || c % k ? null : { q: `What is the equation of the line at a right angle to ${m(`y = ${poly(p)}`)} at ${xIs(c)}?`, v: V({ p: keep(p), c, y, k }), ...LINE(frac(-1, k), frac(y * k + c, k)) } }),
      steps(v) { const p = nums(v, 'p'), s = frac(-1, v.k), b = frac(v.y * v.k + v.c, v.k); return [`The point: at x = ${N(v.c)}, y is ${m(value(p, v.c))}.`, `The derivative is ${m(poly(slopeOf(p)))}, so the graph’s slope there is ${N(v.k)}.`, `At a right angle, turn the slope upside down and change its sign: ${m(N(s))}.`, `Put the point in: ${m(`${N(v.y)} = ${N(frac(-v.c, v.k))} + b`)}. So b is ${N(b)}.`, `That gives ${m(line(s, b))}`] },
      slips(v): Wrong[] { const { c, y, k } = v; return [[line(k, y - k * c), 'That’s the tangent line. This one crosses it at a right angle.'], [line(-k, y + k * c), 'Turn the slope upside down as well.'], [line(frac(1, k), frac(y * k - c, k)), 'Change the sign of the slope as well.']] },
    },
    {
      kind: 'side by side with a line', at: [0, 0, 3], apart: true,
      make: (r) => until(() => { const a = nz(r, 1, 4, 0.3), b = nz(r, 1, 9), c = signed(r, 0, 9), x = nz(r, 1, 6, 0.4), k = 2 * a * x + b, q = nz(r, 1, 9); return !k || k === x ? null : { q: `For what x is the line tangent to ${m(`y = ${poly([a, b, c])}`)} parallel to ${m(line(k, q))}?`, v: { a, b, c, x, k, q }, num: x } }),
      steps: ({ a, b, k, x }) => [`Parallel lines have the same slope, so the tangent’s slope has to be ${N(k)}.`, `Its slope is the derivative: ${m(poly([2 * a, b]))}.`, `Set them equal: ${m(`${poly([2 * a, b])} = ${N(k)}`)}.`, `${b < 0 ? `Add ${-b} to` : `Take ${b} from`} both sides: ${m(`${power(2 * a, 1)} = ${N(k - b)}`)}.`, `Divide by ${N(2 * a)}: ${m(`x = ${N(x)}`)}`],
      slips: ({ a, b, k, q }): Wrong[] => [[frac(q - b, 2 * a), `That uses ${N(q)}, where the other line crosses the y-axis. Its slope is ${N(k)}.`], [frac(k + b, 2 * a), 'Check the sign when you move the plain number.'], [frac(k, 2 * a), `The ${m(power(b, 1))} has a slope too.`], [k, 'That’s the slope. The question asks for the x.']],
    },
    {
      kind: 'where it meets the axis', at: [0, 0, 3], apart: true,
      make: (r) => until(() => { const p = [nz(r, 1, 3, 0.25), signed(r, 0, 6), nz(r, 1, 20)], c = nz(r, 1, 6, 0.4), y = at(p, c), k = at(slopeOf(p), c); return !k || !y || y % k || Math.abs(c - y / k) > 30 ? null : { q: `The line tangent to ${m(`y = ${poly(p)}`)} at ${xIs(c)} crosses the x-axis. For what x?`, v: V({ p: keep(p), c, y, k }), num: c - y / k } }),
      steps(v) { const p = nums(v, 'p'); return [`The point: at x = ${N(v.c)}, y is ${m(value(p, v.c))}.`, `The derivative is ${m(poly(slopeOf(p)))}, so the slope there is ${N(v.k)}.`, `The line has to go from a height of ${N(v.y)} to 0. That’s a change of ${N(-v.y)}.`, `Divide by the slope: ${m(`${N(-v.y)}/${neg(v.k)} = ${N(-v.y / v.k)}`)} across.`, `From ${N(v.c)}, that gets to ${m(`${N(v.c)} + ${neg(-v.y / v.k)} = ${N(v.c - v.y / v.k)}`)}`] },
      slips(v): Wrong[] { const { c, y, k } = v; return [[c + y / k, 'Check which way the line goes.'], [-y / k, `That’s how far across from x = ${N(c)}. Start from there.`], [y - k * c, 'That’s where it crosses the y-axis.']] },
    },
  ])

// ---------- 25.10 Critical points, rising and falling ----------

/** A cubic with whole numbers and whole places where it's flat: its derivative is k(x − p)(x − q). */
function cubic(r: R, reach = 5): { p: number[]; a: number; b: number; k: number } {
  return until(() => { const a = r.int(-reach, reach - 1), b = r.int(a + 1, reach), k = r.pick([3, 3, 6, -3, -6, 1, -1].filter((x) => x % 3 === 0 || (a + b) % 2 === 0)), d = fromRoots([a, b], k), p = [d[0] / 3, d[1] / 2, d[2], signed(r, 0, 9)]; return p.every(Number.isInteger) && Math.abs(d[2]) <= 60 && (a + b !== 0 || r.bool(0.4)) ? { p, a, b, k } : null })
}
const between = (a: number, b: number): string => `${N(a)} < x < ${N(b)}`
const outside = (a: number, b: number): string => `x < ${N(a)} or x > ${N(b)}`
/** Whether a function with that derivative rises just after an x. */
const rises = (k: number, roots: readonly number[], x: number): boolean => roots.reduce((s, t) => s * Math.sign(x - t || 0), k) > 0
const S2510 = skill('ma.s25.10', 'Finding where a graph rises, falls and turns, without drawing it.',
  'Where `f\'` is positive, f rises. Where it’s negative, f falls. Where it’s 0, the graph is flat. If it goes from rising to falling there, that’s a top. From falling to rising, it’s a bottom. If it keeps going the same way, it’s neither. On a stretch with ends, check the ends too.', [
    {
      kind: 'where it’s flat', at: [5, 0, 0], apart: true,
      make(r) { if (r.bool(0.35)) { const [a, x, c] = [nz(r, 1, 5, 0.4), nz(r, 1, 8), signed(r, 0, 12)], p = [a, -2 * a * x, c]; return { q: `At which x is the graph of ${fn('f', p)} flat? List every one.`, v: V({ p: keep(p), at_: [`${x}`], k: 2 * a }), text: N(x), form: 'set' } } const { p, a, b, k } = cubic(r); return { q: `At which x is the graph of ${fn('f', p)} flat? List every one.`, v: V({ p: keep(p), at_: keep([a, b]), k }), text: list([a, b]), form: 'set' } },
      steps(v) { const p = nums(v, 'p'), at_ = nums(v, 'at_'), d = slopeOf(p); return ['Flat means that the slope is 0. So find the derivative, and see where it’s 0.', `The derivative is ${m(poly(d))}.`, ...(at_.length > 1 ? [`Factor it: ${eq(poly(d), factored(v.k, at_))}.`, `Each factor is 0 at one x: ${m(list(at_))}`] : [`That’s 0 when ${m(`${power(d[0], 1)}`)} is ${N(-d[1])}. So x is ${m(N(at_[0]))}`])] },
      slips(v) { const p = nums(v, 'p'), at_ = nums(v, 'at_'); return [[list(at_.map((x) => -x)), 'Check the signs. The factor has to be 0 there.'], ...(at_.length > 1 ? at_.map((x): Wrong => [N(x), 'There’s one more.']) : [[N(at(p, at_[0])), 'That’s how high the graph is there. The question asks for x.'] as Wrong]), ['0', 'Look for where the slope is 0, not where x is.']] },
    },
    {
      kind: 'read the graph', at: [4, 0, 0], tight: true,
      make: (r) => until(() => {
        const xs = [r.int(-3, -1), r.int(1, 3)], ys = [r.int(-3, 4), r.int(-4, 3)], up = ys[1] > ys[0], out = (x: number, y: number, way: number): At => [x + way * r.int(1, 2), y + (up ? 1 : -1) * (way < 0 ? 1 : -1) * r.int(1, 3)]
        if (Math.abs(ys[0] - ys[1]) < 2) return null
        const at_ = [out(xs[0], ys[0], -1), [xs[0], ys[0]] as At, [xs[1], ys[1]] as At, out(xs[1], ys[1], 1)]
        return at_.some((q) => q.some((x) => Math.abs(x) > 5)) ? null : { q: `This is the graph of f. Between which x is ${m(Q)} ${up ? 'positive' : 'negative'}, as an inequality?`, v: { a: xs[0], b: xs[1], u: ys[0], w: ys[1], up: up ? 1 : 0 }, fig: plane({ runs: [smooth(at_)] }), text: between(xs[0], xs[1]), form: 'between' }
      }),
      steps: (v) => [`${m(Q)} is the slope. It’s ${v.up ? 'positive where the graph rises' : 'negative where the graph falls'}, from left to right.`, `The graph turns at x = ${N(v.a)} and at x = ${N(v.b)}. It’s flat right there.`, `In between, it goes ${v.up ? 'up' : 'down'}: ${m(between(v.a, v.b))}`],
      slips: (v): Wrong[] => [[between(Math.min(v.u, v.w), Math.max(v.u, v.w)), 'Those are heights. The question asks for x.'], [outside(v.a, v.b), `There the graph goes ${v.up ? 'down' : 'up'}.`]],
    },
    {
      kind: 'where it falls', at: [0, 4, 0],
      make(r) { const { p, a, b, k } = cubic(r), fall = k > 0; return { q: `${fn('f', p)}. Between which x is it ${fall ? 'falling' : 'rising'}, as an inequality in x?`, v: V({ p: keep(p), a, b, k }), text: between(a, b), form: 'between' } },
      steps(v) { const p = nums(v, 'p'), { a, b, k } = v, mid = a + 1 < b ? (0 > a && 0 < b ? 0 : a + 1) : null, d = slopeOf(p); return [`The derivative is ${eq(poly(d), factored(k, [a, b]))}.`, `It’s 0 at ${N(a)} and at ${N(b)}. Only there can it change sign.`, mid === null ? `Try a big x: both factors are positive there, so the slope is ${k > 0 ? 'positive' : 'negative'}. It’s the other way between ${N(a)} and ${N(b)}.` : `Try an x in between, like ${N(mid)}. The slope there is ${N(at(d, mid))}, which is ${k > 0 ? 'negative' : 'positive'}.`, `So it’s ${k > 0 ? 'falling' : 'rising'} when ${m(between(a, b))}`] },
      slips: ({ a, b, k }): Wrong[] => [[outside(a, b), `There it’s ${k > 0 ? 'rising' : 'falling'}. Try an x and look at the slope’s sign.`], [between(-b, -a), 'Check the signs of the two places.'], [`x > ${N(b)}`, `There it’s ${k > 0 ? 'rising' : 'falling'}.`]],
    },
    {
      kind: 'a top or a bottom', at: [0, 5, 0], apart: true,
      make(r) { const { p, a, b, k } = cubic(r), top = r.bool(); return { q: `At what x does ${fn('f', p)} have a local ${top ? 'maximum' : 'minimum'}?`, v: V({ p: keep(p), a, b, k, top: top ? 1 : 0 }), num: top === k > 0 ? a : b } },
      steps(v) { const { a, b, k, top } = v, p = nums(v, 'p'), up = k > 0; return [`The derivative is ${eq(poly(slopeOf(p)), factored(k, [a, b]))}. So f is flat at ${N(a)} and at ${N(b)}.`, `Left of ${N(a)}, the slope is ${up ? 'positive' : 'negative'}. In between, it’s ${up ? 'negative' : 'positive'}. Right of ${N(b)}, it’s ${up ? 'positive' : 'negative'}.`, `So f goes ${up ? 'up, down, up' : 'down, up, down'}.`, `A local ${top ? 'maximum is a top, from up to down' : 'minimum is a bottom, from down to up'}. That’s at x = ${N(!!top === up ? a : b)}`] },
      slips(v): Wrong[] { const { a, b, k, top } = v, p = nums(v, 'p'), x = !!top === k > 0 ? a : b; return [[a + b - x, `That’s the ${top ? 'bottom' : 'top'}. Look at the slope’s sign on each side.`], [at(p, x), 'That’s how high it is there. The question asks for the x.'], [-x, 'Check the sign. The factor has to be 0 there.']] },
    },
    {
      kind: 'neither one', at: [0, 0, 4],
      make: (r) => until(() => { const [a, b] = [r.int(-6, 6), r.int(-6, 6)], k = r.pick([1, 1, 2, 3, -1, -2]); return a === b ? null : { q: `${m(`f'(x) = ${factored(k, [a, a, b])}`)}. At what x is f flat, with no top or bottom there?`, v: { a, b, k }, num: a } }),
      steps: ({ a, b, k }) => { const near_ = (x: number) => (rises(k, [a, a, b], x) ? 'rising' : 'falling'); return [`The slope is 0 at ${N(a)} and at ${N(b)}, so f is flat at both.`, `At ${N(b)}, the slope changes sign: f goes from ${near_(b - 0.1)} to ${near_(b + 0.1)}. That’s a ${rises(k, [a, a, b], b - 0.1) ? 'top' : 'bottom'}.`, `At ${N(a)}, the factor is squared, so it’s positive on both sides. f is ${near_(a - 0.1)} before and after.`, `So it’s flat with no top or bottom at x = ${N(a)}`] },
      slips: ({ a, b }): Wrong[] => [[b, 'There the slope does change sign, so f turns.'], [-a, 'Check the sign. The factor has to be 0 there.'], [0, 'Look for where the slope is 0.']],
    },
    {
      kind: 'the most on a stretch', at: [0, 0, 5], apart: true,
      make: (r) => until(() => {
        const { p, a, b } = cubic(r, 4), lo = r.int(-4, 3), hi = lo + r.int(2, 5), most = r.bool(), xs = [lo, hi, ...[a, b].filter((x) => x > lo && x < hi)], ys = xs.map((x) => at(p, x)), best = most ? Math.max(...ys) : Math.min(...ys)
        return xs.length < 3 || ys.filter((y) => y === best).length > 1 || Math.max(...ys.map(Math.abs)) > 150 ? null : { q: `What is the ${most ? 'greatest' : 'least'} value of ${fn('f', p)} from ${xIs(lo)} to ${xIs(hi)}?`, v: V({ p: keep(p), a, b, lo, hi, most: most ? 1 : 0, best }), num: best }
      }),
      steps(v) { const p = nums(v, 'p'), xs = [v.lo, ...[v.a, v.b].filter((x) => x > v.lo && x < v.hi), v.hi], outs = [v.a, v.b].filter((x) => x <= v.lo || x >= v.hi); return [`It can only be at an end, or where the slope is 0.`, `The slope is ${eq(poly(slopeOf(p)), factored(slopeOf(p)[0], [v.a, v.b].sort((x, y) => x - y)))}, so it’s 0 at ${N(v.a)} and ${N(v.b)}.${outs.length && !outs.includes(v.lo) && !outs.includes(v.hi) ? ` ${N(outs[0])} is outside the stretch.` : ''}`, ...xs.map((x) => { const w = worked(p, x), y = N(at(p, x)); return `At x = ${N(x)}, f is ${m(w === y ? y : `${w} = ${y}`)}.` }), `The ${v.most ? 'greatest' : 'least'} is ${N(v.best)}`] },
      slips(v): Wrong[] { const p = nums(v, 'p'), xs = [v.lo, v.a, v.b, v.hi], ys = xs.map((x) => at(p, x)); return [...xs.flatMap((x, i): Wrong[] => (ys[i] === v.best ? [[x, 'That’s where it is. The question asks for the value there.']] : [[ys[i], x < v.lo || x > v.hi ? `That’s at x = ${N(x)}, outside the stretch.` : `That’s f at x = ${N(x)}. Check the other places too.`]]))] },
    },
    {
      kind: 'from the slope’s graph', at: [0, 0, 4], tight: true,
      make: (r) => until(() => {
        const a = r.int(-4, 1), b = a + r.int(2, 4), k = r.pick([1, -1]), h = (a + b) / 2, top = r.bool()
        if (b > 4 || Math.abs((k * -((b - a) ** 2)) / 4) > 4.5) return null
        return { q: `This is the graph of ${m("f'")}, not of f. At what x does f have a local ${top ? 'maximum' : 'minimum'}?`, v: { a, b, k, h: 2 * h, top: top ? 1 : 0 }, fig: plane({ plots: [{ f: 'poly', top: fromRoots([a, b], k) }] }), num: top === k > 0 ? a : b }
      }),
      steps: ({ a, b, k, top }) => [`The graph shows the slope of f. It’s 0 at ${N(a)} and at ${N(b)}, so f is flat there.`, `At ${N(a)}, the slope goes from ${k > 0 ? 'above 0 to below' : 'below 0 to above'}. So f goes from ${k > 0 ? 'rising to falling' : 'falling to rising'}.`, `At ${N(b)}, it’s the other way round.`, `A local ${top ? 'maximum comes after rising and before falling' : 'minimum comes after falling and before rising'}: ${N(!!top === k > 0 ? a : b)}`],
      slips: ({ a, b, k, h, top }): Wrong[] => [[frac(h, 2), `There the slope itself has a ${k > 0 ? 'bottom' : 'top'}. f turns where the slope is 0.`], [!!top === k > 0 ? b : a, `There f has a ${top ? 'bottom' : 'top'}. Look at which way the slope’s sign changes.`]],
    },
    {
      kind: 'pick the slope’s graph', at: [0, 0, 4],
      make: (r) => until(() => {
        const a = r.pick([1, -1]) / r.pick([1, 2]), h = r.int(-2, 2), k = r.int(-3, 3), g = (s: number, x0: number): Grid => plane({ lines: [{ a: [x0, 0], b: [x0 + 1, s] }] }), s = 2 * a, right = g(s, h)
        const fig = plane({ curve: { a, h, k } })
        const wrong = three(right, [{ graph: g(-s, h), why: `That’s ${a > 0 ? 'positive on the left, where f falls' : 'negative on the left, where f rises'}.` }, ...(k === h ? [] : [{ graph: g(s, k), why: `That’s 0 at x = ${N(k)}. f is flat at x = ${N(h)}.` }]), { graph: g(s, h + (h > 0 ? -2 : 2)), why: `That’s 0 at x = ${N(h + (h > 0 ? -2 : 2))}. f is flat at x = ${N(h)}.` }, { graph: plane({ curve: { a: -a, h, k: -k } }), why: 'That’s f turned upside down. The slope of a curve like this is a straight line.' }])
        if (!wrong || picture(fig, TALL).crowded.length || ![right, ...wrong.map((x) => x.graph as Grid)].every(roomy)) return null
        return { q: `This is the graph of f. Which is the graph of ${m("f'")}?`, v: { h, k, up: a > 0 ? 1 : 0 }, fig, right: { graph: right, why: `Right. It’s 0 where f is flat, and ${a > 0 ? 'negative before that, then positive' : 'positive before that, then negative'}.` }, wrong }
      }),
      steps: ({ h, up }, p) => [`f is flat at x = ${N(h)}. So the slope is 0 there.`, `Before that, f ${up ? 'falls, so the slope is negative' : 'rises, so the slope is positive'}. After it, f ${up ? 'rises, so the slope is positive' : 'falls, so the slope is negative'}.`, `The one that does both is ${choice(p)}`],
    },
  ])

export const SLOPE_MAKERS: Readonly<Record<string, FullMaker>> = { 'ma.s25.05': S2505, 'ma.s25.06': S2506, 'ma.s25.09': S2509, 'ma.s25.10': S2510 }
