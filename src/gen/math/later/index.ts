// Every maker that loads with a session, by skill: the chunk loadStories() fetches.

import type { Maker, PlainMaker } from '../late.ts'
import { INEQUALITY_MAKERS } from './inequalities.ts'
import { PICTURE_MAKERS } from './pictures.ts'
import { FUNCTION_MAKERS } from './s8-functions.ts'
import { LINE_MAKERS } from './s8-lines.ts'
import { SYSTEM_MAKERS } from './s9.ts'

export const MAKERS: Readonly<Record<string, Maker | PlainMaker>> = { ...PICTURE_MAKERS, ...INEQUALITY_MAKERS, ...FUNCTION_MAKERS, ...LINE_MAKERS, ...SYSTEM_MAKERS }
