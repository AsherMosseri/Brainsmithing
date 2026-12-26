// A whole method to write: its first line and its last } are there, and
// everything between is one box.

import type { Rng } from '../../../engine/rng.ts'
import { some, type Draft } from '../kit.ts'

/** `body` is written from the method's own edge; `call` prints what it gives back. */
export function method(d: Pick<Draft, 'ask' | 'given' | 'cases' | 'says' | 'why' | 'beside' | 'robot'> & { first: string; body: string; plan: readonly string[]; call: string }): Draft {
  const { first, body, call, ...rest } = d
  return { ...rest, level: 'method', code: `static ${first} {\n  «${body.split('\n').join('\n  ')}»\n}`, run: call }
}
export const print = (x: string): string => `System.out.println(${x});`
export const arr = (xs: readonly (number | string)[], type = 'int'): string => `new ${type}[] {${xs.join(', ')}}`
/** Lists of whole numbers around a cutoff: none, one, on it and either side of it, all on one side, and some below zero. */
export const near = (r: Rng, k: number): string[] => [[k, k + 1, k - 1, k + 3], [k - 1], [], [k + 5, k - 1], [k + 4, k], [k + 1, k + 2, ...some(r, 2, k + 3, k + 20)], [-3, k, -k - 2, k + 1]].map((x) => arr(x))
/** Lists with their biggest and smallest in different places: first, last, in the middle, all below zero, and the same twice. */
export const spread = (r: Rng): string[] => { const [a, b, c, d] = some(r, 4, 3, 40).sort((x, y) => x - y); return [[b, d, a, c], [d, c, b, a], [a, b, d], [-c, -a, -d], [c], [c, a, d], [b, d, a, d, a]].map((x) => arr(x)) }
