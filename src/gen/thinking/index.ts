// Every unit of Clear thinking, and questions from it. Fetched when the page
// first opens.

import type { Unit } from '../plain/kit.ts'
import { bankOf } from '../plain/problem.ts'
import { CLAIMS } from './units/a.ts'
import { GROUPS } from './units/b.ts'
import { CAUSE } from './units/c.ts'
import { SLIPS, SOURCES } from './units/d.ts'
import { DECIDING } from './units/e.ts'
import { PART_TWO } from './two.ts'

export const PART_ONE: readonly Unit[] = [CLAIMS, GROUPS, CAUSE, SLIPS, SOURCES, DECIDING]
/** Part two comes after, so whoever is partway through part one finds the same lesson next. */
export const THINKING = bankOf([...PART_ONE, ...PART_TWO])
