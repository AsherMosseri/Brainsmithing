// A Java lesson, check or sitting of practice in progress: the rules in
// subjects/lessons/sitting.ts with Java's own questions (course.ts).

import type { Kind } from '../../gen/java/kit.ts'
import type { Answer } from '../../gen/java/program.ts'
import { sittingsOf, type Sitting as AnySitting } from '../lessons/sitting.ts'
import { JAVA_COURSE } from './course.ts'

export { askedCount, cleanCount, hasHints, slotOf, type Mode, type Took } from '../lessons/sitting.ts'
export type Sitting = AnySitting<Kind, Answer>
export const javaSittings = sittingsOf(JAVA_COURSE)
export const { KEY: SITTINGS_KEY, startLesson, startCheck, startPractice, problemNow, hintsNow, typing, check, hint, showMe, fixed, comesBack, lastOne, next, keep, resume, halfDone, ready } = javaSittings
