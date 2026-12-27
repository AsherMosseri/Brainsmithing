// The solver that reasons as a person would: the plainest step there is, each
// with its reason in words. It never supposes anything, so a grid it finishes
// needs no guess. How hard a grid is comes from the hardest step it had to
// take: 1, what's said outright, what's left, and what follows from who's who;
// 2, one or the other; 3, an order; 4, two things at once.

import type { Grade } from '../grid.ts'
import { cellOf, cellsIn, listsIn, peopleIn, refsOf, type GridPuzzle, type Ref } from './clue.ts'
import { fact, listOf, sayClue, someone, told, type Told } from './say.ts'

export const NO = 1, YES = 2
/** 0 for nothing yet, NO or YES, by square. */
export type Marks = number[]

export type Known = Told & Pick<GridPuzzle, 'n' | 'clues'>
export interface GridStep {
  grade: Grade
  /** The squares it settles, and what each is. */
  set: [cell: number, mark: number][]
  /** The clue it reads, by its place in the list. */
  clue?: number
  why: () => string[]
}

const same = (a: Ref, b: Ref) => a[0] === b[0] && a[1] === b[1]

/** Every no that a yes brings: the rest of its row and its column. Too plain to be a step. */
export function withNoes(size: number, marks: readonly number[]): Marks {
  const out = [...marks]
  marks.forEach((m, i) => { if (m === YES) for (const j of besides(size, i)) if (!out[j]) out[j] = NO })
  return out
}
/** The other squares of this one's row and column, in its own block. */
export function besides(size: number, cell: number): number[] {
  const n = peopleIn(size), block = Math.floor(cell / (n * n)) * n * n, at = cell - block, r = Math.floor(at / n), c = at % n
  return Array.from({ length: n }, (_, k) => k).flatMap((k) => [...(k === c ? [] : [block + r * n + k]), ...(k === r ? [] : [block + k * n + c])])
}

const lower = (s: string) => s.replace(/^(Whoever|The person who|Neither|Either)\b/, (w) => w.charAt(0).toLowerCase() + w.slice(1))

/** The name of a thing after what its people did: "Monday". */
const say = (p: Told, r: Ref) => told(p, [r])
/** What's settled, in a sentence or two starting "So". */
function so(p: Known, set: readonly [number, number][]): string {
  const pairs = set.map(([c, m]) => [...refsOf(p.n, c), m] as const)
  // Noes that share one side read as one sentence.
  for (const side of [0, 1] as const) {
    const near = pairs.map((x): Ref => x[side]), far = pairs.map((x): Ref => (side ? x[0] : x[1]))
    const a = near[0], bs = far
    if (pairs.length < 2 || !pairs.every((x, i) => x[2] === NO && same(near[i], a) && bs[i][0] === bs[0][0])) continue
    if (bs[0][0] === 0) return `So ${bs.length === 2 ? `neither ${say(p, bs[0])} nor ${say(p, bs[1])}` : `none of ${told(p, bs, 'and')}`} ${listOf(p, a[0]).did} ${say(p, a)}.`
    return `So ${someone(p, a)} ${listOf(p, bs[0][0]).didnt} ${told(p, bs)}.`
  }
  return pairs.map(([a, b, m], i) => (i ? `Also, ${lower(fact(p, a, b, m === YES))}` : `So ${lower(fact(p, a, b, m === YES))}`)).join(' ')
}

