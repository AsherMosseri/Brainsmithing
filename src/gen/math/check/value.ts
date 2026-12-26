// A small calculator for the checkers of functions, exponentials and logs: it
// reads a line of algebra as printed and works it out in ordinary decimals,
// with e, ln, logs of any base, trig functions, and functions called by name. It shares nothing
// with the app's own reader. Test code only.

import { tidy } from './read.ts'

export type Fn = (x: number) => number
export type Env = Readonly<Record<string, number | Fn>>
type Calc = (env: Env) => number
const cache = new Map<string, Calc>()
/** Made once: an equation is tried at thousands of places, and half of them can have no value. A new error each time takes longer than all the arithmetic. */
const NO_ROOT = new RangeError('a root of a negative'), NO_LOG = new RangeError('no such log'), NO_SHARE = new RangeError('divide by zero')

/** A line of algebra as a calculation. */
export function calculation(src: string): Calc {
  const had = cache.get(src)
  if (had) return had
  if (cache.size > 5000) cache.clear()
  const toks = tidy(src).match(/(?:arc)?(?:sin|cos|tan)|csc|sec|cot|log|ln|\d+(?:\.\d+)?|[A-Za-zπθ√²³^_()|+\-−×·÷/°]/g) ?? []
  // Anything else in it, like the ! of 6!, isn't for this calculator.
  if (toks.join('') !== tidy(src).replace(/\s/g, '')) throw new Error(`can't read all of "${src}"`)
  let i = 0, bars = false
  const eat = (t: string) => { if (toks[i++] !== t) throw new Error(`expected ${t} in "${src}"`) }
  const group = (): Calc => { eat('('); const was = bars; bars = false; const v = sum(); bars = was; eat(')'); return v }
  const atom = (): Calc => {
    const t = toks[i++]
    if (t === '(') { i--; return group() }
    if (t === '|') { bars = true; const v = sum(); bars = false; eat('|'); return (e) => Math.abs(v(e)) }
    if (t === '√') { const v = atom(); return (e) => { const x = v(e); if (x < 0) throw NO_ROOT; return Math.sqrt(x) } }
    if (t === 'ln' || t === 'log') {
      const b: Calc = t === 'ln' ? () => Math.E : toks[i] === '_' ? (i++, atom()) : () => 10, v = group()
      return (e) => { const x = v(e), base = b(e); if (x <= 0 || base <= 0 || base === 1) throw NO_LOG; return Math.log(x) / Math.log(base) }
    }
    if (t && t in TRIG) {
      // A power on the name is on what it comes to: sin² x. A name with nothing in parentheses takes a letter or a number, and the letters right after a number.
      const up = toks[i] === '²' ? (i++, 2) : toks[i] === '³' ? (i++, 3) : toks[i] === '^' ? (i++, Number(toks[i++])) : 1
      let v: Calc
      if (toks[i] === '(') v = group()
      else { v = atom(); if (/^(\d|π)/.test(toks[i - 1])) while (/^[a-zπθ]$/.test(toks[i] ?? '')) { const a = v, b = atom(); v = (e) => a(e) * b(e) } }
      if (toks[i] === '°') { i++; const a = v; v = (e) => a(e) * DEGREE }
      const f = TRIG[t]
      return (e) => { const y = f(v(e)); if (!(Math.abs(y) < 1e12)) throw NO_SHARE; return y ** up }
    }
    if (/^\d/.test(t ?? '')) return () => Number(t)
    if (t === 'π') return () => Math.PI
    if (/^[A-Za-zθ]$/.test(t ?? '')) {
      // f(3) calls f when the env has a function by that name.
      const at = i, arg = toks[i] === '(' ? group() : null, after = i
      i = at
      const called = arg !== null
      const v: Calc = (e) => { const x = t === 'e' && e.e === undefined ? Math.E : e[t]; if (x === undefined) throw new Error(`no value for ${t} in "${src}"`); return typeof x === 'number' ? x : NaN }
      if (called && FUNCTIONS.has(t)) { i = after; return (e) => { const f = e[t]; if (typeof f !== 'function') throw new Error(`no function ${t}`); return f(arg(e)) } }
      return v
    }
    throw new Error(`can't read ${t} in "${src}"`)
  }
  const raised = (): Calc => {
    let v = atom()
    for (;;) {
      const t = toks[i], b = v
      if (t === '°') { i++; v = (e) => b(e) * DEGREE } else if (t === '²' || t === '³') { i++; const n = t === '²' ? 2 : 3; v = (e) => b(e) ** n } else if (t === '^') { i++; const p = toks[i] === '−' ? (i++, ((x: Calc): Calc => (e) => -x(e))(atom())) : atom(); v = (e) => b(e) ** p(e) } else return v
    }
  }
  const over = (): Calc => { let v = raised(); while (toks[i] === '/') { i++; const a = v, b = raised(); v = (e) => { const d = b(e); if (Math.abs(d) < 1e-12) throw NO_SHARE; return a(e) / d } } return v }
  const product = (): Calc => {
    let v = over()
    for (;;) {
      const t = toks[i], a = v
      if (t === '×' || t === '·') { i++; const b = over(); v = (e) => a(e) * b(e) } else if (t === '÷') { i++; const b = over(); v = (e) => a(e) / b(e) } else if (t !== undefined && (/^(?:[A-Za-zπθ√(\d]|ln|log)/.test(t) || (t === '|' && !bars))) { const b = over(); v = (e) => a(e) * b(e) } else return v
    }
  }
  const sum = (): Calc => {
    const minus = toks[i] === '−' || toks[i] === '-'
    if (minus) i++
    let v = product()
    if (minus) { const a = v; v = (e) => -a(e) }
    while (toks[i] === '+' || toks[i] === '−' || toks[i] === '-') { const t = toks[i++], a = v, b = product(); v = t === '+' ? (e) => a(e) + b(e) : (e) => a(e) - b(e) }
    return v
  }
  const v = sum()
  if (i !== toks.length) throw new Error(`can't read all of "${src}"`)
  cache.set(src, v)
  return v
}
const DEGREE = Math.PI / 180
const TRIG: Readonly<Record<string, Fn>> = { sin: Math.sin, cos: Math.cos, tan: Math.tan, csc: (x) => 1 / Math.sin(x), sec: (x) => 1 / Math.cos(x), cot: (x) => 1 / Math.tan(x), arcsin: Math.asin, arccos: Math.acos, arctan: Math.atan }
/** The names that call something when parentheses follow. */
const FUNCTIONS = new Set(['f', 'g', 'h', 'P', 'V', 'C', 'R', 'T', 'A', 'N', 'c', 'd'])
export const valueAt = (src: string, env: Env = {}): number => calculation(src)(env)
/** The rule of a printed function, "2x² − 3" in x. */
export const rule = (src: string, letter = 'x'): Fn => (x) => valueAt(src, { [letter]: x })

export const close = (a: number, b: number, by = 1e-9): boolean => Math.abs(a - b) <= by * (1 + Math.abs(a) + Math.abs(b))
/** Awkward positive numbers, so nothing is equal by accident. */
const SPOTS = [1.7, 2.23, 3.91, 0.71, 6.78, 1.21, 4.63, 3.12]
const lettersIn = (s: string) => [...new Set(s.replace(/(?:arc)?(?:sin|cos|tan)|csc|sec|cot|log|ln/g, '').match(/[A-Za-zθ]/g) ?? [])].filter((x) => x !== 'e')
/** Whether two expressions come out the same wherever both can be worked out, at three spots at least. */
export function agree(a: string, b: string, env: Env = {}, spots: readonly number[] = SPOTS): boolean {
  const names = lettersIn(a + b).filter((x) => env[x] === undefined)
  let tried = 0
  for (let k = 0; k < spots.length; k++) {
    const at: Env = { ...env, ...Object.fromEntries(names.map((x, j) => [x, spots[(k + 3 * j) % spots.length]])) }
    const [p, q] = [a, b].map((s) => { try { return valueAt(s, at) } catch (e) { if (e instanceof RangeError) return null; throw e } })
    if (p === null || q === null) { if (p !== q) return false; continue }
    if (!close(p, q)) return false
    tried++
  }
  if (tried < 3) throw new Error(`"${a}" and "${b}" have too few places to try`)
  return true
}
/** A test of an answer that has to be worth what this is. */
export const worth = (expr: string, env: Env = {}, spots?: readonly number[]) => (answer: string): boolean => agree(expr, answer.replace(/^[a-z] = /, ''), env, spots)
/** The whole number or simple fraction a decimal is. */
export function exact(x: number, most = 400): { p: number; q: number } {
  for (let q = 1; q <= most; q++) if (Math.abs(x * q - Math.round(x * q)) < 1e-7) return { p: Math.round(x * q) + 0, q }
  throw new Error(`${x} isn't a simple number`)
}
