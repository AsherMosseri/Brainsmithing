// What the geometry makers share. A skill here is a few ways of asking, one for
// each kind of problem: how it's made, its working and its usual slips stay
// together. The makers of figures and of shapes on a grid are here too, with a
// table of sines, so no answer rests on floating-point arithmetic.

import type { At, Diagram, Figure, FigureAngle, FigureSide, Grid } from '../../../../diagram/types.ts'
import { picture } from '../../../../diagram/draw.ts'
import { askedAs } from '../../../../diagram/say.ts'
import { cutOff, fcmp, feq } from '../../../frac.ts'
import { add, cmp, mul, sub } from '../../../dec.ts'
import { sameAnswer } from '../../alg/judge.ts'
import type { MathForm } from '../../alg/types.ts'
import { neg, sum } from '../../alg/write.ts'
import { D, nearly, scaled, valueOf, type Dec, type Option } from '../../build.ts'
import type { FullMaker } from '../../late.ts'
import type { Rng } from '../../../../engine/rng.ts'
import { algebra, drawn, end, frac, fraction, m, mistake, N, num, pick, say, slip, spot, until, yesNo, type Frac, type Problem, type Slip, type Tier } from '../parts.ts'

export type R = Rng
/** A problem's numbers, by name. Words among them are read with str(). */
export type Vals = Readonly<Record<string, number>>
type Params = Problem['params']

/** What a way of asking comes up with: the question, its numbers, maybe a picture, and one kind of answer. */
export type Ask = { q: string; v: Params; fig?: Diagram } & (
  | { num: number | Dec | Frac }
  /** Rounded to so many places, from the value before rounding. */
  | { raw: Dec; places: number }
  | { frac: Frac }
  | { yes: boolean }
  | { text: string; form: MathForm; letters?: string; exact?: true }
  | { spot: At }
  /** An estimate: anything within 3 times this is right. */
  | { near: number }
  /** Picked from four. Graphs are called Graph A to D, unless `called` gives another word. */
  | { right: Option; wrong: readonly Option[]; called?: string }
)
/** A wrong answer and what to say about it: a number, algebra as text, or a place on a grid. */
export type Wrong = [value: number | Dec | Frac | string | At, note: string]

export interface Way {
  kind: string
  /** How often it's asked at each tier, next to the others. */
  at: readonly [number, number, number]
  make(r: R, tier: Tier): Ask
  /** Its picture now and then has no room for a label, so one that hasn't is drawn again with other numbers. */
  tight?: true
  /** What makes two of these the same problem, whatever the letters and the picture: a triangle's three sides, say. Left out, it's the numbers on screen. */
  same?(v: Vals, p: Problem): readonly (number | string)[]
  /** An example of one gives away the next one’s answer, so after it the next problem may be of any kind shown so far. */
  tells?: true
  /** A situation and then a question, laid out as a story is. It can be longer than other prompts. */
  told?: true
  /** Made again when one of its slips would give the right answer, so that no wrong way of working passes for the right one. A pattern names the notes that may: the ones for a move this problem doesn't have. */
  apart?: true | RegExp
  steps(v: Vals, p: Problem): string[]
  slips?(v: Vals, p: Problem): Wrong[]
}

function build(id: string, tier: Tier, { kind, told }: Way, a: Ask, r: R): Problem {
  const v = { kind, ...(told ? { told: 1 } : {}), ...a.v }, p = 'num' in a ? num(id, tier, v, a.q, a.num) : 'raw' in a ? toRound(num(id, tier, v, a.q, rounded(a.raw, a.places)), a.raw, a.places) : 'frac' in a ? fraction(id, tier, v, a.q, a.frac)
    : 'yes' in a ? yesNo(id, tier, v, a.q, a.yes) : 'near' in a ? nearly(id, tier, v, a.q, a.near) : 'spot' in a ? spot(id, tier, v, a.q, ...a.spot) : 'right' in a ? pick(r, id, tier, v, a.q, a.right, a.wrong, a.called)
      : algebra(id, tier, v, a.q, a.text, a.form, a.letters)
  if ('exact' in a && a.exact && p.answer.kind === 'math') p.answer.exact = true
  return a.fig ? drawn(p, a.fig) : p
}
const toRound = (p: Problem, raw: Dec, places: number): Problem => (p.answer.kind === 'num' ? { ...p, answer: { ...p.answer, places, raw } } : p)

