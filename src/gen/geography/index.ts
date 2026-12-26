// Every unit of Geography, and questions from it. Fetched when the page first
// opens.

import { bankOf } from '../plain/problem.ts'
import { MAPS } from './units/a.ts'
import { PEOPLE } from './units/b.ts'
import { CULTURE } from './units/c.ts'
import { LAND } from './units/d.ts'
import { TRADE } from './units/e.ts'
import { EARTH } from './units/f.ts'

export const GEOGRAPHY = bankOf([MAPS, PEOPLE, CULTURE, LAND, TRADE, EARTH])
