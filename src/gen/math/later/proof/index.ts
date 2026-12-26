// The hand-written geometry (17.01, 17.11, 17.15, 18.06, 18.08, 18.14, 18.16
// and 18.17), with the pictures of folding, cutting and spinning: a file of
// its own, fetched with a session (story.ts).

import type { FullMaker } from '../../late.ts'
import { CUT_MAKER } from './s17-cuts.ts'
import { NET_MAKER } from './s17-nets.ts'
import { POINT_MAKER } from './s17-points.ts'
import { COMPASS_MAKER } from './s18-compass.ts'
import { IF_MAKER } from './s18-ifthen.ts'
import { PART_MAKER } from './s18-parts.ts'
import { PROOF_MAKER } from './s18-proofs.ts'
import { QUAD_PROOF_MAKER } from './s18-quadproofs.ts'

export { SOLIDS } from '../../../../diagram/solids.ts'
export const HAND_MAKERS: Readonly<Record<string, FullMaker>> = {
  'ma.s17.01': POINT_MAKER, 'ma.s17.11': NET_MAKER, 'ma.s17.15': CUT_MAKER, 'ma.s18.06': PART_MAKER, 'ma.s18.08': PROOF_MAKER, 'ma.s18.14': QUAD_PROOF_MAKER, 'ma.s18.16': COMPASS_MAKER, 'ma.s18.17': IF_MAKER,
}
