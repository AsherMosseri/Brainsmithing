// Strand 14, the rest: things that vary together or against each other,
// equations with roots in them, and the graphs of square and cube roots.

import { crossingsOf, piecesOf } from '../../../../diagram/plots.ts'
import { picture, smallWidth, TALL } from '../../../../diagram/draw.ts'
import { NO_SOLUTION } from '../../alg/expr.ts'
import { N, pt, skill, type FullMaker } from '../geo/kit.ts'
import { bin, distinct, either, facs, frac, fromRoots, gcd, listed, m, neg, nz, oneOf, plane, poly, sum, textOf, until, type Fault, type Frac, type Grid, type Plot, type R, type Vals, type Wrong } from './kit.ts'

// ---------- 14.07 Direct, inverse and joint variation ----------

/** How y goes with x: its words, and what's multiplied and stays the same. */
const HOW = {
  direct: ['directly as x', 'y = kx', 1], inverse: ['inversely as x', 'y = k/x', -1],
  square: ['directly as the square of x', 'y = kx^2', 2], 'inverse square': ['inversely as the square of x', 'y = k/x^2', -2],
} as const
type How = keyof typeof HOW
/** A number to a power that can be below 0, times a top. */
const by = (k: Frac | number, x: number, n: number): Frac => { const f = typeof k === 'number' ? frac(k) : k, p = BigInt(x) ** BigInt(Math.abs(n)); return n > 0 ? frac(f.p * p, f.q) : frac(f.p, f.q * p) }
const how = (v: Vals): How => textOf(v, 'h') as How
/** y at one x and at another, both whole, for a rule. Neither x is 1: y is k itself there, so nothing would be left to find. */
function values(r: R, h: How, most = 20): { k: Frac; x: number; y: number; X: number; Y: number } {
  return until(() => {
    const [x, X] = distinct(r, 2, () => r.int(2, most)), n = HOW[h][2], k = n > 0 ? frac(r.int(1, 12), r.pick([1, 1, 2, 3])) : frac(r.int(2, 40) * r.int(1, 6)), y = by(k, x, n), Y = by(k, X, n)
    return y.q === 1n && Y.q === 1n && y.p < 400n && Y.p < 400n && y.p !== BigInt(x) && !(n === 1 && k.q === 1n && k.p === 1n) ? { k, x, y: Number(y.p), X, Y: Number(Y.p) } : null
  })
}
const known = (v: Vals): Frac => by(frac(v.y), v.x, -HOW[how(v)][2])
const K = (v: Vals): string => { const n = HOW[how(v)][2], k = N(known(v)); return n === 1 ? `Divide to find k: ${m(`${v.y}/${v.x}${`${v.y}/${v.x}` === k ? '' : ` = ${k}`}`)}.` : n === -1 ? `Multiply to find k: ${v.y} × ${v.x} = ${k}.` : n === 2 ? `The square of ${v.x} is ${v.x * v.x}, so k is ${m(`${v.y}/${v.x * v.x}${`${v.y}/${v.x * v.x}` === k ? '' : ` = ${k}`}`)}.` : `The square of ${v.x} is ${v.x * v.x}, so k is ${v.y} × ${v.x * v.x} = ${k}.` }
const varySteps = (v: Vals, named = ['y', 'x']): string[] => {
  const n = HOW[how(v)][2], k = known(v), top = n === 1 || n === 2, X = Math.abs(n) === 2 ? v.X * v.X : v.X
  return [`${n === 1 ? `${named[0]} is always the same number times ${named[1]}` : n === -1 ? `${named[0]} times ${named[1]} always comes to the same number` : n === 2 ? `${named[0]} is always the same number times the square of ${named[1]}` : `${named[0]} times the square of ${named[1]} always comes to the same number`}. Call it k${named[0] === 'y' ? '' : `. With y for ${named[0]} and x for ${named[1]}, that’s`}${named[0] === 'y' ? ':' : ''} ${m(HOW[how(v)][1])}.`.replace(/^y/, 'Here y').replace(/^t/, 'T'), K(v), ...(Math.abs(n) === 2 ? [`Now the square of ${v.X} is ${X}.`] : []), top ? `Multiply by k: ${m(`${k.q === 1n ? N(k) : `(${N(k)})`} · ${X} = ${v.Y}`)}` : `Divide k by it: ${N(k)} ÷ ${X} = ${v.Y}`]
}
const varySlips = (v: Vals): Wrong[] => {
  const n = HOW[how(v)][2], at = (e: number) => by(by(frac(v.y), v.x, -e), v.X, e), out: Wrong[] = [[at(-n), n > 0 ? 'That’s for varying inversely. Directly means that k is multiplied, not divided.' : 'That’s for varying directly. Inversely means that k is divided, not multiplied.']]
  if (Math.abs(n) === 2) out.push([at(n / 2), 'It goes with the square of x, not with x itself.'])
  out.push([v.y + v.X - v.x, 'It isn’t adding: multiply or divide by the same number.'])
  return out
}
const LIFE: readonly (readonly [How, q: (x: number, y: number, X: number) => string, names: readonly [string, string], most: number])[] = [
  ['inverse', (x, y, X) => `How long a trip takes varies inversely as the speed. At ${x} miles per hour, it takes ${y} hours. How many hours does it take at ${X}?`, ['the time', 'the speed'], 60],
  ['direct', (x, y, X) => `How far a spring stretches varies directly as the load on it. A load of ${x} pounds stretches it ${y} centimeters. How many centimeters does ${X} pounds stretch it?`, ['the stretch', 'the load'], 20],
  ['inverse square', (x, y, X) => `How bright a lamp looks varies inversely as the square of how far away it is. At ${x} meters, a meter reads ${y}. What does it read at ${X} meters?`, ['the reading', 'the distance'], 12],
  ['square', (x, y, X) => `How far a dropped ball falls varies directly as the square of the time. In ${x} seconds, it falls ${y} feet. How many feet does it fall in ${X} seconds?`, ['the fall', 'the time'], 6],
  ['inverse', (x, y, X) => `How many days a wall takes varies inversely as the number of painters. With ${x}, it takes ${y} days. How many days does it take with ${X}?`, ['the time', 'the number of painters'], 12],
  ['square', (x, y, X) => `How much dough a pizza takes varies directly as the square of its width. One ${x} inches wide takes ${y} grams. How many grams does one ${X} inches wide take?`, ['the dough', 'the width'], 18],
  ['inverse', (x, y, X) => `How often a string vibrates varies inversely as its length. At ${x} inches long, it vibrates ${y} times a second. How many times a second is that at ${X} inches?`, ['the count', 'the length'], 36],
]
const KINDS: readonly Fault[] = [
  { text: 'y varies directly as x', why: 'Then y divided by x would come out the same in every column.' },
  { text: 'y varies inversely as x', why: 'Then x times y would come out the same in every column.' },
  { text: 'y varies directly as the square of x', why: 'Then y divided by the square of x would come out the same in every column.' },
  { text: 'None of these', why: 'One of them does fit. Try dividing, multiplying and squares.' },
]
const Z = ['jointly as x and y', 'directly as x and inversely as y', 'directly as x and inversely as the square of y', 'directly as the square of x and inversely as y'] as const
/** The powers of x and y in each. */
const ZP = [[1, 1], [1, -1], [1, -2], [2, -1]] as const
const ZR = ['z = kxy', 'z = (kx)/y', 'z = (kx)/y^2', 'z = (kx^2)/y'] as const
const zAt = (k: Frac, i: number, x: number, y: number): Frac => by(by(k, x, ZP[i][0]), y, ZP[i][1])
const PUT = (i: number, x: number, y: number): Frac => zAt(frac(1), i, x, y)
const twoSteps = (v: Vals): string[] => {
  const one = PUT(v.i, v.x, v.y), two = PUT(v.i, v.X, v.Y), k = zAt(frac(v.z), v.i, 1, 1), found = frac(k.p * one.q, k.q * one.p)
  return [`Write it with one k: ${m(ZR[v.i])}.`, `Put the first numbers in. The part beside k comes to ${m(N(one))}, so k is ${m(`${v.z} ÷ ${one.q === 1n ? N(one) : `(${N(one)})`} = ${N(found)}`)}.`, `Now the new numbers: that part comes to ${m(N(two))}.`, `Multiply by k: ${m(`${found.q === 1n ? N(found) : `(${N(found)})`} · ${two.q === 1n ? N(two) : `(${N(two)})`} = ${v.Z}`)}`]
}
const twoSlips = (v: Vals): Wrong[] => { const as = (j: number) => { const k = PUT(j, v.x, v.y); return zAt(frac(BigInt(v.z) * k.q, k.p), j, v.X, v.Y) }; return [...[0, 1, 2, 3].filter((j) => j !== v.i).map((j): Wrong => [as(j), v.i === 0 ? 'Jointly means z goes up with both of them.' : j === 0 ? 'Inversely means that letter goes on the bottom.' : 'Check which letter is squared, and whether it’s on the top or the bottom.'])] }
const isOne = (f: Frac) => f.p === f.q
/** Two pairs of numbers and what z is at each. Beside k they never come to 1, or z would be k itself. */
const twoVals = (r: R, i: number) => until(() => { const x = r.int(1, 10), y = r.int(1, 10), X = r.int(1, 12), Y = r.int(1, 10), k = frac(r.int(1, 12), r.pick([1, 1, 2, 4])), z = zAt(k, i, x, y), Q = zAt(k, i, X, Y); return x !== X && y !== Y && x !== y && !isOne(PUT(i, x, y)) && !isOne(PUT(i, X, Y)) && z.q === 1n && Q.q === 1n && z.p < 200n && Q.p < 600n && z.p !== Q.p ? { x, y, X, Y, z: Number(z.p), Z: Number(Q.p), i } : null })
const TIMES = ['', '', 'doubled', 'tripled', 'made 4 times as big', 'made 5 times as big']
const S1407 = skill('ma.s14.07',
  'Working out how one amount changes with another.',
  'Directly means that doubling one doubles the other: `y = kx`, so y over x stays the same. Inversely means that doubling one halves the other: `y = k/x`, so x times y stays the same. Jointly means with both at once: `z = kxy`. Find k from the numbers you’re given. Then use it for the new ones.',
  [
    {
      kind: 'directly', at: [4, 0, 0], told: true,
      make(r) { const v = values(r, 'direct'); return { q: `Here y varies directly as x. When x is ${v.x}, y is ${v.y}. What is y when x is ${v.X}?`, v: { h: 'direct', x: v.x, y: v.y, X: v.X, Y: v.Y }, num: v.Y } },
      steps: (v) => varySteps(v), slips: varySlips,
    },
    {
      kind: 'inversely', at: [5, 0, 0], told: true,
      make(r) { const v = values(r, 'inverse', 30); return { q: `Here y varies inversely as x. When x is ${v.x}, y is ${v.y}. What is y when x is ${v.X}?`, v: { h: 'inverse', x: v.x, y: v.y, X: v.X, Y: v.Y }, num: v.Y } },
      steps: (v) => varySteps(v), slips: varySlips,
    },
    {
      kind: 'which kind', at: [3, 0, 0],
      make: (r) => until(() => {
        const e = r.int(0, 3), xs = distinct(r, 4, () => r.int(1, 12)).sort((a, b) => a - b), k = r.int(2, 12), c = r.int(1, 9)
        const ys = xs.map((x) => (e === 0 ? k * x : e === 1 ? (24 * k) / x : e === 2 ? k * x * x : k * x + c))
        return ys.every((y) => Number.isInteger(y) && y < 1000) && (e === 0 || e === 3 || xs[3] / xs[0] >= 3) ? { q: 'How does y go with x in this table?', v: { e, x: xs.map(String), y: ys.map(String) }, fig: { kind: 'table', rows: [{ name: 'x', cells: xs.map(String) }, { name: 'y', cells: ys.map(String) }] }, ...oneOf(KINDS, e, ['Every y is the same number times its x.', 'Every x times its y comes to the same number.', 'Every y is the same number times the square of its x.', 'Dividing, multiplying and squares all come out different from column to column.'][e]) } : null
      }),
      steps(v) {
        const xs = nums(v, 'x'), ys = nums(v, 'y')
        return v.e === 1 ? ['As x goes up, y goes down, so try multiplying.', `${xs[0]} × ${ys[0]} = ${xs[0] * ys[0]}, and ${xs[3]} × ${ys[3]} = ${xs[3] * ys[3]}. It’s the same in every column.`, `So ${KINDS[1].text}.`]
          : ['As x goes up, y goes up, so try dividing y by x.', v.e === 0 ? `${ys[0]} ÷ ${xs[0]} = ${ys[0] / xs[0]}, and ${ys[3]} ÷ ${xs[3]} = ${ys[3] / xs[3]}. It’s the same in every column.` : `${m(`${ys[0]}/${xs[0]}`)} and ${m(`${ys[3]}/${xs[3]}`)} aren’t the same.`, ...(v.e === 2 ? [`Try the squares: ${ys[0]} ÷ ${xs[0] ** 2} = ${ys[0] / xs[0] ** 2}, and ${ys[3]} ÷ ${xs[3] ** 2} = ${ys[3] / xs[3] ** 2}. That’s the same every time.`] : v.e === 3 ? ['Dividing by the squares comes out different too. It goes up by equal steps, but it doesn’t start from 0.'] : []), v.e === 3 ? `So it’s: ${KINDS[3].text}` : `So ${KINDS[v.e].text}.`]
      },
    },
    {
      kind: 'with a square', at: [0, 4, 0], told: true,
      make(r) { const h: How = r.bool() ? 'square' : 'inverse square', v = values(r, h, 12); return { q: `Here y varies ${HOW[h][0]}. When x is ${v.x}, y is ${v.y}. What is y when x is ${v.X}?`, v: { h, x: v.x, y: v.y, X: v.X, Y: v.Y }, num: v.Y } },
      steps: (v) => varySteps(v), slips: varySlips,
    },
    {
      kind: 'with two things', at: [0, 4, 0], told: true,
      make(r) { const v = twoVals(r, 0); return { q: `Here z varies jointly as x and y. When x is ${v.x} and y is ${v.y}, z is ${v.z}. What is z when x is ${v.X} and y is ${v.Y}?`, v, num: v.Z } },
      steps: twoSteps, slips: twoSlips,
    },
    {
      kind: 'out in the world', at: [0, 5, 0], told: true, same: (v) => ['life', v.i, v.x, v.y, v.X],
      make(r) {
        const i = r.int(0, LIFE.length - 1), [h, q, , most] = LIFE[i]
        const v = i === 0 ? speeds(r) : i === 1 ? springs(r) : i === 3 ? falls(r) : i === 5 ? pizzas(r) : i === 6 ? strings(r) : until(() => { const w = values(r, h, most); return Math.min(w.x, w.X, w.y, w.Y) > 1 && (i !== 4 || Math.max(w.y, w.Y) < 40) ? w : null })
        return { q: q(v.x, v.y, v.X), v: { h, i, x: v.x, y: v.y, X: v.X, Y: v.Y }, num: v.Y }
      },
      steps: (v) => varySteps(v, [...LIFE[v.i][2]]), slips: varySlips,
    },
    {
      kind: 'both ways at once', at: [0, 0, 6], told: true,
      make(r) { const i = r.int(1, 3), v = twoVals(r, i); return { q: `Here z varies ${Z[i]}. When x is ${v.x} and y is ${v.y}, z is ${v.z}. What is z when x is ${v.X} and y is ${v.Y}?`, v, num: v.Z } },
      steps: twoSteps, slips: twoSlips,
    },
    {
      kind: 'what it does', at: [0, 0, 5], told: true,
      make: (r) => until(() => { const i = r.int(0, 4), a = r.int(2, 5), b = r.int(2, 5), f = i === 0 ? frac(1, a) : i === 1 ? frac(1, a * a) : PUT(i - 1, a, b); return f.q > 1n ? { q: i < 2 ? `Here y varies ${i ? HOW['inverse square'][0] : HOW.inverse[0]}. Then x is ${TIMES[a]}. What is y multiplied by, as a fraction in lowest terms?` : `Here z varies ${Z[i - 1]}. Then x is ${TIMES[a]} and y is ${TIMES[b]}. What is z multiplied by, as a fraction in lowest terms?`, v: { i, a, b }, frac: f } : null }),
      steps: (v) => (v.i < 2 ? [`${v.i ? 'The square of x' : 'The x'} is on the bottom, so y gets smaller.`, ...(v.i ? [`x is multiplied by ${v.a}, so its square is multiplied by ${v.a} × ${v.a} = ${v.a * v.a}.`] : []), `So y is multiplied by ${m(`1/${v.i ? v.a * v.a : v.a}`)}`] : [`The top is multiplied by ${ZP[v.i - 1][0] === 2 ? `${v.a} × ${v.a} = ${v.a * v.a}` : v.a}.`, `The bottom is multiplied by ${ZP[v.i - 1][1] === -2 ? `${v.b} × ${v.b} = ${v.b * v.b}` : v.b}.`, `So z is multiplied by ${m(ratio(v.a ** ZP[v.i - 1][0], v.b ** -ZP[v.i - 1][1]))}`]),
      slips: (v): Wrong[] => (v.i < 2 ? [[v.i ? v.a * v.a : v.a, 'Inversely means y goes down when x goes up.'], [frac(1, v.i ? v.a : v.a * v.a), v.i ? 'It’s the square of x that counts.' : 'There’s no square in this one.']] : [[frac(v.b ** -ZP[v.i - 1][1], v.a ** ZP[v.i - 1][0]), 'That’s upside down: directly goes on top.'], [frac(v.a, v.b), 'One of them is squared.'], [v.a * v.b, 'Inversely means dividing.']]),
    },
  ])
