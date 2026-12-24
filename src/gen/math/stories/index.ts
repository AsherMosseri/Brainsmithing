// Every story skill's frames, by skill id: the chunk loadStories() fetches.

import type { Frame } from './kit.ts'
import { S107, S115 } from './s1.ts'
import { S212 } from './s2-fractions.ts'
import { S220, S221 } from './s2-percents.ts'
import { S306, S308, S310 } from './s3-parts.ts'
import { S303, S309 } from './s3-rates.ts'

export const FRAMES: Readonly<Record<string, readonly Frame[]>> = {
  'ma.s1.07': S107, 'ma.s1.15': S115,
  'ma.s2.12': S212, 'ma.s2.20': S220, 'ma.s2.21': S221,
  'ma.s3.03': S303, 'ma.s3.06': S306, 'ma.s3.08': S308, 'ma.s3.09': S309, 'ma.s3.10': S310,
}
