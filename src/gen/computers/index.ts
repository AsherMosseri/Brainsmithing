// Every unit of How computers work, and questions from it. Fetched when the
// page first opens.

import { bankOf } from '../plain/problem.ts'
import { noLuckySlips } from './slips.ts'
import { NUMBERS } from './units/a.ts'
import { INSIDE } from './units/b.ts'
import { NETWORKS, WEB } from './units/c.ts'
import { APPS, SAFE } from './units/d.ts'

export const COMPUTERS = bankOf([NUMBERS, INSIDE, NETWORKS, WEB, SAFE, APPS].map(noLuckySlips))
