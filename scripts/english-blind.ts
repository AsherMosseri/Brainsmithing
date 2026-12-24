// A blind test of the English questions, for someone (or something) that hasn't
// seen the frames: a packet of questions with their choices mixed and no answers,
// and the key in a file of its own.
//
//   node scripts/english-blind.ts packet.txt key.txt [questions a skill: 6] [seed: 1]
//   node scripts/english-blind.ts --score answers.txt key.txt
//
// Answers are "12B" for question 12, or "12BD" where two choices could both be
// defended. Every disagreement and every pair is a question to fix.

import { readFileSync, writeFileSync } from 'node:fs'
import { registerHooks } from 'node:module'

const [, , ...args] = process.argv
const LETTERS = 'ABCD'

if (args[0] === '--score') {
  const key = readFileSync(args[2], 'utf8').trim().split('\n').map((l) => l.split(' '))
  const given = new Map([...readFileSync(args[1], 'utf8').matchAll(/(\d+)\s*([A-D]+)/g)].map((m) => [m[1], m[2]]))
  const off = key.filter(([n, , , , right]) => given.get(n) !== right)
  const missing = off.filter(([n]) => !given.has(n)).length, two = off.filter(([n]) => (given.get(n)?.length ?? 0) > 1).length
  console.log(`${key.length} questions: ${key.length - off.length} agree, ${off.length - missing - two} disagree, ${two} with two defensible answers, ${missing} not answered`)
  for (const [n, id, seed, tier, right] of off) console.log(`${n}: ${id} seed ${seed} tier ${tier}, key ${right}, given ${given.get(n) ?? 'nothing'}`)
} else {
  const [packet, keyFile, per = '6', salt = '1'] = args
  if (!packet || !keyFile) { console.error('Usage: node scripts/english-blind.ts packet.txt key.txt [per skill] [seed]'); process.exit(1) }
  // The app imports its JSON the way the bundler reads it; Node wants to be told the type.
  registerHooks({ load: (url, ctx, next) => next(url, url.endsWith('.json') ? { ...ctx, importAttributes: { type: 'json' } } : ctx) })
  const { loadEnglish, makeEnglish, sentenceKey } = await import('../src/gen/english/english.ts')
  const { ENGLISH_SKILLS } = await import('../src/gen/english/map.ts')
  await loadEnglish()
  const out: string[] = [], key: string[] = []
  for (const { id } of ENGLISH_SKILLS) {
    const seen = new Set<string>()
    for (let i = 0; seen.size < Number(per) && i < 2000; i++) {
      const tier = (i % 3 + 1) as 1 | 2 | 3, seed = Number(salt) * 100_000 + i, p = makeEnglish(id, seed, tier), frame = sentenceKey(p)!
      if (seen.has(frame)) continue
      seen.add(frame)
      out.push(`${out.length + 1}. ${p.prompt}\n${p.answer.options.map((o, k) => `   ${LETTERS[k]}) ${o.text}`).join('\n')}`)
      key.push(`${out.length} ${id} ${seed} ${tier} ${LETTERS[p.answer.options.findIndex((o) => o.text === p.answer.text)]}`)
    }
  }
  writeFileSync(packet, `For each question, name the one choice that works in standard edited American English. If two could both be defended, name both.\n\n${out.join('\n\n')}\n`)
  writeFileSync(keyFile, `${key.join('\n')}\n`)
  console.log(`${out.length} questions in ${packet}, answers in ${keyFile}`)
}
