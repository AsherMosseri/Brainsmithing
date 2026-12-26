// Questions out of a skill's bank, and what's said about an answer.

import { wordsOf } from '../../diagram/say.ts'
import { rng } from '../../engine/rng.ts'
import { KINDS, type Draft, type Kind, type Num, type Option, type Scene, type Skill, type Unit } from './kit.ts'

export interface Problem {
  skill: string
  kind: Kind
  seed: number
  /** Which maker made it: "week". */
  maker: string
  scene: Scene
  ask: string
  /** The choices as they're shown, or the steps as they lie before they're put in order. */
  options: readonly Option[]
  /** For steps: each one's right place. */
  places: readonly number[]
  words: readonly string[]
  num: Num | null
  slips: readonly (readonly [number | string, string])[]
  why: string
  then?: string
  look?: string
}
/** What's typed, what's picked (for steps, in the order they were), and how sure. */
export interface Answer { typed: string; picks: number[]; sure?: number }

/** How sure someone can say they are, in percent. */
export const SURE: readonly number[] = [50, 60, 70, 80, 90, 99]
export const TYPED: readonly Kind[] = ['word', 'number']

export const kindsOf = (s: Skill): Kind[] => KINDS.filter((k) => s.bank[k])

export function makeProblem(s: Skill, kind: Kind, seed: number): Problem {
  const all = s.bank[kind]!, [maker, make] = all[seed % all.length], r = rng(`${s.id}:${kind}:${seed}`), d: Draft = make(r)
  const steps = d.steps ?? [], lie = mixed(steps.length, r.shuffle)
  const options: readonly Option[] = kind === 'sure' ? [{ text: 'True', right: d.truth === true }, { text: 'False', right: d.truth !== true }]
    : kind === 'order' ? lie.map((i) => ({ text: steps[i], right: true }))
      // Lines to read stay as they are, and so do choices that are all numbers: those go up.
      : kind === 'wrong' ? d.options! : inOrder(d.options ?? []) ?? r.shuffle(d.options ?? [])
  return {
    skill: s.id, kind, seed, maker, scene: d.scene ?? {}, ask: d.ask, options, places: kind === 'order' ? lie : [], words: d.words ?? [], num: d.num ?? null, slips: slipsOf(d), why: d.why,
    ...(d.then ? { then: d.then } : {}), ...(d.look ? { look: d.look } : {}),
  }
}
/** As someone would type them. With some numbers a wrong way comes out right, or two come out alike, and then only the first can be answered. */
function slipsOf({ num: n, slips = [] }: Draft): readonly (readonly [number | string, string])[] {
  const had: (number | string)[] = n ? [n.value] : [], same = (x: number | string, y: number | string) => (n ? Math.abs(Number(x) - Number(y)) < 10 ** -n.places / 2 : x === y)
  return slips.map(([x, why]) => [typeof x === 'number' ? Number(x.toFixed(Math.max(2, n?.places ?? 0))) : x, why] as const).filter(([x]) => !had.some((y) => same(x, y)) && had.push(x))
}
/** Never already in order. */
function mixed(n: number, shuffle: (xs: number[]) => number[]): number[] {
  const all = Array.from({ length: n }, (_, i) => i)
  for (let i = 0; n > 1 && i < 20; i++) { const x = shuffle(all); if (x.some((v, at) => v !== at)) return x }
  return n > 1 ? all.reverse() : all
}
function inOrder(options: readonly Option[]): readonly Option[] | null {
  const value = (o: Option) => Number(o.text.replace(/^about /i, '').replace(/[$,%]/g, '')), all = options.map(value)
  return options.length > 1 && all.every(Number.isFinite) ? [...options].sort((a, b) => value(a) - value(b)) : null
}

export const blank = (): Answer => ({ typed: '', picks: [] })
export const rightPicks = (p: Problem): number[] => (p.kind === 'order' ? p.places.map((_, at) => p.places.indexOf(at)) : p.options.flatMap((o, i) => (o.right ? [i] : [])))
/** One that's right. */
export const keyAnswer = (p: Problem): Answer => ({ typed: p.num ? typedNum(p.num) : p.words[0] ?? '', picks: TYPED.includes(p.kind) ? [] : rightPicks(p), ...(p.kind === 'sure' ? { sure: 90 } : {}) })
const typedNum = (n: Num): string => n.value.toFixed(n.places)

/** The number with its sign or unit, as it's shown: "$12.50", "40%", "3 hours". */
export function numText(n: Num, value = n.value, places = n.places): string {
  const v = Math.abs(value).toLocaleString('en-US', { minimumFractionDigits: places, maximumFractionDigits: places }), sign = value < 0 ? '−' : ''
  return n.unit === '$' ? `${sign}$${v}` : n.unit === '%' ? `${sign}${v}%` : `${sign}${v}${n.unit ? ` ${value === 1 ? one(n.unit) : n.unit}` : ''}`
}
const one = (unit: string): string => unit.replace(/(?<=x|ch|sh|ss)es$|(?<=[a-z]{2})s$/, '')
/** Everything a question goes by, for the log and a report: its situation, its rows, its code, what its chart or its map says, and what's asked. Where it's long, what's asked stays whole. */
export function promptText(p: Problem, most = 400): string {
  const { text = [], rows = [], code = [], chart, atlas } = p.scene
  const about = [...text, ...(atlas ? [atlas.said] : []), ...rows.map((r) => r.filter(Boolean).join(': ')), ...code, ...(chart ? [wordsOf({ diagram: chart })] : [])].join(' / '), room = most - p.ask.length - 3
  if (!about) return p.ask.slice(0, most)
  return `${about.length > room ? `${about.slice(0, room - 1).trimEnd()}…` : about} / ${p.ask}`.slice(0, most)
}
/** The answer in words, for the log and the key. */
export function keyText(p: Problem): string {
  if (p.num) return numText(p.num)
  if (p.words.length) return p.words[0]
  return rightPicks(p).map((i) => p.options[i].text).join(p.kind === 'order' ? ' → ' : '; ')
}
/** What was answered, for the log. How sure goes with it only once it was checked: "Show me" isn't an answer. */
export const respText = (p: Problem, a: Answer, checked: boolean): string => (TYPED.includes(p.kind) ? a.typed.trim() : `${a.picks.map((i) => p.options[i]?.text ?? '').join(p.kind === 'order' ? ' → ' : '; ')}${p.kind === 'sure' && checked && a.sure !== undefined ? `, ${a.sure}%` : ''}`)

export const fits = (p: Problem, a: Answer): boolean =>
  typeof a.typed === 'string' && Array.isArray(a.picks) && a.picks.every((i) => i in p.options) && new Set(a.picks).size === a.picks.length && (a.sure === undefined || SURE.includes(a.sure))
export const ready = (p: Problem, a: Answer): boolean =>
  (TYPED.includes(p.kind) ? /[\p{L}\p{N}]/u.test(a.typed) : p.kind === 'order' ? a.picks.length === p.options.length : a.picks.length > 0 && (p.kind !== 'sure' || a.sure !== undefined))

/** Every skill of a page, and questions from it. */
export function bankOf(units: readonly Unit[]) {
  const skills = units.flatMap((u) => u.skills), byId = new Map(skills.map((s) => [s.id, s]))
  return { units, skills, skillOf: (id: string): Skill | undefined => byId.get(id), problem: (id: string, kind: Kind, seed: number): Problem => makeProblem(byId.get(id)!, kind, seed) }
}
export type Bank = ReturnType<typeof bankOf>
