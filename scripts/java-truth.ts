// The Java page's own reader against real Java, over everything it can show:
//
//   node scripts/java-truth.ts [slips: 6000] [seed: 1] [seeds a format: 24]
//
// - every worked example;
// - every skill's problems in every format, for so many seeds: the key's
//   program, the program with its bug, and the one a "what does it print" shows;
// - small programs from Java's corners (scripts/java-check/corpus.ts);
// - thousands of answers typed by hand (scripts/java-check/answers.txt), and
//   every key with one of its signs turned (scripts/java-check/flips.ts);
// - every program of the Small programs page after every step, its checks and its
//   likely mistakes, and what only whole programs may use (scripts/java-check/wide.ts);
// - thousands of slips made in all of those, the kind a hand makes;
// - every compiler's message and trace that a question quotes (scripts/java-check/told.ts).
//
// Real Java compiles each by Java 8's rules and runs what compiles. The two have
// to agree on what's accepted, on every line printed, and on the error that
// stops a program. It needs a JDK, 19 or later. Any difference fails.

import { rng } from '../src/engine/rng.ts'
import { kindsOf, problem, SKILLS } from '../src/gen/java/index.ts'
import { keyAnswer, programOf, whole } from '../src/gen/java/program.ts'
import { answers, made } from './java-check/answers.ts'
import { corpus } from './java-check/corpus.ts'
import { flips } from './java-check/flips.ts'
import { mutate } from './java-check/mutants.ts'
import { untrue } from './java-check/told.ts'
import { hasJava, truth, type Prog, type Truth } from './java-check/truth.ts'
import { bank, mistakes, wide } from './java-check/wide.ts'

export interface Asked { examples: number; keys: number; bugs: number; corners: number; answers: number; signs: number; whole: number; slips: number }

/** Every program to ask real Java about, and how many of each sort. */
export function programs(slips: number, seed: string, seeds: number): { progs: Prog[]; asked: Asked } {
  const r = rng(`java-truth:${seed}`), seen = new Set<string>(), progs: Prog[] = [], asked: Asked = { examples: 0, keys: 0, bugs: 0, corners: 0, answers: 0, signs: 0, whole: 0, slips: 0 }
  const spots: { p: Prog; from: number; to: number }[] = []
  const add = (sort: keyof Asked, p: Prog, spot?: { from: number; to: number }) => { if (seen.has(p.src)) return; seen.add(p.src); progs.push(p); asked[sort]++; if (spot) spots.push({ p, ...spot }) }
  for (const s of SKILLS) {
    const w = whole(s.example, s.example.code), robot = s.example.robot === true
    add('examples', { ...w, robot, from: `${s.id}, its example` }, w)
    for (const k of kindsOf(s)) {
      for (let i = 0; i < seeds; i++) {
        const p = problem(s.id, k, Number(seed) * 1000 + i), key = programOf(p, keyAnswer(p)), name = `${s.id}, ${k} ${p.seed}`
        add('keys', { ...key, robot: p.draft.robot === true, from: name }, key)
        if (k === 'fix') add('bugs', { ...programOf(p, { typed: [] }), robot: p.draft.robot === true, from: `${name}, with its bug` })
      }
    }
  }
  for (const p of corpus(() => r.next())) { add('corners', p, p.from.startsWith('numbers') ? undefined : { from: 0, to: p.src.length }) }
  for (const x of answers()) add('answers', { ...made(x), robot: x.p.draft.robot === true, from: `${x.name}, typed: ${x.typed}` })
  for (const f of flips(Math.ceil(seeds / 4), Number(seed) * 1000)) add('signs', { ...programOf(f.p, f.a), robot: f.p.draft.robot === true, from: `${f.name}, a sign turned: ${f.text}` })
  for (let i = 0; asked.slips < slips && i < slips * 5; i++) {
    const { p, from, to } = r.pick(spots)
    let src: string | null = null
    try { src = mutate(p.src, r, from, to) } catch { /* A slip in a slip can leave nothing to read. */ }
    if (src) add('slips', { ...p, src, from: `${p.from}, with a slip` })
  }
  // The Small programs page: a quarter as many slips again, in whole programs.
  const programs = [...bank(), ...mistakes()], all = [...wide(), ...programs]
  for (const p of all) add('whole', p)
  for (let i = 0, had = asked.slips; asked.slips < had + slips / 4 && i < slips * 2; i++) {
    const p = r.pick(all), end = p.src.lastIndexOf('class Main')
    let src: string | null = null
    try { src = mutate(p.src, r, p.from.startsWith('wide') ? end : 0, p.from.startsWith('wide') ? p.src.length : end) } catch { /* As above. */ }
    if (src) add('slips', { ...p, src, from: `${p.from}, with a slip` })
  }
  return { progs, asked }
}

export const summary = (t: Truth, a: Asked): string => [
  `Real Java: ${t.java}`,
  `${t.programs} programs: ${a.examples} examples, ${a.keys} keys, ${a.bugs} with their bug, ${a.corners} from Java's corners, ${a.answers} with an answer typed by hand, ${a.signs} with a sign turned, ${a.whole} whole ones, ${a.slips} with a slip`,
  `${t.accepted} accepted and ${t.rejected} turned down by both, and ${t.runs} runs that printed the same; ${t.differences.length} differences`,
  `Not compared: ${t.beyond} that use more than the reader knows, ${t.endless} that never end`,
].join('\n')
export const tell = (t: Truth, most = 20): string => t.differences.slice(0, most).map((d) => `--- ${d.prog.from}\n${d.prog.src}\n  the app: ${d.app}\n  Java:    ${d.java}`).join('\n')

if (process.argv[1]?.endsWith('java-truth.ts')) {
  const [slips = '6000', seed = '1', seeds = '24'] = process.argv.slice(2)
  if (!hasJava()) { console.error('There’s no JDK here, 19 or later, so there’s nothing to check against.'); process.exit(1) }
  const { progs, asked } = programs(Number(slips), seed, Number(seeds)), t = truth(progs)
  if (t.differences.length) console.error(tell(t))
  const quoted = untrue(Math.min(12, Number(seeds)), true)
  if (quoted.wrong.length) console.error(quoted.wrong.join('\n'))
  console.log(`${summary(t, asked)}\n${quoted.checked} messages and traces that a question quotes, ${quoted.wrong.length} not as Java has them`)
  if (t.differences.length || quoted.wrong.length) process.exit(1)
}
