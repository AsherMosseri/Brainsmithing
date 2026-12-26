// Every unit of Engineering, and questions from it. Fetched when the page first
// opens.

import { bankOf } from '../plain/problem.ts'
import { JOB } from './units/a.ts'
import { MEASURING } from './units/b.ts'
import { MATERIALS } from './units/c.ts'
import { BREAKING } from './units/d.ts'
import { MOVING } from './units/e.ts'
import { LASTING } from './units/f.ts'

export const ENGINEERING = bankOf([JOB, MEASURING, MATERIALS, BREAKING, MOVING, LASTING])
