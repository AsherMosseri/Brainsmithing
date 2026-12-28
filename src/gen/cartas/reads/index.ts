// The longer reads, all sixteen, from the present to the subjunctive. Fetched
// when their page first opens.

import { readReads, type Read } from '../kit.ts'
import { FIRST } from './a.ts'
import { PAST } from './b.ts'
import { WISHES } from './c.ts'

export const READS: readonly Read[] = [FIRST, PAST, WISHES].flatMap(readReads)
