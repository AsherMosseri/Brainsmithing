// The chunk loadTricks() fetches: strands D and E, their pages, and the other ways to work out a product.

import strandD from '../../../content/mental/strandD.json'
import strandE from '../../../content/mental/strandE.json'
import type { Explanation } from './explain-lint.ts'
import { STRAND_D } from './strandD.ts'
import { STRAND_E } from './strandE.ts'

export { otherWays } from './ways.ts'
export const TRICKS = [...STRAND_D, ...STRAND_E]
export const PAGES = [...strandD.items, ...strandE.items] as Explanation[]
