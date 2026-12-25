// Packets for someone who didn't write the Spanish lessons to work through on
// paper: every skill's lesson and three of its problems, with no answers. The
// key goes in a folder of its own.
//
//   node scripts/spanish-blind.ts <packets folder> <keys folder> [seed: 1]

import { mkdirSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { problem, UNITS } from '../src/gen/spanish/index.ts'
import type { Kind } from '../src/gen/spanish/kit.ts'
import { kindsOf, type Problem } from '../src/gen/spanish/make.ts'

const [out, keys, seed = '1'] = process.argv.slice(2)
if (!out || !keys || resolve(out) === resolve(keys)) { console.error('Say where the packets go, and another folder for the key.'); process.exit(1) }
mkdirSync(out, { recursive: true }); mkdirSync(keys, { recursive: true })
const spanish = (s: string) => s.replace(/`([^`]*)`/g, '*$1*')

function asked(p: Problem): string {
  const lines = [spanish(p.ask)]
  if (p.en) lines.push(`English: ${p.en}`)
  if (p.shown) lines.push(`Spanish: ${p.shown.replace('___', p.cue === '—' ? '______ (a small word)' : `______ (${p.cue})`)}`)
  if (p.words.length) lines.push(`Words: ${p.words.join(' / ')}`)
  if (p.choices.length) lines.push(p.choices.map((c, i) => `${i + 1}) ${c}`).join('\n'))
  if (p.rare.length) lines.push(`Help: ${p.rare.join('; ')}`)
  return lines.join('\n\n')
}
let problems = 0
UNITS.forEach((u, n) => {
  const packet = [`# ${u.title}`, 'For each skill: read the lesson, then do the three problems without looking anything up. “You” is one friend, tú. The Spanish is Latin American. Say where a lesson is unclear or wrong, where a sentence isn’t one people say, and where more than one answer would do.'], key = [`# ${u.title}: key`]
  for (const s of u.skills) {
    packet.push(`## ${s.title}`, spanish(s.idea), s.examples.map((x) => `- ${x}`).join('\n'))
    key.push(`## ${s.title}`)
    // A sentence from nothing, one to fix, and one more: the three that say the most.
    const kinds = kindsOf(s), three = (['say', 'fix', 'change', 'form', 'means', 'order'] as const satisfies readonly Kind[]).filter((k) => kinds.includes(k)).slice(0, 3)
    const seen = new Set<string>()
    three.forEach((k, i) => {
      let p = problem(s.id, k, Number(seed) * 10 + i)
      for (let more = 1; seen.has(p.whole) && more < 30; more++) p = problem(s.id, k, Number(seed) * 10 + i + more * 7)
      seen.add(p.whole)
      problems++
      packet.push(`### ${i + 1}`, asked(p))
      key.push(`### ${i + 1}`, p.answers.map((x) => `- ${x}`).join('\n'), ...(p.kind === 'form' ? [`Whole: ${p.whole}`] : []), ...(p.why ? [spanish(p.why)] : []))
    })
  }
  const file = `unit-${String(n + 1).padStart(2, '0')}.md`
  writeFileSync(join(out, file), `${packet.join('\n\n')}\n`)
  writeFileSync(join(keys, file), `${key.join('\n\n')}\n`)
})
console.log(`${UNITS.length} packets, ${problems} problems, in ${out}; the key is in ${keys}`)
