// Nonograms: each number beside a row or over a column is a run of filled
// squares, in order, with a gap between runs. The solver looks at one line at
// a time, the way a person does, so a puzzle it finishes never needs a guess.
// The pictures are abstract on purpose: scattered squares, made of nothing.

import type { Rng } from '../../engine/rng.ts'
import { list, type Grade } from './grid.ts'

/** A square: not known yet, filled, or known to be empty. */
export const OPEN = 0, FULL = 1, BLANK = 2
export type Mark = 0 | 1 | 2

export interface NonogramPuzzle {
  kind: 'nonogram'
  n: number
  grade: Grade
  rows: number[][]
  cols: number[][]
  /** 1 for a filled square, 2 for an empty one, row by row. */
  solution: Mark[]
}

export interface Line { name: string; cells: number[]; clue: number[] }

/** Runs of filled squares in a line, or [0] when it has none. */
export function runsOf(marks: readonly number[]): number[] {
  const out: number[] = []
  let run = 0
  for (const m of [...marks, BLANK]) { if (m === FULL) run++; else if (run) { out.push(run); run = 0 } }
  return out.length ? out : [0]
}

export function linesOf(p: Pick<NonogramPuzzle, 'n' | 'rows' | 'cols'>): Line[] {
  const ix = Array.from({ length: p.n }, (_, i) => i)
  return [
    ...ix.map((r) => ({ name: `row ${r + 1}`, cells: ix.map((c) => r * p.n + c), clue: p.rows[r] })),
    ...ix.map((c) => ({ name: `column ${c + 1}`, cells: ix.map((r) => r * p.n + c), clue: p.cols[c] })),
  ]
}

/** Every way a clue fits in a line that agrees with what's marked, as bits (square 1 is bit 0). */
export function linesFor(clue: readonly number[], marks: readonly Mark[]): number[] {
  const n = marks.length, out: number[] = []
  const go = (k: number, at: number, bits: number) => {
    if (k === clue.length || clue[k] === 0) {
      for (let i = at; i < n; i++) if (marks[i] === FULL) return
      out.push(bits)
      return
    }
    for (let s = at; s + clue[k] <= n; s++) {
      if (s > at && marks[s - 1] === FULL) return
      let ok = s + clue[k] === n || marks[s + clue[k]] !== FULL
      for (let i = s; ok && i < s + clue[k]; i++) ok = marks[i] !== BLANK
      if (ok) go(k + 1, s + clue[k] + 1, bits | (((1 << clue[k]) - 1) << s))
    }
  }
  go(0, 0, 0)
  return out
}

export interface LineStep { grade: Grade; line: Line; set: [cell: number, mark: Mark][]; why: string }

const some = (n: number) => (n === 1 ? '1 square' : `${n} squares`)
const clueWords = (c: readonly number[]) => (c[0] === 0 ? 'no filled squares' : list(c))
const blank = (n: number): Mark[] => Array<Mark>(n).fill(OPEN)

/** What a line gives away: squares that are the same in every way it can go. `from` is what it's allowed to look at. */
function sure(line: Line, marks: readonly Mark[], from: readonly Mark[]): [number, Mark][] {
  const ways = linesFor(line.clue, from)
  if (!ways.length) return []
  const all = ways.reduce((a, b) => a & b), any = ways.reduce((a, b) => a | b)
  return line.cells.flatMap((cell, i): [number, Mark][] => (marks[i] !== OPEN ? [] : (all >> i) & 1 ? [[cell, FULL]] : (any >> i) & 1 ? [] : [[cell, BLANK]]))
}

/** The plainest step on any line: from its clue alone, then finishing one off, then from its clue and its marks together. */
export function nextLine(p: Pick<NonogramPuzzle, 'n' | 'rows' | 'cols'>, marks: readonly Mark[], upTo: Grade = 2): LineStep | null {
  const lines = linesOf(p), at = (l: Line) => l.cells.map((i) => marks[i])
  for (const line of lines) {
    const now = at(line)
    if (!now.includes(OPEN)) continue
    const set = sure(line, now, blank(p.n))
    if (set.length) {
      const why = line.clue[0] === 0 ? `${cap(line.name)} has no filled squares, so all of it is empty.`
        : set.length === p.n ? `In ${line.name}, the clue ${clueWords(line.clue)} fits only one way.`
        : `In ${line.name}, the clue ${clueWords(line.clue)} leaves so little room that ${some(set.length)} ${set.length === 1 ? 'is' : 'are'} filled however it sits.`
      return { grade: 1, line, set, why }
    }
    const full = now.filter((m) => m === FULL).length, need = line.clue.reduce((a, b) => a + b, 0), open = line.cells.filter((_, i) => now[i] === OPEN)
    if (full === need) return { grade: 1, line, set: open.map((c) => [c, BLANK]), why: `${cap(line.name)} has all ${need} of its filled squares, so the rest is empty.` }
    if (full + open.length === need) return { grade: 1, line, set: open.map((c) => [c, FULL]), why: `${cap(line.name)} needs ${need} filled squares, and only that many places are left.` }
  }
  if (upTo < 2) return null
  for (const line of lines) {
    const now = at(line)
    if (!now.includes(OPEN)) continue
    const set = sure(line, now, now)
    if (!set.length) continue
    const filled = set.filter(([, m]) => m === FULL).length, empty = set.length - filled
    const what = [filled ? `${some(filled)} filled` : '', empty ? `${some(empty)} empty` : ''].filter(Boolean).join(' and ')
    return { grade: 2, line, set, why: `Look at ${line.name}: ${clueWords(line.clue)}. Every way that fits the marks already there has ${what} in the same place.` }
  }
  return null
}
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

