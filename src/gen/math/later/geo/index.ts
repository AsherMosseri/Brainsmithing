// The geometry makers and their pictures: a file of their own, fetched with a
// session (story.ts).

import type { FullMaker, PlainMaker } from '../../late.ts'
import { SHAPE_MAKERS } from './s17-shapes.ts'
import { QUAD_MAKERS } from './s18-quads.ts'
import { RIGHT_MAKERS } from './s18-right.ts'
import { TRIANGLE_MAKERS } from './s18-triangles.ts'
import { COORD_MAKERS } from './s19-coords.ts'
import { MOVE_MAKERS } from './s19-moves.ts'
import { CIRCLE_MAKERS } from './s20-circles.ts'
import { TRIG_MAKERS } from './s20-trig.ts'

export { FIGURES } from '../../../../diagram/figure.ts'
export const GEO_MAKERS: Readonly<Record<string, FullMaker | PlainMaker>> = { ...SHAPE_MAKERS, ...RIGHT_MAKERS, ...TRIANGLE_MAKERS, ...QUAD_MAKERS, ...MOVE_MAKERS, ...COORD_MAKERS, ...TRIG_MAKERS, ...CIRCLE_MAKERS }
