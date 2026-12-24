// The one skill graph every fold uses, on every device: mental math's and
// math's enabled skills. No edge joins the two, so neither moves the other.
// Changing it changes what past answers fold to, so it needs a FOLD_VERSION bump.

import { buildGraph } from '../engine/graph.ts'
import { MATH_SKILLS } from '../gen/math/index.ts'
import { SKILLS } from './mental/catalog.ts'

export const GRAPH = buildGraph([...SKILLS, ...MATH_SKILLS])