/** Numbers in digits and, where a question tells a story, in words: "flipped three times". */
const COUNTS = /\d+(?:\.\d+)?|\b(?:twice|two|three|four|five|six|seven|eight|nine|ten|at (?:least|most) \w+|exactly \w+)\b/gi

/** Whether one of a problem's slips gives its right answer. */
function fooled(w: Way, p: Problem): boolean {
  const a = p.answer, v = valueOf(p), fine = (note: string) => w.apart instanceof RegExp && w.apart.test(note)
  const right = (x: Wrong[0]): boolean => (a.kind === 'math' ? sameAnswer(a, a.text, typeof x === 'string' ? x : N(x as number | Frac)) : v !== null && typeof x !== 'string' && !Array.isArray(x) && !(typeof x === 'number' && !Number.isInteger(x)) && feq(slip(x as number | Dec | Frac, '').value, v))
  return (w.slips?.(p.params as unknown as Vals, p) ?? []).some(([x, note]) => !fine(note) && right(x))
}

export function skill(id: string, when: string, idea: string, ways: readonly Way[]): FullMaker {
  const wayOf = (p: Problem) => ways.find((w) => w.kind === p.params.kind)!, vals = (p: Problem) => p.params as unknown as Vals
  const wrong = (p: Problem) => wayOf(p).slips?.(vals(p), p) ?? []
  return {
    when, idea,
    kindOf: (p) => String(p.params.kind),
    alike(p) { const w = wayOf(p), key = w.same?.(vals(p), p) ?? [w.kind, ...(askedAs(p).match(w.told ? COUNTS : /\d+(?:\.\d+)?/g) ?? []).sort()]; return `${id}~${key.join(' ')}` },
    tells: (p) => wayOf(p).tells === true,
    gen(r, tier) {
      const here = ways.filter((w) => w.at[tier - 1]), total = here.reduce((s, w) => s + w.at[tier - 1], 0)
      let k = r.int(1, total)
      const w = here.find((x) => (k -= x.at[tier - 1]) <= 0)!
      return until(() => { const a = w.make(r, tier); if (w.tight && a.fig && picture(a.fig).crowded.length) return null; const p = build(id, tier, w, a, r); return w.apart && fooled(w, p) ? null : p })
    },
    steps(p) { const lines = wayOf(p).steps(vals(p), p); return lines.map((t, i) => (i === lines.length - 1 ? end(t, p) : say(t))) },
    slips: (p): Slip[] => (p.answer.kind === 'math' ? [] : wrong(p).flatMap(([v, note]) => (typeof v === 'string' ? [] : Array.isArray(v) ? [{ ...slip(v[0], note), up: frac(v[1]) }] : typeof v === 'number' && !Number.isInteger(v) ? [] : [slip(v, note)]))),
    mistakes: (p) => (p.answer.kind === 'math' ? wrong(p).flatMap(([v, note]) => (typeof v === 'string' ? [mistake(v, note)] : typeof v === 'number' ? (Number.isInteger(v) ? [mistake(N(v), note)] : []) : 'q' in v ? [mistake(N(v), note)] : [])) : []),
  }
}

// ---------- roots ----------