/** "4/6 = 2/3", or "2/3" alone. */
function ratio(a: number, b: number): string { const v = N(frac(a, b)); return v === `${a}/${b}` ? v : `${a}/${b} = ${v}` }
function nums(v: Vals, k: string): number[] { return (v as unknown as Record<string, string[]>)[k].map(Number) }
/** A trip's speeds and times: 15 to 60 miles per hour, 2 to 12 hours. */
function speeds(r: R): { k: Frac; x: number; y: number; X: number; Y: number } { return until(() => { const [x, X] = distinct(r, 2, () => 5 * r.int(3, 12)), y = r.int(2, 12), Y = (x * y) / X; return Number.isInteger(Y) && Y > 1 && Y < 15 ? { k: frac(x * y), x, y, X, Y } : null }) }
/** A string from 10 to 36 inches, and how many times a second it goes. */
function strings(r: R): { k: Frac; x: number; y: number; X: number; Y: number } { return until(() => { const [x, X] = distinct(r, 2, () => 2 * r.int(5, 18)), y = 10 * r.int(8, 40), Y = (x * y) / X; return Number.isInteger(Y) && Y > 60 && Y < 500 ? { k: frac(x * y), x, y, X, Y } : null }) }
/** A spring: from a quarter of a centimeter to 2 centimeters a pound. */
function springs(r: R): { k: Frac; x: number; y: number; X: number; Y: number } { return until(() => { const [x, X] = distinct(r, 2, () => r.int(2, 20)), k = frac(r.pick([1, 2, 3, 6, 8]), 4), y = by(k, x, 1), Y = by(k, X, 1); return y.q === 1n && Y.q === 1n && y.p > 1n && Y.p > 1n ? { k, x, y: Number(y.p), X, Y: Number(Y.p) } : null }) }
/** A pizza 8 to 18 inches wide, with 180 to 288 grams of dough at 12 inches. */
function pizzas(r: R): { k: Frac; x: number; y: number; X: number; Y: number } { const [x, X] = distinct(r, 2, () => 2 * r.int(4, 9)), t = r.int(5, 8), at = (w: number) => (t * w * w) / 4; return { k: frac(t, 4), x, y: at(x), X, Y: at(X) } }
/** A dropped ball: 16 feet in the first second. */
function falls(r: R): { k: Frac; x: number; y: number; X: number; Y: number } { const [x, X] = distinct(r, 2, () => r.int(2, 6)); return { k: frac(16), x, y: 16 * x * x, X, Y: 16 * X * X } }

