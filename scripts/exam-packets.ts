// Sources and short answers in full, for readers who didn't write it: every
// written question as a learner meets it and three of each made one, by number
// alone, with no key in sight; and the longer questions in parts, with their
// sources and none of their answers. The key goes in one file apart.
//
//   node scripts/exam-packets.ts <packets folder> <key file.json>

import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { wordsOf } from '../src/diagram/say.ts'
import { EXAM } from '../src/gen/exam/index.ts'
import { letter } from '../src/gen/exam/tasks/kit.ts'
import { TASK_GROUPS } from '../src/gen/exam/tasks/index.ts'
import type { Kind, Scene } from '../src/gen/plain/kit.ts'
import { keyText, kindsOf, type Problem } from '../src/gen/plain/problem.ts'

const [out, keyFile] = process.argv.slice(2)
if (!out || !keyFile || resolve(dirname(keyFile)) === resolve(out)) { console.error('Say a folder for the packets, and a file for the key that isn’t in it.'); process.exit(1) }
mkdirSync(out, { recursive: true }); mkdirSync(dirname(keyFile), { recursive: true })

const row = (cells: readonly string[]) => `| ${cells.join(' | ')} |`
const shown = (s: Scene): string[] => [
  ...(s.text ?? []), ...(s.atlas ? [`[A map, in the words a screen reader has for it] ${s.atlas.said}`] : []),
  ...(s.rows ? [[row(s.rows[0]), row(s.rows[0].map(() => '---')), ...s.rows.slice(1).map(row)].join('\n')] : []), ...(s.chart ? [`[A graph, in the same way] ${wordsOf({ diagram: s.chart })}`] : []),
]
const DO: Partial<Record<Kind, string>> = { wrong: 'Choose the line.', all: 'Choose every one that fits.', order: 'Put them in order.', sure: 'True or false, and how sure: 50, 60, 70, 80, 90 or 99%?' }
const asked = (p: Problem): string => [...shown(p.scene), `**${p.ask}**`, ...(DO[p.kind] ? [DO[p.kind]!] : []), ...(p.kind !== 'sure' && p.options.length ? [p.options.map((o, i) => `${i + 1}) ${o.text}`).join('\n')] : []), ...(p.num?.unit ? [`(a number, in ${p.num.unit})`] : [])].join('\n\n')

const MADE = 3, key: Record<string, unknown> = {}
let n = 0
EXAM.units.forEach((u, at) => {
  const packet = [`# ${u.title}`, 'For each lesson: read it, then answer without looking anything up. Say which answer you’d give and how sure you are. Say where a question has two answers or none, where the right one gives itself away, where a lesson is unclear or wrong, and where it’s tedious.']
  for (const s of u.skills) {
    packet.push(`## ${s.title}`, s.idea, '**For instance**', ...shown(s.example.scene), s.example.notes.map((x) => `- ${x}`).join('\n'), `(The hint, if it’s asked for: ${s.hint})`)
    for (const k of kindsOf(s)) s.bank[k]!.forEach(([maker], i) => {
      const cites = s.cites[maker], had = new Set<string>()
      for (let t = 0; t < (cites ? 1 : MADE); t++) {
        // A sitting never asks one thing twice (subjects/lessons/catalog.ts), so nor does a packet.
        const draw = (x: number) => EXAM.problem(s.id, k, i + s.bank[k]!.length * x), face = (x: Problem) => JSON.stringify([x.scene, x.ask, x.options.map((o) => o.text).sort()])
        let x = t * 7; while (had.has(face(draw(x))) && x < 500) x++
        const p = draw(x), q = `Q${++n}`; had.add(face(p))
        packet.push(`### ${q}`, asked(p))
        key[q] = { skill: s.id, question: maker, made: !cites, kind: k, answer: keyText(p), why: p.why, ...(p.then ? { then: p.then } : {}), wrong: Object.fromEntries([...p.options.filter((o) => !o.right && o.why).map((o) => [o.text, o.why]), ...p.slips.map(([x, why]) => [String(x), why])]), facts: cites ?? ['own'] }
      }
    })
  }
  writeFileSync(join(out, `lessons-${at + 1}.md`), `${packet.join('\n\n')}\n`)
})
let parts = 0
TASK_GROUPS.forEach((g, at) => {
  const packet = [`# Longer questions: ${g.title}`, 'For each: write an answer to every part, as you would on paper, a few words to three sentences. Say how long it took. Say where a part could be answered two ways, needs something it doesn’t give, or leans on the part before it.']
  for (const t of g.of) {
    packet.push(`## ${t.title}`, ...shown(t.scene), ...t.after, ...(t.from ? [`From: ${t.from}`] : []), t.parts.map((p, i) => `${letter(i)}. ${p.ask}`).join('\n\n'))
    parts += t.parts.length
    key[t.id] = { title: t.title, facts: t.facts, parts: Object.fromEntries(t.parts.map((p, i) => [letter(i), { ask: p.ask, earns: p.earns, one: p.one, near: p.near }])) }
  }
  writeFileSync(join(out, `parts-${at + 1}.md`), `${packet.join('\n\n')}\n`)
})
writeFileSync(keyFile, `${JSON.stringify(key, null, 2)}\n`)
console.log(`${n} questions and ${parts} parts in ${EXAM.units.length + TASK_GROUPS.length} packets, in ${out}; the key is ${keyFile}`)
