// Small helps for the made questions of the SAT page.

import { count, good, opt, type Draft, type Maker, type Option } from '../plain/kit.ts'
import type { Rng } from '../../engine/rng.ts'

type Slip = readonly [number, string]
/** Wrong answers and their notes, without any that happens to be the right one, any nobody would type, or a second note on the same number. */
export const apart = (right: number, slips: readonly Slip[]): Slip[] =>
  slips.filter(([x], i) => x !== right && Number.isFinite(x) && Number(x.toFixed(2)) === x && slips.findIndex(([y]) => y === x) === i)

/** A question with a whole number to type. */
export const whole = (name: string, unit: string, make: (r: Rng) => Omit<Draft, 'num' | 'slips'> & { value: number; slips: readonly Slip[] }): Maker => [name, (r) => {
  const { value, slips, ...rest } = make(r)
  if (!Number.isInteger(value)) throw new Error(`${name}: ${value}`)
  return { ...rest, num: count(value, unit), slips: apart(value, slips) }
}]

/** The right choice and three wrong ones, from a list that may have doubles in it. */
export function four(right: string, wrong: readonly (readonly [string, string])[]): Option[] {
  const rest = wrong.filter(([t], i) => t !== right && wrong.findIndex(([u]) => u === t) === i)
  if (rest.length < 3) throw new Error(`only ${rest.length} wrong ones beside ${right}`)
  return [good(right), ...rest.slice(0, 3).map(([t, why]) => opt(t, why))]
}
/** Tries until `make` gives something. */
export function until<T>(r: Rng, make: (r: Rng) => T | null): T {
  for (let i = 0; i < 2000; i++) { const x = make(r); if (x !== null) return x }
  throw new Error('nothing fits')
}

/** After “By what percent did it shrink?”: −20 would be fair to type, and the box counts only 20. */
export const NO_MINUS = ' Leave off any minus sign.'

/** "−3" with a real minus sign. */
export const n = (x: number): string => (x < 0 ? `−${-x}` : String(x))
/** " + 5" or " − 5", and nothing for 0. */
export const plus = (x: number): string => (x === 0 ? '' : x < 0 ? ` − ${-x}` : ` + ${x}`)
/** "3x", "x", "−x". */
export const times = (a: number, x = 'x'): string => `${a === 1 ? '' : a === -1 ? '−' : n(a)}${x}`
/** "3x − 5". */
export const line = (a: number, b: number, x = 'x'): string => `${times(a, x)}${plus(b)}`
/** "x² − 5x + 6". */
export const square = (b: number, c: number): string => `x²${b === 0 ? '' : b < 0 ? ` − ${times(-b)}` : ` + ${times(b)}`}${plus(c)}`
/** A set of numbers under names, two columns, as a table is drawn here. */
export const pairs = (head: readonly [string, string], xy: readonly (readonly [number, number])[]): string[][] => [[...head], ...xy.map(([x, y]) => [n(x), n(y)])]
