// Which of a page's words are in another language, so that a screen reader says
// them as that language. The kit knows none of it: Italian and Spanish reading
// each hand their page one of these, and every other page has none.

import { createContext, useContext } from 'react'
import type { Problem } from '../../gen/plain/problem.ts'

export type Lang = 'es' | 'it'
export interface Tongue {
  /** What's between the backticks at `i` of a text split at each of them. Nothing where it can't be told. */
  marked: (parts: readonly string[], i: number) => Lang | undefined
  /** A cell of a scene's rows that's all in one language, marks or none. */
  cell: (rows: readonly (readonly string[])[], row: number, at: number) => Lang | undefined
  /** What's asked, the choices and the answer to type, where each is all in one language. */
  whole: (p: Problem) => { ask?: Lang; options?: Lang; typed?: Lang }
}
export const Tongues = createContext<Tongue | null>(null)
export const useTongue = (): Tongue | null => useContext(Tongues)
