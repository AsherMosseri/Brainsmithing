// Packets for someone who didn't write the plain lesson subjects to go through
// on paper: every skill's lesson and three of its problems,
// with no answers. The key goes in a folder of its own. With a third folder,
// every written question there too, with its answer, its reasons and its source,
// and a few of each made one: for whoever checks the facts.
//
//   node scripts/lessons-blind.ts <packets folder> <keys folder> [folder for all of it] [seed: 1] [a subject's name, like money: only that one]

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { wordsOf } from '../src/diagram/say.ts'
import { BIOLOGY } from '../src/gen/biology/index.ts'
import { BUSINESS } from '../src/gen/business/index.ts'
import { CHEMISTRY } from '../src/gen/chemistry/index.ts'
import { COMPUTERS } from '../src/gen/computers/index.ts'
import { ITALIAN } from '../src/gen/italian/index.ts'
import { LECTURA } from '../src/gen/lectura/index.ts'
import { MAPS } from '../src/gen/maps/index.ts'
import { MONEY } from '../src/gen/money/index.ts'
import { ENGINEERING } from '../src/gen/engineering/index.ts'
import { EARTH_SPACE } from '../src/gen/earth/index.ts'
import { EXAM } from '../src/gen/exam/index.ts'
import { GEOGRAPHY } from '../src/gen/geography/index.ts'
import { HISTORY } from '../src/gen/history/index.ts'
import { KINDS, type Kind, type Scene } from '../src/gen/plain/kit.ts'
import { keyText, kindsOf, type Bank, type Problem } from '../src/gen/plain/problem.ts'
import { PHYSICS } from '../src/gen/physics/index.ts'
import { SAT } from '../src/gen/sat/index.ts'
import { SKILLS } from '../src/gen/skills/index.ts'
import { SPEAKING } from '../src/gen/speaking/index.ts'
import { THINKING } from '../src/gen/thinking/index.ts'

const [out, keys, all, seed = '1', only] = process.argv.slice(2)
if (!out || !keys || new Set([out, keys, ...(all ? [all] : [])].map((x) => resolve(x))).size < (all ? 3 : 2)) { console.error('Say where the packets go, another folder for the key, and maybe a third for all of it.'); process.exit(1) }
const BANKS = { money: MONEY, thinking: THINKING, computers: COMPUTERS, biology: BIOLOGY, chemistry: CHEMISTRY, physics: PHYSICS, business: BUSINESS, skills: SKILLS, speaking: SPEAKING, geography: GEOGRAPHY, history: HISTORY, engineering: ENGINEERING, sat: SAT, exam: EXAM, italian: ITALIAN, lectura: LECTURA, maps: MAPS, earth: EARTH_SPACE } as const satisfies Record<string, Bank>
if (only && !Object.hasOwn(BANKS, only)) { console.error(`Say one of ${Object.keys(BANKS).join(', ')}, or nothing for all of them.`); process.exit(1) }
for (const dir of [out, keys, all]) if (dir) mkdirSync(dir, { recursive: true })

