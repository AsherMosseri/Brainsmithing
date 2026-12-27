// Logic grids and cryptarithms for people to solve on paper: the clues and the
// lists as the app says them, an empty table to fill in, and no answers, nor
// how hard each is meant to be. The key goes in a file of its own.
//
//   node scripts/grid-packets.ts <folder> <key file> [grids a size: 8] [cryptarithms: 12] [seed: 1]

import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { rng } from '../src/engine/rng.ts'
import { GRADES, puzzleById } from '../src/games/catalog.ts'
import { answerText } from '../src/games/logic/clued.ts'
import { makingGrid } from '../src/games/logic/grids/make.ts'
import { sayClue, sayIntro, spokenOf, titleOf } from '../src/games/logic/grids/say.ts'
import { makingSum } from '../src/games/logic/letters/make.ts'
import { digitsOf } from '../src/games/logic/letters/sum.ts'

const [folder, keyFile, each = '8', sums = '12', salt = '1'] = process.argv.slice(2)
if (!folder || !keyFile) { console.error('Usage: node scripts/grid-packets.ts <folder> <key file> [grids a size] [cryptarithms] [seed]'); process.exit(1) }
const run = <T>(it: Generator<void, T>): T => { for (;;) { const x = it.next(); if (x.done) return x.value } }
mkdirSync(folder, { recursive: true })
const key: Record<string, object> = {}
const HOW = `Solve each one on paper, from its clues alone. Please note:
- your answer, and roughly how long it took;
- any clue you had to read twice, or could read two ways;
- any clue that sounds odd, or that nobody would say;
- anywhere you had to guess.
`

for (const { size, label, grades } of puzzleById.get('grids')!.sizes) {
  const out = [`LOGIC GRIDS, ${label} (people by lists)`, '', HOW, 'Each person goes with one thing from every list, and nobody shares.', ''], seen = new Set<string>(), r = rng(`packet:${salt}:${size}`)
  for (let k = 0; k < Number(each); k++) {
    const grade = grades[k % grades.length]
    // No place twice in a packet, so that nothing learned in one helps in another.
    let p = run(makingGrid(size, grade, r))
    while (seen.has(p.setting) && seen.size < 14) p = run(makingGrid(size, grade, r))
    seen.add(p.setting)
    const id = `G${size}-${k + 1}`, lists = p.lists.map((_, l) => l + 1), wide = (s: string) => s.padEnd(14)
    out.push(`---------- ${id} ----------`, '', sayIntro(p), '')
    for (const l of [0, ...lists]) out.push(`  ${titleOf(p, l)}: ${p.people.map((_, i) => spokenOf(p, [l, i])).join(', ')}`)
    out.push('', ...p.clues.map((c, i) => `  ${i + 1}. ${sayClue(p, c)}`), '', `  ${wide('')}${lists.map((l) => wide(titleOf(p, l))).join('')}`, ...p.people.map((name) => `  ${wide(name)}${lists.map(() => wide('__________')).join('')}`), '')
    key[id] = { grade, name: GRADES[grade], setting: p.setting, answer: answerText(p) }
  }
  writeFileSync(join(folder, `grids-${label.replace(/ /g, '-')}.txt`), out.join('\n'))
}

const info = puzzleById.get('sums')!, kinds = info.sizes.flatMap(({ size, grades }) => grades.map((grade) => ({ size, grade }))), r = rng(`packet:${salt}:sums`)
const out = ['CRYPTARITHMS', '', HOW, 'Each letter stands for one digit, the same one everywhere. No two letters share a digit, and no number starts with 0.', ''], used = new Set<string>()
for (let k = 0; k < Number(sums); k++) {
  const { size, grade } = kinds[k % kinds.length]
  let p = run(makingSum(size, grade, r))
  // Nor any sum twice, whatever its letters.
  while (used.has(p.words.join()) || used.has(digitsOf(p))) p = run(makingSum(size, grade, r))
  used.add(p.words.join()).add(digitsOf(p))
  const id = `S${k + 1}`, w = p.words[2].length + 2, [a, b, c] = p.words
  const given = p.givens.flatMap((v, l) => (v ? [`${p.letters[l]} = ${v - 1}`] : []))
  out.push(`---------- ${id} ----------`, '', `  ${a.padStart(w)}`, `  +${b.padStart(w - 1)}`, `  ${'-'.repeat(w)}`, `  ${c.padStart(w)}`, '', given.length ? `  Given: ${given.join(', ')}` : '  Nothing is given.', '', `  ${[...p.letters].map((x) => `${x} = __`).join('   ')}`, '')
  key[id] = { grade, name: GRADES[grade], words: p.words, given: given.join(', '), answer: answerText(p) }
}
writeFileSync(join(folder, 'cryptarithms.txt'), out.join('\n'))
writeFileSync(keyFile, JSON.stringify(key, null, 2))
console.log(`${Object.keys(key).length} puzzles in ${folder}, with the key in ${keyFile}`)
