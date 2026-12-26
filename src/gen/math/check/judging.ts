// Log scales and the skills about judging data, together. Test code only.

import { CHECK_EVIDENCE } from './evidence.ts'
import type { Checker } from './read.ts'
import { CHECK_SCALES } from './scales.ts'

export const CHECK_JUDGING: Readonly<Record<string, Checker>> = { ...CHECK_SCALES, ...CHECK_EVIDENCE }
