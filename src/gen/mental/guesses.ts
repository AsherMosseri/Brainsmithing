// Rough guesses (E15), in the style of Enrico Fermi: how many windows, how many
// miles? A written bank, with each figure from a page that was opened
// (content/mental/guesses.json). It isn't a scheduled card: once a question has
// been answered its figure is remembered, so asking it again would test memory,
// and a good guess can still be 4 times out, so missing one says little. It's a
// round to open when you like, and nothing about it is kept.

import bank from '../../../content/mental/guesses.json'
import { parseTyped, plain } from '../dec.ts'

export interface Guess {
  id: string
  ask: string
  /** The figure on the page, as a plain number in the unit the question asks for. */
  value: string
  /** One way to get near it from things you can guess. */
  steps: string[]
  /** The same as arithmetic, for the check. */
  work: string
  source: { name: string; url: string }
}
export const GUESSES: readonly Guess[] = bank.items

/** Said before they answer. */
export const GUESS_RULE = 'Within 3 times is a good guess. Within 10 times is the right size.'
export type Closeness = 'good' | 'size' | 'far'

/** How many times too big or too small a guess is, or null when it isn't a number above zero. */
export function timesOut(g: Guess, typed: string): number | null {
  const x = parseTyped(typed)
  if (!x || x.n <= 0n) return null
  const r = Number(plain(x)) / Number(g.value)
  return r >= 1 ? r : 1 / r
}
export function closeness(g: Guess, typed: string): Closeness | null {
  const t = timesOut(g, typed)
  return t === null ? null : t <= 3 ? 'good' : t <= 10 ? 'size' : 'far'
}
/** "about 4 times too big": how a guess compares, in words. */
export function comparison(g: Guess, typed: string): string {
  const t = timesOut(g, typed)!, x = Number(plain(parseTyped(typed)!)), way = x > Number(g.value) ? 'big' : 'small'
  if (t < 1.1) return 'nearly spot on'
  const n = t < 9.95 ? Math.round(t * 10) / 10 : Number(t.toPrecision(2))
  return `about ${n.toLocaleString('en-US')} times too ${way}`
}
