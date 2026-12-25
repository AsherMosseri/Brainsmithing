// Every key with one sign turned: < for <=, && for ||, + for -. Someone who
// types it has the question wrong, so a problem's inputs have to tell it apart,
// or it has to come to the same whatever the input.

import { kindsOf, problem, SKILLS } from '../../src/gen/java/index.ts'
import { keyAnswer, programOf, splitArgs, type Answer, type Problem, type Whole } from '../../src/gen/java/program.ts'

const TURNS: Readonly<Record<string, readonly string[]>> = { '<=': ['<'], '>=': ['>'], '==': ['<=', '>='], '!=': ['<', '>'], '<': ['<='], '>': ['>='], '&&': ['||'], '||': ['&&'], '+': ['-'], '-': ['+'] }
export interface Flip { p: Problem; a: Answer; text: string; name: string }

/** Each way of turning one sign in a line. Not a sign of a type in < >, a number's own minus, or one inside quotes. */
function turned(line: string): string[] {
  const out: string[] = []
  for (const m of line.matchAll(/"[^"]*"|'[^']*'|(?<=^| )(<=|>=|==|!=|<|>|&&|\|\||\+|-)(?= |$)/g)) for (const to of m[1] ? TURNS[m[1]] : []) out.push(line.slice(0, m.index) + to + line.slice(m.index + m[1].length))
  return out
}
export function flips(seeds: number, from = 0): Flip[] {
  const out: Flip[] = []
  for (const s of SKILLS) for (const kind of kindsOf(s)) for (let i = from; i < from + seeds; i++) {
    if (kind === 'says') continue
    const p = problem(s.id, kind, i), key = keyAnswer(p), name = `${s.id} ${kind} ${i}`
    if (p.bug) for (const text of turned(p.bug.right)) out.push({ p, name, text: text.trim(), a: { typed: [], edit: { line: p.bug.line, text } } })
    else p.key.forEach((k, n) => { for (const text of turned(k)) out.push({ p, name, text, a: { ...key, typed: p.key.map((x, j) => (j === n ? text : x)) } }) })
  }
  return out
}

/** The same program on many more inputs, near every number that's in it. Null where it takes none. */
export function wider(p: Problem, a: Answer): Whole | null {
  const given = (p.draft.given ?? '').split(',').map((x) => x.trim().replace(/ \w+$/, '')).filter(Boolean)
  if (!given.length) return null
  const code = `${p.lines.map((r) => r.map((x) => (typeof x === 'string' ? x : p.key[x.hole])).join('')).join('\n')}\n${p.bug?.right ?? ''}\n${(p.draft.cases ?? []).join('\n')}`
  const numbers = [...new Set([0, ...[...code.matchAll(/(?<![\w.])\d+(?![\w.])/g)].map((m) => Number(m[0]))].flatMap((n) => [n - 1, n, n + 1, -n]))].filter((n) => Math.abs(n) < 3000).slice(0, given.length > 1 ? 14 : 60)
  const own = (i: number) => [...new Set((p.draft.cases ?? []).map((c) => splitArgs(c)[i]))]
  const of = (t: string, i: number): string[] => t === 'int' ? numbers.map(String) : t === 'double' ? numbers.flatMap((n) => [`${n}.0`, `${n}.5`]).slice(0, given.length > 1 ? 14 : 80) : t === 'boolean' ? ['true', 'false']
    : t === 'String' ? [...own(i), ...Array.from({ length: 11 }, (_, n) => `"${'gearbox arm'.slice(0, n)}"`)] : t === 'int[]' ? [...own(i), ...numbers.slice(0, 24).map((n) => `new int[] {${n}, ${n + 1}, ${n - 1}, ${n}}`)] : own(i)
  const cases = given.reduce<string[]>((all, t, i) => (i ? all.flatMap((x) => of(t, i).map((y) => `${x}, ${y}`)) : of(t, 0)), []).slice(0, 200)
  return programOf({ ...p, draft: { ...p.draft, cases } }, a)
}
