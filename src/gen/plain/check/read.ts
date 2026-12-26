// What a checker of a made question gets: only what's printed. Test code: the
// app never imports it. A checker shares nothing with the maker it checks, and
// works the answer out another way.

import { wordsOf } from '../../../diagram/say.ts'
import type { Atlas } from '../kit.ts'
import type { Problem } from '../problem.ts'

export interface Printed {
  /** The situation and the question, and what a chart says, as one text. */
  all: string
  rows: readonly (readonly string[])[]
  code: readonly string[]
  /** The map or the flags, by their codes, which is all that's drawn. */
  atlas?: Atlas
  options: readonly string[]
  /** Every number in the situation, the question, or both. */
  nums: number[]
  /** The numbers in the row that starts so. */
  row: (starts: string) => number[]
}
/** "$1,234.50", "7%", "22¢": the numbers in a text, minus signs kept. */
export const numbersIn = (s: string): number[] => [...s.matchAll(/(−)?\$?(\d{1,3}(?:,\d{3})+(?:\.\d+)?|\d+(?:\.\d+)?)/g)].map((m) => Number(m[2].replace(/,/g, '')) * (m[1] ? -1 : 1))
export function printed(p: Problem): Printed {
  const text = [...(p.scene.text ?? []), ...(p.scene.atlas ? [p.scene.atlas.said] : []), ...(p.scene.rows ?? []).map((r) => r.join(' ')), ...(p.scene.code ?? []), ...(p.scene.chart ? [wordsOf({ diagram: p.scene.chart })] : []), p.ask].join('\n')
  const rows = p.scene.rows ?? []
  return { all: text, rows, code: p.scene.code ?? [], ...(p.scene.atlas ? { atlas: p.scene.atlas } : {}), options: p.options.map((o) => o.text), nums: numbersIn(text), row: (starts) => { const r = rows.find((x) => x[0].startsWith(starts)); if (!r) throw new Error(`no row ${starts}`); return numbersIn(r.slice(1).join(' ')) } }
}
/** By "mo.pay/shift": the number, the word, or the text of what's right (several for "all"). */
export type Checkers = Readonly<Record<string, (q: Printed) => number | string | readonly string[]>>

/** Whole cents, so nothing here depends on how a computer keeps a decimal. */
export const toCents = (n: number): number => Math.round(n * 100)
/** a × b ÷ c in whole numbers, halves up. */
export function mulDiv(a: number, b: number, c: number): number { const n = BigInt(a) * BigInt(b), d = BigInt(c); return Number((2n * n + d) / (2n * d)) }
