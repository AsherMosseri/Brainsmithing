// The makers of problems about dividing polynomials, their roots and graphs,
// parabolas, and rational and radical expressions: a file of their own,
// fetched with a session (story.ts).

import type { FullMaker } from '../../late.ts'
import { DIVIDE_MAKERS } from './s10-divide.ts'
import { GRAPH_MAKERS } from './s10-graphs.ts'
import { PARABOLA_MAKERS } from './s11-parabolas.ts'
import { RADICAL_MAKERS } from './s14-radical.ts'
import { RATIONAL_MAKERS } from './s14-rational.ts'

export { PLOTS } from '../../../../diagram/plots.ts'
export const POLY_MAKERS: Readonly<Record<string, FullMaker>> = { ...DIVIDE_MAKERS, ...GRAPH_MAKERS, ...PARABOLA_MAKERS, ...RATIONAL_MAKERS, ...RADICAL_MAKERS }
