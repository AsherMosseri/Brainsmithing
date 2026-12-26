// A blind test of the English questions, for someone (or something) that hasn't
// seen the frames: a packet of questions with their choices mixed and no answers,
// and the key in a file of its own.
//
//   node scripts/english-blind.ts packet.txt key.txt [questions a skill: 6] [seed: 1]
//   node scripts/english-blind.ts --score answers.txt key.txt
//
// Three options go with the first. `--only new` keeps to the skills that came
// after the first 56, and `--only a,b04` to a strand or a skill. `--files 3`
// makes three packets of about equal length, packet-1.txt and so on, each with
// a key of its own (key-1.txt). `--lessons lessons.txt` writes each skill's
// idea and its pair of examples, for someone who checks what's taught.
//
// Answers are "12B" for question 12, or "12BD" where two choices could both be
// defended. Every disagreement and every pair is a question to fix.

import { readFileSync, writeFileSync } from 'node:fs'
import { registerHooks } from 'node:module'
import { parseArgs } from 'node:util'

const { values: opts, positionals: args } = parseArgs({ allowPositionals: true, options: { score: { type: 'boolean' }, only: { type: 'string' }, files: { type: 'string', default: '1' }, lessons: { type: 'string' } } })
const LETTERS = 'ABCD'

if (opts.score) {
  const key = readFileSync(args[1], 'utf8').trim().split('\n').map((l) => l.split(' '))
  const given = new Map([...readFileSync(args[0], 'utf8').matchAll(/(\d+)\s*([A-D]+)/g)].map((m) => [m[1], m[2]]))
  const off = key.filter(([n, , , , right]) => given.get(n) !== right)
  const missing = off.filter(([n]) => !given.has(n)).length, two = off.filter(([n]) => (given.get(n)?.length ?? 0) > 1).length
  console.log(`${key.length} questions: ${key.length - off.length} agree, ${off.length - missing - two} disagree, ${two} with two defensible answers, ${missing} not answered`)
  for (const [n, id, seed, tier, right] of off) console.log(`${n}: ${id} seed ${seed} tier ${tier}, key ${right}, given ${given.get(n) ?? 'nothing'}`)
} else {
  const [packet, keyFile, per = '6', salt = '1'] = args
  if (!packet || !keyFile) { console.error('Usage: node scripts/english-blind.ts packet.txt key.txt [per skill] [seed]'); process.exit(1) }
  // The app imports its JSON the way the bundler reads it; Node wants to be told the type.
  registerHooks({ load: (url, ctx, next) => next(url, url.endsWith('.json') ? { ...ctx, importAttributes: { type: 'json' } } : ctx) })
  const { englishLesson, loadEnglish, makeEnglish, sentenceKey } = await import('../src/gen/english/english.ts')
  const { ENGLISH_SKILLS } = await import('../src/gen/english/map.ts')
  const { LIVE_ENGLISH } = await import('./english-map.ts')
  await loadEnglish()
  const wanted = opts.only?.split(','), short = (id: string) => id.slice('en.g.'.length)
  const skills = ENGLISH_SKILLS.filter(({ id }) => !wanted || wanted.some((w) => (w === 'new' ? !(id in LIVE_ENGLISH) : short(id).startsWith(w))))
  if (!skills.length) { console.error(`No skill is called for by --only ${opts.only}`); process.exit(1) }
  /** A skill's questions, and what the key says of each. */
  const made = skills.map(({ id }) => {
    const seen = new Set<string>(), out: { text: string; key: string }[] = []
    for (let i = 0; seen.size < Number(per) && i < 2000; i++) {
      const tier = (i % 3 + 1) as 1 | 2 | 3, seed = Number(salt) * 100_000 + i, p = makeEnglish(id, seed, tier), frame = sentenceKey(p)!
      if (seen.has(frame)) continue
      seen.add(frame)
      out.push({ text: `${p.prompt}\n${p.answer.options.map((o, k) => `   ${LETTERS[k]}) ${o.text}`).join('\n')}`, key: `${id} ${seed} ${tier} ${LETTERS[p.answer.options.findIndex((o) => o.text === p.answer.text)]}` })
    }
    return out
  })
  // Whole skills to a file, cut where the length so far is nearest its share.
  const files = Number(opts.files), size = (qs: { text: string }[]) => qs.reduce((n, q) => n + q.text.length, 0), all = made.reduce((n, qs) => n + size(qs), 0)
  const packets: (typeof made)[] = Array.from({ length: files }, () => [])
  let sofar = 0
  for (const qs of made) { packets[Math.min(files - 1, Math.floor(((sofar + size(qs) / 2) / all) * files))].push(qs); sofar += size(qs) }
  const named = (file: string, i: number) => (files === 1 ? file : file.replace(/(\.\w+)?$/, `-${i + 1}$1`))
  for (const [i, x] of packets.entries()) {
    const qs = x.flat()
    writeFileSync(named(packet, i), `For each question, name the one choice that works in standard edited American English. If two could both be defended, name both.\n\n${qs.map((q, n) => `${n + 1}. ${q.text}`).join('\n\n')}\n`)
    writeFileSync(named(keyFile, i), `${qs.map((q, n) => `${n + 1} ${q.key}`).join('\n')}\n`)
    console.log(`${qs.length} questions on ${x.length} skills in ${named(packet, i)} (${size(qs)} characters), answers in ${named(keyFile, i)}`)
  }
  if (opts.lessons) {
    writeFileSync(opts.lessons, `${skills.map(({ id, title }) => { const { idea, pair } = englishLesson(id); return `${short(id)}. ${title}\n${idea}\n${pair.map(([text, note]) => `   - ${text} (${note})`).join('\n')}` }).join('\n\n')}\n`)
    console.log(`${skills.length} lessons in ${opts.lessons}`)
  }
}
