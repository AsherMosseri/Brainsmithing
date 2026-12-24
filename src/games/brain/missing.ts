// Missing piece: a 3 by 3 board of figures, or a row of numbers, with one left
// out. A pattern can always be read more than one way, so each is checked
// against every rule the game knows: all that fit what's shown have to agree
// on what's missing, or it isn't used.

import type { Rng } from '../../engine/rng.ts'
import { FEATURE_WORDS, FEATURES, figureKey, sameFigure, THIRDS, type Feature, type Figure, type Third } from './figure.ts'

// ---------- figures ----------

/** How a feature goes along each row. */
type Way = 'row' | 'step' | 'once' | 'adds'
export interface Board {
  /** Nine figures, row by row; the last is the missing one. */
  cells: Figure[]
  options: Figure[]
  right: number
  /** What the rules were, in words, for after the answer. */
  why: string[]
}
/** How many features change, and whether some change in a way of their own (each row has all three, or the numbers add up). */
const SHAPE_LEVELS: readonly { features: number; own: boolean }[] = [
  { features: 1, own: false }, { features: 2, own: false }, { features: 2, own: true }, { features: 3, own: false }, { features: 3, own: true }, { features: 4, own: true },
]

const inRow = (i: number) => [i * 3, i * 3 + 1, i * 3 + 2], inCol = (i: number) => [i, i + 3, i + 6]
const other = (a: number, b: number) => (3 - a - b) as Third

/**
 * What the ninth value could be, by every rule that fits the eight shown: the
 * same everywhere, along each line, each of the three once a line, or (for the
 * count) the first two of a line adding up to the third.
 */
export function readings(v: readonly number[], count: boolean): Set<number> {
  const out = new Set<number>()
  if (v.slice(0, 8).every((x) => x === v[0])) out.add(v[0])
  for (const line of [inRow, inCol]) {
    const [a, b, c] = [0, 1, 2].map((i) => line(i).map((k) => v[k]))
    if (a[0] === a[1] && a[1] === a[2] && b[0] === b[1] && b[1] === b[2] && c[0] === c[1]) out.add(c[0])
    if (new Set(a).size === 3 && new Set(b).size === 3 && c[0] !== c[1]) out.add(other(c[0], c[1]))
    const sum = (x: number[]) => x[0] + 1 + x[1]
    if (count && sum(a) === a[2] && sum(b) === b[2] && sum(c) <= 2) out.add(sum(c))
  }
  return out
}

function lay(way: Way, r: Rng): Third[] {
  const vs = r.shuffle(THIRDS)
  switch (way) {
    case 'row': return vs.flatMap((v) => [v, v, v])
    case 'step': return [...THIRDS, ...THIRDS, ...THIRDS]
    case 'once': { const up = r.bool() ? 1 : 2; return [0, 1, 2].flatMap((row) => [0, 1, 2].map((c) => vs[(row * up + c) % 3])) }
    case 'adds': return r.shuffle<Third[]>([[0, 0, 1], [0, 1, 2], [1, 0, 2]]).flat()
  }
}
function sayWay(f: Feature, way: Way): string {
  const it = FEATURE_WORDS[f]
  switch (way) {
    case 'row': return `The ${it} stays the same along each row.`
    case 'step': return f === 'count' ? 'The number of shapes goes up by one along each row.' : `The ${it} changes along each row, the same way every time.`
    case 'once': return f === 'count' ? 'Each row has one, two and three shapes, in some order.' : `Each row has all three kinds of ${f === 'shape' ? 'shape' : f === 'fill' ? 'filling' : 'frame'}, in some order.`
    case 'adds': return 'The first two numbers of shapes in a row add up to the third.'
  }
}

export function makeBoard(r: Rng, step: number): Board {
  const { features, own } = SHAPE_LEVELS[step]
  for (;;) {
    const moving = r.shuffle(FEATURES).slice(0, features)
    const ways = new Map<Feature, Way>(moving.map((f, k) => [f, own && k === 0 ? (f === 'count' && r.bool() ? 'adds' : 'once') : own && r.bool(0.4) ? 'once' : r.pick(['row', 'step'] as const)]))
    // Two features doing the same thing is one pattern, not two.
    if (features === 2 && new Set(ways.values()).size < 2) continue
    const still = Object.fromEntries(FEATURES.map((f) => [f, f === 'frame' ? 0 : r.pick(THIRDS)])) as Figure
    const cols = new Map(moving.map((f) => [f, lay(ways.get(f)!, r)]))
    const cells = Array.from({ length: 9 }, (_, i): Figure => ({ ...still, ...Object.fromEntries(moving.map((f) => [f, cols.get(f)![i]])) }))
    if (!FEATURES.every((f) => { const s = readings(cells.map((c) => c[f]), f === 'count'); return s.size === 1 && s.has(cells[8][f]) })) continue
    const options = wrongOnes(cells, moving, r)
    const right = r.int(0, options.length)
    options.splice(right, 0, cells[8])
    return { cells, options, right, why: moving.map((f) => sayWay(f, ways.get(f)!)) }
  }
}
/** Three near ones: each off by a feature that was changing, and different from each other. */
function wrongOnes(cells: readonly Figure[], moving: readonly Feature[], r: Rng): Figure[] {
  const out: Figure[] = [], right = cells[8]
  const off = (f: Figure, k: Feature): Figure => ({ ...f, [k]: r.pick(THIRDS.filter((v) => v !== f[k])) })
  for (let tries = 0; out.length < 3; tries++) {
    let f = off(right, r.pick(moving))
    if (tries > 5 || r.bool(0.4)) f = off(f, r.pick(tries > 10 ? FEATURES : moving))
    if (!sameFigure(f, right) && !out.some((x) => figureKey(x) === figureKey(f))) out.push(f)
  }
  return out
}

