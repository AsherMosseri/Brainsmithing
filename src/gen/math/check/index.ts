// Every strand's independent checkers, by skill id. Test code only.

import { CHECK_PICTURES } from './pictures.ts'
import { CHECK_S1 } from './s1.ts'
import { CHECK_S17 } from './s17.ts'
import { CHECK_S2 } from './s2.ts'
import { CHECK_S22 } from './s22.ts'
import { CHECK_S4 } from './s4.ts'
import type { Checker } from './read.ts'

export const CHECKERS: Readonly<Record<string, Checker>> = { ...CHECK_S1, ...CHECK_S2, ...CHECK_S4, ...CHECK_S17, ...CHECK_S22, ...CHECK_PICTURES }
