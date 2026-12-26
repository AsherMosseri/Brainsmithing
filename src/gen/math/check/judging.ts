// Log scales and the skills about judging data, together. Test code only.

import { CHECK_EVIDENCE } from './evidence.ts'
import type { Checker } from './read.ts'
import { CHECK_SCALES } from './scales.ts'
import { LINES_2215 } from './s22-stories.ts'
import { reader } from './story.ts'

export const CHECK_JUDGING: Readonly<Record<string, Checker>> = { ...CHECK_SCALES, ...CHECK_EVIDENCE }
/** 22.15's stories, as they'll stand in STORIES (story.ts). */
export const STORY_2215 = reader(LINES_2215)
