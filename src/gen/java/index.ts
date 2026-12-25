// Every unit of Java there is, and problems made from it. Fetched when the Java
// page first opens (java.ts), with the reader that judges the answers.

import { judge, wanted } from './judge.ts'
import { KINDS, type Kind, type Skill, type Unit } from './kit.ts'
import { keyAnswer, makeProblem, type Problem } from './program.ts'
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

export const UNITS: readonly Unit[] = [U01, U02, U03, U04, U05, U06, U07, U08, U09, U10, U11]
export const SKILLS: readonly Skill[] = UNITS.flatMap((u) => u.skills)
const byId = new Map(SKILLS.map((s) => [s.id, s]))
export const skillOf = (id: string): Skill | undefined => byId.get(id)
export const kindsOf = (s: Skill): Kind[] => KINDS.filter((k) => s.make[k]?.length)

/** The same seed always gives the same problem. */
export function problem(id: string, kind: Kind, seed: number): Problem {
  const p = makeProblem(byId.get(id)!, kind, seed)
  // Lines to put in order never start in an order that already works.
  if (kind === 'order') for (let i = 0; i < p.start.length && judge(p, { ...keyAnswer(p), order: p.start }).v === 'right'; i++) p.start = [...p.start.slice(1), p.start[0]]
  wanted(p)
  return p
}
