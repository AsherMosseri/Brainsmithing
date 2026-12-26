// The makers about sequences, series, complex numbers and matrices: a file of
// their own, fetched with a session (story.ts).

import type { FullMaker } from './kit.ts'
import { SEQUENCE_MAKERS } from './s15.ts'
import { COMPLEX_MAKERS } from './s16-complex.ts'
import { MATRIX_MAKERS } from './s16-matrices.ts'

export const SEQ_MAKERS: Readonly<Record<string, FullMaker>> = { ...SEQUENCE_MAKERS, ...COMPLEX_MAKERS, ...MATRIX_MAKERS }
