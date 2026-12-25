// The makers of problems about data and chance, and their pictures: a file of
// their own, fetched with a session (story.ts).

import type { FullMaker } from './kit.ts'
import { DATA_MAKERS } from './s22.ts'
import { CHANCE_BASICS } from './s23-chance.ts'
import { COUNTING_MAKERS } from './s23-counting.ts'

export { CHANCE_PICTURES } from '../../../../diagram/chance.ts'
export const CHANCE_MAKERS: Readonly<Record<string, FullMaker>> = { ...DATA_MAKERS, ...CHANCE_BASICS, ...COUNTING_MAKERS }
