// Whole mixed sets on paper, twelve of them, for someone to solve who hasn't seen the
// answers, and the key in a file of its own. docs/sat.md.
//   node scripts/satsets-packets.ts <folder> <key.json>
//   node scripts/satsets-packets.ts <folder> <key.json> top
//   node scripts/satsets-packets.ts <folder> <key.json> math
// The second writes six: two of reading and writing and four of math, at the
// hardest step. The third writes those four of math alone.

import { mkdirSync, writeFileSync } from 'node:fs'
import { createServer } from 'vite'
import type { Half, Question } from '../src/gen/sat/sets/kit.ts'
import type { Step } from '../src/subjects/sat/sets.ts'

const [folder, keyFile, top] = process.argv.slice(2)
if (!folder || !keyFile || (top && top !== 'top' && top !== 'math')) { console.error('node scripts/satsets-packets.ts <folder> <key.json> [top | math]'); process.exit(1) }
// The banks are read the way the app reads them, by its own builder. It opens no port.
const vite = await createServer({ server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true, include: [] } })
const load = <T,>(path: string) => vite.ssrLoadModule(path) as Promise<T>
const { loadHalf } = await load<typeof import('../src/gen/sat/sets/index.ts')>('/src/gen/sat/sets/index.ts')
const { keyOf, pickSet } = await load<typeof import('../src/subjects/sat/sets.ts')>('/src/subjects/sat/sets.ts')
const { wordsOf } = await load<typeof import('../src/diagram/say.ts')>('/src/diagram/say.ts')
const { plainText } = await load<typeof import('../src/gen/math/alg/expr.ts')>('/src/gen/math/alg/expr.ts')

const NAMES: Record<Half, string> = { words: 'Reading and writing', math: 'Math' }, LETTERS = 'ABCD'
const flat = (q: Question, s: string) => (q.drawn ? plainText(s) : s.replace(/`/g, ''))
const printed = (q: Question, n: number): string => [
  `## ${n}`, ...q.text.map((t) => (t.startsWith('% ') ? `**${t.slice(2)}**` : flat(q, t))),
  ...(q.rows ? [[`| ${q.rows[0].join(' | ')} |`, `|${q.rows[0].map(() => '---').join('|')}|`, ...q.rows.slice(1).map((r) => `| ${r.join(' | ')} |`)].join('\n')] : []),
  ...(q.code ? [q.code.map((l) => `    ${l}`).join('\n')] : []), ...(q.chart ? [`[Drawn in the app. In words: ${wordsOf({ diagram: q.chart })}]`] : []),
  `**${flat(q, q.ask)}**`, q.typed ? `Type a whole number, a decimal or a fraction${q.typed.unit ? ` (${q.typed.unit})` : ''}.` : q.options.map((o, i) => `${LETTERS[i]}. ${flat(q, o.text)}`).join('\n'),
].join('\n\n')

mkdirSync(folder, { recursive: true })
// No question comes up in two of them, as far as there are others.
const items: Record<string, { n: number; wrong: number; p: number }> = {}, key: Record<string, unknown> = {}
const PLAN: readonly (readonly [Half, Step])[] = top === 'math' ? Array.from({ length: 4 }, () => ['math', 3] as const) : top ? [['words', 3], ['math', 3], ['math', 3], ['words', 3], ['math', 3], ['math', 3]] : Array.from({ length: 12 }, (_, i) => [i % 2 ? 'math' : 'words', (1 + Math.floor(i / 2) % 3) as Step] as const)
/** What the last two sets of each half asked, as the app knows it. */
const last: Partial<Record<Half, readonly (readonly Question[])[]>> = {}
for (const [i, [half, step]] of PLAN.entries()) {
  const name = `set-${String(i + 1).padStart(2, '0')}`
  const questions = pickSet(await loadHalf(half), half, step, `${top ?? 'packet'}-${i + 1}`, { items, cards: {} }, (last[half] ?? []).flat())
  last[half] = [questions, ...last[half] ?? []].slice(0, 2)
  for (const q of questions) { const k = `${q.gen}:${q.level}`; items[k] = { n: (items[k]?.n ?? 0) + 1, wrong: 0, p: 0.5 } }
  writeFileSync(`${folder}/${name}.md`, `# ${name}: ${NAMES[half]}\n\nTen questions. For each, give one answer, say in a line why, and say if a second answer could be right, if anything reads oddly, or if a choice gives itself away.\n\n${questions.map((q, n) => printed(q, n + 1)).join('\n\n')}\n`)
  key[name] = questions.map((q, n) => ({ n: n + 1, letter: q.typed ? null : LETTERS[q.options.findIndex((o) => o.right)], answer: flat(q, keyOf(q)), lesson: q.lesson, level: q.level, from: q.from, seed: q.seed, why: [...q.why, ...q.steps ?? []].map((w) => flat(q, w)), wrong: q.typed ? q.typed.slips.map(([x, w]) => [`${Number(x.p) / Number(x.q)}`, w]) : q.options.filter((o) => !o.right).map((o) => [flat(q, o.text), o.why]) }))
}
writeFileSync(keyFile, `${JSON.stringify(key, null, 1)}\n`)
await vite.close()
console.log(`${PLAN.length} sets, ${Object.values(key).flat().length} questions`)
