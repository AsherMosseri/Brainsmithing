// Making a cryptarithm: three words from the list that can add up (only 1 in 100
// can, so which ones is worked out beforehand, scripts/sum-trios.ts), one of the
// ways they do, and as few letters given as leave just one answer that the
// solver that reasons can reach, at just this grade: take any one of them back,
// and there's another answer, or a harder step.

import type { Rng } from '../../../engine/rng.ts'
import type { Grade } from '../grid.ts'
import { solveSum } from './reason.ts'
import { lettersOf, solutions, type SumPuzzle } from './sum.ts'
import { TRIOS } from './trios.ts'
import { WORDS } from './words.ts'

/** The most letters given, and the most steps to any one letter, by grade. */
const GIVEN: Record<Grade, number> = { 1: 3, 2: 2, 3: 1, 4: 0 }, STEPS: Record<Grade, number> = { 1: 3, 2: 5, 3: 7, 4: 9 }

/** One try with three words from the list, or with these ones: letters for one of the ways they add up. */
export function* trySum(n: number, grade: Grade, r: Rng, trio?: readonly [string, string, string]): Generator<void, SumPuzzle | null> {
  const [a, b, c] = trio ?? pickTrio(n, r)
  if (new Set([a, b, c]).size < 3) return null
  const words: [string, string, string] = [a.toUpperCase(), b.toUpperCase(), c.toUpperCase()], letters = lettersOf(words), many = letters.length
  if (many > 10 || many < n + 1) return null
  const all = solutions(words, 40)
  yield
  if (!all.length) return null
  const digits = r.pick(all), solution = digits.map((d) => d + 1), givens = Array<number>(many).fill(0)
  const fine = () => all.length < 40 && all.filter((x) => givens.every((v, l) => !v || x[l] === v - 1)).length === 1 && solveSum({ words, letters }, givens, grade)
  const order = r.shuffle(digits.map((_, l) => l))
  let used = 0
  while (!fine()) {
    if (used >= GIVEN[grade] || many - used <= 3) return null
    givens[order[used]] = solution[order[used]]
    used++
    yield
  }
  for (const l of order.slice(0, used)) { const v = givens[l]; givens[l] = 0; if (!fine()) givens[l] = v }
  // An easy one has something to start from.
  if (grade === 1 && !givens.some(Boolean)) return null
  const got = solveSum({ words, letters }, givens, grade)
  if (!got || got.grade !== grade || got.longest > STEPS[grade] || solutions(words, 2, givens.map((v) => (v ? v - 1 : null))).length !== 1) return null
  return { kind: 'sums', n, grade, words, letters, givens, solution }
}

/** Any three words of the right lengths. About 1 in 100 can add up. */
function pickTrio(n: number, r: Rng): [string, string, string] {
  const long = WORDS[n as 3 | 4 | 5]
  return [r.pick(long), r.pick(r.bool(0.3) && n > 3 ? WORDS[(n - 1) as 3 | 4] : long), r.pick(r.bool() ? long : WORDS[(n + 1) as 4 | 5 | 6])]
}

/** A cryptarithm of this size and grade, in slices: three words known to give one (trios.ts), then as many tries as it takes. */
export function* makingSum(n: number, grade: Grade, r: Rng): Generator<void, SumPuzzle> {
  const known = TRIOS[`${n}:${grade}`].split(' ')
  for (;;) {
    const p = yield* trySum(n, grade, r, r.pick(known).split('+') as [string, string, string])
    if (p) return p
    yield
  }
}
