// The makers of discrete math, contest problems, and the skills about judging
// data, with the pictures of networks: a file of their own, fetched with a
// session (story.ts).

import type { FullMaker } from './kit.ts'
import { GRAPH_MAKERS } from './s24-graphs.ts'
import { NUMBER_MAKERS } from './s24-numbers.ts'
import { SET_MAKERS } from './s24-sets.ts'

export { NET_PICTURES } from '../../../../diagram/nets.ts'
export const DISC_MAKERS: Readonly<Record<string, FullMaker>> = { ...SET_MAKERS, ...NUMBER_MAKERS, ...GRAPH_MAKERS }
