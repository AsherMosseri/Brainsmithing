// The makers of discrete math, contest problems, and the skills about judging
// data, with the pictures of networks: a file of their own, fetched with a
// session (story.ts).

import type { FullMaker } from './kit.ts'
import { SCALE_MAKERS } from './s13-scales.ts'
import { HONEST_MAKERS } from './s22-graphs.ts'
import { LINK_MAKERS } from './s22-links.ts'
import { POLL_MAKERS } from './s22-polls.ts'
import { GRAPH_MAKERS } from './s24-graphs.ts'
import { LOGIC_MAKERS } from './s24-logic.ts'
import { NUMBER_MAKERS } from './s24-numbers.ts'
import { PROOF_MAKERS } from './s24-proof.ts'
import { SET_MAKERS } from './s24-sets.ts'
import { FERMI_MAKERS } from './s26-fermi.ts'
import { MIXED_MAKERS } from './s26-mixed.ts'
import { PUZZLE_MAKERS } from './s26-puzzles.ts'
import { SHAPE_MAKERS } from './s26-shapes.ts'

export { NET_PICTURES } from '../../../../diagram/nets.ts'
export const DISC_MAKERS: Readonly<Record<string, FullMaker>> = { ...SET_MAKERS, ...NUMBER_MAKERS, ...GRAPH_MAKERS, ...LOGIC_MAKERS, ...PROOF_MAKERS, ...PUZZLE_MAKERS, ...SHAPE_MAKERS, ...MIXED_MAKERS, ...FERMI_MAKERS, ...SCALE_MAKERS, ...LINK_MAKERS, ...POLL_MAKERS, ...HONEST_MAKERS }
