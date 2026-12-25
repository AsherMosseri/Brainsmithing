// Every unit of Physics, and questions from it. Fetched when the page first
// opens.

import { bankOf } from '../plain/problem.ts'
import { MOTION } from './units/a.ts'
import { FORCES } from './units/b.ts'
import { ENERGY } from './units/c.ts'
import { MATTER } from './units/d.ts'
import { WAVES } from './units/e.ts'
import { ELECTRIC } from './units/f.ts'

export const PHYSICS = bankOf([MOTION, FORCES, ENERGY, MATTER, WAVES, ELECTRIC])
