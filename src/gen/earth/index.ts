// Every unit of Earth and space, and questions from it. Fetched when the page
// first opens.

import { bankOf } from '../plain/problem.ts'
import { ROCKS } from './units/a.ts'
import { MOVES } from './units/b.ts'
import { AIR } from './units/c.ts'
import { CLIMATE } from './units/d.ts'
import { SKY } from './units/e.ts'
import { OUT } from './units/f.ts'

export const EARTH_SPACE = bankOf([ROCKS, MOVES, AIR, CLIMATE, SKY, OUT])
