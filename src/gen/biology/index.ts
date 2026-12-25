// Every unit of Biology, and questions from it. Fetched when the page first
// opens.

import { bankOf } from '../plain/problem.ts'
import { noLuckySlips } from './kit.ts'
import { START } from './units/a.ts'
import { CELLS } from './units/b.ts'
import { GENES } from './units/c.ts'
import { CHANGE, TOGETHER } from './units/d.ts'
import { BODY } from './units/e.ts'

export const BIOLOGY = bankOf([START, CELLS, GENES, CHANGE, TOGETHER, BODY].map(noLuckySlips))
