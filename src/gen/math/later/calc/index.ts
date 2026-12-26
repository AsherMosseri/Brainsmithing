// The makers of calculus: a file of their own, fetched with a session (story.ts).

import type { FullMaker } from './kit.ts'
import { LIMIT_MAKERS } from './s25-limits.ts'

export const CALC_MAKERS: Readonly<Record<string, FullMaker>> = { ...LIMIT_MAKERS }
