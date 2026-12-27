// A logic grid: a few people, and lists of things, places and times; each
// person goes with one from each list. This file has what a clue can say,
// whether it's true of an answer, and the full solver, which goes through
// every answer there could be. It knows nothing of the solver that reasons
// (reason.ts), so a mistake in one shows up against the other.

import type { Grade } from '../grid.ts'

/** Something on a list: which list (0 is the people), and which one on it. */
export type Ref = readonly [list: number, item: number]

/**
 * What a clue says of who goes with what. `turn` and `by` are only for its
 * wording: which of the ways to say it (say.ts).
 */
export type Clue = { turn: number } & (
  | { k: 'is' | 'not'; a: Ref; b: Ref }
  /** a goes with neither b nor c, which are on one list. */
  | { k: 'neither'; a: Ref; b: Ref; c: Ref }
  /** Three different people. */
  | { k: 'apart'; a: Ref; b: Ref; c: Ref }
  /** a goes with b or c, which are on one list. */
  | { k: 'or'; a: Ref; b: Ref; c: Ref }
  /** a goes with just one of b and c, which are on two lists. */
  | { k: 'one'; a: Ref; b: Ref; c: Ref }
  /** On the list in order, a's comes after b's; right after it when `next`. */
  | { k: 'more'; a: Ref; b: Ref; next: boolean }
  /** Of a and b, one goes with x and the other with y, which are on one list. */
  | { k: 'pair'; a: Ref; b: Ref; x: Ref; y: Ref }
)

/** The kind of reasoning a clue calls for by itself: said outright, one or the other, an order, two at once. */
export const familyOf = (c: Clue): Grade => (c.k === 'or' || c.k === 'one' ? 2 : c.k === 'more' ? 3 : c.k === 'pair' ? 4 : 1)

/** A list of the puzzle: which one of its setting's, and which of the things on that, in the board's order. */
export interface List { of: number; items: number[] }

export interface GridPuzzle {
  kind: 'grids'
  /** People, then lists counting theirs: 43 is 4 people and 3 lists. */
  n: number
  grade: Grade
  /** The setting's id (settings.ts). */
  setting: string
  people: string[]
  /** The other lists. The one in order, when it's here, is last. */
  lists: List[]
  /** The last list goes in order. */
  ordered: boolean
  clues: Clue[]
  /** What each square holds in the answer: 1 a no, 2 a yes. */
  solution: number[]
}

export const peopleIn = (size: number) => Math.floor(size / 10)
export const listsIn = (size: number) => size % 10

// ---------- the board ----------

/** The pairs of lists, a square block each: the people beside every other list first. */
export function blocksOf(lists: number): readonly (readonly [number, number])[] {
  const out: [number, number][] = []
  for (let a = 0; a < lists; a++) for (let b = a + 1; b < lists; b++) out.push([a, b])
  return out
}
/** The square for two things on two lists, either way around. */
export function cellOf(size: number, a: Ref, b: Ref): number {
  if (a[0] > b[0]) return cellOf(size, b, a)
  const n = peopleIn(size), k = blocksOf(listsIn(size)).findIndex(([x, y]) => x === a[0] && y === b[0])
  return k * n * n + a[1] * n + b[1]
}
export const cellsIn = (size: number) => blocksOf(listsIn(size)).length * peopleIn(size) ** 2
/** The two things a square is for. */
export function refsOf(size: number, cell: number): [Ref, Ref] {
  const n = peopleIn(size), [a, b] = blocksOf(listsIn(size))[Math.floor(cell / (n * n))], at = cell % (n * n)
  return [[a, Math.floor(at / n)], [b, at % n]]
}

// ---------- an answer, and what's true of it ----------

/** For each list, whose each thing on it is. The people's own is 0, 1, 2… */
export type World = readonly (readonly number[])[]

export function isTrue(c: Clue, w: World): boolean {
  const of = (r: Ref) => w[r[0]][r[1]]
  const a = of(c.a), b = of(c.b)
  switch (c.k) {
    case 'is': return a === b
    case 'not': return a !== b
    case 'neither': return a !== b && a !== of(c.c)
    case 'apart': return a !== b && a !== of(c.c) && b !== of(c.c)
    case 'or': return a === b || a === of(c.c)
    case 'one': return (a === b) !== (a === of(c.c))
    case 'more': {
      // Where on the last list each person comes.
      const last = w[w.length - 1], up = last.indexOf(a) - last.indexOf(b)
      return c.next ? up === 1 : up > 0
    }
    case 'pair': return (a === of(c.x) && b === of(c.y)) || (a === of(c.y) && b === of(c.x))
  }
}

const orders = (n: number): number[][] => (n === 0 ? [[]] : orders(n - 1).flatMap((o) => Array.from({ length: n }, (_, i) => [...o.slice(0, i), n - 1, ...o.slice(i)])))
const known = new Map<number, World[]>()
/** Every answer there could be, with no clues: 36 for the smallest board, 13,824 for the largest. */
export function allWorlds(size: number): readonly World[] {
  let out = known.get(size)
  if (!out) {
    const n = peopleIn(size), all = orders(n), self = Array.from({ length: n }, (_, i) => i)
    out = [[self]]
    for (let k = 1; k < listsIn(size); k++) out = out.flatMap((w) => all.map((o) => [...w, o]))
    known.set(size, out)
  }
  return out
}
/** The answers that fit every clue, at most `most` of them. */
export function answers(size: number, clues: readonly Clue[], most = 2): World[] {
  const out: World[] = []
  for (const w of allWorlds(size)) if (clues.every((c) => isTrue(c, w))) { out.push(w); if (out.length >= most) break }
  return out
}
/** An answer as the board has it. */
export function boardOf(size: number, w: World): number[] {
  return Array.from({ length: cellsIn(size) }, (_, i) => { const [a, b] = refsOf(size, i); return w[a[0]][a[1]] === w[b[0]][b[1]] ? 2 : 1 })
}
