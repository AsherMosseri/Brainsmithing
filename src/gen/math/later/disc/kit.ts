// What the discrete math, contest and judgment makers share: numbered claims
// to judge, text answers to pick from, and small networks. A skill is a few
// ways of asking, as in geometry (../geo/kit.ts).

import type { At, Net } from '../../../../diagram/types.ts'
import { picture } from '../../../../diagram/draw.ts'
import type { MathForm } from '../../alg/types.ts'
import { until, type Option, type R, type Vals, type Wrong } from './parts.ts'

export * from './parts.ts'

/** A problem's text, by name. */
export const txt = (v: Vals, k: string): string => String((v as Readonly<Record<string, unknown>>)[k])
/** A problem's list of texts, by name. */
export const txts = (v: Vals, k: string): string[] => (v as Readonly<Record<string, unknown>>)[k] as string[]
/** Numbers kept as a list of text. */
export const nums = (v: Vals, k: string): number[] => txts(v, k).map(Number)
export const keep = (xs: readonly number[]): string[] => xs.map(String)

// ---------- claims to judge ----------

/** Something said, whether it holds, and why or why not. */
export type Claim = readonly [says: string, holds: boolean, why: string]
/** A few claims in a mixed order: at least one that holds and one that doesn't. */
export function mixOf(r: R, all: readonly Claim[], k = 4): Claim[] {
  const yes = r.shuffle(all.filter((c) => c[1])), no = r.shuffle(all.filter((c) => !c[1]))
  const a = r.int(Math.max(1, k - no.length), Math.min(k - 1, yes.length))
  return r.shuffle([...yes.slice(0, a), ...no.slice(0, k - a)])
}
/** A question that lists its claims by number and asks for every one that fits. */
export function judged(lead: string, cs: readonly Claim[], ask: string, more: Record<string, unknown> = {}): { q: string; v: Record<string, number>; text: string; form: MathForm } {
  const ok = cs.flatMap((c, i) => (c[1] ? [i + 1] : []))
  return { q: `${lead} ${cs.map((c, i) => `(${i + 1}) ${c[0]}`).join(' ')} ${ask} List every one.`, v: { ...more, ok: keep(ok), why: cs.map((c) => c[2]) } as unknown as Record<string, number>, text: ok.join(', '), form: 'set' }
}
/** One line for each claim, then the list. */
export const judgedSteps = (v: Vals, yes = 'yes', no = 'no'): string[] => { const ok = nums(v, 'ok'); return [...txts(v, 'why').map((w, i) => `Number ${i + 1}, ${ok.includes(i + 1) ? yes : no}. ${w}`), `So the list is: \`${ok.join(', ')}\``] }
/** One claim too many, or one left out. */
export function judgedSlips(v: Vals): Wrong[] {
  const ok = nums(v, 'ok'), why = txts(v, 'why'), all = why.map((_, i) => i + 1)
  return all.flatMap((i): Wrong[] => {
    const on = ok.includes(i), other = all.filter((j) => (j === i ? !on : ok.includes(j)))
    return other.length ? [[other.join(', '), `Look at number ${i} again. ${why[i - 1]}`]] : []
  })
}
/** How such a question is worked and what its slips say, for a way of asking. */
export const JUDGED = { told: true as const, steps: (v: Vals): string[] => judgedSteps(v), slips: judgedSlips }

// ---------- words to pick from ----------

/** The right words and why, and three wrong ones, each with what's wrong with it. */
export const four = (right: readonly [string, string], ...wrong: readonly (readonly [string, string])[]): { right: Option; wrong: Option[] } =>
  ({ right: { text: right[0], why: right[1] }, wrong: wrong.map(([text, why]) => ({ text, why })) })
/** A number typed into the notation a slip is written in. */
export const list = (xs: readonly number[]): string => [...xs].sort((a, b) => a - b).join(', ')

// ---------- networks ----------

const twice = (a: At, b: At, c: At): number => (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])
const crosses = (a: At, b: At, c: At, d: At): boolean => twice(a, b, c) * twice(a, b, d) < 0 && twice(c, d, a) * twice(c, d, b) < 0
/** How far a place is from the line between two others. */
const off = (a: At, b: At, p: At): number => {
  const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * (b[0] - a[0]) + (p[1] - a[1]) * (b[1] - a[1])) / ((b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2)))
  return Math.hypot(p[0] - a[0] - t * (b[0] - a[0]), p[1] - a[1] - t * (b[1] - a[1]))
}
/** Places spread out in two or three rows, a little off the grid. */
export function spots(r: R, n: number): Record<string, At> {
  const rows = n > 6 ? 3 : 2, cols = n > 6 ? 3 : Math.ceil(n / 2), wide = 120 / (cols - 1 || 1), cells = r.shuffle(Array.from({ length: rows * cols }, (_, i) => i)).slice(0, n).sort((a, b) => a - b)
  const at = cells.map((i): At => [Math.round((i % cols) * wide + r.int(-9, 9)), Math.round(Math.floor(i / cols) * (rows === 3 ? 32 : 58) + r.int(-7, 7))]), names = r.shuffle([...'ABCDEFGHI'.slice(0, n)])
  return Object.fromEntries(at.map((p, i): [string, At] => [names[i], p]).sort((a, b) => (a[0] < b[0] ? -1 : 1)))
}
/** Every line that could be drawn, thinned so that none cross and none runs close by a place it doesn't join. */
export function open(r: R, at: Record<string, At>): string[] {
  const names = Object.keys(at), out: string[] = []
  const all = names.flatMap((a, i) => names.slice(i + 1).map((b) => a + b)), size = (e: string) => Math.hypot(at[e[0]][0] - at[e[1]][0], at[e[0]][1] - at[e[1]][1])
  for (const e of r.shuffle(all).sort((x, y) => Math.floor(size(x) / 40) - Math.floor(size(y) / 40))) {
    const [a, b] = [at[e[0]], at[e[1]]]
    if (names.some((n) => !e.includes(n) && off(a, b, at[n]) < 17) || out.some((f) => crosses(a, b, at[f[0]], at[f[1]]))) continue
    out.push(e)
  }
  return out
}
export const ends = (lines: readonly string[], n: string): number => lines.filter((e) => e.includes(n)).length
/** Whether every place can be reached from every other. */
export function joined(names: readonly string[], lines: readonly string[]): boolean {
  const seen = new Set([names[0]])
  for (let grew = true; grew;) { grew = false; for (const e of lines) if (seen.has(e[0]) !== seen.has(e[1])) { seen.add(e[0]).add(e[1]); grew = true } }
  return seen.size === names.length
}
export const net = (at: Record<string, At>, lines: readonly (readonly [string, (number | string)?, true?])[]): Net => ({ kind: 'net', at, lines: lines.map(([on, t, bold]) => (bold ? [on, t === undefined ? '' : String(t), true] : t === undefined ? [on] : [on, String(t)])) })
/** Whether every label in a picture has room. */
export const roomy = (d: Net): boolean => picture(d).crowded.length === 0
export { until }
