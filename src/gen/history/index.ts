// Every unit of History, and questions from it. Fetched when the page first
// opens.

import { bankOf } from '../plain/problem.ts'
import { KNOWING } from './units/a.ts'
import { FIRST } from './units/b.ts'
import { CROSSING } from './units/c.ts'
import { FREEDOM } from './units/d.ts'
import { MACHINES } from './units/e.ts'
import { SINCE } from './units/f.ts'

export const HISTORY = bankOf([KNOWING, FIRST, CROSSING, FREEDOM, MACHINES, SINCE])