export function solveLines(p: Pick<NonogramPuzzle, 'n' | 'rows' | 'cols'>, upTo: Grade = 2, start?: readonly Mark[]): { marks: Mark[]; grade: Grade } | null {
  const marks = start ? [...start] : blank(p.n * p.n)
  let grade: Grade = 1
  while (marks.includes(OPEN)) {
    const s = nextLine(p, marks, upTo)
    if (!s) return null
    if (s.grade > grade) grade = s.grade
    for (const [c, m] of s.set) marks[c] = m
  }
  return { marks, grade }
}

/** How many pictures match the clues, stopping at `most`: row by row, by trying every way each row can go. Shares only runsOf with the solver. */
export function* countingPictures(p: Pick<NonogramPuzzle, 'n' | 'rows' | 'cols'>, most = 2): Generator<void, number> {
  const { n } = p
  const byClue = new Map<string, number[]>()
  for (let bits = 0; bits < 1 << n; bits++) {
    const clue = String(runsOf(Array.from({ length: n }, (_, i) => (bits >> i) & 1 ? FULL : BLANK)))
    byClue.set(clue, [...(byClue.get(clue) ?? []), bits])
  }
  yield
  const rows: number[] = []
  let found = 0, tried = 0
  const colOk = (c: number) => {
    const want = p.cols[c]
    let k = 0, run = 0
    for (const b of rows) {
      if ((b >> c) & 1) { if (++run > (want[k] ?? 0)) return false } else if (run) { if (run !== want[k]) return false; k++; run = 0 }
    }
    if (rows.length < n) return true
    if (run) { if (run !== want[k]) return false; k++ }
    return k === (want[0] === 0 ? 0 : want.length)
  }
  function* go(r: number): Generator<void, void> {
    if (r === n) { found++; return }
    for (const bits of byClue.get(String(p.rows[r])) ?? []) {
      if (++tried % 500 === 0) yield
      rows.push(bits)
      let ok = true
      for (let c = 0; ok && c < n; c++) ok = colOk(c)
      if (ok) yield* go(r + 1)
      rows.pop()
      if (found >= most) return
    }
  }
  yield* go(0)
  return found
}

/** A cross with bent arms, either way round, is a hateful sign: no picture may hold one, however small the chance. */
const HOOKED = [[1, 0, 1, 1, 1, 1, 0, 1, 0, 0, 1, 1, 1, 1, 1, 0, 0, 1, 0, 1, 1, 1, 1, 0, 1], [1, 1, 1, 0, 1, 0, 0, 1, 0, 1, 1, 1, 1, 1, 1, 1, 0, 1, 0, 0, 1, 0, 1, 1, 1]]
export function holdsHooked(n: number, full: readonly boolean[]): boolean {
  for (let r = 0; r + 5 <= n; r++) for (let c = 0; c + 5 <= n; c++) {
    for (const h of HOOKED) if (h.every((x, i) => full[(r + Math.floor(i / 5)) * n + c + (i % 5)] === (x === 1))) return true
  }
  return false
}

/** One try at a picture whose clues can be worked out at this grade; null when they can't. */
export function* tryNonogram(n: number, grade: Grade, r: Rng): Generator<void, NonogramPuzzle | null> {
  const share = grade === 1 ? 0.62 : 0.55
  const full = Array.from({ length: n * n }, () => r.bool(share))
  if (holdsHooked(n, full)) return null
  const solution = full.map((f): Mark => (f ? FULL : BLANK))
  const lines = linesOf({ n, rows: [], cols: [] }).map((l) => runsOf(l.cells.map((i) => solution[i])))
  const p: NonogramPuzzle = { kind: 'nonogram', n, grade, rows: lines.slice(0, n), cols: lines.slice(n), solution }
  // An empty line or a full one gives its whole self away; one is enough.
  if (lines.filter((x) => x[0] === 0 || x[0] === n).length > 1) return null
  yield
  const got = solveLines(p, grade)
  if (!got || got.grade !== grade) return null
  yield
  return (yield* countingPictures(p)) === 1 ? p : null
}