/** The plainest step from these marks, or null when nothing up to this grade follows from them. */
export function nextStep(p: Known, given: readonly number[], upTo: Grade = 4): GridStep | null {
  const { n: size, clues } = p, n = peopleIn(size), lists = listsIn(size), marks = withNoes(size, given)
  const ALL = Array.from({ length: n }, (_, i) => i), refs: Ref[] = Array.from({ length: lists }, (_, l) => ALL.map((i): Ref => [l, i])).flat()
  /** What's known of two things: of one list, they're the same or they're not. */
  const at = (a: Ref, b: Ref) => (a[0] === b[0] ? (a[1] === b[1] ? YES : NO) : marks[cellOf(size, a, b)])
  const left = (a: Ref, list: number) => ALL.filter((i) => at(a, [list, i]) !== NO)
  /** A step that settles whichever of these aren't settled yet. */
  const step = (grade: Grade, wants: readonly (readonly [Ref, Ref, number])[], why: () => string[], clue?: number): GridStep | null => {
    const set = wants.filter(([a, b]) => a[0] !== b[0] && !at(a, b)).map(([a, b, m]): [number, number] => [cellOf(size, a, b), m])
    return set.length ? { grade, set, why: () => [...(clue === undefined ? [] : [`Clue ${clue + 1}: ${sayClue(p, clues[clue])}`]), ...why(), so(p, set)], ...(clue === undefined ? {} : { clue }) } : null
  }
  const others = (list: number, but: readonly number[]): Ref[] => ALL.filter((i) => !but.includes(i)).map((i): Ref => [list, i])
  const none = () => []

  // ---------- 1: what's left, and who's who ----------
  for (const a of refs) for (let l = 0; l < lists; l++) {
    if (l === a[0]) continue
    const open = left(a, l)
    if (open.length !== 1 || at(a, [l, open[0]])) continue
    const gone = others(l, open)
    return step(1, [[a, [l, open[0]], YES]], () => [l === 0
      ? `${gone.length === 2 ? `Neither ${say(p, gone[0])} nor ${say(p, gone[1])}` : `None of ${told(p, gone, 'and')}`} ${listOf(p, a[0]).did} ${say(p, a)}, and that leaves one person.`
      : cap(`${someone(p, a)} ${listOf(p, l).didnt} ${told(p, gone)}, and that leaves one.`)])
  }
  // A yes first, then what it says of a person.
  let link: GridStep | null = null, rank = 9
  for (const a of refs) for (const b of refs) {
    if (a[0] === b[0] || at(a, b) !== YES) continue
    for (const c of refs) {
      const m = c[0] === a[0] ? 0 : at(a, c), r = (m === YES ? 0 : 2) + (b[0] === 0 || c[0] === 0 ? 0 : 1)
      if (c[0] === b[0] || !m || r >= rank || at(b, c)) continue
      link = step(1, [[b, c, m]], () => [`${fact(p, a, b, true)} ${fact(p, a, c, m === YES)}`])
      rank = r
    }
  }
  if (link && rank < 3) return link
  for (const [i, c] of clues.entries()) {
    const s = c.k === 'is' ? step(1, [[c.a, c.b, YES]], none, i) : c.k === 'not' ? step(1, [[c.a, c.b, NO]], none, i)
      : c.k === 'neither' ? step(1, [[c.a, c.b, NO], [c.a, c.c, NO]], none, i) : c.k === 'apart' ? step(1, [[c.a, c.b, NO], [c.a, c.c, NO], [c.b, c.c, NO]], none, i) : null
    // Said outright: the clue and what it settles would be the same words twice.
    if (s) return c.k === 'apart' ? s : { ...s, why: () => [`Clue ${i + 1} says it outright: ${sayClue(p, c)}`] }
  }
  if (link) return link
  if (upTo < 2) return null

  // ---------- 2: one or the other ----------
  for (const [i, c] of clues.entries()) {
    if (c.k === 'or') {
      const s = step(2, others(c.b[0], [c.b[1], c.c[1]]).map((x) => [c.a, x, NO] as const), none, i)
      if (s) return s
    }
    if (c.k === 'one') for (const [x, y] of [[c.b, c.c], [c.c, c.b]] as const) {
      const m = at(c.a, x), s = m ? step(2, [[c.a, y, m === YES ? NO : YES]], () => [fact(p, c.a, x, m === YES)], i) : null
      if (s) return s
    }
  }
  for (const a of refs) for (let l = 0; l < lists; l++) {
    if (l === a[0]) continue
    const open = left(a, l)
    if (open.length !== 2) continue
    const [x, y] = open.map((k): Ref => [l, k])
    for (const z of refs) {
      if (z[0] === l || z[0] === a[0] || at(a, z) || at(z, x) !== NO || at(z, y) !== NO) continue
      return step(2, [[a, z, NO]], () => [l === 0
        ? `Either ${say(p, x)} or ${say(p, y)} ${listOf(p, a[0]).did} ${say(p, a)}. Neither of them ${listOf(p, z[0]).did} ${say(p, z)}.`
        : `${cap(someone(p, a))} ${listOf(p, l).did} ${told(p, [x, y])}. ${cap(someone(p, z))} ${listOf(p, l).didnt} ${told(p, [x, y])}.`])
    }
  }
  if (upTo < 3) return null

  // ---------- 3: an order ----------
  const last = lists - 1
  for (const [i, c] of clues.entries()) {
    if (c.k !== 'more') continue
    const apart = step(3, [[c.a, c.b, NO]], () => ['Those are two different people.'], i)
    if (apart) return apart
    const A = left(c.a, last), B = left(c.b, last), end = (r: Ref, xs: readonly number[], edge: string) => (xs.length === n ? `Nothing on the list comes ${edge}.` : xs.length === 1 ? fact(p, r, [last, xs[0]], true) : `What’s left for ${someone(p, r)} is ${told(p, xs.map((x): Ref => [last, x]))}.`)
    const a = step(3, A.filter((x) => !B.some((y) => (c.next ? x === y + 1 : x > y))).map((x) => [c.a, [last, x], NO] as const), () => [end(c.b, B, `before ${say(p, [last, 0])}`)], i)
    if (a) return a
    const b = step(3, B.filter((y) => !A.some((x) => (c.next ? x === y + 1 : x > y))).map((y) => [c.b, [last, y], NO] as const), () => [end(c.a, A, `after ${say(p, [last, n - 1])}`)], i)
    if (b) return b
  }
  if (upTo < 4) return null

  // ---------- 4: two at once ----------
  for (const [i, c] of clues.entries()) {
    if (c.k !== 'pair') continue
    const l = c.x[0], rest = others(l, [c.x[1], c.y[1]])
    const s = step(4, [[c.a, c.b, NO]], () => ['Those are two different people.'], i) ?? step(4, rest.map((x) => [c.a, x, NO] as const), none, i) ?? step(4, rest.map((x) => [c.b, x, NO] as const), none, i)
    if (s) return s
    for (const z of refs) {
      if (z[0] === l || at(z, c.a) !== NO || at(z, c.b) !== NO) continue
      const t = step(4, [[z, c.x, NO], [z, c.y, NO]], () => [cap(`${someone(p, z)} isn’t either of those two people.`)], i)
      if (t) return t
    }
  }
  for (const a of refs) for (let l = 0; l < lists; l++) {
    if (l === a[0]) continue
    const open = left(a, l)
    if (open.length !== 2) continue
    const b = refs.find((r) => r[0] === a[0] && r[1] > a[1] && String(left(r, l)) === String(open))
    if (!b) continue
    const s = step(4, others(a[0], [a[1], b[1]]).flatMap((z) => open.map((k) => [z, [l, k], NO] as const)), () => [`Between them, ${someone(p, a)} and ${someone(p, b)} take ${told(p, open.map((k): Ref => [l, k]), 'and')}: nothing else is left for either.`])
    if (s) return s
  }
  return null
}
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

/** Everything that follows, step by step, with the hardest step it took; null when it gets stuck. */
export function solveGrid(p: Known, upTo: Grade = 4): { marks: Marks; grade: Grade; steps: number } | null {
  let marks: Marks = Array(cellsIn(p.n)).fill(0), grade: Grade = 1, steps = 0
  for (;;) {
    marks = withNoes(p.n, marks)
    if (!marks.includes(0)) return { marks, grade, steps }
    const s = nextStep(p, marks, upTo)
    if (!s) return null
    if (s.grade > grade) grade = s.grade
    for (const [c, m] of s.set) marks[c] = m
    steps++
  }
}