// ---------- 14.08 Radical equations ----------

const ALL = ' Give every solution.'
const NOT_BELOW = 'A square root is never below 0, so that can’t be.'
const rt = (s: string): string => `√${/^[a-z]$|^\d+$/.test(s) ? s : `(${s})`}`
const cb = (s: string): string => `cube root of (${s})`
const undo = (c: number): string => `${c > 0 ? `Take ${c} from` : `Add ${-c} to`} both sides`
/** Solving ax + b = c, a line for each move. */
const line = (a: number, b: number, c: number): string[] => [...(b ? [`${undo(b)}: ${m(`${sum([[a, 'x']])} = ${N(c - b)}`)}${a === 1 ? '' : '.'}`] : []), ...(a === 1 ? [] : [`Divide by ${N(a)}: ${m(`x = ${N(frac(c - b, a))}`)}`])]
const S1408 = skill('ma.s14.08',
  'Solving an equation with x inside a root.',
  'Get the root alone on one side. Then square both sides, and it’s gone. For a cube root, cube them. Squaring can bring in a number that doesn’t work, because 5 and −5 have the same square. So put each answer back into the first equation, and keep only the ones that fit.',
  [
    {
      kind: 'square both sides', at: [5, 0, 0],
      make: (r) => until(() => { const a = r.pick([1, 1, 2, 3, 5]), b = nz(r, 1, 20), none = r.bool(0.18), c = r.int(1, 9), x = frac(c * c - b, a); return none || x.q === 1n ? { q: `Solve ${m(`${rt(poly([a, b]))} = ${N(none ? -c : c)}`)}.${ALL}`, v: { a, b, c, none: Number(none) }, text: none ? NO_SOLUTION : N(x), form: 'solutions' } : null }),
      steps: (v) => (v.none ? ['The √ sign means the root that isn’t negative.', `${NOT_BELOW.replace('that can’t be', `it can’t be ${N(-v.c)}`)}`, `Squaring would hide that, so look first: ${NO_SOLUTION}`] : [`Square both sides: ${m(`${poly([v.a, v.b])} = ${v.c * v.c}`)}.`, ...line(v.a, v.b, v.c * v.c)]),
      slips: (v): Wrong[] => (v.none ? [[N(frac(v.c * v.c - v.b, v.a)), `Put it back in: the root comes out as ${v.c}, not ${N(-v.c)}.`]] : [[N(frac(v.c - v.b, v.a)), 'Square the right side too.'], [N(frac(v.c * v.c + v.b, v.a)), 'Do the opposite to undo the number inside.'], [N(frac(2 * v.c - v.b, v.a)), 'Squaring isn’t doubling.'], [NO_SOLUTION, 'There is one. The root equals a positive number, and that can happen.']]),
    },
    {
      kind: 'get it alone first', at: [5, 0, 0],
      make: (r) => until(() => { const k = r.pick([1, 2, 3, 4, 5]), b = r.bool(0.45) ? 0 : nz(r, 1, 12), d = nz(r, 1, 12), c = r.int(1, 8), x = c * c - b; return (k > 1 || b) && x !== c ? { q: `Solve ${m(`${k === 1 ? '' : k}${rt(poly([1, b]))} ${d < 0 ? '−' : '+'} ${Math.abs(d)} = ${N(k * c + d)}`)}.${ALL}`, v: { k, b, d, c }, text: N(x), form: 'solutions' } : null }),
      steps: (v) => { const s = rt(poly([1, v.b])); return [`${undo(v.d)}: ${m(`${v.k === 1 ? '' : v.k}${s} = ${v.k * v.c}`)}.`, ...(v.k > 1 ? [`Divide by ${v.k}: ${m(`${s} = ${v.c}`)}.`] : []), `Square both sides: ${m(`${poly([1, v.b])} = ${v.c * v.c}`)}${v.b ? '.' : ''}`, ...(v.b ? line(1, v.b, v.c * v.c) : [])] },
      slips: (v): Wrong[] => [[N(v.c - v.b), 'Square both sides to undo the root.'], [N(v.k * v.k * v.c * v.c - v.b), v.k > 1 ? `Divide by ${v.k} before squaring.` : 'Check the first step.'], [N(v.c * v.c + v.b), 'Do the opposite to undo the number inside the root.'], [N((v.k * v.c + v.d) ** 2 - v.d - v.b), 'Get the root alone first. Squaring a sum does more than square each part.']],
    },
    {
      kind: 'check them both', at: [0, 7, 0],
      make: (r) => until(() => {
        // √(ax + b) = x + c comes to (x − p)(x − q) = 0; a root works when x + c isn't negative.
        const c = nz(r, 1, 9), [p, q] = distinct(r, 2, () => r.int(-9, 12)), a = p + q + 2 * c, b = c * c - p * q, ok = [p, q].filter((x) => x + c >= 0)
        // With a above 0, at least one of them works.
        return a > 0 && a < 13 && b && Math.abs(b) < 90 && (ok.length === 1 || r.bool(0.4)) ? { q: `Solve ${m(`${rt(poly([a, b]))} = ${poly([1, c])}`)}.${ALL}`, v: { a, b, c, p, q }, text: listed(ok), form: 'solutions' } : null
      }),
      steps(v) {
        const ok = [v.p, v.q].filter((x) => x + v.c >= 0), test = (x: number) => `${N(x)} makes the root ${Math.abs(x + v.c)} and the right side ${N(x + v.c)}`
        return [`Square both sides: ${m(`${poly([v.a, v.b])} = ${bin(1, v.c)}^2`)}.`, `Multiply out: ${m(`${poly([v.a, v.b])} = ${poly([1, 2 * v.c, v.c * v.c])}`)}.`, `Get 0 on one side: ${m(`${poly(fromRoots([v.p, v.q]))} = 0`)}.`, `Factor: ${m(`${facs([v.p, v.q])} = 0`)}.`, `So x could be ${N(v.p)} or ${N(v.q)}. Put both back in.`, `${test(v.p)}. ${test(v.q)}.`, `${ok.length === 1 ? 'Only one fits' : 'Both fit'}: ${either(listed(ok))}`]
      },
      slips(v): Wrong[] { const ok = [v.p, v.q].filter((x) => x + v.c >= 0); return [...(ok.length === 1 ? [[listed([v.p, v.q]), `Put them both back in. With ${N([v.p, v.q].find((x) => x + v.c < 0)!)}, the root would have to be negative.`] as Wrong, [N([v.p, v.q].find((x) => x + v.c < 0)!), 'That’s the one that doesn’t work. Put it back in and see.'] as Wrong, [NO_SOLUTION, 'One of them does work.'] as Wrong] : [[N(v.p), 'The other one works too.'] as Wrong, [N(v.q), 'The other one works too.'] as Wrong]), [N(frac(v.c * v.c - v.b, v.a)), 'Squaring the right side gives an x² and a middle term too.']] },
    },
    {
      kind: 'a cube root', at: [0, 4, 0],
      make: (r) => until(() => { const a = r.pick([1, 1, 2, 3, 4]), b = nz(r, 1, 20), c = nz(r, 1, 5), d = r.bool(0.4) ? nz(r, 1, 9) : 0, x = frac(c ** 3 - b, a); return x.q === 1n ? { q: `Solve ${m(`${cb(poly([a, b]))}${d ? ` ${d < 0 ? '−' : '+'} ${Math.abs(d)}` : ''} = ${N(c + d)}`)}.${ALL}`, v: { a, b, c, d }, text: N(x), form: 'solutions' } : null }),
      steps: (v) => [...(v.d ? [`${undo(v.d)}, so the root is alone: ${m(`${cb(poly([v.a, v.b]))} = ${N(v.c)}`)}.`] : []), `Cube both sides: ${m(`${poly([v.a, v.b])} = ${N(v.c ** 3)}`)}.${v.c < 0 ? ' A cube root can be negative, so that’s fine.' : ''}`, ...line(v.a, v.b, v.c ** 3)],
      slips: (v): Wrong[] => [[N(frac(v.c * v.c - v.b, v.a)), 'It’s a cube root, so cube both sides, not square them.'], [N(frac(3 * v.c - v.b, v.a)), 'Cubing isn’t multiplying by 3.'], ...(v.c < 0 ? [[NO_SOLUTION, 'A cube root can be negative: −2 cubed is −8.'] as Wrong] : []), [N(frac(v.c ** 3 + v.b, v.a)), 'Do the opposite to undo the number inside.']],
    },
    {
      kind: 'two roots', at: [0, 0, 6],
      make: (r) => until(() => { const v = r.int(0, 7), c = r.int(1, 5), u = v + c, b = r.bool(0.5) ? 0 : nz(r, 1, 12), x = v * v - b, a = u * u - x; return a && a !== b && Math.abs(a) < 60 && Math.abs(x) < 60 ? { q: `Solve ${m(`${rt(poly([1, a]))} = ${rt(poly([1, b]))} + ${c}`)}.${ALL}`, v: { a, b, c, v, x }, text: N(x), form: 'solutions' } : null }),
      steps: (v) => { const s = rt(poly([1, v.b])); return [`Square both sides. The right side has a middle term: ${m(`${poly([1, v.a])} = ${poly([1, v.b])} + ${2 * v.c}${s} + ${v.c * v.c}`)}.`, `The x’s cancel. Get the root alone: ${m(`${2 * v.c}${s} = ${v.a - v.b - v.c * v.c}`)}.`, `Divide by ${2 * v.c}: ${m(`${s} = ${v.v}`)}.`, `Square again: ${m(`${poly([1, v.b])} = ${v.v * v.v}`)}.`, ...(v.b ? [`${undo(v.b)}: ${m(`x = ${N(v.x)}`)}.`] : []), `Put it back in: ${m(`√${(v.v + v.c) ** 2} = ${v.v + v.c}`)}, and ${m(`√${v.v * v.v} + ${v.c} = ${v.v + v.c}`)}. So ${m(`x = ${N(v.x)}`)}`] },
      slips: (v): Wrong[] => [[NO_SOLUTION, 'The square of a sum has a middle term, and that one still has a root in it.'], [N(v.v - v.b), 'Square once more to undo the last root.'], [N(v.v * v.v + v.b), 'Check the last step.'], [N(v.v * v.v), v.b ? 'Undo the number inside the root too.' : 'Check the sums.']],
    },
    {
      kind: 'the power 3/2', at: [0, 0, 3],
      make(r) { const h = r.bool(0.5) ? 0 : nz(r, 1, 9), c = r.int(2, 5); return { q: `Solve ${m(`${h ? bin(1, -h) : 'x'}^(3/2) = ${c ** 3}`)}.${ALL}`, v: { h, c }, text: N(h + c * c), form: 'solutions' } },
      steps: (v) => { const u = poly([1, -v.h]); return [`The power ${m('3/2')} means the square root, cubed.`, `Something cubed is ${v.c ** 3}, so the square root is ${v.c}.`, `Square it: ${m(`${u} = ${v.c * v.c}`)}${v.h ? '.' : ''}`, ...(v.h ? [`${undo(-v.h)}: ${m(`x = ${N(v.h + v.c * v.c)}`)}`] : [])] },
      slips: (v): Wrong[] => [[N(v.c + v.h), 'That’s the square root. Square it.'], [listed([v.c * v.c + v.h, -v.c * v.c + v.h]), 'A cube is only positive when what’s cubed is positive, so there’s one.'], ...(v.h ? [[N(v.c * v.c - v.h), 'Do the opposite to undo the number in the parentheses.'] as Wrong] : [])],
    },
    {
      kind: 'the power 2/3', at: [0, 0, 4],
      make(r) { const h = r.bool(0.5) ? 0 : nz(r, 1, 9), c = r.int(2, 4); return { q: `Solve ${m(`${h ? bin(1, -h) : 'x'}^(2/3) = ${c * c}`)}.${ALL}`, v: { h, c }, text: listed([h - c ** 3, h + c ** 3]), form: 'solutions' } },
      steps: (v) => { const u = poly([1, -v.h]), n = v.c ** 3; return [`The power ${m('2/3')} means the cube root, squared.`, `Something squared is ${v.c * v.c}, so the cube root is ${v.c} or ${N(-v.c)}.`, `Cube each: ${m(`${u} = ${N(-n)} or ${u} = ${n}`)}${v.h ? '.' : ''}`, ...(v.h ? [`${undo(-v.h)}: ${either(listed([v.h - n, v.h + n]))}`] : [])] },
      slips: (v): Wrong[] => [[N(v.c ** 3 + v.h), 'A negative number squared is positive too, so there’s another.'], [listed([v.c + v.h, v.h - v.c]), 'That’s the cube root. Cube it.'], ...(v.h ? [[listed([v.c ** 3 - v.h, -(v.c ** 3) - v.h]), 'Do the opposite to undo the number in the parentheses.'] as Wrong] : [])],
    },
  ])

