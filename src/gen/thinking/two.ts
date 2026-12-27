// Part two of Clear thinking: six more units. The page doesn't show them until
// index.ts puts them after the first six (docs/thinking.md, "Part two").

import type { Unit } from '../plain/kit.ts'
import { FOLLOW } from './units/f.ts'
import { EXPLAIN } from './units/g.ts'
import { STUDIES } from './units/h.ts'
import { ROUGH } from './units/i.ts'
import { SHOWN } from './units/j.ts'
import { SETTLE } from './units/k.ts'

export const PART_TWO: readonly Unit[] = [FOLLOW, EXPLAIN, STUDIES, ROUGH, SHOWN, SETTLE]