/** √n as a whole number times the root of what's left: 75 is [5, 3]. */
export function outOf(n: number): [number, number] {
  let k = Math.floor(Math.sqrt(n))
  while (n % (k * k)) k--
  return [k, n / (k * k)]
}
/** "5√3", "√2", "7": a times the root of b, with every square out of it. */
export const surd = (a: number, b = 1): string => { const [k, j] = outOf(b), c = a * k; return j === 1 ? N(c) : `${c === 1 ? '' : N(c)}√${j}` }
export const isSquare = (n: number): boolean => outOf(n)[1] === 1
/** The line that takes a square out of a root, when there's one to take: "√48 = √16 · √3 = 4√3". */
export const outLine = (n: number): string => { const [k, j] = outOf(n); return k === 1 || j === 1 ? m(`√${n}${j === 1 ? ` = ${k}` : ''}`) : m(`√${n} = √${k * k} · √${j} = ${surd(1, n)}`) }
/** One number over another, with what it comes to in lowest terms: "12/8 = 3/2", or "3/2" when that's what it is already. Marked for the math display. */
export const over = (a: number, b: number): string => { const v = N(frac(a, b)); return m(v === `${N(a)}/${b}` || b === 1 ? v : `${N(a)}/${b} = ${v}`) }
/** "5 + (−2) = 3": a step added on, marked. */
export const addOn = (a: number, b: number): string => m(`${N(a)} + ${neg(b)} = ${N(a + b)}`)
/** What a side that comes to a root is asked for in. */
export const RADICAL = ', in simplest radical form'

/** Right triangles with whole sides: two legs, then the longest. */
export const TRIPLES: readonly (readonly [number, number, number])[] = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17], [12, 16, 20], [7, 24, 25], [15, 20, 25], [10, 24, 26], [20, 21, 29], [18, 24, 30], [16, 30, 34], [21, 28, 35], [12, 35, 37]]
export const triple = (r: R, most = 40, widest = 3.5): [number, number, number] => until(() => { const [a, b, c] = r.pick(TRIPLES); return c <= most && b / a <= widest ? (r.bool() ? [a, b, c] : [b, a, c]) : null })

/** Solving ax + b = cx + d, one move a line. */
export function solveLine(a: number, b: number, c: number, d: number, x: number): string[] {
  const left = a > c, k = Math.abs(a - c), low = Math.min(a, c), by = left ? b : d, other = left ? d : b, both = (l: string, r: string) => m(left ? `${l} = ${r}` : `${r} = ${l}`), done = m(`x = ${N(x)}`), kx = sum([[k, 'x']])
  const one = low ? [`Take ${m(sum([[low, 'x']]))} from both sides: ${k === 1 && !by ? done : `${both(sum([[k, 'x'], [by, '']]), N(other))}.`}`] : []
  const two = by ? [`${by > 0 ? `Take ${by} from` : `Add ${-by} to`} both sides: ${k === 1 ? done : `${both(kx, N(other - by))}.`}`] : []
  return [...one, ...two, ...(k === 1 ? [] : [`Divide by ${k}: ${done}`])]
}

// ---------- sines, cosines and tangents ----------

/** The sine of each whole degree from 0 to 90, times a billion. */
const SINES = [
  0, 17452406, 34899497, 52335956, 69756474, 87155743, 104528463, 121869343, 139173101, 156434465,
  173648178, 190808995, 207911691, 224951054, 241921896, 258819045, 275637356, 292371705, 309016994, 325568154,
  342020143, 358367950, 374606593, 390731128, 406736643, 422618262, 438371147, 453990500, 469471563, 484809620,
  500000000, 515038075, 529919264, 544639035, 559192903, 573576436, 587785252, 601815023, 615661475, 629320391,
  642787610, 656059029, 669130606, 681998360, 694658370, 707106781, 719339800, 731353702, 743144825, 754709580,
  766044443, 777145961, 788010754, 798635510, 809016994, 819152044, 829037573, 838670568, 848048096, 857167301,
  866025404, 874619707, 882947593, 891006524, 898794046, 906307787, 913545458, 920504853, 927183855, 933580426,
  939692621, 945518576, 951056516, 956304756, 961261696, 965925826, 970295726, 974370065, 978147601, 981627183,
  984807753, 987688341, 990268069, 992546152, 994521895, 996194698, 997564050, 998629535, 999390827, 999847695,
  1000000000,]
