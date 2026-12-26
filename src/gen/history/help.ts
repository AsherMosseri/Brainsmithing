// Small helps for the made questions of History.

import { count, type Draft, type Maker } from '../plain/kit.ts'
import type { Rng } from '../../engine/rng.ts'

/** Wrong answers and their notes, without any that happens to be the right one, or a second note on the same number. */
export const apart = (right: number, slips: readonly (readonly [number, string])[]): (readonly [number, string])[] =>
  slips.filter(([x], i) => x !== right && x > 0 && slips.findIndex(([y]) => y === x) === i)

/** A question with a whole number to type. */
export const whole = (name: string, unit: string, make: (r: Rng) => Omit<Draft, 'num' | 'slips'> & { value: number; slips: readonly (readonly [number, string])[] }): Maker => [name, (r) => {
  const { value, slips, ...rest } = make(r)
  if (!Number.isInteger(value)) throw new Error(`${name}: ${value}`)
  return { ...rest, num: count(value, unit), slips: apart(value, slips) }
}]

/** "44 BC" for −44, "AD 14" for 14. There's no 0. */
export const year = (y: number): string => (y < 0 ? `${-y} BC` : `AD ${y}`)
/** "1st", "2nd", "13th". */
export const nth = (n: number): string => `${n}${n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] ?? 'th'}`
