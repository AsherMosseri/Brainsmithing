// A blind test of the trivia and the riddles, for someone (or something) that
// hasn't seen them: every fact as a question with its choices, and every riddle
// that a list of answers can score, with no answers in the packets and each
// packet's key in a file of its own.
//
//   node scripts/daily-blind.ts folder [facts a packet: 200] [seed: 1]
//   node scripts/daily-blind.ts --score answers.txt key.txt
//
// Answers are one to a line: "12B" for a fact, or "12BD" where two choices
// could both be defended, and "12 a towel" for a riddle. Every disagreement and
// every pair is a question to look at again. A miss on a fact may only be a
// fact not known: what matters is whether the key is right and the only one.

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { rng } from '../src/engine/rng.ts'
import { RIDDLES } from '../src/gen/riddles/bank/riddles.ts'
import { ACCEPTS } from '../src/gen/riddles/check/accepts.ts'
import { allFacts, loadFacts, makeFact } from '../src/gen/trivia/trivia.ts'

const [, , ...args] = process.argv
const LETTERS = 'ABCD'
const bare = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').replace(/^(a|an|the|your|my|it s|its) /, '').trim()

if (args[0] === '--score') {
  const lines = (file: string) => readFileSync(file, 'utf8').trim().split('\n')
  const given = new Map(lines(args[1]).flatMap((l) => { const m = /^\s*(\d+)[.:)]?\s*(.*)$/.exec(l); return m ? [[m[1], m[2].trim()] as const] : [] }))
  const key = lines(args[2]).map((l) => l.split('\t'))
  const right = ([n, id, want]: string[]) => { const g = given.get(n) ?? ''; return id.startsWith('tr.') ? g.toUpperCase() === want : want.split('|').some((w) => ` ${bare(g)} `.includes(` ${bare(w)} `)) }
  const off = key.filter((k) => !right(k))
  console.log(`${key.length} questions: ${key.length - off.length} agree, ${off.length} to look at, ${off.filter(([n]) => !given.has(n)).length} of them not answered`)
  for (const [n, id, want] of off) console.log(`${n}: ${id}, key ${want}, given ${given.get(n) ?? 'nothing'}`)
} else {
  const [folder, per = '200', seed = '1'] = args
  if (!folder) { console.error('Usage: node scripts/daily-blind.ts folder [facts a packet] [seed]'); process.exit(1) }
  await loadFacts()
  mkdirSync(folder, { recursive: true })
  const facts = rng(`daily-blind:${seed}`).shuffle(allFacts()), packets = Math.max(1, Math.round(facts.length / Number(per))), size = Math.ceil(facts.length / packets)
  let k = 0
  const write = (how: string, out: string[], key: string[]) => {
    k++
    writeFileSync(join(folder, `packet-${k}.txt`), `${how}\n\n${out.join('\n\n')}\n`)
    writeFileSync(join(folder, `key-${k}.txt`), `${key.join('\n')}\n`)
    console.log(`${out.length} questions in packet-${k}.txt, answers in key-${k}.txt`)
  }
  for (let p = 0; p < packets; p++) {
    const some = facts.slice(p * size, (p + 1) * size).map((f, i) => ({ n: p * size + i + 1, p: makeFact(f.id, Number(seed)) }))
    write('For each question, name the one choice that’s right, one to a line, like “12B”. If two could both be defended, name both. If a question has a false premise or no right choice, say so after the letter.',
      some.map(({ n, p: x }) => `${n}. ${x.prompt}\n${x.answer.options.map((o, j) => `   ${LETTERS[j]}) ${o.text}`).join('\n')}`),
      some.map(({ n, p: x }) => `${n}\t${x.tech}\t${LETTERS[x.answer.options.findIndex((o) => o.text === x.answer.text)]}`))
  }
  const riddles = rng(`daily-blind:riddles:${seed}`).shuffle(RIDDLES).filter((x) => ACCEPTS[x.id]).map((x, i) => ({ n: facts.length + i + 1, x }))
  write('Answer each riddle in a few words, one to a line, like “12 a towel”. If another answer fits just as well, add it after a slash. If one isn’t fair, say so.',
    riddles.map(({ n, x }) => `${n}. ${x.ask}`), riddles.map(({ n, x }) => `${n}\t${x.id}\t${ACCEPTS[x.id]!.join('|')}`))
}
