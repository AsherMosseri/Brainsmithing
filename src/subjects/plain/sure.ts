// How often answers given with some sureness were right, read from what the fold
// already keeps: right and wrong for each skill at each step (Derived.items).
// Nothing is said of a group until it has enough answers to mean something.

import type { Derived } from '../../engine/fold.ts'
import { SURE } from '../../gen/plain/problem.ts'
import { SURE_TIER } from './course.ts'

/** Fewer answers than this say more about luck than about how sure someone is. */
export const ENOUGH = 20
const GROUPS: readonly (readonly [string, readonly number[]])[] = [['50% or 60%', [50, 60]], ['70% or 80%', [70, 80]], ['90% or 99%', [90, 99]]]

export interface Sureness { said: string; n: number; right: number }
export function sureness(d: Derived): Sureness[] {
  const at = (pct: number) => Object.entries(d.items).filter(([k]) => k.startsWith('logic.') && k.endsWith(`:${SURE_TIER + SURE.indexOf(pct)}`)).map(([, x]) => x)
  return GROUPS.map(([said, pcts]) => { const all = pcts.flatMap(at), n = all.reduce((s, x) => s + x.n, 0); return { said, n, right: n - all.reduce((s, x) => s + x.wrong, 0) } })
}
/** "When you said 90% or 99%, you were right 17 times out of 22." One a group, once it has enough. */
export const sureLines = (d: Derived): string[] => sureness(d).filter((g) => g.n >= ENOUGH).map((g) => `When you said ${g.said}, you were right ${g.right} ${g.right === 1 ? 'time' : 'times'} out of ${g.n}.`)
