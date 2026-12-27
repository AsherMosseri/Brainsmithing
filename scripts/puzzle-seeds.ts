// Finds the seeds in src/games/logic/seeds.ts: ones that give a puzzle quickly
// at the first try, for the sizes and grades that seldom do so by chance. Run it
// after a change to how puzzles are made (a test fails until then):
//   node scripts/puzzle-seeds.ts

import { writeFileSync } from 'node:fs'
import { rng } from '../src/engine/rng.ts'
import { isClued, PUZZLES } from '../src/games/catalog.ts'
import { attempt, seedName, type Making } from '../src/games/logic/index.ts'

/** Seeds kept for each, and how often a first try has to fail before it's worth keeping any. */
const KEEP = 60, RARE = 0.65, TRIAL = 200
/** Slices of work a kept seed may take (a big Sudoku has about 85 to begin with). Counting the ways to fill a Skyscrapers board can take many more. */
const QUICK = 100

const out: string[] = []
for (const p of PUZZLES) for (const { size, grades } of p.sizes) for (const grade of grades) {
  // Logic grids and cryptarithms are made another way (grids/make.ts, scripts/sum-trios.ts).
  if (isClued(p.id)) continue
  const m: Making = { id: p.id, size, grade }, good: number[] = []
  let k = 0
  const more = () => {
    const it = attempt(m, rng(seedName(m, k)))
    let x = it.next(), slices = 1
    while (!x.done) { x = it.next(); slices++ }
    if (x.value && slices <= QUICK) good.push(k)
    k++
  }
  while (k < TRIAL) more()
  // Knights and knaves are quick however many tries they take, and turning one round changes nothing.
  if (p.id === 'knights' || p.id === 'nonogram' || good.length / TRIAL > RARE) continue
  while (good.length < KEEP) more()
  out.push(`  '${p.id}:${size}:${grade}': [${good.slice(0, KEEP).join(', ')}],`)
  console.log(`${p.id} ${size} grade ${grade}: 1 in ${(k / good.length).toFixed(1)}`)
}
writeFileSync(new URL('../src/games/logic/seeds.ts', import.meta.url), `// Written by scripts/puzzle-seeds.ts. Each number gives a puzzle quickly at the
// first try, for the sizes and grades that seldom do by chance. A test makes them all.

export const SEEDS: Readonly<Record<string, readonly number[]>> = {
${out.join('\n')}
}
`)
