// Writes every line of "Say it", with its English and its note, a language a
// file, for a reader who grew up with it. docs/say-it.md.
//   node scripts/sayit-packets.ts <folder>

import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { DILO } from '../src/gen/sayit/es.ts'
import { DICO } from '../src/gen/sayit/it.ts'
import { KINDS, type Bank, type Model } from '../src/gen/sayit/kit.ts'

const KIND = { back: 'Lines to say back', answer: 'Questions, with answers someone might give', goal: 'Small errands' } as const
const SAYS = { es: ['Spanish', 'Latin American, Mexico and the United States first. tú for a friend, usted for a stranger.'], it: ['Italian', 'Standard. tu for a friend, Lei for a stranger.'] } as const

function packet(b: Bank): string {
  const [name, which] = SAYS[b.lang], out: string[] = [], n = { line: 0 }
  const put = (who: string, l: Model) => { out.push(`${++n.line}. ${who}**${l.say}**`, `   ${l.en}`, ...(l.note ? [`   Listen for (${l.note.on}): ${l.note.text}`] : [])) }
  out.push(`# Say it in ${name}`, '', `${which} The learner is a teenager. A device's voice says each line, and they say it back or answer in their own words. They see the note after, and in it a word may be written out by its beats, in English sounds, with the strong beat in capitals.`, '',
    'For each line: is the grammar right, and are the accents and marks? Would someone really say it, to that person, in that place? Does the English say the same? Is the note true, for this word in this line? Give the number of any line you would change, what you would write, and why. If a line is only one good way of several, leave it.', '')
  for (const k of KINDS) {
    out.push(`## ${KIND[k]}`, '')
    let lesson = ''
    for (const x of b.of[k]) {
      if (x.lesson !== lesson) { lesson = x.lesson; out.push(`### ${x.from}`, '') }
      if (k === 'goal') out.push(`**${x.title}.** ${x.scene}`, '')
      for (const t of x.turns) {
        if (t.them) put(k === 'goal' ? 'They say: ' : 'Asked: ', t.them)
        if (t.ask) out.push(`   To get said: ${t.ask} Words to use: ${t.hint.join(', ')}`)
        for (const m of t.models) put(k === 'back' ? '' : 'You: ', m)
        if (t.reply) put('They answer: ', t.reply)
      }
      out.push('')
    }
  }
  return `${out.join('\n').trim()}\n`
}
const [folder] = process.argv.slice(2)
if (!folder) { console.error('node scripts/sayit-packets.ts <folder>'); process.exit(1) }
mkdirSync(folder, { recursive: true })
for (const [file, b] of [['spanish.md', DILO], ['italian.md', DICO]] as const) { const text = packet(b); writeFileSync(join(folder, file), text); console.log(`${file}: ${(text.match(/^\d+\. /gm) ?? []).length} lines, ${b.items.length} items`) }
