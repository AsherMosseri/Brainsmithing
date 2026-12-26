// The makers of functions, exponentials and logs, with their stories: a file of
// their own, fetched with a session (story.ts).

import type { Frame } from '../../stories/kit.ts'
import type { FullMaker } from './kit.ts'
import { GRAPH_MAKERS } from './s12-graphs.ts'
import { RULE_MAKERS } from './s12-rules.ts'

export const FUN_MAKERS: Readonly<Record<string, FullMaker>> = { ...GRAPH_MAKERS, ...RULE_MAKERS }
export const FUN_FRAMES: Readonly<Record<string, readonly Frame[]>> = {}
