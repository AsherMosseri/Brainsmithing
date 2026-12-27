// Every unit of Clear thinking, and questions from it. Fetched when the page
// first opens.

import type { Unit } from '../plain/kit.ts'
import { bankOf } from '../plain/problem.ts'
import { CLAIMS } from './units/a.ts'
import { GROUPS } from './units/b.ts'
import { CAUSE } from './units/c.ts'
import { SLIPS, SOURCES } from './units/d.ts'
import { DECIDING } from './units/e.ts'

export const PART_ONE: readonly Unit[] = [CLAIMS, GROUPS, CAUSE, SLIPS, SOURCES, DECIDING]
/** Part two (two.ts) isn't in here yet: docs/thinking.md says how it's turned on. */
export const THINKING = bankOf(PART_ONE)
