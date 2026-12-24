// Every strand's independent checkers, by skill id. Test code only.

import { CHECK_S1 } from './s1.ts'
import { CHECK_S2 } from './s2.ts'
import { CHECK_S3 } from './s3.ts'
import { CHECK_S4 } from './s4.ts'
import type { Checker } from './read.ts'

export const CHECKERS: Readonly<Record<string, Checker>> = { ...CHECK_S1, ...CHECK_S2, ...CHECK_S3, ...CHECK_S4 }
