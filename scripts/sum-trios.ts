// Finds which three words from src/games/logic/letters/words.ts can make a
// cryptarithm of each size and grade, for trios.ts: about 1 in 100 can add up at
// all, too few to look for on a phone. The sums themselves, with their digits and
// the letters given, are made in the app. No two for one size and grade are the
// same with the letters renamed: they'd be one puzzle twice. Run it after a change to the words or
// to the solver that reasons (a test fails until then):
//   node scripts/sum-trios.ts <a file for what's found> [sizes and grades: 3:1,3:2] [seconds each: 100] [seed: 1]
//   node scripts/sum-trios.ts --write <those files>

import { readFileSync, writeFileSync } from 'node:fs'
import { rng } from '../src/engine/rng.ts'
import type { Grade } from '../src/games/logic/grid.ts'
import { trySum } from '../src/games/logic/letters/make.ts'
import { shapeOf } from '../src/games/logic/letters/sum.ts'
import { WORDS } from '../src/games/logic/letters/words.ts'

/** Kept for each, and how often they have to work: this many times in so many tries. */
const KEEP = 120, WORKS = 6, OF = 60
const [first, ...rest] = process.argv.slice(2)
const run = <T>(it: Generator<void, T>): T => { for (;;) { const x = it.next(); if (x.done) return x.value } }
/** Whether these three words give a sum of this size and grade often enough to be worth keeping. */
const works = (key: string, trio: string) => {
  const [n, g] = key.split(':').map(Number) as [number, Grade], r = rng(`works:${key}:${trio}`)
  let k = 0
  for (let t = 0; t < OF && k < WORKS; t++) if (run(trySum(n, g, r, trio.split('+') as [string, string, string]))) k++
  return k >= WORKS
}

if (first === '--write') {
  // Looked at again: a word taken off the list since takes its sums with it, and a change to the solver may change a grade.
  const found = new Map<string, string[]>(), all = new Set(Object.values(WORDS).flat())
  for (const f of rest) for (const [k, xs] of Object.entries(JSON.parse(readFileSync(f, 'utf8')) as Record<string, string[]>)) found.set(k, [...new Set([...(found.get(k) ?? []), ...xs.filter((x) => x.split('+').every((w) => all.has(w)) && works(k, x))])])
  // The first of each shape.
  for (const [k, xs] of found) { const shapes = new Set<string>(); found.set(k, xs.filter((x) => { const s = shapeOf(x.split('+') as [string, string, string]); return !shapes.has(s) && !!shapes.add(s) }).slice(0, KEEP)) }
  const lines = [...found].sort(([a], [b]) => (a < b ? -1 : 1)).map(([k, xs]) => `  '${k}': '${xs.sort().join(' ')}',`)
  writeFileSync(new URL('../src/games/logic/letters/trios.ts', import.meta.url), `// Written by scripts/sum-trios.ts: words that can add up, by the length of the
// longer one and the grade. "hat+pot+work" is HAT + POT = WORK. A test makes one of each.

export const TRIOS: Readonly<Record<string, string>> = {
${lines.join('\n')}
}
`)
} else {
  const [only = '3:1,3:2,3:3,4:1,4:2,4:3,5:1,5:2,5:3', seconds = '100', salt = '1'] = rest, out: Record<string, string[]> = {}
  for (const key of only.split(',')) {
    const [n, g] = key.split(':').map(Number) as [number, Grade], r = rng(`trios:${key}:${salt}`), good = new Set<string>(), shapes = new Set<string>(), until = Date.now() + Number(seconds) * 1000
    // How often each word is in, so that no word is in every other sum.
    const used = new Map<string, number>()
    while (good.size < KEEP && Date.now() < until) {
      const p = run(trySum(n, g, r))
      if (!p) continue
      const trio = p.words.map((w) => w.toLowerCase()) as [string, string, string]
      if (trio.some((w) => (used.get(w) ?? 0) >= 6)) continue
      if (shapes.has(shapeOf(trio)) || !works(key, trio.join('+'))) continue
      good.add(trio.join('+'))
      shapes.add(shapeOf(trio))
      for (const w of trio) used.set(w, (used.get(w) ?? 0) + 1)
    }
    out[key] = [...good]
    writeFileSync(first, JSON.stringify(out))
    console.log(key, good.size)
  }
}