// ---------- numbers ----------

export interface Sequence { shown: number[]; next: number; why: string }
export const SHOWN = 6

/** One kind of pattern: what comes next if it fits all the numbers shown, else null. */
type Reader = (xs: readonly number[]) => number | null
const diffs = (xs: readonly number[]) => xs.slice(1).map((x, i) => x - xs[i])
const allSame = (xs: readonly number[]) => xs.every((x) => x === xs[0])
export const READERS: Record<string, Reader> = {
  steps: (xs) => { const d = diffs(xs); return allSame(d) ? xs.at(-1)! + d[0] : null },
  growing: (xs) => { const d = diffs(xs), dd = diffs(d); return allSame(dd) ? xs.at(-1)! + d.at(-1)! + dd[0] : null },
  turns: (xs) => { const d = diffs(xs); return d.every((x, i) => x === d[i % 2]) ? xs.at(-1)! + d[d.length % 2] : null },
  // Covers plain multiplying too: that's this with nothing added.
  timesPlus: (xs) => {
    if (xs[1] === xs[0]) return null
    const m = (xs[2] - xs[1]) / (xs[1] - xs[0]), c = xs[1] - m * xs[0]
    return Number.isInteger(m) && xs.every((x, i) => i === 0 || x === xs[i - 1] * m + c) ? xs.at(-1)! * m + c : null
  },
  lastTwo: (xs) => (xs.every((x, i) => i < 2 || x === xs[i - 1] + xs[i - 2]) ? xs.at(-1)! + xs.at(-2)! : null),
  twoInOne: (xs) => {
    const even = xs.filter((_, i) => i % 2 === 0), odd = xs.filter((_, i) => i % 2 === 1)
    return allSame(diffs(even)) && allSame(diffs(odd)) ? (xs.length % 2 ? odd : even).at(-1)! + (xs.length % 2 ? diffs(odd) : diffs(even))[0] : null
  },
}
/** What could come next, by every pattern the game knows. */
export const nextBy = (xs: readonly number[]): Set<number> => new Set(Object.values(READERS).flatMap((f) => { const v = f(xs); return v === null ? [] : [v] }))

const grow = (first: number, by: (x: number, i: number) => number) => { const xs = [first]; while (xs.length <= SHOWN) xs.push(by(xs.at(-1)!, xs.length - 1)); return xs }

export function makeSequence(r: Rng, step: number): Sequence {
  for (;;) {
    const [xs, why] = draw(r, step)
    const shown = xs.slice(0, SHOWN), next = xs[SHOWN], all = nextBy(shown)
    if (all.size === 1 && all.has(next) && xs.every((x) => x >= 0 && x <= 9999) && new Set(shown).size > 3) return { shown, next, why }
  }
}
function draw(r: Rng, step: number): [number[], string] {
  switch (step) {
    case 0: { const d = r.int(2, 12); return [grow(r.int(1, 40), (x) => x + d), `Each number is ${d} more than the one before.`] }
    case 1: { const d = r.int(3, 15); return [grow(r.int(90, 140), (x) => x - d), `Each number is ${d} less than the one before.`] }
    case 2: { const m = r.pick([2, 2, 3]); return [grow(r.int(1, m === 2 ? 9 : 5), (x) => x * m), `Each number is ${m} times the one before.`] }
    case 3: { const a = r.int(1, 6), g = r.int(1, 4); return [grow(r.int(1, 20), (x, i) => x + a + g * i), `The steps grow by ${g} each time: ${[0, 1, 2].map((i) => a + g * i).join(', ')} and so on.`] }
    case 4: {
      const up = r.int(5, 14), down = r.int(1, up - 2)
      return [grow(r.int(1, 30), (x, i) => (i % 2 ? x - down : x + up)), `Two steps take turns: add ${up}, then take away ${down}.`]
    }
    case 5: { const m = r.pick([2, 2, 3]), c = r.pick([-1, 1, 2, 3]); return [grow(r.int(2, 5), (x) => x * m + c), `Each number is ${m} times the one before, ${c < 0 ? `less ${-c}` : `plus ${c}`}.`] }
    case 6: {
      const a = r.int(1, 20), b = r.int(20, 60), p = r.int(2, 9), q = r.pick([-1, 1]) * r.int(2, 9)
      return [Array.from({ length: SHOWN + 1 }, (_, i) => (i % 2 ? b + q * ((i - 1) / 2) : a + p * (i / 2))), `Two patterns take turns. The 1st, 3rd and 5th go up by ${p}, and the ones between go ${q < 0 ? `down by ${-q}` : `up by ${q}`}.`]
    }
    default: { const a = r.int(1, 9), b = r.int(1, 12); const xs = [a, b]; while (xs.length <= SHOWN) xs.push(xs.at(-1)! + xs.at(-2)!); return [xs, 'Each number is the two before it added together.'] }
  }
}