export type Trig = 'sin' | 'cos' | 'tan'
/** One of the three for a whole number of degrees, to nine places on top and bottom. */
export const trig = (f: Trig, deg: number): Frac => { const s = SINES[deg], c = SINES[90 - deg]; return f === 'tan' ? frac(s, c) : frac(f === 'sin' ? s : c, 1_000_000_000) }
/** Rounded half up. */
export const rounded = (v: Dec | Frac, places: number): Dec => { const f = 'q' in v ? v : frac(v.n, 10n ** BigInt(v.s)), k = 10n ** BigInt(places); return scaled(Number((2n * f.p * k + f.q) / (2n * f.q)), places) }
/** As a table gives it: three places. */
export const trig3 = (f: Trig, deg: number): Dec => rounded(trig(f, deg), 3)
export const shown3 = (f: Trig, deg: number): string => { const x = trig3(f, deg), t = String(x.n).padStart(x.s + 1, '0'), whole = x.s ? t.slice(0, -x.s) : t; return `${whole}.${(x.s ? t.slice(-x.s) : '').padEnd(3, '0')}` }
/** All three, so that giving them doesn't say which one is needed. */
export const given = (deg: number): string => `Use sin ${deg}° = ${shown3('sin', deg)}, cos ${deg}° = ${shown3('cos', deg)} and tan ${deg}° = ${shown3('tan', deg)}.`
/** Six places of a value: plenty to round from. */
export const six = (f: Frac): Dec => cutOff(f, 6)
/**
 * Whether a length comes out the same rounded, from the three places given or
 * from a calculator's own, and isn't close to where rounding turns.
 */
export function settled(raw: Frac, exact: Frac, places: number): boolean {
  const k = 10n ** BigInt(places), off = (f: Frac) => { const t = (f.p * k * 100n) / f.q % 100n; return t > 40n && t < 60n }
  return !off(raw) && !off(exact) && cmp(rounded(raw, places), rounded(exact, places)) === 0
}
/** Two rounded answers someone could take for each other: within three steps of the last place. */
export const tooNear = (a: Frac, b: Frac, places: number): boolean => { const d = sub(six(a), six(b)), size = d.n < 0n ? { ...d, n: -d.n } : d; return cmp(size, scaled(3, places)) <= 0 }

// ---------- pictures ----------

const r2 = (n: number) => Math.round(n * 100) / 100 + 0
/** Places given a turn and maybe a flip, to two decimals. */
export function placed(at: Record<string, readonly [number, number]>, turn = 0, flip = false): Record<string, At> {
  const c = Math.cos((turn * Math.PI) / 180), s = Math.sin((turn * Math.PI) / 180)
  return Object.fromEntries(Object.entries(at).map(([k, [x, y]]) => { const u = flip ? -x : x; return [k, [r2(u * c - y * s), r2(u * s + y * c)]] }))
}
export const polar = (r: number, deg: number, [x, y]: readonly [number, number] = [0, 0]): [number, number] => [x + r * Math.cos((deg * Math.PI) / 180), y + r * Math.sin((deg * Math.PI) / 180)]
/** The third corner of a triangle on a flat base from (0, 0): its distance from the left end and from the right end. */
export const apex = (base: number, left: number, right: number): [number, number] => { const x = (base * base + left * left - right * right) / (2 * base); return [x, Math.sqrt(Math.max(0, left * left - x * x))] }
/** The same from the two angles on the base. */
export const apexBy = (base: number, a: number, b: number): [number, number] => { const [A, B] = [a, b].map((d) => (d * Math.PI) / 180), side = (base * Math.sin(B)) / Math.sin(A + B); return [side * Math.cos(A), side * Math.sin(A)] }
export const midOf = (p: readonly [number, number], q: readonly [number, number], t = 0.5): [number, number] => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]
/** A figure, its sides and angles left out where they're null. */
export const figure = (of: string, at: Record<string, At>, sides: readonly (FigureSide | null)[], angles: readonly (FigureAngle | null)[] = [], more: Partial<Figure> = {}): Figure => {
  const some = angles.filter((x) => x !== null)
  return { kind: 'figure', of, at, sides: sides.filter((x) => x !== null), ...(some.length ? { angles: some } : {}), ...more }
}
export const deg = (x: number | string): string => `${x}°`
/** Three letters for a triangle. */
export const TRIOS = ['ABC', 'PQR', 'DEF', 'XYZ', 'JKL', 'RST'] as const
/** With an x on the picture, no corner is an X: by custom, x would be the side across from it. */
export const trio = (r: R, x = false): [string, string, string] => [...r.pick(x ? TRIOS.filter((t) => !t.includes('X')) : TRIOS)] as [string, string, string]
/** Two triangles' letters, in matching order. */
export const PAIRS = [['ABC', 'DEF'], ['PQR', 'XYZ'], ['JKL', 'RST'], ['ABC', 'PQR'], ['DEF', 'XYZ']] as const
/** A quarter turn or none, and maybe a flip. */
export const pose = (r: R): [number, boolean] => [r.pick([0, 0, 90, 180, 270]), r.bool()]

