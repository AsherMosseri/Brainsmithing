// 22.15's stories, solved again from the words: margins are found by trying,
// ranges by walking out from the middle. The lines are read as story.ts says.
// Test code only.

import { frac } from './read.ts'
import type { Frac } from '../../frac.ts'

/** The margin, in points, whose square times the sample is 100 squared. */
const margin = (n: number): number => { for (let m = 1; m <= 100; m++) if (m * m * n === 10_000) return m; throw new Error(`no whole margin for ${n}`) }
/** The sample that has a margin, found from a small one up. */
const sample = (m: number): number => { let n = 1; while (m * m * n < 10_000) n++; return n }
const of = (share: number, all: number): Frac => frac(share * all, 100)
/** How far a lead may be off, and so where the true one may be. */
const lead = (a: number, b: number, m: number): [number, number] => [a - m - (b + m), a + m - (b - m)]
const group = (n: number, s: number): number => margin((n * s) / 100)

export const LINES_2215: readonly (readonly [string, string | ((...n: number[]) => number | Frac)])[] = [
  ['random sample of students, #% want a longer lunch. The margin of error is #', 'A − B'], ['new footbridge, and #% are for it. The margin of error is # points', 'A + B'], ['reports that #% of listeners like the new morning show, give or take # points', (p, m) => p + m - (p - m)], ['between #% and #% of a town’s homes likely have a garden', '(B − A) ÷ 2'], ['from #% to #% of visitors come by train', 'A + (B − A) ÷ 2'],
  ['more than half of a school backs its idea. Its random survey will have a margin of error of #', (m) => { let p = 0; while (p - m <= 50) p++; return p }], ['takes light bulbs at random, and #% of them flicker. The margin of error is #', 'A + B'], ['hikers drawn at random, and #% say the trail signs are clear. They give the margin of error as #', 'A − B'],
  ['A newspaper asks # people', margin], ['draws # names from a big school’s list', margin], ['Volunteers check # nesting boxes', margin], ['A factory tests # phone screens', margin], ['One random poll asks # people. Another one asks #.', (a, b) => margin(a) - margin(b)], ['Out of # readers picked by chance, #% finish', (n, p) => p - margin(n)], ['A zoo asks # visitors chosen at random, and #% come', (n, p) => p + margin(n)], ['A country has 60 million people, and a poll asks # of them', margin],
  ['survey about its buses, with a margin of error of #', sample], ['turn on dark mode. A margin of error of #', sample], ['A random poll asked # people. For the next one, the paper wants half', (n) => { let k = 1; while (k < 4) k++; return k * n }], ['A lab measured # seeds .. only a third as big', (n) => n * 3 * 3], ['A school asked # students .. until the margin is half', (n) => n * 2 * 2 - n], ['museum’s random survey has a margin of error of # points. The director wants to get it down to #', (a, b) => frac(sample(b), sample(a))], ['A magazine used to ask # readers at random. .. twice the margin', 'A ÷ 2 ÷ 2'],
  ['An island has # people. In a random survey, #% .. margin of error of #', (n, p, m) => of(p - m, n)], ['A town of # plans a pool. Of the people asked at random, #% want swimming lessons, give or take #', (n, p, m) => of(p + m, n)], ['A university has # students. .. finds that #% come by bike, and the margin of error is #', (n, p, m) => of(p + m, n)], ['A club has # fans on its list. .. and #% would buy a blue scarf. The margin of error is #', (n, p, m) => of(p - m, n)], ['says that #% of a city’s # homes have a smoke alarm .. The margin of error is #', (_p, n, m) => of(m, n)], ['A forest has # old oaks. .. and #% are healthy. The margin of error is #', (n, p, m) => of(p - m, n)],
  ['#% pick the owl and #% the fox. Each share has a margin of error of #', (a, b, m) => lead(a, b, m)[0]], ['#% like the round one better and #% the square one, each give or take #', (a, b, m) => lead(a, b, m)[0]], ['finds #% for eight o’clock and #% for ten, and each share has a margin of error of #', (a, b, m) => -lead(a, b, m)[0]], ['The Comets get #% and the Herons #%, both with a margin of error of #', (a, b, m) => -lead(a, b, m)[0]], ['which of two parks to mend first. Each park’s share has a margin of error of #', (m) => { let d = 1; while (lead(50 + d, 50, m)[0] <= 0) d++; return d }], ['#% green and #% yellow. The margin of error is #', (a, b, m) => lead(a, b, m)[1]],
  ['asks # people about music, and #% of them are teenagers', group], ['surveys # people at random. Only #% of them ride the bus', group], ['asks # customers .. Of those, #% live in the north', group], ['what drummers think, with a margin of error of # points for them alone. About #% of the people', (m, s) => frac(sample(m) * 100, s)], ['asks # people whether they garden, and #% of those asked live in apartments', (n, s) => group(n, s) - margin(n)],
]
