// The makers of functions, exponentials and logs, with their stories: a file of
// their own, fetched with a session (story.ts).

import type { Frame } from '../../stories/kit.ts'
import { S1210 } from '../../stories/s12-context.ts'
import { S1311 } from '../../stories/s13-halflife.ts'
import { S1302 } from '../../stories/s13-interest.ts'
import type { FullMaker } from './kit.ts'
import { GRAPH_MAKERS } from './s12-graphs.ts'
import { RULE_MAKERS } from './s12-rules.ts'
import { GROWTH_MAKERS } from './s13-growth.ts'
import { LOG_MAKERS } from './s13-logs.ts'

export const FUN_MAKERS: Readonly<Record<string, FullMaker>> = { ...GRAPH_MAKERS, ...RULE_MAKERS, ...GROWTH_MAKERS, ...LOG_MAKERS }
export const FUN_FRAMES: Readonly<Record<string, readonly Frame[]>> = { 'ma.s12.10': S1210, 'ma.s13.02': S1302, 'ma.s13.11': S1311 }
