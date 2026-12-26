// Every unit of the SAT page, and questions from it. Fetched when the page
// first opens.

import { bankOf } from '../plain/problem.ts'
import { TEST } from './units/a.ts'
import { SAYS } from './units/b.ts'
import { SHOWS } from './units/c.ts'
import { SENTENCES } from './units/d.ts'
import { LINES } from './units/e.ts'
import { DATA } from './units/f.ts'

export const SAT = bankOf([TEST, SAYS, SHOWS, SENTENCES, LINES, DATA])
