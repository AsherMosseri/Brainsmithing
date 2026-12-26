// Every story skill's frames, by skill id: the chunk loadStories() fetches.

import type { Frame } from './kit.ts'
import { S107, S115 } from './s1.ts'
import { S1112 } from './s11-models.ts'
import { S1109 } from './s11-throws.ts'
import { S1210 } from './s12-context.ts'
import { S1311 } from './s13-halflife.ts'
import { S1302 } from './s13-interest.ts'
import { S1410 } from './s14-work.ts'
import { S1508 } from './s15-series.ts'
import { S1717 } from './s17-density.ts'
import { S212 } from './s2-fractions.ts'
import { S220, S221 } from './s2-percents.ts'
import { S306, S308, S310 } from './s3-parts.ts'
import { S2005 } from './s20-heights.ts'
import { S2114 } from './s21-waves.ts'
import { S2215 } from './s22-margin.ts'
import { S2314 } from './s23-bayes.ts'
import { S2311 } from './s23-expected.ts'
import { S2511 } from './s25-best.ts'
import { S2512 } from './s25-rates.ts'
import { S303, S309 } from './s3-rates.ts'
import { S510 } from './s5-equations.ts'
import { S501 } from './s5-words.ts'
import { S709 } from './s7-models.ts'
import { S710 } from './s7-puzzles.ts'
import { S811 } from './s8-context.ts'
import { S905 } from './s9-systems.ts'

export const FRAMES: Readonly<Record<string, readonly Frame[]>> = {
  'ma.s1.07': S107, 'ma.s1.15': S115,
  'ma.s2.12': S212, 'ma.s2.20': S220, 'ma.s2.21': S221,
  'ma.s3.03': S303, 'ma.s3.06': S306, 'ma.s3.08': S308, 'ma.s3.09': S309, 'ma.s3.10': S310,
  'ma.s5.01': S501, 'ma.s5.10': S510, 'ma.s7.09': S709, 'ma.s7.10': S710, 'ma.s8.11': S811, 'ma.s9.05': S905,
  'ma.s11.09': S1109, 'ma.s11.12': S1112, 'ma.s12.10': S1210, 'ma.s13.02': S1302, 'ma.s13.11': S1311, 'ma.s14.10': S1410, 'ma.s15.08': S1508,
  'ma.s17.17': S1717, 'ma.s20.05': S2005,
  'ma.s21.14': S2114, 'ma.s22.15': S2215, 'ma.s23.11': S2311, 'ma.s23.14': S2314, 'ma.s25.11': S2511, 'ma.s25.12': S2512,
}
