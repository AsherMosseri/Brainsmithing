// What a mixed set is made of: ten questions of one half of the test, each from
// somewhere the app has already or made here, and each belonging to a lesson of
// the SAT page. The shares are the test's own, as its makers publish them
// (data/lessons/sat.json, "specs").

import type { Diagram } from '../../../diagram/types.ts'
import type { Rng } from '../../../engine/rng.ts'
import { frac, type Frac } from '../../frac.ts'
import { good, opt, type Option } from '../../plain/kit.ts'

export type Half = 'words' | 'math'
export const HALVES: readonly Half[] = ['words', 'math']
/** The four parts of each half, in our own words, in the order the reading half has them. */
export type Area = 'craft' | 'ideas' | 'rules' | 'shape' | 'algebra' | 'advanced' | 'data' | 'figures'
/** How many of a hundred questions each part has on the test. */
export const SHARE: Readonly<Record<Half, readonly (readonly [Area, number])[]>> = {
  words: [['craft', 28], ['ideas', 26], ['rules', 26], ['shape', 20]],
  math: [['algebra', 35], ['advanced', 35], ['data', 15], ['figures', 15]],
}
export const TEN = 10
/** The test's own pace for ten questions, to the nearest minute: 54 in 64 minutes, and 44 in 70. */
export const PACE: Readonly<Record<Half, number>> = { words: 12, math: 16 }

/** 1 is a fair start, 3 is where it's hard. */
export type Level = 1 | 2 | 3

/** A number to type, as a whole one, a decimal or a fraction. The unit is said beside the box. */
export interface Typed { value: Frac; unit: string; slips: readonly (readonly [Frac, string])[] }

/** What's on the screen, and what's said once the set is over. */
export interface Body {
  /** A text, a paragraph each. One that starts with "% " is a heading. */
  text?: readonly string[]
  rows?: readonly (readonly string[])[]
  code?: readonly string[]
  chart?: Diagram
  ask: string
  options?: readonly Option[]
  typed?: Typed
  /** A line each. */
  why: readonly string[]
  /** The way there, one thing to a line, where that takes more than a few. */
  steps?: readonly string[]
  /** What it's called where the same question can come up again: a written one, or one sentence of many. */
  mark?: string
  /** Its algebra is between backticks, and drawn. */
  drawn?: true
}
/** One question that can be asked, whatever its numbers. */
export interface Item {
  /** "les.sat.words.frog". It's in what's kept on the device, so it's never given to another. */
  from: string
  /** The SAT lesson it belongs to. */
  lesson: string
  area: Area
  level: Level
  /** Answered by typing. */
  types: boolean
  /** Written, so it's the same whatever the seed. */
  same: boolean
  v: number
  /** Never two of these in one set: the questions on one text. */
  of?: string
  /** From the lesson itself: someone who has done it has seen it. */
  met?: true
  /** The hardest of level 3: it turns on an idea. A set has more of these a step up. */
  deep?: true
  /** The hardest of those: letters all the way through, or two ideas to join. They come last. */
  top?: true
  make: (seed: number) => Body
}
export interface Question extends Body {
  from: string
  seed: number
  lesson: string
  area: Area
  level: Level
  deep?: true
  top?: true
  /** Its name in the log: "sat.set.new.van@1". */
  gen: string
  text: readonly string[]
  options: readonly Option[]
}
export const askItem = (x: Item, seed: number): Question => {
  const b = x.make(seed)
  return { ...b, text: b.text ?? [], options: b.options ?? [], from: x.from, seed, lesson: x.lesson, area: x.area, level: x.level, ...(x.deep ? { deep: true as const } : {}), ...(x.top ? { top: true as const } : {}), gen: `sat.set.${b.mark ?? x.from}@${x.v}` }
}

// ---------- small helps for the makers ----------

export type Slip = readonly [Frac | number, string]
const F = (x: Frac | number): Frac => (typeof x === 'number' ? frac(x) : x)
const same = (a: Frac, b: Frac) => a.p === b.p && a.q === b.q
/** Without any that's right after all, or that's there twice. */
export function apart(right: Frac | number, slips: readonly Slip[]): (readonly [Frac, string])[] {
  const had = [F(right)]
  return slips.map(([x, why]) => [F(x), why] as const).filter(([x]) => !had.some((y) => same(x, y)) && had.push(x))
}
export const typed = (value: Frac | number, slips: readonly Slip[], unit = ''): Typed => ({ value: F(value), unit, slips: apart(value, slips) })
/** The right one and three wrong ones, the first three that aren't doubles. Null where there aren't three. */
export function fourOf(right: string, wrong: readonly (readonly [string, string])[]): Option[] | null {
  const rest = wrong.filter(([t], i) => t !== right && wrong.findIndex(([u]) => u === t) === i)
  return rest.length < 3 ? null : [good(right), ...rest.slice(0, 3).map(([t, why]) => opt(t, why))]
}
/** Numbers go up, and anything else is mixed. */
export function laid(options: readonly Option[], r: Rng): Option[] {
  const value = (o: Option) => { const m = /^(−?)\$?([\d,]*\.?\d+)(?:\/(\d+))?[%°]?$/.exec(o.text); return m ? (m[1] ? -1 : 1) * Number(m[2].replace(/,/g, '')) / Number(m[3] ?? 1) : NaN }
  return options.every((o) => Number.isFinite(value(o))) ? [...options].sort((a, b) => value(a) - value(b)) : r.shuffle(options)
}