// ---------- 14.09 Square-root and cube-root graphs ----------

/** "2√(x − 3) + 1", or with a cube root. */
const rootText = (a: number, h: number, k: number, n: 2 | 3 = 2, left = false): string => { const u = left ? `${h} − x` : poly([1, -h]), s = n === 2 ? rt(u) : cb(u); return `${a === 1 ? '' : a === -1 ? '−' : N(a)}${n === 3 && Math.abs(a) > 1 ? ' · ' : ''}${s}${k ? ` ${k < 0 ? '−' : '+'} ${Math.abs(k)}` : ''}` }
const curve = (a: number, h: number, k: number, n: 2 | 3): Plot => ({ f: 'root', n, a, h, k })
const rootGraph = (a: number, h: number, k: number, n: 2 | 3): Grid => plane([curve(a, h, k, n)])
/** Shows its start or middle and two more grid points, and has room for its labels. */
const clear = (a: number, h: number, k: number, n: 2 | 3, small = false): boolean => { const p = curve(a, h, k, n), g = rootGraph(a, h, k, n); return Math.abs(k) < 5 && Math.abs(h) < 5 && crossingsOf(g, p).length > 1 && piecesOf(g, p).length === 1 && !picture(g, TALL, ...(small ? [smallWidth(g)] : [])).crowded.length }
const S1409 = skill('ma.s14.09',
  'Reading and moving the graphs of square roots and cube roots.',
  'The graph of `√x` starts at (0, 0) and bends to the right. In `√(x − 3) + 2`, the x − 3 moves it 3 right and the + 2 moves it 2 up, to (3, 2). What’s under a square root can’t be below 0. A cube root goes on both ways, with no start.',
  [
    {
      kind: 'where it starts', at: [5, 0, 0],
      make: (r) => until(() => { const a = r.pick([1, 1, 2, 3, -1, -2]), h = nz(r, 1, 9), k = r.int(-9, 9); return k !== h ? { q: `At what point does the graph of ${m(`y = ${rootText(a, h, k)}`)} start? Answer as (x, y).`, v: { a, h, k }, text: pt(h, k), form: 'pair', letters: 'xy' } : null }),
      steps: (v) => [`It starts where what’s under the root is 0. ${m(poly([1, -v.h]))} is 0 when x is ${N(v.h)}.`, `The root is 0 there, so y is ${v.k ? `the number at the end, ${N(v.k)}` : '0'}.`, `So it’s ${m(pt(v.h, v.k))}`],
      slips: (v): Wrong[] => [[pt(-v.h, v.k), 'Check the sign of x: what’s under the root has to be 0.'], ...(v.k ? [[pt(v.h, 0), 'The number at the end moves it up or down.'] as Wrong, [pt(v.h, -v.k), 'The number at the end is y itself, with its own sign.'] as Wrong, [pt(v.k, v.h), 'The x comes first, then y.'] as Wrong] : []), [pt(0, v.k), 'What’s under the root moves it sideways.']],
    },
    {
      kind: 'what x can be', at: [5, 0, 0],
      make: (r) => until(() => { const a = r.pick([1, 2, 3, -1, -2, 5]), b = nz(r, 1, 15), k = r.bool() ? nz(r, 1, 9) : 0, end = frac(-b, a), u = a < 0 ? (b > 0 ? `${b} − ${a === -1 ? '' : -a}x` : null) : poly([a, b]); return u && gcd(Math.abs(a), 1) && end.q < 3n ? { q: `What numbers can x be in ${m(`y = ${rt(u)}${k ? ` ${k < 0 ? '−' : '+'} ${Math.abs(k)}` : ''}`)}? Answer as an inequality.`, v: { a, b, k, u }, text: `x ${a > 0 ? '≥' : '≤'} ${N(end)}`, form: 'interval' } : null }),
      steps: (v) => { const u = textOf(v, 'u'), end = N(frac(-v.b, v.a)); return ['What’s under a square root can’t be below 0. It can be 0.', `So solve ${m(`${u} ≥ 0`)}.`, ...(v.a < 0 ? [`Add ${m(`${v.a === -1 ? '' : -v.a}x`)} to both sides: ${m(`${v.b} ≥ ${v.a === -1 ? '' : -v.a}x`)}.`, `So ${m(`x ≤ ${end}`)}`] : [`${undo(v.b)}: ${m(`${sum([[v.a, 'x']])} ≥ ${N(-v.b)}`)}${v.a === 1 ? '' : '.'}`, ...(v.a === 1 ? [] : [`Divide by ${v.a}: ${m(`x ≥ ${end}`)}`])])] },
      slips: (v): Wrong[] => { const end = N(frac(-v.b, v.a)); return [[`x ${v.a > 0 ? '≤' : '≥'} ${end}`, 'Try a number on that side. What’s under the root would be negative.'], [`x ${v.a > 0 ? '>' : '<'} ${end}`, 'The square root of 0 is 0, so the end counts too.'], [`x ${v.a > 0 ? '≥' : '≤'} ${N(frac(v.b, v.a))}`, 'Check the sign of the end: what’s under the root has to be 0 there.'], ['x ≥ 0', 'It’s everything under the root that can’t be below 0, not x alone.']] },
    },
    {
      kind: 'read it back', at: [0, 6, 0], tight: true,
      make: (r) => until(() => { const n = r.bool(0.65) ? 2 : 3, h = r.int(-4, 3), k = r.int(-4, 4); return (h || k) && clear(1, h, k, n) ? { q: `This is the graph of ${m(`y = ${n === 2 ? rt('x − h') : cb('x − h')} + k`)}. What are h and k? Answer as (h, k).`, v: { h, k, n }, fig: rootGraph(1, h, k, n), text: pt(h, k), form: 'pair', letters: 'hk' } : null }),
      steps: (v) => [v.n === 2 ? `The graph of ${m('√x')} starts at (0, 0). This one starts at ${pt(v.h, v.k)}.` : `The graph of ${m('cube root of (x)')} bends at (0, 0), where it’s steepest. This one does that at ${pt(v.h, v.k)}.`, `So it has moved ${v.h ? `${Math.abs(v.h)} ${v.h > 0 ? 'right' : 'left'}` : ''}${v.h && v.k ? ' and ' : ''}${v.k ? `${Math.abs(v.k)} ${v.k > 0 ? 'up' : 'down'}` : ''}.`, `Right is a positive h, and up is a positive k: ${m(pt(v.h, v.k))}`],
      slips: (v): Wrong[] => [[pt(-v.h, v.k), `The minus is already there: x − h is 0 when x is ${N(v.h)}.`], [pt(v.k, v.h), 'The h goes sideways and the k goes up.'], [pt(v.h, -v.k), 'Check which way it moved, up or down.']],
    },
    {
      kind: 'what y can be', at: [0, 5, 0],
      make: (r) => { const a = nz(r, 1, 5), h = r.int(-9, 9), k = r.int(-9, 9); return { q: `What numbers can y be in ${m(`y = ${rootText(a, h, k)}`)}? Answer as an inequality.`, v: { a, h, k }, text: `y ${a > 0 ? '≥' : '≤'} ${N(k)}`, form: 'interval', letters: 'y' } },
      steps: (v) => ['The root itself is 0 at the least, and goes up from there without end.', v.a > 0 ? 'It’s multiplied by a positive number, so it still goes up from 0.' : 'It’s multiplied by a negative number, so it goes down from 0.', `${v.k ? `Then ${v.k > 0 ? `${v.k} is added` : `${-v.k} is taken away`}` : 'Nothing is added'}: ${m(`y ${v.a > 0 ? '≥' : '≤'} ${N(v.k)}`)}`],
      slips: (v): Wrong[] => [[`y ${v.a > 0 ? '≤' : '≥'} ${N(v.k)}`, v.a > 0 ? 'A positive number in front keeps the graph going up.' : 'The minus in front turns the graph over, so it goes down from its start.'], [`y ${v.a > 0 ? '>' : '<'} ${N(v.k)}`, 'The root can be 0, so the end counts too.'], [`y ${v.a > 0 ? '≥' : '≤'} ${N(v.h)}`, 'That’s about x. The number outside the root moves it up or down.'], [`y ${v.a > 0 ? '≥' : '≤'} ${N(-v.k)}`, 'The number at the end is the height it starts from, with its own sign.']],
    },
    {
      kind: 'which graph', at: [0, 0, 5],
      make: (r) => until(() => {
        const n = r.bool(0.6) ? 2 : 3, a = r.pick([1, 1, 2, -1]), h = nz(r, 1, 3), k = nz(r, 1, 3), all = [[a, h, k], [a, -h, k], [a, h, -k], [-a, h, k]] as const
        return all.every(([b, i, j]) => clear(b, i, j, n, true)) ? { q: `Which is the graph of ${m(`y = ${rootText(a, h, k, n)}`)}?`, v: { a, h, k, n }, right: { graph: rootGraph(a, h, k, n), why: 'It has moved the right way, and it isn’t turned over the wrong way.' }, wrong: [{ graph: rootGraph(a, -h, k, n), why: 'It has moved the wrong way across. What’s under the root has to be 0 at the start or the bend.' }, { graph: rootGraph(a, h, -k, n), why: 'It has moved the wrong way up or down.' }, { graph: rootGraph(-a, h, k, n), why: 'It’s turned over. The number in front decides that.' }] } : null
      }),
      steps: (v, p) => [`What’s under the root is 0 when x is ${N(v.h)}, and y is ${N(v.k)} there. So it ${v.n === 2 ? 'starts' : 'bends'} at ${pt(v.h, v.k)}.`, `The number in front is ${v.a > 0 ? 'positive, so it goes up to the right' : 'negative, so it goes down to the right'}.`, `Only ${p.answer.kind === 'choice' ? p.answer.text : ''} does both.`],
    },
    {
      kind: 'how it’s stretched', at: [0, 0, 5], tight: true,
      make: (r) => until(() => { const n = r.bool(0.7) ? 2 : 3, a = r.pick([2, 3, 4, -1, -2, -3]), h = r.int(-4, 3), k = r.int(-4, 4); return clear(a, h, k, n) ? { q: `This is the graph of ${m(`y = a${n === 2 ? rt('x − h') : ` · ${cb('x − h')}`} + k`)}. What is a?`, v: { a, h, k, n }, fig: rootGraph(a, h, k, n), num: a } : null }),
      // One across to the right, or to the left where a cube root is off the grid on the right.
      steps: (v) => { const off = Math.abs(v.k + v.a) > 5; return [`It ${v.n === 2 ? 'starts' : 'bends'} at ${pt(v.h, v.k)}. Go 1 to the ${off ? 'left' : 'right'} from there.`, ...(off ? ['The cube root of −1 is −1, so the graph has moved by a the other way.', `It’s at ${N(v.k - v.a)}, and a takes that to ${N(v.k)}: ${N(v.k)} − ${neg(v.k - v.a)} = ${N(v.a)}`] : [`The root of 1 is 1, so the graph has moved by a. It’s at ${N(v.k + v.a)}, ${Math.abs(v.a)} ${v.a > 0 ? 'up' : 'down'} from ${N(v.k)}.`, `${N(v.k + v.a)} − ${neg(v.k)} = ${N(v.a)}`])] },
      slips: (v): Wrong[] => [[-v.a, 'Check which way it goes from there, up or down.'], [v.k + v.a, 'That’s the height. Take away the height it started from.'], [v.k, 'That’s how far up it has moved.'], [1, 'With nothing in front, it would be 1 up after 1 across.']],
    },
    {
      kind: 'find x for a height', at: [0, 0, 4],
      make: (r) => until(() => { const a = r.pick([1, 2, 3, -1, -2]), h = nz(r, 1, 9), k = nz(r, 1, 9), c = r.int(1, 6); return { q: `The graph of ${m(`y = ${rootText(a, h, k)}`)} goes through a point with a height of ${N(a * c + k)}. What is x there?`, v: { a, h, k, c }, num: c * c + h } }),
      steps: (v) => { const root = rootText(1, v.h, 0); return [`Put ${N(v.a * v.c + v.k)} in for y: ${m(`${rootText(v.a, v.h, v.k)} = ${N(v.a * v.c + v.k)}`)}.`, `Undo what’s outside the root first. ${undo(v.k)}: ${m(`${rootText(v.a, v.h, 0)} = ${N(v.a * v.c)}`)}.`, ...(v.a === 1 ? [] : [`Divide by ${N(v.a)}: ${m(`${root} = ${v.c}`)}.`]), `Square it: ${m(`${poly([1, -v.h])} = ${v.c * v.c}`)}.`, `${undo(-v.h)}: ${v.c * v.c} ${v.h > 0 ? '+' : '−'} ${Math.abs(v.h)} = ${N(v.c * v.c + v.h)}`] },
      slips: (v): Wrong[] => [[v.c * v.c - v.h, 'Do the opposite to undo the number under the root.'], [v.c + v.h, 'Square both sides to undo the root.'], [v.c * v.c, 'There’s a number under the root to undo as well.']],
    },
  ])

export const RADICAL_MAKERS: Readonly<Record<string, FullMaker>> = { 'ma.s14.07': S1407, 'ma.s14.08': S1408, 'ma.s14.09': S1409 }
