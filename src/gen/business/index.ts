// Every unit of Business, and questions from it. Fetched when the page first
// opens.

import { bankOf } from '../plain/problem.ts'
import { FINDING } from './units/a.ts'
import { TRYING } from './units/b.ts'
import { RUNNING } from './units/c.ts'
import { ASKING } from './units/d.ts'
import { DEALS } from './units/e.ts'
import { FAIR } from './units/f.ts'

export const BUSINESS = bankOf([FINDING, TRYING, RUNNING, ASKING, DEALS, FAIR])
