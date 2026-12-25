// The spelling words, as one file the app fetches when a session or a spelling
// sitting opens (../spelling.ts). Never rename a word or a family: they're in the log.

import { readFamilies, type Family } from '../kit.ts'
import s01 from './s01.ts'
import s02 from './s02.ts'
import s03 from './s03.ts'

export const FAMILIES: readonly Family[] = [s01, s02, s03].flatMap(readFamilies)
