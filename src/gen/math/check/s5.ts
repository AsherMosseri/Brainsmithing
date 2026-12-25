// Independent answers for strand 5, from the prompt's words alone.

import { calc, read, type Checker } from './read.ts'
import { STORIES } from './story.ts'
import { exactly, linear, sameRay, valueAt, worth } from './algebra.ts'
import { lineShowing, onLine, sameStretch } from './plane.ts'
import type { Frac } from '../../frac.ts'

/** A number for the ?, found from a linear equation in it at one x, that works at another x too. */
function always(equation: string): Frac {
  const at = (x: number) => linear(equation.replace(/x/g, `(${x})`), '?')
  const v = at(3)
  if (at(3).p !== at(11).p || at(3).q !== at(11).q) throw new Error(`no one number works in "${equation}"`)
  return v
}

export const CHECK_S5: Record<string, Checker> = {
  'ma.s5.02': (p) => read(p, [[/^What is (.+) when x = (\S+?)(?: and y = (\S+?))?\?$/, (e, x, y) => exactly(valueAt(e, { x: calc(x), ...(y ? { y: calc(y) } : {}) }))]]),
  'ma.s5.03': (p) => read(p, [[/^Simplify (.+)\.$/, worth]]),
  'ma.s5.04': (p) => read(p, [[/^Expand (?:and simplify )?(.+)\.$/, worth]]),
  'ma.s5.05': (p) => read(p, [[/^Factor (.+) completely\.$/, worth]]),
  'ma.s5.06': (p) => read(p, [[/for every x\? (.+)$/, always]]),
  'ma.s5.07': (p) => read(p, [[/^Solve (.+?)\.(?: Answer as a decimal\.)?$/, (e) => linear(e)]]),
  'ma.s5.08': (p) => read(p, [[/^Solve (.+?)\.(?: Answer as a fraction in lowest terms\.)?$/, (e) => linear(e)]]),
  'ma.s5.01': STORIES['ma.s5.01'].check,
  'ma.s5.10': STORIES['ma.s5.10'].check,
  'ma.s5.09': (p, d) => read(p, [
    [/^What inequality in x does this number line show\?$/, () => sameStretch(onLine(d))],
    [/^Which number line shows the solution of (.+)\?$/, (e) => lineShowing(e, d)],
    [/^Solve (.+)\.$/, (e) => sameRay(e)],
  ]),
}
