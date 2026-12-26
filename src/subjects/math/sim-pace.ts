// What a new subject may cost the others: the same made-up learners' days with
// it and without it. Test code only. A learner's days are counted as soon as
// they're made, so no more than one learner's are in memory.

import { expect } from 'vitest'
import type { MathDay } from './sim-learner.ts'

const median = (xs: number[]) => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)]
const sum = (days: MathDay[], f: (x: MathDay) => number) => days.reduce((a, x) => a + f(x), 0)
const COUNTS = {
  math: (x: MathDay[]) => x.at(-1)!.freshMath,
  mental: (x: MathDay[]) => sum(x, (y) => y.startedMental.length),
  met: (x: MathDay[]) => x.at(-1)!.met,
  parts: (x: MathDay[]) => x.at(-1)!.parts,
  ftc: (x: MathDay[]) => sum(x, (y) => Number(y.ran.some((b) => b.kind === 'dive' && !b.subject))),
  left: (x: MathDay[]) => sum(x, (y) => y.left),
  gram: (x: MathDay[]) => sum(x, (y) => y.startedEnglish.length),
  read: (x: MathDay[]) => sum(x, (y) => Number(y.read.length > 0)),
  ms: (x: MathDay[]) => median(x.map((y) => y.ms)),
}
type Name = keyof typeof COUNTS
export type Counts = Record<Name, number>

/** Each count, over several learners together: one made-up learner's luck moves these by more than a new subject does. */
export async function meansOf(run: (seed: string) => Promise<{ days: MathDay[] }>, seeds: readonly string[]): Promise<Counts> {
  const total = Object.fromEntries(Object.keys(COUNTS).map((k) => [k, 0])) as Counts
  for (const seed of seeds) {
    const { days } = await run(seed)
    for (const k of Object.keys(COUNTS) as Name[]) total[k] += COUNTS[k](days) / seeds.length
  }
  return total
}

/** What must hold for every subject but English, whose turns the new one shares. */
export function keptPace(on: Counts, off: Counts, at: string): void {
  expect(on.math, `${at}, math not started`).toBeLessThanOrEqual(off.math + 6)
  expect(on.mental, `${at}, tricks started`).toBeGreaterThan(off.mental * 0.85)
  expect(on.met, `${at}, words met`).toBeGreaterThanOrEqual(off.met - 10)
  expect(on.parts, `${at}, word parts`).toBeGreaterThanOrEqual(off.parts - 4)
  expect(on.ftc, `${at}, FTC turns`).toBeGreaterThanOrEqual(off.ftc - 3)
  expect(on.left, `${at}, cards left over`).toBeLessThanOrEqual(off.left * 1.25 + 30)
}
