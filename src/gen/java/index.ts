// Every unit of Java there is, and problems made from it. Fetched when the Java
// page first opens (java.ts), with the reader that judges the answers.

import { answerText, judge, wanted } from './judge.ts'
import { read } from './read.ts'
import { run } from './run.ts'
import { KINDS, type Example, type Kind, type Skill, type Unit } from './kit.ts'
import { inputs, keyAnswer, makeProblem, whole, type Problem } from './program.ts'
import { U01 } from './units/u01.ts'
import { U02 } from './units/u02.ts'
import { U03 } from './units/u03.ts'
import { U04 } from './units/u04.ts'
import { U05 } from './units/u05.ts'
import { U06 } from './units/u06.ts'
import { U07 } from './units/u07.ts'
import { U08 } from './units/u08.ts'
import { U09 } from './units/u09.ts'
import { U10 } from './units/u10.ts'
import { U11 } from './units/u11.ts'
import { U12 } from './units/u12.ts'
import { U13 } from './units/u13.ts'
import { U14 } from './units/u14.ts'
import { U15 } from './units/u15.ts'
import { U16 } from './units/u16.ts'
import { U17 } from './units/u17.ts'
import { U18 } from './units/u18.ts'
import { U19 } from './units/u19.ts'
import { U20 } from './units/u20.ts'
import { U21 } from './units/u21.ts'
import { U22 } from './units/u22.ts'
import { U23 } from './units/u23.ts'
import { U24 } from './units/u24.ts'
import { U25 } from './units/u25.ts'
import { U26 } from './units/u26.ts'
import { U27 } from './units/u27.ts'

export { answerText }
export const UNITS: readonly Unit[] = [U01, U02, U03, U04, U05, U06, U07, U08, U09, U10, U11, U12, U13, U14, U15, U16, U17, U18, U19, U20, U21, U22, U23, U24, U25, U26, U27]
export const SKILLS: readonly Skill[] = UNITS.flatMap((u) => u.skills)
const byId = new Map(SKILLS.map((s) => [s.id, s]))
export const skillOf = (id: string): Skill | undefined => byId.get(id)
export const kindsOf = (s: Skill): Kind[] => KINDS.filter((k) => s.make[k]?.length)

/** A problem as it's written, before its key is run. */
export const drawn = (id: string, kind: Kind, seed: number): Problem => makeProblem(byId.get(id)!, kind, seed)
/** The same seed always gives the same problem. */
export function problem(id: string, kind: Kind, seed: number): Problem {
  const p = makeProblem(byId.get(id)!, kind, seed)
  // Lines to put in order never start in an order that already works.
  if (kind === 'order') for (let i = 0; i < p.start.length && judge(p, { ...keyAnswer(p), order: p.start }).v === 'right'; i++) p.start = [...p.start.slice(1), p.start[0]]
  wanted(p)
  return p
}

/** What an example comes to: the lines it prints, run by run, or the values at the end. */
export function shows(x: Example): { given: string; lines: string[] }[] {
  const w = whole(x, x.code), t = read(w.src, x.robot)
  return Array.from({ length: w.cases }, (_, i) => { const r = run(t, 'Main', `case${i}`); return { given: inputs(x, i), lines: [...r.out.replace(/\n$/, '').split('\n').filter(Boolean), ...(r.err ? [`It stops with ${r.err.name}.`] : [])] } })
}
