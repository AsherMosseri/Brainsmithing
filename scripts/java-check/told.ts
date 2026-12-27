// What a question says Java said, against Java: a compiler's message has to be
// the one the broken program gets, on that line, and a trace has to name the
// error the program stops with and the line it stops on.

import { kindsOf, problem, SKILLS } from '../../src/gen/java/index.ts'
import { programOf, type Problem, type Whole } from '../../src/gen/java/program.ts'
import { read } from '../../src/gen/java/read.ts'
import { run } from '../../src/gen/java/run.ts'
import { truth, type Prog } from './truth.ts'

/** Each question that quotes Java and can be put back as it was: with its bug, or with nothing where its missing line goes. */
function quoting(seeds: number): { p: Problem; w: Whole; name: string }[] {
  return SKILLS.flatMap((s) => (['fix', 'write'] as const).filter((k) => kindsOf(s).includes(k)).flatMap((k) => Array.from({ length: seeds }, (_, i) => problem(s.id, k, i))))
    .filter((p) => p.draft.told && !p.draft.toldBy && !/^(Write|Fix) .*again|won’t compile. Write/.test(p.draft.ask) && !/ again, | and it won’t compile/.test(p.draft.ask))
    .map((p) => ({ p, w: programOf(p, { typed: p.key.map(() => '') }), name: `${p.skill} ${p.kind} ${p.seed}` }))
}
/** Class names as `javac` prints them for a person: without their packages, or the class around them. */
const short = (s: string): string => s.replace(/\bjava\.(?:lang|util(?:\.function)?)\.(?=[A-Z])|\bp\d+\.(?:Main\.)?(?=[A-Z])/g, '')
/** Every one that isn't so. Traces need no JDK. */
export function untrue(seeds: number, java: boolean): { checked: number; wrong: string[] } {
  const wrong: string[] = [], asked: { prog: Prog; line: number; says: string; above: number }[] = []
  let checked = 0
  for (const { p, w, name } of quoting(seeds)) {
    const told = p.draft.told!, c = /^(?:\w+\.java:(\d+): )?error: ([^\n]*)/.exec(told), above = w.src.slice(0, w.from).split('\n').length - 1
    if (c) { if (java) asked.push({ prog: { src: w.src, cases: w.cases, robot: p.draft.robot === true, from: name }, line: Number(c[1] ?? 0), says: c[2], above }); continue }
    checked++
    const t = read(w.src, p.draft.robot), ran = Array.from({ length: w.cases }, (_, i) => run(t, 'Main', `case${i}`)).find((x) => x.err)
    const [, error] = /^java\.lang\.(\w+)/.exec(told) ?? [], line = Number(/\n {2}at (?!java\.)[\w.]+\(\w+\.java:(\d+)\)/.exec(told)?.[1])
    const at = ran?.err ? w.src.slice(0, ran.err.p).split('\n').length - above : 0
    if (ran?.err?.name !== error || at !== line) wrong.push(`${name}: told ${error} on line ${line}, and it’s ${ran?.err?.name} (${ran?.err?.msg}) on line ${at}`)
  }
  if (asked.length) {
    const t = truth(asked.map((x) => x.prog))
    for (const x of asked) {
      checked++
      const [, n, text] = /^(\d+) (.*)$/.exec(t.why.get(x.prog) ?? '0 nothing: it compiles') ?? []
      // Java 21 and later say "static final variable" where the ones before said "final variable".
      if (!short(text).replace(/\s+/g, ' ').replace('static final variable', 'final variable').startsWith(x.says) || (x.line && Number(n) - x.above !== x.line)) wrong.push(`${x.prog.from}: told “${x.says}” on line ${x.line}, and Java says “${text}” on line ${Number(n) - x.above}`)
    }
  }
  return { checked, wrong }
}
