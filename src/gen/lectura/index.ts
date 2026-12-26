// Every unit of Spanish reading, and questions from it. Fetched when the page
// first opens.

import { bankOf } from '../plain/problem.ts'
import { START } from './units/a.ts'
import { DAILY } from './units/b.ts'
import { SMALL } from './units/c.ts'
import { MORE } from './units/d.ts'
import { STORY } from './units/e.ts'
import { VOICE } from './units/f.ts'

export const LECTURA = bankOf([START, DAILY, SMALL, MORE, STORY, VOICE])
