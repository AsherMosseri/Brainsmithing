// Independent answers for strand 7, from the prompt's words alone.

import { frac, read, type Checker } from './read.ts'
import { STORIES } from './story.ts'
import { crossing, linear, sameRay, solveLinear, solvesCrossing, solvesFor } from './algebra.ts'
import { plainFrac } from '../../frac.ts'
import { lineShowing, onLine, sameStretch, solvesInequality } from './plane.ts'

/** The one whole k that makes an equation in x behave as asked, by trying them. */
function theK(equation: string, want: 'none' | 'all') {
  const hits: number[] = []
  for (let k = -80; k <= 80; k++) if (crossing(equation, 'x', { k: frac(k) }) === want) hits.push(k)
  if (hits.length !== 1) throw new Error(`${hits.length} numbers work in "${equation}"`)
  return frac(hits[0])
}

export const CHECK_S7: Record<string, Checker> = {
  'ma.s7.01': (p) => read(p, [[/^Solve (.+)\.$/, (e) => linear(e)]]),
  'ma.s7.02': (p) => read(p, [[/^Solve (.+?)\.(?: Answer as a fraction in lowest terms\.)?$/, (e) => linear(e)]]),
  'ma.s7.03': (p) => read(p, [
    [/^For what number k does (.+) have no solution\?$/, (e) => theK(e, 'none')],
    [/^For what number k is (.+) true for every x\?$/, (e) => theK(e, 'all')],
    [/^Solve (.+)\.$/, (e) => { const v = solveLinear(e); return (answer) => answer === (v === 'none' ? 'no solution' : v === 'all' ? 'all real numbers' : plainFrac(v).replace('-', '−')) }],
  ]),
  'ma.s7.04': (p) => read(p, [[/^Solve (.+) for (\w)\.$/, (e, x) => solvesFor(e, x)]]),
  'ma.s7.05': (p) => read(p, [[/^Solve (.+)\.$/, (e) => sameRay(e)]]),
  'ma.s7.07': (p) => read(p, [[/^Solve (.+)\. Give every solution\.$/, (e) => solvesCrossing(e)]]),
  'ma.s7.06': (p, d) => read(p, [
    [/^Write what this number line shows as an inequality in x\.$/, () => sameStretch(onLine(d))],
    [/^Which number line shows the solution of (.+)\?$/, (e) => lineShowing(e, d)],
    [/^Solve (.+)\.$/, solvesInequality],
  ]),
  'ma.s7.08': (p) => read(p, [[/^Solve (.+)\.$/, solvesInequality]]),
  'ma.s7.09': STORIES['ma.s7.09'].check,
  'ma.s7.10': STORIES['ma.s7.10'].check,
}
