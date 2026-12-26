// Reading the pictures of trigonometry from their words, for the checkers: a
// wave from its high and low places, a tangent or a set of cups from its breaks
// and what it goes through. Each is turned into a rule of its own, worked out
// from the places alone. Test code only.

import { placeIn, type P } from './plane.ts'
import { valueAt, type Fn } from './value.ts'

/** What a square is worth across, in x. */
const across = (s: string): number => { const m = /Each square is (\S+) across/.exec(s); if (!m) throw new Error('no scale'); return valueAt(m[1]) }
const listed = (s: string, what: string): P[] => { const m = new RegExp(`${what}: ([^.]+)\\.`).exec(s), up = Number(/ across and (\d+) up/.exec(s)![1]); return m ? m[1].split('; ').map(placeIn).map((p) => ({ x: p.x, y: p.y * up })) : [] }
/** The graph in a picture as a rule in x, NaN where it has no value. */
export function drawnRule(s: string): Fn {
  const w = across(s)
  if (/is a wave/.test(s)) {
    const high = listed(s, 'Highest'), low = listed(s, 'Lowest'), mid = listed(s, 'Halfway between'), all = [...high, ...low].sort((p, q) => p.x - q.x)
    if (!high.length || !low.length) throw new Error('no top or no bottom')
    const gap = Math.min(...all.slice(1).map((q, i) => q.x - all[i].x)), k = (high[0].y + low[0].y) / 2, a = (high[0].y - low[0].y) / 2, f = (x: number) => k + a * Math.cos((Math.PI * (x / w - high[0].x)) / gap)
    for (const p of [...all, ...mid]) if (Math.abs(f(p.x * w) - p.y) > 1e-9) throw new Error('its places don’t agree')
    return f
  }
  const m = /Two of those are (.+?) and (.+?)\./.exec(s)
  if (!m) throw new Error(`no graph in "${s}"`)
  const [p, q] = m.slice(1).map((t) => (/through the origin/.test(t) ? 0 : (/(\S+) squares? (right|left)/.exec(t)!.slice(1) as [string, string]).reduce<number>((v, x, i) => (i ? (x === 'left' ? -v : v) : Number(x)), 0))), gap = q - p, off = (x: number) => (Math.PI * (x / w - p)) / gap
  if (/Each piece (rises|falls)/.test(s)) {
    const up = /Each piece rises/.test(s), [zero] = listed(s, 'Halfway, it goes through'), other = listed(s, 'It also goes through')
    // −1 over the tangent of how far it is past a break: rising, through 0 halfway.
    const plain = (x: number) => -1 / Math.tan(off(x)), a = other.length ? Math.abs(other[0].y - zero.y) : NaN
    return (x) => zero.y + (up ? 1 : -1) * a * plain(x)
  }
  const [bottom] = listed(s, 'Ones that open up are lowest'), [peak] = listed(s, 'Ones that open down are highest'), k = (bottom.y + peak.y) / 2, a = (bottom.y - peak.y) / 2
  const sign = Math.sign(Math.sin(off(bottom.x * w)))
  return (x) => k + (a * sign) / Math.sin(off(x))
}
/** Whether a rule in x and the picture's are the same all along it. */
export function draws(rule: Fn, s: string): boolean {
  const f = drawnRule(s), w = across(s)
  return Array.from({ length: 61 }, (_, i) => (i * 0.137 - 1.03) * w).every((x) => { let y: number; try { y = rule(x) } catch (e) { if (e instanceof RangeError) return Math.abs(f(x)) > 1e6; throw e } return Math.abs(y - f(x)) < 1e-6 * (1 + Math.abs(y)) })
}
/** The shortest stretch after which a rule repeats, among these. */
export function repeats(rule: Fn, tries: readonly number[]): number {
  const at = (x: number) => { try { return rule(x) } catch (e) { if (e instanceof RangeError) return 1e9; throw e } }
  const hit = [...tries].sort((a, b) => a - b).find((t) => Array.from({ length: 25 }, (_, i) => i * 0.731 + 0.217).every((x) => Math.abs(at(x) - at(x + t)) < 1e-6 * (1 + Math.abs(at(x)))))
  if (hit === undefined) throw new Error('it doesn’t repeat')
  return hit
}
/** Every simple share of π up to 20 of them. */
export const SHARES: readonly number[] = [...new Set(Array.from({ length: 60 }, (_, i) => i + 1).flatMap((p) => [1, 2, 3, 4, 5, 6, 7, 8, 9, 12].map((q) => p / q)))].filter((x) => x <= 24).map((x) => x * Math.PI)
/** The highest or lowest a rule gets over a long stretch. */
export const extreme = (rule: Fn, up: boolean, to = 60): number => { let best = up ? -Infinity : Infinity; for (let i = 0; i <= 24_000; i++) { const y = rule((i * to * Math.PI) / 24_000); if (up ? y > best : y < best) best = y } return best }
