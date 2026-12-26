// Every unit of Maps and flags, and questions from it. Fetched when the page
// first opens. The maps themselves come one at a time (ui/maps/Atlas.tsx).

import { bankOf } from '../plain/problem.ts'
import { EUROPE } from './units/a.ts'
import { ASIA } from './units/b.ts'
import { AFRICA } from './units/c.ts'
import { AMERICAS } from './units/d.ts'
import { STATES } from './units/e.ts'
import { FLAGS } from './units/f.ts'

export const MAPS = bankOf([EUROPE, ASIA, AFRICA, AMERICAS, STATES, FLAGS])
/** Under the page's name. */
export const LEAD = 'Where countries and states are, by who’s next to whom, and flags by the family they belong to.'
/** In small print. */
export const NOTE = 'The maps show who runs a place, which isn’t always who claims it. Where that’s argued over, nothing here asks about it.'
