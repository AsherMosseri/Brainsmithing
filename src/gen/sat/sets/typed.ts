// A number typed the way the test takes it: 12, −3, 2.5, .5 or 7/2, and a
// fraction needn't be in lowest terms. One that never ends has to go on for
// three decimals, cut off or rounded (0.667 for 2/3, and not 0.67).

import { feq, frac, fromDec, showFrac, type Frac } from '../../frac.ts'
import { dec, show } from '../../dec.ts'
import type { Typed } from './kit.ts'

export interface Read { value: Frac; /** How many decimals, or null for a fraction. */ places: number | null }
/** Null when it isn't a number of one of those kinds. A dollar sign, a comma, a percent sign and spaces do no harm. "1 1/2" could be eleven halves, so it's not read. */
export function readTyped(raw: string): Read | null {
  const s = raw.trim().replace(/[−–]/g, '-').replace(/[$%°]/g, '').trim()
  if (/\d\s+\d/.test(s)) return null
  const m = /^(-?)(?:(\d{1,3}(?:,\d{3})+|\d+)(?:\.(\d*))?|\.(\d+))$/.exec(s.replace(/\s+/g, ''))
  if (m) { const places = m[3] ?? m[4] ?? ''; if (places.length > 9) return null; return { value: fromDec(dec(`${m[1]}${(m[2] ?? '0').replace(/,/g, '')}${places ? `.${places}` : ''}`)), places: places.length } }
  const f = /^(-?)(\d+)\/(\d+)$/.exec(s.replace(/\s+/g, '').replace(/(?<=^-?\d{1,3}),(?=\d{3}\/)/, ''))
  return f && /[1-9]/.test(f[3]) && f[2].length < 10 && f[3].length < 10 ? { value: frac(BigInt(f[1] + f[2]), BigInt(f[3])), places: null } : null
}

const ends = (q: bigint): boolean => { while (q % 2n === 0n) q /= 2n; while (q % 5n === 0n) q /= 5n; return q === 1n }
/** The value at so many decimals, cut off and rounded. */
function near(x: Frac, places: number): Frac[] {
  const by = 10n ** BigInt(places), neg = x.p < 0n, p = neg ? -x.p : x.p, cut = p * by / x.q, up = (2n * p * by + x.q) / (2n * x.q)
  return [cut, up].map((n) => frac(neg ? -n : n, by))
}
/** Whether what was typed stands for this number. "short": it would, with more decimals. */
export function stands(got: Read, x: Frac): 'yes' | 'short' | 'no' {
  if (feq(got.value, x)) return 'yes'
  if (got.places === null || got.places === 0 || ends(x.q) || !near(x, got.places).some((y) => feq(y, got.value))) return 'no'
  // The box has room for five signs, the point among them: 13.33 and 133.3 fill it, and 0.67 doesn't.
  const size = x.p < 0n ? -x.p : x.p
  return got.places >= 3 || size >= 10n ** BigInt(3 - got.places) * x.q ? 'yes' : 'short'
}

export interface Judged { right: boolean; note: string }
export function judgeTyped(t: Typed, raw: string): Judged {
  const got = readTyped(raw)
  if (!got) return { right: false, note: raw.trim() ? 'That doesn’t read as a number.' : '' }
  const is = stands(got, t.value)
  if (is === 'yes') return { right: true, note: '' }
  if (is === 'short') return { right: false, note: 'That’s cut too short. Give at least three decimals, or the fraction.' }
  return { right: false, note: t.slips.find(([x]) => stands(got, x) === 'yes')?.[1] ?? '' }
}

/** "7/2, or 3.5", "−4", "2/3". */
export function valueText(x: Frac): string {
  if (x.q === 1n) return showFrac(x)
  let by = 1n, s = 0
  while (ends(x.q) && by % x.q !== 0n && s < 5) { by *= 10n; s++ }
  return ends(x.q) && by % x.q === 0n ? `${showFrac(x)}, or ${show({ n: x.p * (by / x.q), s })}` : showFrac(x)
}
