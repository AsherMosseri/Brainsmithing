// Where each Java skill stands, which lesson is next, what's due and what's
// asked: subjects/lessons/catalog.ts with Java's own questions (course.ts).

import type { Kind } from '../../gen/java/kit.ts'
import { catalogOf, type Ask as AnyAsk } from '../lessons/catalog.ts'
import { JAVA_COURSE } from './course.ts'

export { CHECKS, clean, markOf, standing, type How, type Standing, type Went } from '../lessons/catalog.ts'
export type Ask = AnyAsk<Kind>
/** How many questions a sitting of practice has. */
export const SITTING = JAVA_COURSE.sitting
export const { nextLesson, due: dueJava, shaky: shakyJava, lessonAsks, checkAsks, practiceAsks, anotherOf, answerEvents, wentWell } = catalogOf(JAVA_COURSE)
