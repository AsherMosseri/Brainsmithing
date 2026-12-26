// Finds the seed behind each worked example in content/mental/*.json. Run it
// after adding or changing an example, or a generator whose problems moved:
//   node scripts/trick-examples.ts
// An example is written as { "tier": 2, "prompt": "Half of 476" }.

import { readFileSync, writeFileSync } from 'node:fs'
import { exampleOf } from '../src/gen/mental/examples.ts'
import { byId } from '../src/gen/mental/index.ts'
import type { Explanation } from '../src/gen/mental/explain-lint.ts'

let missing = 0
for (const strand of ['A', 'B', 'C']) {
  const file = new URL(`../content/mental/strand${strand}.json`, import.meta.url)
  const doc = JSON.parse(readFileSync(file, 'utf8')) as { items: Explanation[] }
  for (const item of doc.items) for (const e of item.examples) {
    const t = byId.get(item.id)!
    if (e.seed !== undefined && exampleOf(t, e).prompt === e.prompt) continue
    let seed = 0
    while (seed < 3_000_000 && exampleOf(t, { ...e, seed }).prompt !== e.prompt) seed++
    if (seed === 3_000_000) { missing++; console.log(`${item.id}: tier ${e.tier} never makes “${e.prompt}”`); continue }
    e.seed = seed
  }
  writeFileSync(file, `${JSON.stringify(doc, null, 2)}\n`)
}
process.exit(missing ? 1 : 0)
