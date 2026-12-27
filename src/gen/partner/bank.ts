// The eight talks, in the order they're listed: an easy one to begin with, and
// the ones where being polite isn't enough spread out after it.

import type { Talk } from './kit.ts'
import { BLAIR, JETT, SOL, WREN } from './talks-a.ts'
import { CAM, INES, MARCUS, THEO } from './talks-b.ts'

export const TALKS: readonly Talk[] = [WREN, JETT, SOL, CAM, BLAIR, THEO, MARCUS, INES]
