// The one skill graph every fold uses, on every device: mental math's, math's
// and English's enabled skills. No edge joins two subjects, so none moves another.
// Changing it changes what past answers fold to, so it needs a FOLD_VERSION bump.

import { buildGraph } from '../engine/graph.ts'
import { ENGLISH_SKILLS } from '../gen/english/map.ts'
import { MATH_SKILLS } from '../gen/math/map.ts'
import { SKILLS } from './mental/catalog.ts'

export const GRAPH = buildGraph([...SKILLS, ...MATH_SKILLS, ...ENGLISH_SKILLS])
