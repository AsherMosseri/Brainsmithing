// A blind test of the word bank, for someone (or something) that hasn't seen
// it: every question with choices about every word and word part, mixed and with
// no answers, in packets of about 300, and each packet's key in a file of its own.
//
//   node scripts/words-blind.ts folder [questions a packet: 300] [seed: 1]
//   node scripts/words-blind.ts --parts 101 folder [questions a packet] [seed]
//   node scripts/words-blind.ts --score answers.txt key.txt
//
// With --parts, only word parts: from that one on in the order they're taught,
// or the ones named ("ped,paed").
//
// Answers are "12B" for question 12, or "12BD" where two choices could both be
// defended. Every disagreement and every pair is a question to fix.

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { rng } from '../src/engine/rng.ts'
import { allParts, allWords, findPart, loadWords, makePart, makeWord, partAsks, wordAsks } from '../src/gen/words/words.ts'

const [, , ...args] = process.argv
const some = args[0] === '--parts' ? args.splice(0, 2)[1] : undefined
const LETTERS = 'ABCD'

if (args[0] === '--score') {
  const key = readFileSync(args[2], 'utf8').trim().split('\n').map((l) => l.split(' '))
  const given = new Map([...readFileSync(args[1], 'utf8').matchAll(/(\d+)\s*([A-D]+)/g)].map((m) => [m[1], m[2]]))
  const off = key.filter(([n, , right]) => given.get(n) !== right)
  const missing = off.filter(([n]) => !given.has(n)).length, two = off.filter(([n]) => (given.get(n)?.length ?? 0) > 1).length
  console.log(`${key.length} questions: ${key.length - off.length} agree, ${off.length - missing - two} disagree, ${two} with two defensible answers, ${missing} not answered`)
  for (const [n, item, right] of off) console.log(`${n}: ${item}, key ${right}, given ${given.get(n) ?? 'nothing'}`)
} else {
  const [folder, per = '300', seed = '1'] = args
  if (!folder) { console.error('Usage: node scripts/words-blind.ts folder [a packet] [seed]'); process.exit(1) }
  await loadWords()
  mkdirSync(folder, { recursive: true })
  const parts = some === undefined ? allParts() : /^\d+$/.test(some) ? allParts().slice(Number(some) - 1) : some.split(',').map((k) => { const p = findPart(`vo.p.${k}`); if (!p) throw new Error(`no word part ${k}`); return p })
  const every = [
    ...(some === undefined ? allWords() : []).flatMap((w) => wordAsks(w.id).map((ask) => ({ item: `${w.id}#${ask}`, p: makeWord(w.id, ask, Number(seed)) }))),
    ...parts.flatMap((x) => partAsks(x.id).map((ask) => ({ item: `${x.id}#${ask}`, p: makePart(x.id, ask, Number(seed)) }))),
  ]
  // Mixed, so one question about a word doesn't sit beside another that gives it away.
  const mixed = rng(`words-blind:${seed}`).shuffle(every), packets = Math.max(1, Math.round(mixed.length / Number(per))), size = Math.ceil(mixed.length / packets)
  for (let k = 0; k < packets; k++) {
    const out: string[] = [], key: string[] = []
    mixed.slice(k * size, (k + 1) * size).forEach(({ item, p }, i) => {
      const n = k * size + i + 1
      if (p.answer.kind !== 'choice') throw new Error(`${item} has no choices`)
      out.push(`${n}. ${p.prompt}\n${p.answer.options.map((o, j) => `   ${LETTERS[j]}) ${o.text}`).join('\n')}`)
      key.push(`${n} ${item} ${LETTERS[p.answer.options.findIndex((o) => o.text === p.answer.text)]}`)
    })
    writeFileSync(join(folder, `packet-${k + 1}.txt`), `For each question, name the one choice that’s right in standard American English. If two could both be defended, name both.\n\n${out.join('\n\n')}\n`)
    writeFileSync(join(folder, `key-${k + 1}.txt`), `${key.join('\n')}\n`)
    console.log(`${out.length} questions in packet-${k + 1}.txt, answers in key-${k + 1}.txt`)
  }
}
