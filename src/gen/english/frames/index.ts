// Every English skill's lesson and frames, as one file the app fetches when a
// session opens (english.ts), so they don't weigh on starting it.

import { B } from './b-sentences.ts'
import { C } from './c-punctuation.ts'
import { D } from './d-agreement.ts'
import { E } from './e-pronouns.ts'
import { F } from './f-possessives.ts'
import { G } from './g-verbs.ts'
import { H } from './h-modifiers.ts'
import { I } from './i-parallel.ts'
import { J } from './j-combining.ts'
import { K } from './k-concise.ts'
import { L } from './l-lookalikes.ts'
import type { EnglishSkill } from './kit.ts'

export const FRAMES: ReadonlyMap<string, EnglishSkill> = new Map([...B, ...C, ...D, ...E, ...F, ...G, ...H, ...I, ...J, ...K, ...L].map((s) => [s.id, s]))
export { FAULTS } from './kit.ts'
