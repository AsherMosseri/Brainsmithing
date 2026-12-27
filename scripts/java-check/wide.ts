// What only whole programs may use (src/gen/java/lib.ts, ALSO): programs from
// wide.txt that go into its corners, and every program of the Small programs page
// with each of its checks.

import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { PROGRAMS } from '../../src/gen/programs/bank.ts'
import { slipped } from '../../src/gen/programs/check.ts'
import { programAt } from '../../src/gen/programs/kit.ts'
import { refilled } from '../../src/gen/java/whole.ts'
import type { Prog } from './truth.ts'

const EVERY = 'import java.util.*; import java.util.function.*;'
/** One program after another, with --- between them. A line alone is what's inside a method. */
export const wide = (): Prog[] => readFileSync(join(import.meta.dirname, 'wide.txt'), 'utf8').trimEnd().split('\n---\n').map((s, i) => ({ src: /class Main /.test(s) ? s : `${EVERY}\nclass Main { static void case0() {\n${s.replace(/; (?=[A-Zifwdt])/g, ';\n')}\n} }`, robot: false, cases: 1, whole: true, from: `wide ${i}` }))

const cases = (all: readonly string[]) => `\nclass Main {}\n`.replace('{}', `{\n${all.map((c, i) => `static void case${i}() throws Exception { ${c} }`).join('\n')}\n}`)
/** Every program of the page after every step, twice: by itself, with only the imports it has, and with its step's checks. */
export const bank = (): Prog[] => PROGRAMS.flatMap((p) => Array.from({ length: p.steps.length + 1 }, (_, k): Prog[] => {
  const src = programAt(p, k), main = `${p.name}.main(new String[0]);`, from = `${p.id} after step ${k}`
  const all = k ? p.steps[k - 1].checks : [], again = all.flatMap((c) => ('main' in c && c.given ? [c.given] : []))
  const checks = all.filter((c) => !('main' in c && c.given)).map((c) => ('call' in c ? `System.out.println(${c.call});` : 'run' in c ? c.run : main))
  return [{ src: `${src}${cases([main])}`, robot: false, cases: 1, whole: true, from }, ...(checks.length ? [{ src: `${EVERY}\n${src}${cases(checks).replace('class Main', `class Main extends ${p.name}`)}`, robot: false, cases: checks.length, whole: true as const, from: `${from}, checked` }] : []), ...again.map((x): Prog => ({ src: `${refilled(src, x).src}${cases([main])}`, robot: false, cases: 1, whole: true, from: `${from}, given ${Object.values(x).join()}` }))]
}).flat())
/** Its likely mistakes, which compile and do something else. */
export const mistakes = (): Prog[] => PROGRAMS.flatMap((p) => p.steps.flatMap((s, k) => s.slips.map((x): Prog => ({ src: `${slipped(p, k, x)}${cases([`${p.name}.main(new String[0]);`])}`, robot: false, cases: 1, whole: true, from: `${p.id} step ${k + 1}, with ${x[1]}` }))))
