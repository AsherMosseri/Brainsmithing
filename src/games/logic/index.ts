// The logic puzzles: which there are, in which sizes and grades, and how one is
// made. A puzzle that comes up in one or two tries is made fresh. The rarer
// ones start from a seed known to give one (seeds.ts, checked by a test), then
// are turned, mirrored and renumbered, which changes neither how hard they are
// nor that they have one answer. Either way it takes a few milliseconds, in
// slices, with no worker (decision 174).

import type { Rng } from '../../engine/rng.ts'
import { hash32, rng } from '../../engine/rng.ts'
import type { CluedId, PuzzleId } from '../catalog.ts'
import { run } from './count.ts'
import type { Grade } from './grid.ts'
import type { GridPuzzle } from './grids/clue.ts'
import { tryKnights, type KnightsPuzzle } from './knights.ts'
import type { SumPuzzle } from './letters/sum.ts'
import { tryNonogram, type NonogramPuzzle } from './nonogram.ts'
import { SEEDS } from './seeds.ts'
import { trySquare, type SquareKind, type SquarePuzzle } from './squares.ts'

export type Puzzle = SquarePuzzle | NonogramPuzzle | KnightsPuzzle
/** With the two that have a file of their own (clued.ts). Only their shapes are known here. */
export type AnyPuzzle = Puzzle | GridPuzzle | SumPuzzle

export interface Making { id: Exclude<PuzzleId, CluedId>; size: number; grade: Grade }

export const attempt = (m: Making, r: Rng): Generator<void, Puzzle | null> =>
  m.id === 'nonogram' ? tryNonogram(m.size, m.grade, r) : m.id === 'knights' ? tryKnights(m.size, m.grade, r) : trySquare(m.id as SquareKind, m.size, m.grade, r)

/** Bump when a puzzle from a seed changes. */
export const MAKER_V = 1
/** A puzzle's seed, from anything that names it. */
export const seedOf = (name: string) => hash32(name)
export const seedName = (m: Making, k: number) => `${m.id}:${m.size}:${m.grade}:${k}`
export const seedsFor = (m: Making): readonly number[] | undefined => SEEDS[`${m.id}:${m.size}:${m.grade}`]

/** A puzzle, made in slices of a few milliseconds. */
export function* making(m: Making, r: Rng): Generator<void, Puzzle> {
  const known = seedsFor(m)
  if (known) {
    const p = yield* attempt(m, rng(seedName(m, r.pick(known))))
    if (!p) throw new Error(`the seeds for ${m.id} ${m.size} are out of date`)
    return twist(p, r)
  }
  for (;;) {
    const p = yield* attempt(m, r)
    if (p) return p
  }
}
export const makeNow = (m: Making, r: Rng): Puzzle => run(making(m, r))

const SLICE_MS = 8
/** Makes one without holding up the page: a few milliseconds of work, then the browser gets its turn. */
export const makeSoon = (m: Making, r: Rng, now?: () => number): Promise<Puzzle> => inSlices(making(m, r), now)
export async function inSlices<T>(it: Generator<void, T>, now: () => number = () => performance.now()): Promise<T> {
  for (;;) {
    const until = now() + SLICE_MS
    while (now() < until) { const x = it.next(); if (x.done) return x.value }
    await new Promise((done) => setTimeout(done, 0))
  }
}

/** The same puzzle turned over, or on its side, or with its numbers swapped around where its rules allow. */
export function twist(p: Puzzle, r: Rng): Puzzle {
  if (p.kind === 'knights' || p.kind === 'nonogram') return p
  const { n } = p, flipR = r.bool(), flipC = r.bool()
  // A 6 by 6 Sudoku's boxes are wider than tall, so it can't go on its side.
  const side = (!p.box || p.box[0] === p.box[1]) && r.bool()
  const to = (i: number) => {
    let y = Math.floor(i / n), x = i % n
    if (flipR) y = n - 1 - y
    if (flipC) x = n - 1 - x
    return side ? x * n + y : y * n + x
  }
  const names = r.shuffle(Array.from({ length: n }, (_, i) => i + 1)), upside = p.kind === 'futoshiki' && r.bool()
  const num = (v: number) => (v === 0 ? 0 : p.kind === 'sudoku' ? names[v - 1] : upside ? n + 1 - v : v)
  const move = (xs: readonly number[]) => { const out = [...xs]; xs.forEach((v, i) => { out[to(i)] = num(v) }); return out }
  const q: SquarePuzzle = { ...p, givens: move(p.givens), solution: move(p.solution) }
  if (p.signs) q.signs = p.signs.map(([a, b]) => (upside ? [to(b), to(a)] : [to(a), to(b)]))
  if (p.cages) q.cages = p.cages.map((c) => ({ ...c, cells: c.cells.map(to).sort((a, b) => a - b) })).sort((a, b) => a.cells[0] - b.cells[0])
  if (p.edges) {
    let { top, bottom, left, right } = p.edges
    if (flipR) [top, bottom, left, right] = [bottom, top, [...left].reverse(), [...right].reverse()]
    if (flipC) [left, right, top, bottom] = [right, left, [...top].reverse(), [...bottom].reverse()]
    if (side) [top, left, bottom, right] = [left, top, right, bottom]
    q.edges = { top, bottom, left, right }
  }
  return q
}