/** A right triangle with its right angle at C: A at one end of the leg b, B at the end of the leg a. */
export function rightAt([A, B, C]: readonly [string, string, string], a: number, b: number, r: R, labels: { a?: string; b?: string; c?: string }, angles: { A?: string; B?: string } = {}): Figure {
  const [turn, flip] = pose(r)
  return figure(`Triangle ${A}${B}${C}.`, placed({ [A]: [0, 0], [B]: [b, a], [C]: [b, 0] }, turn, flip), [[A + B, labels.c ?? ''], [B + C, labels.a ?? ''], [A + C, labels.b ?? '']],
    [[A + C + B, '', '#'], angles.A ? [C + A + B, angles.A] : null, angles.B ? [A + B + C, angles.B] : null])
}

/** A grid to put shapes on, 6 squares each way from the origin. */
export const FIELD = { kind: 'grid', x: [-6, 6], y: [-6, 6], frame: true } as const satisfies Grid
export const SMALL_FIELD = { kind: 'grid', x: [-5, 5], y: [-5, 5] } as const satisfies Grid
export const grid = (more: Partial<Grid>, on: Grid = FIELD): Grid => ({ ...on, x: [...on.x], y: [...on.y], ...more })
export const inField = (ps: readonly At[], g: Grid = FIELD): boolean => ps.every(([x, y]) => Number.isInteger(x) && Number.isInteger(y) && x >= g.x[0] && x <= g.x[1] && y >= g.y[0] && y <= g.y[1])
/** A triangle on grid points that no turn or flip could be mistaken for: three different sides, not too thin, and in one part of the grid. */
export function lopsided(r: R, reach = 5, tall = 4, least = 6): At[] {
  return until(() => {
    const one = (): At => [r.int(0, tall), r.int(0, tall)], raw = [one(), one(), one()], room = [0, 1].map((i) => Math.max(...raw.map((p) => p[i])))
    if (Math.max(...room) > 2 * reach) return null
    const [x, y] = room.map((w) => r.int(-reach, reach - w)), ps = raw.map((p): At => [p[0] + x, p[1] + y])
    const [a, b, c] = ps, twice = Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])), long = [[a, b], [b, c], [c, a]].map(([p, q]) => (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2)
    return twice >= least && twice <= 14 && new Set(long).size === 3 && twice ** 2 >= Math.max(...long) * (tall > 3 ? 7 : 4) ? ps : null
  })
}
/** Whether two shapes keep clear of each other, by the boxes around them. */
export const apart = (p: readonly At[], q: readonly At[], gap = 1): boolean => [0, 1].some((i) => Math.min(...p.map((a) => a[i])) >= Math.max(...q.map((a) => a[i])) + gap || Math.min(...q.map((a) => a[i])) >= Math.max(...p.map((a) => a[i])) + gap)
export { algebra, m, N, str, until } from '../parts.ts'
export { signOf } from '../../alg/write.ts'
export { neg, sum }
export { fadd, fdiv, fmul, fneg, fsub, frac, feq } from '../../../frac.ts'
export { gcd, S, showFrac } from '../../build.ts'
export { pt, yIs, signed, choice, three } from '../kit.ts'
export { add, cmp, cutOff, D, fcmp, mul, scaled, sub }
export type { At, Dec, Diagram, Figure, FigureAngle, FigureSide, Frac, FullMaker, Grid, Option, Problem, Tier }
