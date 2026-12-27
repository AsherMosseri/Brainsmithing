// Logic grids and cryptarithms as they're played: the same saved shape, undo
// and log as the other puzzles (play.ts), with moves, a check and hints of
// their own. Fetched with their screen, when one of them opens.

import type { Rng } from '../../engine/rng.ts'
import type { CluedId } from '../catalog.ts'
import { besides, nextStep, NO, YES } from './grids/reason.ts'
import { blocksOf, cellOf, listsIn, peopleIn, refsOf, type GridPuzzle, type Ref } from './grids/clue.ts'
import { makingGrid } from './grids/make.ts'
import { labelOf, readable, titleOf } from './grids/say.ts'
import type { Grade } from './grid.ts'
import { bit } from './grid.ts'
import { makingSum } from './letters/make.ts'
import { nextLetter } from './letters/reason.ts'
import { digitsOf, type SumPuzzle } from './letters/sum.ts'
import { isGiven, moved, said, type Hint, type Play } from './play.ts'

export type Clued = GridPuzzle | SumPuzzle
export type GridPlay = Play<GridPuzzle>
export type SumPlay = Play<SumPuzzle>
export const isGrid = (g: Play<Clued>): g is GridPlay => g.p.kind === 'grids'

/** Bump when the same seed would make another puzzle. */
export const CLUED_V = 2
export const makingClued = (id: CluedId, size: number, grade: Grade, r: Rng): Generator<void, Clued> => (id === 'grids' ? makingGrid(size, grade, r) : makingSum(size, grade, r))

/** What a puzzle is known again by when the next one is made: a cryptarithm's sum, whatever its letters, and its words. A grid is never the same twice. */
export const traceOf = (p: Clued): string => (p.kind === 'sums' ? `${digitsOf(p)} ${[...p.words.slice(0, 2)].sort().join('+')}+${p.words[2]}` : '')
export const isAgain = (p: Clued, last: string): boolean => traceOf(p).split(' ').some((x) => x && last.split(' ').includes(x))

/** Whether a puzzle kept on the device can still be read, if a setting or a list has changed since. */
export const canRead = (p: Clued): boolean => p.kind === 'sums' || readable(p)

// ---------- grids ----------

// Notes hold two marks of their own on a grid: on a square, that its no came
// with a yes; at a clue's place in the list, that the clue is ticked off.
const CAME = 1, TICKED = 2

export const isTicked = (g: GridPlay, clue: number) => (g.notes[clue] & TICKED) !== 0
export const tick = (g: GridPlay, clue: number, now: number): GridPlay => moved(g, { vals: g.vals, notes: g.notes.map((x, i) => (i === clue ? x ^ TICKED : x)) }, now)

/**
 * Marks a square: 0 empty, NO or YES. With `fill`, a yes also marks a no in
 * each empty square of its row and column. Those go again with the yes,
 * unless another yes stands behind them.
 *
 * A no in an empty square leaves what's said as it is, when that's a hint or
 * that something's off: it's as true as before, and on the way to a yes the
 * board mustn't move under the finger. The yes clears it.
 */
export function mark(g: GridPlay, i: number, v: number, fill: boolean, now: number): GridPlay {
  if (g.vals[i] === v) return g
  const vals = [...g.vals], notes = [...g.notes], near = besides(g.p.n, i), was = vals[i]
  vals[i] = v
  notes[i] &= ~CAME
  if (was === YES) for (const j of near) if (vals[j] === NO && notes[j] & CAME && !besides(g.p.n, j).some((k) => vals[k] === YES)) { vals[j] = 0; notes[j] &= ~CAME }
  if (v === YES && fill) for (const j of near) if (!vals[j]) { vals[j] = NO; notes[j] |= CAME }
  const on = moved(g, { vals, notes }, now), to = v === NO && !was && (g.look.length || wrong(g)) ? { ...on, say: g.say, look: g.look } : on
  return isFull(to) && !isDone(to) ? { ...to, say: [`That’s everyone, but not quite there. ${wrong(to)}`] } : to
}
/** A tap: empty, no, yes, and empty again. */
export const tap = (g: GridPlay, i: number, fill: boolean, now: number): GridPlay => mark(g, i, (g.vals[i] + 1) % 3, fill, now)

/** What the yeses have put together so far: "Amara, rabbit, Monday", each in the order of the lists. */
export function together(g: GridPlay): Ref[][] {
  const n = peopleIn(g.p.n), lists = listsIn(g.p.n), of = Array.from({ length: n * lists }, (_, i) => i)
  g.vals.forEach((v, i) => {
    if (v !== YES) return
    const [a, b] = refsOf(g.p.n, i).map(([l, k]) => of[l * n + k])
    for (let k = 0; k < of.length; k++) if (of[k] === b) of[k] = a
  })
  return [...new Set(of)].map((x) => of.flatMap((y, k): Ref[] => (x === y ? [[Math.floor(k / n), k % n]] : []))).filter((x) => x.length > 1).sort(([a], [b]) => a[0] - b[0] || a[1] - b[1])
}

// ---------- cryptarithms ----------

