// Writes the longer reads and the letters for someone fluent who hasn't seen
// them: the texts and their questions with no key, then the letters with their
// answers, and what the app says about each. The key goes in a file of its own.
//
//   node scripts/cartas-packets.ts <folder> <key file> [seed]

import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { ACCENTED } from '../src/gen/cartas/flags.ts'
import { textOf, type Part, type Read } from '../src/gen/cartas/kit.ts'
import { LETTERS } from '../src/gen/cartas/letters.ts'
import { READS } from '../src/gen/cartas/reads/index.ts'
import { choicesOf } from '../src/subjects/cartas/catalog.ts'

const [, , folder, keyFile, seedArg = '1'] = process.argv
if (!folder || !keyFile) { console.error('node scripts/cartas-packets.ts <folder> <key file> [seed]'); process.exit(1) }
const seed = Number(seedArg), LETTER = 'ABC'
const lines = (parts: readonly Part[]): string[] => parts.map((p) => {
  const t = textOf(p)
  return p.as === 'head' ? `### ${t}` : p.as === 'item' ? `- ${t}` : p.as === 'step' ? `- (step) ${t}` : p.as === 'say' ? `**${p.who}:** ${t}` : p.as === 'ask' ? `**${t}**` : p.as === 'hand' ? `*(by hand)* ${t}` : p.as === 'sign' ? `*${t}*` : t
})
const glosses = (parts: readonly Part[]): string => parts.flatMap((p) => p.ink.filter((x) => x.means).map((x) => `${x.text}: ${x.means}`)).join('; ')
const key: Record<string, unknown> = {}

function readPacket(rs: readonly Read[], n: number): string {
  const out = [`# Longer reads in Spanish, packet ${n}`, '', 'For someone fluent, best of all someone who grew up with Latin American Spanish. The reader is a teenager who has studied for years. Please:', '',
    '1. Read each text. Mark anything a native wouldn’t write, anything that only one country says without its being glossed, a wrong meaning beside a word, a missing accent or mark.',
    '2. Answer the questions from the text, one letter each. Say where two choices would do, where none does, where you could answer without the text, and where the question itself isn’t good Spanish.', '3. Say which texts were worth reading, and which weren’t.', '']
  for (const r of rs) {
    out.push(`## ${r.title}`, '', `\`${r.id}\`, level ${r.level} of 3. ${r.from}`, '', ...lines(r.parts).flatMap((l) => [l, '']), `Words that tell their meaning when pressed: ${glosses(r.parts)}`, '')
    r.questions.forEach((q, i) => {
      const cs = choicesOf(r.id, i, q, seed)
      out.push(`**${i + 1}.** ${q.ask}`, '', ...cs.map((c, k) => `   ${LETTER[k]}. ${c.text}`), '')
      key[`${r.id}.q${i + 1}`] = { right: LETTER[cs.findIndex((c) => c.ok)], line: q.line, reasons: Object.fromEntries(cs.map((c, k) => [LETTER[k], c.why])) }
    })
  }
  return `${out.join('\n')}\n`
}
function letterPacket(): string {
  const out = ['# Letters to answer in Spanish', '', 'For someone fluent, best of all someone who grew up with Latin American Spanish. A learner reads each letter, answers it in their own words, looks it over with the list, and then sees the answer here. Please:', '',
    '1. Mark anything a native wouldn’t write, in the letters or in the answers, and any “you” you’d choose otherwise.', '2. Say whether each answer does everything it has to, and whether it’s at about the level of the letter.', '3. Check what’s said about each phrase.', '4. Read the list of words at the end. Is any of them also a word without its accent?', '']
  for (const l of LETTERS) {
    out.push(`## ${l.title}`, '', `\`${l.id}\`, level ${l.level} of 3, ${l.by}, to be answered with **${l.you}**`, '', `**The learner is told:** ${l.scene}`, '', '**The letter**', '', ...lines(l.parts).flatMap((x) => [x, '']), `Words that tell their meaning: ${glosses(l.parts) || 'none'}`, '',
      '**The answer has to**', '', ...l.todo.map((x) => `- ${x}`), '', `**Why that “you”:** ${l.why}`, '', '**To look for afterward**', '', ...l.checks.map((x) => `- ${x}`), '', '**One answer**', '', ...lines(l.model).flatMap((x) => [x, '']), glosses(l.model) && `Words that tell their meaning: ${glosses(l.model)}`, '', '**Worth keeping**', '', ...l.phrases.map((p) => `- *${p.es}*: ${p.why}`), '')
  }
  out.push('## The words the app points out when they have no accent', '', 'It says “It’s written `también`.” only for these, and for any word in -cion or -sion. A word that’s also a word without its accent (número, práctico) shouldn’t be here.', '', ACCENTED.join(', '), '')
  return `${out.join('\n')}\n`
}
mkdirSync(folder, { recursive: true })
const PER = 4, packets = Array.from({ length: Math.ceil(READS.length / PER) }, (_, i) => READS.slice(i * PER, (i + 1) * PER))
packets.forEach((rs, i) => writeFileSync(join(folder, `reads-${i + 1}.md`), readPacket(rs, i + 1)))
writeFileSync(join(folder, 'letters.md'), letterPacket())
writeFileSync(keyFile, `${JSON.stringify(key, null, 1)}\n`)
console.log(`${packets.length + 1} packets in ${folder}, ${Object.keys(key).length} answers in ${keyFile}`)
