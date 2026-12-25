// Every unit of Clear thinking, and questions from it. Fetched when the page
// first opens.

import { bankOf } from '../plain/problem.ts'
import { CLAIMS } from './units/a.ts'
import { GROUPS } from './units/b.ts'
import { CAUSE } from './units/c.ts'
import { SLIPS, SOURCES } from './units/d.ts'
import { DECIDING } from './units/e.ts'

export const THINKING = bankOf([CLAIMS, GROUPS, CAUSE, SLIPS, SOURCES, DECIDING])
