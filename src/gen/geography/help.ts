// How a sum in Geography is made: numbers drawn until the answer isn't on the
// edge between two roundings, how to round said every time, and its unit shown.
// Physics has one like it. This one is its own, so the two pages stay apart.

import { count, num, type Draft, type Maker, type Scene } from '../plain/kit.ts'
import type { Rng } from '../../engine/rng.ts'

/** To so many places. The draw has kept halves away, so there's one way to round. */
export const to = (x: number, places: number): number => Math.round(x * 10 ** places) / 10 ** places
export const ROUND = ['Round to the nearest whole number.', 'Round to one decimal place.', 'Round to two decimal places.'] as const
export const WHOLE = 'Give a whole number.'
/** Far enough from a half that rounding on the way can't tip it over. */
const clear = (x: number, places: number): boolean => { const n = x * 10 ** places; return Math.abs(n - Math.floor(n) - 0.5) > 0.04 }

interface Told { scene?: Scene; ask: string; slips?: readonly (readonly [number, string])[]; why: string; look?: string; /** For one that goes up to the next whole thing, where rounding to the nearest would be wrong. */ up?: true }
/**
 * A question with a number to work out. `draw` gives what's printed, `value`
 * the exact answer, and `tell` the words. It gets the answer as it's shown:
 * "about 26.4" where it was rounded.
 */
export const sum = <T,>(name: string, places: 0 | 1 | 2, unit: string, draw: (r: Rng) => T, value: (t: T) => number, tell: (t: T, shown: string) => Told): Maker => [name, (r): Draft => {
  let t = draw(r)
  for (let i = 0; !clear(value(t), places); i++) { if (i > 300) throw new Error(`${name}: no fair numbers`); t = draw(r) }
  const exact = value(t), v = to(exact, places), { ask, slips = [], scene, why, look, up } = tell(t, Math.abs(exact - v) > 1e-9 ? `about ${num(v)}` : num(v)), seen = new Set([v])
  const apart = slips.map(([x, says]) => [to(x, places), says] as const).filter(([x]) => x > 0 && !seen.has(x) && seen.add(x))
  return { ...(scene ? { scene } : {}), ...(look ? { look } : {}), why, ask: `${ask} ${up ? WHOLE : ROUND[places]}`, num: count(v, unit, places), slips: apart }
}]

/** Between two numbers, in steps: tenths by 0.1 come out as tenths. */
export const by = (r: Rng, lo: number, hi: number, step: number): number => to(lo + step * r.int(0, Math.round((hi - lo) / step)), 3)
