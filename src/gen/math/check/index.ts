// Every strand's independent checkers, by skill id. Test code only.

import { CHECK_HAND } from './handmade.ts'
import { CHECK_JUDGING } from './judging.ts'
import { CHECK_PICTURES } from './pictures.ts'
import { CHECK_S1 } from './s1.ts'
import { CHECK_S2 } from './s2.ts'
import { CHECK_S3 } from './s3.ts'
import { CHECK_S4 } from './s4.ts'
import { CHECK_S5 } from './s5.ts'
import { CHECK_S6 } from './s6.ts'
import { CHECK_S7 } from './s7.ts'
import { CHECK_S8 } from './s8.ts'
import { CHECK_S9 } from './s9.ts'
import { CHECK_S10 } from './s10.ts'
import { CHECK_S10_LATER } from './s10-later.ts'
import { CHECK_S11 } from './s11.ts'
import { CHECK_S11_LATER } from './s11-later.ts'
import { CHECK_S12 } from './s12.ts'
import { CHECK_S13 } from './s13.ts'
import { CHECK_S14 } from './s14.ts'
import { CHECK_S15 } from './s15.ts'
import { CHECK_S16 } from './s16.ts'
import { CHECK_S17 } from './s17.ts'
import { CHECK_S18 } from './s18.ts'
import { CHECK_S19 } from './s19.ts'
import { CHECK_S20 } from './s20.ts'
import { CHECK_S21 } from './s21.ts'
import { CHECK_S22 } from './s22.ts'
import { CHECK_S22_DATA } from './s22-data.ts'
import { CHECK_S23 } from './s23.ts'
import { CHECK_S24 } from './s24.ts'
import { CHECK_S25 } from './s25.ts'
import { CHECK_S26 } from './s26.ts'
import type { Checker } from './read.ts'

export const CHECKERS: Readonly<Record<string, Checker>> = {
  ...CHECK_S1, ...CHECK_S2, ...CHECK_S3, ...CHECK_S4, ...CHECK_S5, ...CHECK_S6, ...CHECK_S7, ...CHECK_S8, ...CHECK_S9, ...CHECK_S10, ...CHECK_S10_LATER, ...CHECK_S11, ...CHECK_S11_LATER,
  ...CHECK_S12, ...CHECK_S13, ...CHECK_S14, ...CHECK_S15, ...CHECK_S16, ...CHECK_S17, ...CHECK_S18, ...CHECK_S19, ...CHECK_S20, ...CHECK_S21, ...CHECK_S22, ...CHECK_S22_DATA, ...CHECK_JUDGING, ...CHECK_S23, ...CHECK_S24, ...CHECK_S25, ...CHECK_S26,
  ...CHECK_PICTURES, ...CHECK_HAND,
}
