// The makers of calculus: a file of their own, fetched with a session (story.ts).

import type { FullMaker } from './kit.ts'
import { AREA_MAKERS } from './s25-areas.ts'
import { LIMIT_MAKERS } from './s25-limits.ts'
import { RULE_MAKERS } from './s25-rules.ts'
import { SLOPE_MAKERS } from './s25-slopes.ts'

export const CALC_MAKERS: Readonly<Record<string, FullMaker>> = { ...LIMIT_MAKERS, ...SLOPE_MAKERS, ...RULE_MAKERS, ...AREA_MAKERS }
