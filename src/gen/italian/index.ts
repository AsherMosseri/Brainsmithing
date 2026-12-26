// Every unit of Italian, and questions from it. Fetched when the page first
// opens.

import { bankOf } from '../plain/problem.ts'
import { SOUNDS } from './units/a.ts'
import { BRIDGE } from './units/b.ts'
import { THINGS } from './units/c.ts'
import { VERBS } from './units/d.ts'
import { OUT } from './units/e.ts'
import { TELLING } from './units/f.ts'

export const ITALIAN = bankOf([SOUNDS, BRIDGE, THINGS, VERBS, OUT, TELLING])
