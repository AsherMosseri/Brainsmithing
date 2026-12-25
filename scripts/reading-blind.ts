// A blind test of the passages, for someone (or something) that hasn't seen
// them. Each packet is some passages, each followed by its questions with no
// answers; its key is in a file of its own. The "noread" packets hold the same
// questions without their passages, to see which can be guessed: about one in
// four right is luck, and a question that's guessed right by several readers
// gives itself away.
//
//   node scripts/reading-blind.ts folder [questions a packet: 60] [seed: 1]
//   node scripts/reading-blind.ts --score answers.txt key.txt
//
// Answers are "12B" for question 12, or "12BD" where two choices could both be
// defended. Every disagreement and every pair is a question to fix.

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { rng } from '../src/engine/rng.ts'
import type { Passage } from '../src/gen/reading/kit.ts'
import { allPassages, loadLonger, makeReading } from '../src/gen/reading/reading.ts'

const [, , ...args] = process.argv
const LETTERS = 'ABCD'

const shown = (p: Passage): string => [`## ${p.title}`, ...p.parts.map((x) => (x.kind === 'text' ? `[${x.n}] ${x.text}` : x.kind === 'head' ? `### ${x.text}` : x.rows.map((r) => r.join('  |  ')).join('\n')))].join('\n\n')

if (args[0] === '--score') {
  const key = readFileSync(args[2], 'utf8').trim().split('\n').map((l) => l.split(' '))
  const given = new Map([...readFileSync(args[1], 'utf8').matchAll(/(\d+)\s*([A-D]+)/g)].map((m) => [m[1], m[2]]))
  const off = key.filter(([n, , right]) => given.get(n) !== right)
  const missing = off.filter(([n]) => !given.has(n)).length, two = off.filter(([n]) => (given.get(n)?.length ?? 0) > 1).length
  console.log(`${key.length} questions: ${key.length - off.length} agree, ${off.length - missing - two} disagree, ${two} with two defensible answers, ${missing} not answered`)
  for (const [n, item, right] of off) console.log(`${n}: ${item}, key ${right}, given ${given.get(n) ?? 'nothing'}`)
} else {
  const [folder, per = '60', seed = '1'] = args
  if (!folder) { console.error('Usage: node scripts/reading-blind.ts folder [questions a packet] [seed]'); process.exit(1) }
  await loadLonger()
  mkdirSync(folder, { recursive: true })
  let n = 0
  const every = rng(`reading-blind:${seed}`).shuffle(allPassages()).map((p) => ({ p, asks: p.questions.map((_, q) => {
    const made = makeReading(p.id, q, Number(seed)), o = made.answer.options
    n++
    return { n, q, text: `${n}. ${made.prompt}\n${o.map((x, i) => `   ${LETTERS[i]}. ${x.text}`).join('\n')}`, key: `${n} ${p.id}#${q} ${LETTERS[o.findIndex((x) => x.text === made.answer.text)]}` }
  }) }))
  // Whole passages to a packet, until it has about enough questions.
  const packets: (typeof every)[] = [[]]
  for (const x of every) { if (packets.at(-1)!.reduce((a, y) => a + y.asks.length, 0) >= Number(per)) packets.push([]); packets.at(-1)!.push(x) }
  packets.forEach((packet, k) => {
    const at = String(k + 1).padStart(2, '0')
    writeFileSync(join(folder, `packet-${at}.txt`), `Read each passage, then answer its questions from the passage alone. Paragraphs are numbered. Answer with the question's number and one letter ("12B"), or two letters where two choices could both be defended.\n\n${packet.map(({ p, asks }) => `${shown(p)}\n\n${asks.map((a) => a.text).join('\n\n')}`).join('\n\n\n')}\n`)
    writeFileSync(join(folder, `packet-${at}-key.txt`), `${packet.flatMap(({ asks }) => asks.map((a) => a.key)).join('\n')}\n`)
  })
  // Without their passages: mixed, so a passage's own questions don't tell each other's story.
  const mixed = rng(`reading-noread:${seed}`).shuffle(every.flatMap(({ asks }) => asks)), size = Math.ceil(mixed.length / packets.length)
  for (let k = 0; k * size < mixed.length; k++) {
    const some = mixed.slice(k * size, (k + 1) * size), at = String(k + 1).padStart(2, '0')
    writeFileSync(join(folder, `noread-${at}.txt`), `These questions are about passages you can't see. Give your best guess for every one: the question's number and one letter ("12B").\n\n${some.map((a) => a.text).join('\n\n')}\n`)
    writeFileSync(join(folder, `noread-${at}-key.txt`), `${some.map((a) => a.key).join('\n')}\n`)
  }
  console.log(`${n} questions about ${every.length} passages in ${packets.length} packets, in ${folder}`)
}
