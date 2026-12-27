// Every unit of Sources and short answers, and questions from it. Fetched when
// the page first opens. The longer questions, in parts, are in tasks/.

import { bankOf } from '../plain/problem.ts'
import { ASKS } from './units/a.ts'
import { NUMBERS } from './units/b.ts'
import { MAPS_READ } from './units/c.ts'
import { TEXTS } from './units/d.ts'
import { THREE } from './units/e.ts'
import { MARKS } from './units/f.ts'

export const EXAM = bankOf([ASKS, NUMBERS, MAPS_READ, TEXTS, THREE, MARKS])
