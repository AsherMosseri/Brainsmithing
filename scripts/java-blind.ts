// Packets for someone who didn't write the Java lessons to work through on
// paper: every skill's lesson and three of its problems, with no answers. The
// key goes in a folder of its own.
//
//   node scripts/java-blind.ts <packets folder> <keys folder, or a file.json> [seed: 1] [first unit: 1]

import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { answerText } from '../src/gen/java/judge.ts'
import { kindsOf, problem, shows, UNITS } from '../src/gen/java/index.ts'
import type { Kind } from '../src/gen/java/kit.ts'
import { filled, isLong, keyAnswer, textOf, usedBy, type Problem } from '../src/gen/java/program.ts'

const [out, keys, seed = '1', first = '1'] = process.argv.slice(2), one = keys?.endsWith('.json')
if (!out || !keys || resolve(out) === resolve(one ? dirname(keys) : keys)) { console.error('Say where the packets go, and another folder for the key.'); process.exit(1) }
mkdirSync(out, { recursive: true }); if (!one) mkdirSync(keys, { recursive: true })
/** The key as one file: each question by its packet, its lesson and its number. */
const json: { packet: string; skill: string; title: string; n: number; kind: Kind; seed: number; ask: string; answer: string; code: string[]; why?: string }[] = []
const fence = (lines: readonly string[]) => ['```java', ...lines, '```'].join('\n')
const DO: Record<Kind, string> = { blank: 'Fill in the blank.', order: 'Put the lines in order, and fill in the blank.', write: 'Write the line.', fix: 'Find the line that’s wrong, and fix it.', says: 'What does it print?' }

function asked(p: Problem): string {
  const { draft } = p, lines = (p.kind === 'order' ? p.start : p.lines.map((_, i) => i)).map((i) => textOf(p.lines[i], '______'))
  return [`${isLong(p) ? 'Write the lines.' : DO[p.kind]} ${draft.ask}`, ...(draft.told ? [`${draft.toldBy ?? 'What Java said'}:`, fence(draft.told.split('\n'))] : []), ...(draft.given && (draft.level ?? 'body') === 'body' ? [`Already there: ${draft.given}`] : []), fence(lines), ...(draft.parts ?? []).flatMap((x) => [`${x.title}:`, fence(x.code.split('\n'))]), ...(draft.beside ? ['Another class, already written:', fence(draft.beside.split('\n'))] : [])].join('\n\n')
}
let problems = 0
UNITS.forEach((u, n) => {
  if (n + 1 < Number(first)) return
  const packet = [`# ${u.title}`, 'For each skill: read the lesson, then do the three problems without running anything. Say where a lesson is unclear or wrong, where a question can be read two ways, and where more than one answer would do.'], key = [`# ${u.title}: key`]
  for (const s of u.skills) {
    const x = s.example
    packet.push(`## ${s.title}`, s.idea, ...(x.given && (x.level ?? 'body') === 'body' ? [`Already there: ${x.given}`] : []), fence(x.code.split('\n')), x.notes.map((t, i) => (t ? `${i + 1}. ${t}` : '')).filter(Boolean).join('\n'),
      ...(usedBy(x).length ? ['Some code that uses it:', fence(usedBy(x))] : []),
      `It comes to: ${shows(x).map((r) => `${r.given ? `(${r.given}) ` : ''}${r.lines.join('; ')}`).join(' / ')}`)
    key.push(`## ${s.title}`)
    // Written from nothing, the bug, and one more: the three that say the most.
    const kinds = kindsOf(s), three: Kind[] = [...new Set<Kind>(['write', 'fix', kinds.includes('says') ? 'says' : 'order', 'blank', 'order'])].filter((k) => kinds.includes(k)).slice(0, 3)
    three.forEach((k, i) => {
      const p = problem(s.id, k, Number(seed) * 10 + i)
      problems++
      json.push({ packet: `unit-${String(n + 1).padStart(2, '0')}.md`, skill: s.id, title: s.title, n: i + 1, kind: k, seed: p.seed, ask: p.draft.ask, answer: answerText(p), code: p.kind === 'says' ? [] : filled(p, keyAnswer(p)), ...(p.draft.why ? { why: p.draft.why } : {}) })
      packet.push(`### ${i + 1}`, asked(p))
      key.push(`### ${i + 1}`, p.kind === 'says' ? answerText(p) : fence(filled(p, keyAnswer(p))), ...(p.draft.why ? [p.draft.why] : []))
    })
  }
  const file = `unit-${String(n + 1).padStart(2, '0')}.md`
  writeFileSync(join(out, file), `${packet.join('\n\n')}\n`)
  if (!one) writeFileSync(join(keys, file), `${key.join('\n\n')}\n`)
})
if (one) writeFileSync(keys, `${JSON.stringify(json, null, 2)}\n`)
console.log(`${UNITS.length - Number(first) + 1} packets, ${problems} problems, in ${out}; the key is in ${keys}`)
