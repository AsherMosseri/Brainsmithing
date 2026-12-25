// Every writing task in full, for editors to read: what it asks, what it gives,
// its teaching note, its questions and both examples with their notes. A model's
// words are counted, so its length can be judged beside what's asked.
//
//   node scripts/writing-packets.ts folder [tasks a packet: 16]

import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { wordCount, wordsAsked, type Task } from '../src/gen/writing/kit.ts'
import { allTasks, loadAllWriting } from '../src/gen/writing/writing.ts'

const [, , folder, per = '16'] = process.argv
if (!folder) { console.error('Usage: node scripts/writing-packets.ts folder [tasks a packet]'); process.exit(1) }

const list = (xs: readonly string[], mark = '-') => xs.map((x) => `${mark} ${x}`).join('\n')
const shown = (t: Task): string => [
  `## ${t.title}\n${t.id}, ${wordsAsked(t.words)}${t.real ? ', like a real message (the page says that made-up names are fine)' : ''}`,
  t.ask.join('\n\n'),
  `Who it's for: ${t.to}`,
  ...t.sources.map((s) => `[${s.title}]\n${s.kind === 'facts' || s.kind === 'lines' ? list(s.paras) : s.paras.join('\n\n')}`),
  `Include:\n${list(t.include)}`,
  `One idea: ${t.teach.idea}\n  Before: ${t.teach.before}\n  After: ${t.teach.after}`,
  `Questions to ask yourself:\n${list(t.checks, '?')}`,
  ...t.examples.map((e) => `Example, "${e.way}" (${wordCount(e.paras.join('\n\n'))} words):\n\n${e.paras.join('\n\n')}\n\nNotes:\n${e.notes.map((n) => `- "${n.line}": ${n.why}`).join('\n')}`),
].join('\n\n')

await loadAllWriting()
mkdirSync(folder, { recursive: true })
const tasks = allTasks(), size = Number(per)
let packets = 0
for (let k = 0; k * size < tasks.length; k++) {
  packets++
  const some = tasks.slice(k * size, (k + 1) * size)
  writeFileSync(join(folder, `packet-${String(packets).padStart(2, '0')}.txt`), `Writing tasks ${k * size + 1} to ${k * size + some.length} of ${tasks.length}, for a careful editor. For each: is it clear who reads it and why? Does it give every fact it needs, and are they right? Do the questions have yes or no answers a writer could check on their own page? Are both examples good, in different ways, and do they sound like a person?\n\n${some.map(shown).join('\n\n\n')}\n`)
}
console.log(`${tasks.length} tasks in ${packets} packets, in ${folder}`)
