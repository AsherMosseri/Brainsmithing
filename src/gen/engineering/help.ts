// How a sum in Engineering is made: numbers drawn until the answer isn't on the
// edge between two roundings, how to round said every time, and its unit shown.

import { count, num, type Draft, type Maker, type Scene } from '../plain/kit.ts'
import type { Rng } from '../../engine/rng.ts'

/** To so many places. The draw has kept halves away, so there's one way to round. */
export const to = (x: number, places: number): number => Math.round(x * 10 ** places) / 10 ** places
const ROUND = ['Round to the nearest whole number.', 'Round to one decimal place.', 'Round to two decimal places.', 'Round to three decimal places.']
/** Far enough from a half that rounding on the way can't tip it over. */
const clear = (x: number, places: number): boolean => { const n = x * 10 ** places; return Math.abs(n - Math.floor(n) - 0.5) > 0.04 }
/** "an 80 kg box", "1 meter", whatever number was drawn. */
export const tidy = (s: string): string => s.replace(/\b(a) (?=8|1[18](?!\d))/gi, '$1n ').replace(/(?<![\d.,])1 (meter|hour|minute|second|liter|amp|newton|volt|turn|bolt|tooth|part|layer|wall|day|week|year)s\b/g, '1 $1')

interface Told { scene?: Scene; ask: string; slips?: readonly (readonly [number, string])[]; why: string; look?: string }
/**
 * A question with a number to work out. `draw` gives what's printed, `value`
 * the exact answer, and `tell` the words. It gets the answer as it's shown: "about
 * 26.4" where it was rounded. With `whole`, every draw comes out whole, and it says so.
 */
export const sum = <T,>(name: string, places: 0 | 1 | 2 | 3 | 'whole', unit: string, draw: (r: Rng) => T, value: (t: T) => number, tell: (t: T, shown: string) => Told): Maker => [name, (r): Draft => {
  const n = places === 'whole' ? 0 : places
  let t = draw(r)
  for (let i = 0; !clear(value(t), n); i++) { if (i > 300) throw new Error(`${name}: no fair numbers`); t = draw(r) }
  const exact = value(t), v = to(exact, n), { ask, slips = [], scene, why, look } = tell(t, Math.abs(exact - v) > 1e-9 ? `about ${num(v)}` : num(v)), seen = new Set([v])
  if (places === 'whole' && Math.abs(exact - v) > 1e-9) throw new Error(`${name}: ${exact} isn’t whole`)
  const apart = slips.map(([x, why]) => [to(x, n), why] as const).filter(([x], i) => (x !== 0 || slips[i][0] === 0) && !seen.has(x) && seen.add(x))
  return { ...(scene ? { scene: { ...scene, ...(scene.text ? { text: scene.text.map(tidy) } : {}) } } : {}), ...(look ? { look } : {}), why: tidy(why), ask: `${tidy(ask)} ${places === 'whole' ? 'It comes out as a whole number.' : ROUND[n]}`, num: count(v, unit, n), slips: apart }
}]
/** Between two numbers, in steps: tenths by 0.1 come out as tenths. */
export const by = (r: Rng, lo: number, hi: number, step: number): number => to(lo + step * r.int(0, Math.round((hi - lo) / step)), 3)
