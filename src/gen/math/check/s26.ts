// Strand 26's checkers, together. Test code only.

import { CHECK_CONTEST } from './contest.ts'
import { CHECK_FERMI } from './fermi.ts'
import { CHECK_PUZZLES } from './puzzles.ts'
import type { Checker } from './read.ts'

export const CHECK_S26: Readonly<Record<string, Checker>> = { ...CHECK_PUZZLES, ...CHECK_CONTEST, ...CHECK_FERMI }
