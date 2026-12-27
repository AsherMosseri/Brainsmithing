// What a small program is made of (docs/programs.md). Its steps are kept as parts
// of one class, so each step writes down only what it adds or changes, and the
// whole program after any step is put together here.

import type { Check } from '../java/whole.ts'

/** Something to say, and code that shows it. */
export type Shown = readonly [says: string, code: string]
/** The program's pieces by name: "top" is its fields, "main" is what's inside main, a name with + in front is a class of its own below, and any other is a method. */
export type Parts = Readonly<Record<string, string>>

export interface Step {
  title: string
  /** What to add. Code words stand between backticks. */
  add: string
  /** The idea, on something else. */
  like: Shown
  /** The hints, in order: the idea, one run of it looked at closely, and another problem of the same shape. */
  idea: string
  trace: readonly string[]
  other: Shown
  checks: readonly Check[]
  /** One way to write it: the parts that are new or not as they were. */
  code: Parts
  /** Likely mistakes: what stands in the program after this step, and what might be there in its place. For the tests: each has to fail a check. */
  slips: readonly (readonly [from: string, to: string])[]
}
export interface Program {
  id: string
  /** The class's name. */
  name: string
  title: string
  /** What it does when it's done, in a sentence or two. */
  does: string
  /** What the finished one prints. */
  prints: string
  imports?: readonly string[]
  /** What's there before the first step: the lists a program goes through, since nothing can be typed in while it runs. */
  start: Parts
  steps: readonly Step[]
  /** Changes to try once it's done. Nothing checks them. */
  yours: readonly string[]
}
export interface Group { title: string; of: readonly Program[] }

export const J = String.raw
export const call = (call: string, gives: string): Check => ({ call, gives })
export const lines = (...main: string[]): Check => ({ main })
/** The whole program again, with other values where main makes them: what it has to print then, and what it can't. */
export const given = (values: Readonly<Record<string, string>>, about: string, main: readonly string[], never: readonly string[] = []): Check => ({ main, given: values, about, never })
export const runs = (run: string, prints: string, about?: string): Check => ({ run, prints, ...(about ? { about } : {}) })

const indent = (code: string, by: string): string => code.split('\n').map((l) => (l ? by + l : l)).join('\n')
/** The parts after so many steps. */
export const partsAt = (p: Program, steps: number): Parts => Object.assign({}, p.start, ...p.steps.slice(0, steps).map((s) => s.code)) as Parts

/** The whole text of a program after so many steps. */
export function programAt(p: Program, steps: number): string {
  const { top, main = '', ...rest } = partsAt(p, steps), all = Object.entries(rest)
  const inside = [...(top ? [top] : []), ...all.filter(([k]) => k[0] !== '+').map(([, v]) => v), `public static void main(String[] args) {\n${indent(main || '\n', '  ')}\n}`]
  const out = [
    ...(p.imports ? [p.imports.map((x) => `import ${x};`).join('\n')] : []),
    `public class ${p.name} {\n${inside.map((x) => indent(x, '  ')).join('\n\n')}\n}`,
    ...all.filter(([k]) => k[0] === '+').map(([, v]) => v),
  ]
  return `${out.join('\n\n')}\n`
}
/** Only what a step adds or changes, for comparing with. */
export const stepCode = (s: Step): { name: string; code: string }[] => Object.entries(s.code).map(([k, code]) => ({ name: k === 'main' ? 'Inside main' : k === 'top' ? 'At the top of the class' : k[0] === '+' ? `The class ${k.slice(1)}` : k, code }))
/** What the log calls it. */
export const logName = (p: Pick<Program, 'id'>): string => `prog.${p.id}`
