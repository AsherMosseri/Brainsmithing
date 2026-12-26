// Packets for someone who didn't write Spanish by ear and Italian by ear: what
// the voice says, then the question as it's shown, five to a skill, with no
// answers. The lessons themselves are in a file of their own, and the key goes
// in another folder.
//
//   node scripts/listening-blind.ts <packets folder> <keys folder> [seed: 1]

import { mkdirSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { OIDO } from '../src/gen/listening/es/index.ts'
import { ORECCHIO } from '../src/gen/listening/it/index.ts'
import { shapes, type Bank, type Kind, type Problem, type Skill } from '../src/gen/listening/kit.ts'

const [out, keys, seed = '1'] = process.argv.slice(2)
if (!out || !keys || resolve(out) === resolve(keys)) { console.error('Say where the packets go, and another folder for the key.'); process.exit(1) }
mkdirSync(out, { recursive: true }); mkdirSync(keys, { recursive: true })

/** Five to a skill, each about another sentence, or a talk from its point to its details and one more. */
function five(bank: Bank, s: Skill): Problem[] {
  const at = (k: Kind, n: number) => bank.problem(s.id, k, n), n = Number(seed)
  if (s.talks.length) return [at('gap', n), at('point', n), at('first', n), at('second', n), at('point', n + 1)]
  const had = new Set<string>()
  return (['which', 'means', 'gap', 'type', 'which'] as const).map((k, i) => {
    const all = shapes(s, k)
    let p = at(k, n + i * 2)
    for (let more = 1; had.has(p.say[0]) && more < all; more++) p = at(k, n + i * 2 + more)
    had.add(p.say[0])
    return p
  })
}
const asked = (p: Problem, again: boolean): string => [
  again ? 'VOICE: (the same as before)' : `VOICE: ${p.say.join(' ')}`,
  ...(p.what ? [`(${p.what})`] : []), p.ask, ...(p.cut.length ? [`${p.cut[0]}________${p.cut[2]}`] : []), ...p.options.map((o, i) => `  ${i + 1}) ${o.text}`),
].join('\n')
const LEAD = 'VOICE is what the device says aloud. The learner never sees it before answering, only what stands under it. Answer each one from the VOICE line. Say where the VOICE line isn’t what people say, where more than one choice would do, where a choice sounds the same as another, and where the right one gives itself away without listening.'

let problems = 0
const lessons: string[] = []
for (const [file, name, bank] of [['spanish', 'Spanish by ear', OIDO], ['italian', 'Italian by ear', ORECCHIO]] as const) {
  const packet = [name, LEAD], key = [`${name}: key`]
  lessons.push(name)
  for (const u of bank.units) {
    packet.push(`===== ${u.title} =====`); key.push(`===== ${u.title} =====`); lessons.push(`===== ${u.title} =====`)
    for (const s of u.skills) {
      packet.push(`--- ${s.title} [${s.id}] ---`); key.push(`--- ${s.title} [${s.id}] ---`)
      lessons.push(`--- ${s.title} [${s.id}] ---`, s.idea.replaceAll('`', '*'), ...s.examples.map(([a, b]) => `  VOICE: ${a}\n  (${b})`), `Hint: ${s.hint.replaceAll('`', '*')}`)
      let before = ''
      five(bank, s).forEach((p, i) => {
        problems++
        const said = p.say.join(' '), right = p.options.findIndex((o) => o.right)
        packet.push(`${i + 1}. ${asked(p, said === before)}`); before = said
        key.push(`${i + 1}. ${right < 0 ? p.key : `${right + 1}) ${p.key}`}${p.en ? `\n   ${p.en}` : ''}\n   ${p.why.replaceAll('`', '*')}`)
      })
    }
  }
  writeFileSync(join(out, `${file}.txt`), `${packet.join('\n\n')}\n`); writeFileSync(join(keys, `${file}.txt`), `${key.join('\n\n')}\n`)
}
writeFileSync(join(out, 'lessons.txt'), `${lessons.join('\n\n')}\n`)
console.log(`${problems} questions in ${out}, with every lesson in lessons.txt; the key is in ${keys}`)
