// A cryptarithm: two words that add up to a third, where each letter stands
// for a digit of its own and no number starts with 0. This file has the sum
// and the full solver, which tries every digit from the ones up. It shares
// nothing with the solver that reasons (reason.ts).

import type { Grade } from '../grid.ts'

export interface SumPuzzle {
  kind: 'sums'
  /** How many letters its longer word has. */
  n: number
  grade: Grade
  /** What's added, and what it makes, in capitals. */
  words: [string, string, string]
  /** Every letter once, in the order they first come. */
  letters: string
  /** By letter: its digit and one more, so that 0 is none. Letters that come with the puzzle. */
  givens: number[]
  solution: number[]
}

export const lettersOf = (words: readonly string[]) => [...new Set(words.join(''))].join('')

/** Which places hold the same letter: "012+314+3156" for any two sums that are one with its letters renamed, whichever word comes first. */
export const shapeOf = ([a, b, c]: readonly [string, string, string]): string => {
  const one = (words: readonly string[]) => { const all = lettersOf(words); return words.map((w) => [...w].map((x) => all.indexOf(x)).join('')).join('+') }
  return [one([a, b, c]), one([b, a, c])].sort()[0]
}
/** The sum in digits, the smaller number first, so that the same one is known again whatever its letters. */
export const digitsOf = (p: Pick<SumPuzzle, 'words' | 'letters' | 'solution'>): string => {
  const [a, b, c] = p.words.map((w) => Number([...w].map((x) => p.solution[p.letters.indexOf(x)] - 1).join('')))
  return [Math.min(a, b), Math.max(a, b), c].join('+')
}

/** The digits, by letter, that make the sum right: at most `most` of them. `given` holds some of them, or null. */
export function solutions(words: readonly [string, string, string], most = 2, given?: readonly (number | null)[]): number[][] {
  const letters = lettersOf(words), [a, b, c] = words.map((w) => [...w].reverse().map((x) => letters.indexOf(x)))
  const digit = Array<number>(letters.length).fill(-1), used = Array<boolean>(10).fill(false), out: number[][] = []
  const first = new Set([a, b, c].map((w) => w[w.length - 1]))
  if (letters.length > 10 || Math.max(a.length, b.length) > c.length) return []
  const may = (l: number, d: number) => (digit[l] === -1 ? !used[d] && !(d === 0 && first.has(l)) && (given?.[l] ?? d) === d : digit[l] === d)
  const set = (l: number, d: number, then: () => void) => {
    if (l === -1) { if (d === 0) then(); return }
    if (!may(l, d)) return
    if (digit[l] !== -1) { then(); return }
    digit[l] = d; used[d] = true
    then()
    digit[l] = -1; used[d] = false
  }
  const at = (w: readonly number[], k: number) => (k < w.length ? w[k] : -1)
  const from = (k: number, carry: number): void => {
    if (out.length >= most) return
    if (k === c.length) { if (carry === 0) out.push([...digit]); return }
    const x = at(a, k), y = at(b, k)
    for (let d = 0; d < (x === -1 ? 1 : 10); d++) set(x, d, () => {
      for (let e = 0; e < (y === -1 ? 1 : 10); e++) set(y, e, () => { const s = d + e + carry; set(c[k], s % 10, () => from(k + 1, Math.floor(s / 10))) })
    })
  }
  from(0, 0)
  return out
}
