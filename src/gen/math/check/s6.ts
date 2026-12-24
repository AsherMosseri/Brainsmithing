// Independent answers for strand 6, from the prompt's words alone.

import { read, type Checker, type Truth } from './read.ts'
import { calculate, worth } from './algebra.ts'

const number: [RegExp, (e: string) => Truth] = [/^What is (.+)\?$/, calculate]
const asFraction: [RegExp, (e: string) => Truth] = [/^Write (.+) as a fraction(?: in lowest terms)?\.$/, calculate]
const simplify: [RegExp, (e: string) => Truth] = [/^(?:Simplify|Multiply out and simplify) (.+?)(?:, where x is positive)?\.$/, worth]

export const CHECK_S6: Record<string, Checker> = {
  'ma.s6.01': (p) => read(p, [number]),
  'ma.s6.02': (p) => read(p, [simplify, [/^Write (.+) as one power\.$/, worth]]),
  'ma.s6.03': (p) => read(p, [asFraction, [/^Write (.+) with positive exponents only\.$/, worth]]),
  'ma.s6.04': (p) => read(p, [[/^Write (.+) in scientific notation\.$/, worth], [/^Write (.+) as (?:a decimal|an ordinary number)\.$/, calculate]]),
  'ma.s6.05': (p) => read(p, [simplify]),
  'ma.s6.06': (p) => read(p, [simplify]),
  'ma.s6.07': (p) => read(p, [[/^Write (.+) with no root on the bottom, in simplest form\.$/, worth]]),
  'ma.s6.08': (p) => read(p, [number, asFraction, [/^Write (.+) as a power of x\.$/, worth]]),
  'ma.s6.09': (p) => read(p, [simplify, [/^Write (.+) as one power of x\.$/, worth]]),
}
