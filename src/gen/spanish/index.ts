// Every unit of Spanish there is, and questions made from it. Fetched when the
// Spanish page first opens (spanish.ts), with the judge.

import type { Kind, Skill, Unit } from './kit.ts'
import { amount, kindsOf, makeProblem, type Problem } from './make.ts'
import { BE, NOUNS, PRESENT } from './units/a.ts'
import { PRONOUNS, SELF, TWO_VERBS } from './units/b.ts'
import { COMMANDS, MIXED, PAST } from './units/c.ts'
import { LATER, NATURAL, SUBJUNCTIVE } from './units/d.ts'

export { amount, kindsOf }
export const UNITS: readonly Unit[] = [PRESENT, BE, NOUNS, TWO_VERBS, PRONOUNS, SELF, PAST, MIXED, COMMANDS, LATER, SUBJUNCTIVE, NATURAL]
export const SKILLS: readonly Skill[] = UNITS.flatMap((u) => u.skills)
const byId = new Map(SKILLS.map((s) => [s.id, s]))
export const skillOf = (id: string): Skill | undefined => byId.get(id)
/** The same seed always gives the same question. */
export const problem = (id: string, kind: Kind, seed: number): Problem => makeProblem(byId.get(id)!, kind, seed)
