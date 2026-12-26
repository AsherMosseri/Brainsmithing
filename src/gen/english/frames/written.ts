// Every English skill that has frames, enabled on the map or not.

import { B } from './b-sentences.ts'
import { C } from './c-punctuation.ts'
import { C2 } from './c-punctuation-2.ts'
import { D } from './d-agreement.ts'
import { E } from './e-pronouns.ts'
import { F } from './f-possessives.ts'
import { G } from './g-verbs.ts'
import { G3 } from './g-moods.ts'
import { G2 } from './g-times.ts'
import { H } from './h-modifiers.ts'
import { I } from './i-parallel.ts'
import { J } from './j-combining.ts'
import { K } from './k-concise.ts'
import type { EnglishSkill } from './kit.ts'
import { L } from './l-lookalikes.ts'

export const WRITTEN: readonly EnglishSkill[] = [...B, ...C, ...C2, ...D, ...E, ...F, ...G, ...G2, ...G3, ...H, ...I, ...J, ...K, ...L]
