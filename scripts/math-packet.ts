// A blind test of the math questions, for someone (or something) that hasn't
// seen the code: some problems from every tier of each skill, with pictures
// given in the words a screen reader says, and no answers. The answers and
// where each problem came from go in a file of their own.
//
//   node scripts/math-packet.ts <folder> [skills, as the start of their ids: s8,s9] [problems a skill: 8] [seed: 1]
//
// Writes packet-<strand>.txt, key-<strand>.txt, and lessons-<strand>.txt with
// each lesson's words and its worked examples: one of each kind of problem, at
// the tier it first comes, as the app shows them (subjects/math/lesson.ts).
// Every one but the first has its last line cut where the app leaves it.

import { mkdirSync, writeFileSync } from 'node:fs'
import { registerHooks } from 'node:module'
import { join } from 'node:path'

const [folder, only = '', per = '8', salt = '1'] = process.argv.slice(2)
if (!folder) { console.error('Usage: node scripts/math-packet.ts <folder> [skills] [per skill] [seed]'); process.exit(1) }
// The app imports its JSON the way the bundler reads it; Node wants to be told the type.
registerHooks({ load: (url, ctx, next) => next(url, url.endsWith('.json') ? { ...ctx, importAttributes: { type: 'json' } } : ctx) })
const { GENERATORS, makeMath, skillById } = await import('../src/gen/math/index.ts')
const { loadStories } = await import('../src/gen/math/story.ts')
const { askedAs, say } = await import('../src/diagram/say.ts')
const { plainText } = await import('../src/gen/math/alg/expr.ts')
const { answerText, cueOf } = await import('../src/subjects/items.ts')
const { alikeKey } = await import('../src/subjects/math/items.ts')
const { wordsFor } = await import('../src/app/mathpad.ts')
await loadStories()

const wanted = only.split(',').filter(Boolean), out = new Map<string, { packet: string[]; key: string[]; lessons: string[] }>()
for (const g of GENERATORS) {
  if (wanted.length && !wanted.some((w) => g.id.startsWith(`ma.${w}`))) continue
  const strand = g.id.split('.')[1], file = out.get(strand) ?? { packet: [], key: [], lessons: [] }, seen = new Set<string>()
  out.set(strand, file)
  file.packet.push(`== ${g.id} ${skillById.get(g.id)!.title} ==`)
  // The lesson's examples: one of each kind of problem, at the tier it starts. None of them is also asked, nor one with the same numbers.
  const kinds = g.kinds?.flatMap((names, i) => names.map((kind) => ({ kind, tier: (i + 1) as 1 | 2 | 3 }))) ?? [{ kind: '', tier: 1 as const }]
  const examples = kinds.map(({ kind, tier }, n) => { let ex = makeMath(g, 1, tier); for (let seed = 2; (g.kindOf && g.kindOf(ex) !== kind) || (!n && g.leads?.(ex) === false); seed++) ex = makeMath(g, seed, tier); return { ex, tier, n } })
  const keys = (p: typeof examples[number]['ex']) => [String(p.params.frame ?? askedAs(p)), alikeKey(p) ?? ''].filter(Boolean)
  for (const { ex } of examples) for (const k of keys(ex)) seen.add(k)
  for (let i = 0, asked = 0; asked < Number(per) && i < 500; i++) {
    const tier = ([1, 2, 3, 2, 3, 1, 3, 2] as const)[asked % 8], seed = Number(salt) * 100_000 + i, p = makeMath(g, seed, tier)
    if (keys(p).some((k) => seen.has(k))) continue
    for (const k of keys(p)) seen.add(k)
    asked++
    const a = p.answer, no = `${strand.slice(1)}-${file.key.length + 1}`
    const kind = a.kind === 'choice' ? a.options.map((o) => `   ${plainText(o.text)}${o.graph ? `: ${say(o.graph)}` : ''}`).join('\n') : a.kind === 'yesno' ? '   (yes or no)' : a.kind === 'spot' ? '   (mark a place on the picture)' : a.kind === 'near' ? '   (an estimate: anything within 3 times either way counts)' : a.kind === 'math' && wordsFor(a).length ? `   (or a button: ${wordsFor(a).join(', ')})` : ''
    file.packet.push(`${no}. ${plainText(p.prompt)}${p.diagram ? `\n   Picture: ${say(p.diagram)}` : ''}${kind ? `\n${kind}` : ''}`)
    file.key.push(`${no}\t${plainText(answerText(p))}\t${g.id} tier ${tier} seed ${seed}`)
  }
  file.lessons.push([`== ${g.id} ${skillById.get(g.id)!.title} ==`, plainText(g.when), plainText(g.idea), ...examples.flatMap(({ ex, tier, n }) => {
    const a = ex.answer, steps = g.steps(ex), end = steps.length - 1, cue = cueOf(steps[end])
    const graphs = a.kind === 'choice' ? a.options.map((o) => `${plainText(o.text)}${o.graph ? `: ${say(o.graph)}` : ''}`) : []
    return ['', `${n ? `Before the first problem like it (tier ${tier}), an example` : 'Worked example'}: ${plainText(ex.prompt)}`, ...(ex.diagram ? [`Picture: ${say(ex.diagram)}`] : []), ...graphs,
      ...steps.map((s, i) => `${i + 1}. ${n && i === end ? `${cue ? `${plainText(cue)} ` : ''}[Your turn: finish it.] (${plainText(answerText(ex)).replaceAll('-', '−')})` : plainText(s.text)}`)]
  })].join('\n'))
}
mkdirSync(folder, { recursive: true })
for (const [strand, { packet, key, lessons }] of out) {
  const text = packet.join('\n\n'), notation = [
    ...(/\[[^\]]*;/.test(text) ? ['The app draws a matrix as a box of numbers. Here it’s row by row: [1, 2; 3, 4] has 1 and 2 on top. Answer the same way.'] : []),
    ...(/\)\/\([^()]*\) ÷ \(/.test(text) ? ['A ÷ between two fractions divides the first by the whole of the second, as the app draws them.'] : []),
    ...(/log_/.test(text) ? ['The app draws a log’s base below the line. Here it comes after a low dash: log_2(8) is log base 2 of 8.'] : []),
    ...(/interval notation/.test(text) ? ['Type ∞ as “infinity”, and join two intervals with “or”.'] : /limit as x goes to/.test(text) ? ['Type ∞ as “infinity”.'] : []),
  ].map((x) => ` ${x}`).join('')
  writeFileSync(join(folder, `packet-${strand}.txt`), `Answer each question from its words alone. A picture is given in words. Where a line's equation is asked for, any correct form the question allows is fine.${notation}\n\n${text}\n`)
  writeFileSync(join(folder, `key-${strand}.txt`), `${key.join('\n')}\n`)
  writeFileSync(join(folder, `lessons-${strand}.txt`), `${lessons.join('\n\n')}\n`)
  console.log(`${strand}: ${key.length} problems`)
}
