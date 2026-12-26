// Every unit of Speaking and people, and questions from it. Fetched when the
// page first opens.

import { bankOf } from '../plain/problem.ts'
import { ACROSS } from './units/a.ts'
import { TALKS } from './units/b.ts'
import { ASKING, MEETING } from './units/c.ts'
import { DAILY, TENSE } from './units/d.ts'

export const SPEAKING = bankOf([ACROSS, TALKS, MEETING, ASKING, TENSE, DAILY])
