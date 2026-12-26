// Which scheduler group and which timing rules a skill or card belongs to,
// by id prefix. Ids look like "mm.a1", "ma.s4.07", "es.v.casa", "en.g.b3".

import type { Group } from './fsrs.ts'

const CORE = ['mm.', 'ma.', 'en.g.', 'es.g.', 'it.g.', 'sci.', 'earth.', 'cs.', 'logic.']
const FLUENCY = ['mm.', 'ma.facts.', 'sp.']

/** Skills and procedures go on the 0.90 scheduler; vocabulary and everything else on 0.85. */
export const groupOf = (id: string): Group => (CORE.some((p) => id.startsWith(p)) ? 'core' : 'vocab')

/** Mental math, math facts, spelling and vocabulary recall use response time. */
export const isFluency = (skill: string) => FLUENCY.some((p) => skill.startsWith(p)) || /^[a-z]{2}\.v\./.test(skill)

/** Subjects placed by a check over their skill graph: the fold keeps each placement answer, since one answer says something about many skills. */
export const isGraphPlaced = (subject: string) => subject === 'ma' || subject === 'en'

/** Games and logic puzzles: their answers set how hard that same game is, and nothing else in the app reads them. */
export const isPlay = (skill: string) => skill.startsWith('bg-') || skill.startsWith('lp-')

/** Subject of a skill: the part before the first dot. */
export const subjectOf = (skill: string) => skill.slice(0, skill.indexOf('.') === -1 ? undefined : skill.indexOf('.'))
