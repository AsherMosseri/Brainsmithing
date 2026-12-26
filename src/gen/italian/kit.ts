// How a lesson of Italian is written. In these files Italian stands between
// « and », which is easier to read and to type than a backtick inside a
// template. Here it becomes the backticks the plain lessons use. A typed answer
// gets its other fair spellings too: with no accent, with the accent leaning the
// other way, and with a space where the apostrophe is.

import { plainWord } from '../plain/judge.ts'
import { KINDS, skill, type Draft, type Kind, type Maker, type Scene, type Skill, type Written } from '../plain/kit.ts'
import type { Rng } from '../../engine/rng.ts'

const marked = (s: string): string => s.replace(/[«»]/g, '`')
const plain = (s: string): string => s.replace(/[«»`]/g, '')
/** Every text in a question, or in a lesson. */
const each = <T>(x: T, f: (s: string) => string): T => (typeof x === 'string' ? f(x) : Array.isArray(x) ? x.map((y) => each(y, f)) : x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, each(v, f)])) : x) as T

/** The head of a row, and the heads of the columns, are shown as they stand, so they carry no marks. */
function headed<T extends Scene>(s: T): T {
  if (!s.rows) return s
  const heads = s.rows[0].length > 2 || s.rows[0][0] === ''
  return { ...s, rows: s.rows.map((r, i) => r.map((c, n) => (r.length > 1 && (n === 0 || (heads && i === 0)) ? plain(c) : c))) }
}

/** Without its accents: "citta" for "città". */
export const bare = (s: string): string => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '')
const LEAN: Readonly<Record<string, string>> = { è: 'é', é: 'è', à: 'á', ì: 'í', ò: 'ó', ù: 'ú' }
/** The ways one answer may be typed. An accent left out is right: the reason always shows the word with it. */
export function ways(w: string): string[] {
  const all = [w, bare(w), w.replace(/[èéàìòù]/g, (c) => LEAN[c]), w.normalize('NFD')]
  return [...new Set(all.flatMap((x) => [x, x.replace(/’/g, '’ '), x.replace(/’/g, ' ')]))]
}
function typed(d: Draft): Draft {
  const words = [...new Set((d.words ?? []).flatMap(ways))], right = new Set(words.map(plainWord)), had = new Set<string>()
  const slips = (d.slips ?? []).flatMap(([x, why]) => ways(String(x)).filter((y) => !right.has(plainWord(y)) && !had.has(plainWord(y)) && had.add(plainWord(y))).map((y) => [y, why] as const))
  return { ...d, words, slips }
}

export function lesson(w: Written): Skill {
  const s = skill(each({ ...w, make: undefined }, marked)), bank: Partial<Record<Kind, Maker[]>> = {}
  const done = (kind: Kind, make: (r: Rng) => Draft) => (r: Rng): Draft => {
    const d = each(make(r), marked), scene = d.scene && headed(d.scene), out = scene ? { ...d, scene } : d
    return kind === 'word' ? typed(out) : out
  }
  for (const kind of KINDS) {
    const all = [...(w.make?.[kind] ?? []), ...(s.bank[kind] ?? [])]
    if (all.length) bank[kind] = all.map(([name, make]) => [name, done(kind, make)] as const)
  }
  return { ...s, bank, example: { ...s.example, scene: headed(s.example.scene) } }
}

/** A question whose answer is typed in words. `near` are the other forms someone might type, with what's said to each. The right one drops out of them. */
export const say = (name: string, make: (r: Rng) => { scene?: Scene; ask: string; words: readonly string[]; near?: readonly (readonly [string, string])[]; why: string; look?: string }): Maker => [name, (r) => {
  const { near = [], ...d } = make(r)
  return { ...d, slips: near }
}]

/** «a», «b» and «c». */
export const listed = (xs: readonly string[]): string => { const all = xs.map((x) => `«${x}»`); return all.length < 2 ? all.join('') : `${all.slice(0, -1).join(', ')} and ${all.at(-1)}` }
