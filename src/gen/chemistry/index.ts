// Every unit of Chemistry, and questions from it. Fetched when the page first opens.

import { bankOf } from '../plain/problem.ts'
import { MADE_OF } from './units/a.ts'
import { TOGETHER } from './units/b.ts'
import { WRITING } from './units/c.ts'
import { COUNTING } from './units/d.ts'
import { GOING } from './units/e.ts'
import { HOUSE } from './units/f.ts'

export const CHEMISTRY = bankOf([MADE_OF, TOGETHER, WRITING, COUNTING, GOING, HOUSE])
