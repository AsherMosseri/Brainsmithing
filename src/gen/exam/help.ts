// Small helps for the made questions of Sources and short answers.

import { count, good, opt, type Draft, type Maker, type Option } from '../plain/kit.ts'
import type { Rng } from '../../engine/rng.ts'

type Slip = readonly [number, string]
/** Wrong answers with their notes, without one that happens to be right or a second note on the same number. */
export const apart = (right: number, slips: readonly Slip[]): Slip[] => slips.filter(([x], i) => x !== right && Number.isInteger(x) && x >= 0 && slips.findIndex(([y]) => y === x) === i)
/** A question with a whole number to type. */
export const whole = (name: string, unit: string, make: (r: Rng) => Omit<Draft, 'num' | 'slips'> & { value: number; slips: readonly Slip[] }): Maker => [name, (r) => {
  const { value, slips, ...rest } = make(r)
  if (!Number.isInteger(value)) throw new Error(`${name}: ${value}`)
  return { ...rest, num: count(value, unit), slips: apart(value, slips) }
}]
/** The right one and three wrong ones. */
export const four = (right: string, wrong: readonly (readonly [string, string])[]): Option[] => [good(right), ...wrong.map(([t, why]) => opt(t, why))]
/** Tries until `make` gives something. */
export function until<T>(r: Rng, make: (r: Rng) => T | null): T {
  for (let i = 0; i < 2000; i++) { const x = make(r); if (x !== null) return x }
  throw new Error('nothing fits')
}
export const big = (n: number): string => n.toLocaleString('en-US')
/** Made-up towns, so nobody can look one up or lean on what they know of it. */
export const TOWNS = ['Teval', 'Orland', 'Marden', 'Kessel', 'Lorne', 'Vasby'] as const