const row = (cells: readonly string[]) => `| ${cells.join(' | ')} |`
const scene = (s: Scene): string[] => [
  ...(s.text ?? []),
  // A map or a flag, in the words a screen reader has for it: enough to answer by.
  ...(s.atlas ? [`[${s.atlas.t === 'map' ? 'A map' : 'Flags'}] ${s.atlas.said}`] : []),
  ...(s.rows ? [[row(s.rows[0]), row(s.rows[0].map(() => '---')), ...s.rows.slice(1).map(row)].join('\n')] : []),
  ...(s.code ? [`\`\`\`\n${s.code.join('\n')}\n\`\`\``] : []),
  ...(s.chart ? [`[A chart] ${wordsOf({ diagram: s.chart })}`] : []),
]
const DO: Partial<Record<Kind, string>> = { wrong: 'Choose the line.', all: 'Choose every one that fits.', order: 'Put them in order.', sure: 'True or false, and how sure are you: 50, 60, 70, 80, 90 or 99%?' }
const asked = (p: Problem): string => [...scene(p.scene), `**${p.ask}**`, ...(DO[p.kind] ? [DO[p.kind]!] : []), ...(p.kind === 'sure' ? [] : p.options.length ? [p.options.map((o, i) => `${i + 1}) ${o.text}`).join('\n')] : []), ...(p.num?.unit ? [`(in ${p.num.unit === '$' ? 'dollars' : p.num.unit})`] : [])].join('\n\n')
const answered = (p: Problem): string => [`Answer: ${keyText(p)}`, ...(p.then ? [`What happens: ${p.then}`] : []), `Why: ${p.why}`].join('\n\n')
const wrongs = (p: Problem): string[] => [...p.options.filter((o) => !o.right && o.why).map((o) => `- “${o.text}”: ${o.why}`), ...p.slips.map(([x, why]) => `- ${x}: ${why}`)]

let files = 0, problems = 0, written = 0
for (const [name, bank] of Object.entries(BANKS)) {
  if (only && only !== name) continue
  const { facts } = JSON.parse(readFileSync(new URL(`../data/lessons/${name}.json`, import.meta.url), 'utf8')) as { facts: Record<string, { says: string; pages: string[] }> }
  const from = (ids: readonly string[]) => ids.map((id) => (id === 'own' ? 'made up here, or only arithmetic and sense' : `${id}: ${facts[id].says} ${facts[id].pages.join(' ')}`)).join('\n\n')
  bank.units.forEach((u, n) => {
    const packet = [`# ${u.title}`, 'For each skill: read the lesson, then do the three problems without looking anything up. Say how sure you are of each. Say where a lesson is unclear or wrong, where more than one answer would do, and where the right one gives itself away.'], key = [`# ${u.title}: key`], full = [`# ${u.title}: everything written`]
    for (const s of u.skills) {
      const lesson = [`## ${s.title}`, s.idea, '**For instance**', ...scene(s.example.scene), s.example.notes.map((x) => `- ${x}`).join('\n')]
      packet.push(...lesson); key.push(`## ${s.title}`)
      full.push(...lesson, `Hint: ${s.hint}`, `Stands on:\n\n${from(s.facts)}`)
      // The kinds that ask for the most, one of each.
      const kinds = kindsOf(s)
      ;(['number', 'wrong', 'all', 'sure', 'order', 'word', 'predict', 'choose'] as const).filter((k) => kinds.includes(k)).slice(0, 3).forEach((k, i) => {
        const p = bank.problem(s.id, k, Number(seed) * 10 + i)
        problems++
        packet.push(`### ${i + 1}`, asked(p)); key.push(`### ${i + 1}`, answered(p))
      })
      for (const k of KINDS) s.bank[k]?.forEach(([maker], i) => {
        const cites = s.cites[maker], times = cites ? 1 : 3
        if (cites) written++
        for (let t = 0; t < times; t++) {
          const p = bank.problem(s.id, k, i + s.bank[k]!.length * t * 7)
          full.push(`### ${s.id}/${maker}${cites ? '' : ` (made, ${t + 1} of ${times})`}: ${k}`, asked(p), answered(p), ...(wrongs(p).length ? [`Wrong ones:\n\n${wrongs(p).join('\n')}`] : []), ...(cites ? [`From: ${from(cites)}`] : []))
        }
      })
    }
    const file = `${name}-${n + 1}.md`
    files++
    writeFileSync(join(out, file), `${packet.join('\n\n')}\n`); writeFileSync(join(keys, file), `${key.join('\n\n')}\n`)
    if (all) writeFileSync(join(all, file), `${full.join('\n\n')}\n`)
  })
}
console.log(`${files} packets, ${problems} problems, in ${out}; the key is in ${keys}${all ? `; all ${written} written questions are in ${all}` : ''}`)
