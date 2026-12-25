// How Java writes numbers as text.

import type { Const } from './ast.ts'

/** Digits and a power of ten into Java's form: 0.5, 100.0, 1.0E7, 1.2E-4. */
function layout(digits: string, exp: number, neg: boolean): string {
  // digits "125", exp 0 means 1.25
  let s: string
  if (exp >= -3 && exp < 7) {
    if (exp < 0) s = `0.${'0'.repeat(-exp - 1)}${digits}`
    else if (digits.length <= exp + 1) s = `${digits}${'0'.repeat(exp + 1 - digits.length)}.0`
    else s = `${digits.slice(0, exp + 1)}.${digits.slice(exp + 1)}`
  } else s = `${digits[0]}.${digits.slice(1) || '0'}E${exp}`
  return neg ? `-${s}` : s
}
function parts(shortest: string): [string, number] {
  const [m, e] = shortest.split('e')
  return [m.replace('.', '').replace(/0+$/, '') || '0', Number(e)]
}
function odd(v: number): string | null {
  if (Number.isNaN(v)) return 'NaN'
  if (!Number.isFinite(v)) return v > 0 ? 'Infinity' : '-Infinity'
  if (v === 0) return Object.is(v, -0) ? '-0.0' : '0.0'
  return null
}
export function doubleText(v: number): string {
  const o = odd(v)
  if (o) return o
  const [d, e] = parts(Math.abs(v).toExponential())
  return layout(d, e, v < 0)
}
export function floatText(v: number): string {
  const o = odd(v)
  if (o) return o
  const a = Math.abs(v)
  for (let p = 0; p < 9; p++) {
    const s = a.toExponential(p)
    if (Math.fround(Number(s)) !== a) continue
    // Exactly halfway between two that would both do, Java takes the even digit.
    const low = Number(s) - Number(`1e${Number(s.split('e')[1]) - p}`), t = low.toExponential(p)
    const [d, e] = parts(Number(s) - a === a - Number(t) && Math.fround(Number(t)) === a && /[13579]e/.test(s) ? t : s)
    return layout(d, e, v < 0)
  }
  const [d, e] = parts(a.toExponential(8))
  return layout(d, e, v < 0)
}

/** A primitive value as text, by its type. */
export function primText(v: Const, t: string): string {
  if (t === 'char') return String.fromCharCode(Number(v))
  if (t === 'double') return doubleText(Number(v))
  if (t === 'float') return floatText(Number(v))
  return String(v)
}

/** A number to so many places, halves going up from the digits Java shows for it, as %.2f does. */
export function fixed(v: number, places: number): string {
  const [d0, e] = parts(Math.abs(v).toExponential())
  let whole = e >= 0 ? d0.slice(0, e + 1).padEnd(e + 1, '0') : '0'
  let rest = e >= 0 ? d0.slice(e + 1) : '0'.repeat(-e - 1) + d0
  if (rest.length > places) {
    const up = rest.charCodeAt(places) >= 53
    rest = rest.slice(0, places)
    if (up) {
      const n = String(BigInt(whole + rest) + 1n).padStart((whole + rest).length, '0')
      whole = n.slice(0, n.length - places)
      rest = places ? n.slice(n.length - places) : ''
    }
  }
  return (v < 0 || Object.is(v, -0) ? '-' : '') + whole + (places ? `.${rest.padEnd(places, '0')}` : '')
}
