// Every English skill's lesson and frames, as one file the app fetches when a
// session opens (english.ts), so they don't weigh on starting it. A skill that
// is written but not enabled on the map yet waits in WRITTEN (written.ts).

import { englishSkill } from '../map.ts'
import type { EnglishSkill } from './kit.ts'
import { WRITTEN } from './written.ts'

export const FRAMES: ReadonlyMap<string, EnglishSkill> = new Map(WRITTEN.filter((s) => englishSkill.has(s.id)).map((s) => [s.id, s]))
export { FAULTS } from './kit.ts'
