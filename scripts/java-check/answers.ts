// The answers in answers.txt, each with its question.

import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import type { Kind } from '../../src/gen/java/kit.ts'
import { problem } from '../../src/gen/java/index.ts'
import type { Verdict } from '../../src/gen/java/judge.ts'
import { straighten } from '../../src/gen/java/lex.ts'
import { programOf, type Answer, type Problem, type Whole } from '../../src/gen/java/program.ts'

export interface Typed { p: Problem; a: Answer; v: Verdict['v']; typed: string; name: string }

export function answers(text = readFileSync(join(import.meta.dirname, 'answers.txt'), 'utf8')): Typed[] {
  const out: Typed[] = []
  let p: Problem | null = null, name = ''
  for (const line of text.split('\n')) {
    if (line.startsWith('## ')) { const [, skill, kind, seed] = line.split(' '); p = problem(`cs.java.${skill}`, kind as Kind, Number(seed)); name = `${skill} ${kind} ${seed}`; continue }
    const m = /^(right|slip|form|beyond|miss) (.*)$/.exec(line)
    if (!m || !p) { if (line && !line.startsWith('#')) throw new Error(`answers.txt can’t be read here: ${line}`); continue }
    const typed = m[2] === '⌫' ? '' : m[2].replaceAll('⏎', '\n')
    out.push({ p, name, typed, v: m[1] as Verdict['v'], a: p.kind === 'fix' ? { typed: [], edit: { line: p.bug!.line, text: typed } } : { typed: [typed] } })
  }
  return out
}

/** The whole program an answer makes, as the judge reads it. */
export const made = ({ p, a }: Typed): Whole => programOf(p, a.edit ? { ...a, edit: { ...a.edit, text: straighten(a.edit.text) } } : { typed: a.typed.map(straighten) })
