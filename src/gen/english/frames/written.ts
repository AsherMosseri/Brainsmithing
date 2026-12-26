// Every English skill that has frames, enabled on the map or not.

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
import type { EnglishSkill } from './kit.ts'
import { L } from './l-lookalikes.ts'

export const WRITTEN: readonly EnglishSkill[] = [...B, ...C, ...D, ...E, ...F, ...G, ...H, ...I, ...J, ...K, ...L]