/** Gives a letter its digit; the same one again takes it back. A letter's value is its digit and one more, so 0 is none. */
export function putDigit(g: SumPlay, l: number, digit: number | null, now: number): SumPlay {
  if (isGiven(g.p, l)) return { ...g, say: [`${g.p.letters[l]} came with the puzzle.`], look: [l] }
  const v = digit === null || g.vals[l] === digit + 1 ? 0 : digit + 1
  if (!v && !g.vals[l] && !g.notes[l]) return g
  const vals = g.vals.map((x, i) => (i === l ? v : x)), notes = g.notes.map((x, i) => (i === l ? 0 : v ? x & ~bit(v) : x))
  const to = moved(g, { vals, notes }, now)
  return isFull(to) && !isDone(to) ? { ...to, say: [`That’s every letter, but not quite there. ${wrong(to)}`] } : to
}
/** Adds or takes away a small note of a digit it could be. */
export function noteDigit(g: SumPlay, l: number, digit: number, now: number): SumPlay {
  if (isGiven(g.p, l)) return { ...g, say: [`${g.p.letters[l]} came with the puzzle.`], look: [l] }
  if (g.vals[l]) return { ...g, say: [`${g.p.letters[l]} has a digit already. Clear it to make notes.`], look: [l] }
  return moved(g, { vals: g.vals, notes: g.notes.map((x, i) => (i === l ? x ^ bit(digit + 1) : x)) }, now)
}

// ---------- done, and the gentle check ----------

/** Everyone has something from every list, right or not; or every letter has a digit. */
function isFull(g: Play<Clued>): boolean {
  if (!isGrid(g)) return !g.vals.includes(0)
  const all = together(g)
  return g.p.people.every((_, i) => { const mine = all.find((x) => x[0][0] === 0 && x.some(([l, k]) => l === 0 && k === i)); return !!mine && new Set(mine.map(([l]) => l)).size === listsIn(g.p.n) })
}
/** On a grid the yeses are enough: the noes needn't be marked, nor what follows from two yeses. */
export function isDone(g: Play<Clued>): boolean {
  const want = g.p.solution
  return isGrid(g) ? isFull(g) && g.vals.every((v, i) => v !== YES || want[i] === YES) : g.vals.every((v, i) => v === want[i])
}

/** That something's off, and what anyone could see is, but never where. Null when it all fits. */
function wrong(g: Play<Clued>): string | null {
  const { vals } = g, want = g.p.solution
  if (isGrid(g)) {
    if (vals.every((v, i) => !v || v === want[i])) return null
    return vals.some((v, i) => v === YES && besides(g.p.n, i).some((j) => vals[j] === YES)) ? 'Two yeses share a row or a column, and only one of them can be right.' : 'Something’s off: a mark doesn’t fit the clues.'
  }
  if (vals.every((v, l) => !v || v === want[l])) return null
  const { words, letters } = (g as SumPlay).p
  if (vals.some((v, l) => v && vals.indexOf(v) !== l)) return 'Two letters have the same digit, and each needs one of its own.'
  if (words.some((w) => vals[letters.indexOf(w[0])] === 1)) return 'A number starts with 0, and none can.'
  return 'Something’s off: a digit doesn’t work out.'
}

export function check<P extends Clued>(g: Play<P>, now: number): Play<P> {
  const begun = g.vals.some((v, i) => v !== 0 && !isGiven(g.p, i))
  return { ...g, ...said(g, now, [wrong(g) ?? (begun ? 'Everything so far fits.' : 'Nothing to check yet.')]) }
}

// ---------- hints ----------

const FIRST = 'Put that right first, or use Undo, and the next step is easier to see.'

/** The next step from here and why, or about where something has to be put right first. Places from the end of the board on are clues. */
export function hint(g: Play<Clued>): Hint | null {
  const { vals } = g
  if (isGrid(g)) {
    const { p } = g, bad = vals.findIndex((v, i) => v !== 0 && v !== p.solution[i]), n = peopleIn(p.n)
    if (bad !== -1) {
      const k = Math.floor(bad / (n * n)), [a, b] = blocksOf(listsIn(p.n))[k]
      return { say: [`A mark in ${titleOf(p, a)} and ${titleOf(p, b).toLowerCase()} doesn’t fit. ${FIRST}`], look: [], at: k * n * n }
    }
    const s = nextStep(p, vals)
    return s && { say: s.why(), look: [...s.set.map(([c]) => c), ...(s.clue === undefined ? [] : [vals.length + s.clue])], at: s.set[0][0] }
  }
  const { p } = g as SumPlay, bad = vals.findIndex((v, l) => v !== 0 && v !== p.solution[l])
  if (bad !== -1) return { say: [`A digit in ${p.words.find((w) => w.includes(p.letters[bad]))} doesn’t fit. ${FIRST}`], look: [], at: bad }
  const f = nextLetter(p, vals.map((v) => (v ? v - 1 : null)))
  return f && { say: f.steps.length ? f.steps.map((s) => s.why) : [`Every other digit is taken, so ${p.letters[f.letter]} is ${f.digit}.`], look: [f.letter], at: f.letter }
}

/** The answer in one line, for the log. */
export function answerText(p: Clued): string {
  if (p.kind === 'sums') { const [a, b, c] = p.words.map((w) => [...w].map((x) => p.solution[p.letters.indexOf(x)] - 1).join('')); return `${a} + ${b} = ${c}` }
  return p.people.map((name, i) => `${name}: ${p.lists.map((_, l) => labelOf(p, [l + 1, p.people.findIndex((_, k) => p.solution[cellOf(p.n, [0, i], [l + 1, k])] === YES)])).join(', ')}`).join('; ')
}
