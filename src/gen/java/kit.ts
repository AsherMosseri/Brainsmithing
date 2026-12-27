// How a Java problem is written, and how one becomes a program to run.
//
// A maker gives the code with its answer marked: «score * 2» is a place to
// fill in. In a problem to fix, «right¦wrong» shows the wrong version. The
// rest of the program, which hands the code its inputs and prints what came of
// it, stays out of sight. So a problem's answer is never a string to match:
// it's right when the whole program does what the key's program does.
// «several
//  lines» is one place to fill in, with a box that takes line breaks.

import type { Rng } from '../../engine/rng.ts'

/** Fill in a blank, order the lines (one has a blank), write one line, find and fix the bug, say what it prints. */
export type Kind = 'blank' | 'order' | 'write' | 'fix' | 'says'
export const KINDS: readonly Kind[] = ['blank', 'order', 'write', 'fix', 'says']

/** Where the code sits: inside a method, in a class beside other methods, or as classes of its own. */
export type Level = 'body' | 'method' | 'class'

export interface Code {
  level?: Level
  /** What the code is handed, as a method's parameters: "int score, boolean open". */
  given?: string
  /** The values handed over, one list for each time it's run. */
  cases?: readonly string[]
  /** What each case is, in words, where its values alone don't say. */
  says?: readonly string[]
  code: string
  /** Lines before and after the code that aren't shown, where it's part of a class the question describes. */
  inside?: readonly [string, string]
  /** Runs after the code (in a method), or runs it (from outside). */
  run?: string
  /** Another class the code uses. It's shown beside it, and isn't part of the answer. */
  beside?: string
  /** The rest of a bigger program, part by part, each under its name. Shown below the code, and not part of the answer. */
  parts?: readonly { title: string; code: string }[]
  /** Uses the made-up robot. */
  robot?: boolean
}
export interface Draft extends Code {
  ask: string
  /** In a problem to fix: taking the line out altogether can be the answer, so an empty line can be checked. */
  drop?: boolean
  /** Where to look: the last hint. */
  look?: string
  /** What Java said about the code: a compiler's message, or what an error printed. Shown above it. */
  told?: string
  /** Whose words those are, where they aren't Java's own: "What it printed". */
  toldBy?: string
  /** For several lines to write: the way through, a step to a line. It's the first hint, and the lines themselves come after it one at a time. */
  plan?: readonly string[]
  /** Why the answer is so, once it's known. */
  why?: string
  /** The type each of these variables has to have. */
  types?: Readonly<Record<string, string>>
  /** The form the question asked for: signs and words that have to be there (a list of them: any one will do), or can't be, and what's said when that's all that's off. */
  form?: { has?: readonly (string | readonly string[])[]; not?: readonly string[]; say: string }
}
export type Maker = (r: Rng) => Draft

export interface Example extends Code {
  /** What each line does, line by line; "" where there's nothing to say. */
  notes: readonly string[]
}
export interface Skill {
  /** "cs.java.while": it's in the log, so never renamed. */
  id: string
  title: string
  /** One short idea, 80 words at most. */
  idea: string
  /** The idea in a sentence, for the first hint. */
  hint: string
  example: Example
  make: Partial<Record<Kind, readonly Maker[]>>
}
export interface Unit { title: string; skills: readonly Skill[] }

/** Lines that print variables by name, for a program's hidden end: out('best') prints "best = 6". */
export const out = (...names: string[]): string => names.map((n) => `System.out.println("${n.replace(/"/g, '\\"')} = " + ${/^\w+(\(.*\))?$/.test(n) ? n : `(${n})`});`).join('\n')
/** For a line that joins two values, before the lesson on joining text. */
export const ONE_LINE = 'The + " " + puts both on one line, with a space between.'
/** A few whole numbers, all different, in no order. */
export function some(r: Rng, n: number, lo: number, hi: number): number[] {
  const got = new Set<number>()
  while (got.size < n) got.add(r.int(lo, hi))
  return [...got]
}
/** Different cases from one recipe. */
export function cases(r: Rng, n: number, make: (r: Rng, i: number) => string): string[] {
  const got = new Set<string>()
  for (let i = 0, tries = 0; got.size < n && tries < 60; tries++) { const s = make(r, i); if (!got.has(s)) { got.add(s); i++ } }
  return [...got]
}
/** Each number, and the whole ones just under and just over it: where < and <= part ways. */
export const around = (...ns: number[]): string[] => [...new Set(ns.flatMap((n) => [n - 1, n, n + 1]))].map(String)
/** Words one after another: "3, 5 and 9". */
export const listed = (xs: readonly (string | number)[]): string => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}`)
