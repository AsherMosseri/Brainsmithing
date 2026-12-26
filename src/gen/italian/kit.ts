// How a lesson of Italian is written. In these files Italian stands between
// « and », which is easier to read and to type than a backtick inside a
// template. Here it becomes the backticks the plain lessons use. A typed answer
// gets its other fair spellings too: with no accent, with the accent leaning the
// other way, and with a space where the apostrophe is.

import { oneOff, plainWord } from '../plain/judge.ts'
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
/** The line with a gap in it, if there's one: its words before and after. */
function gapOf(d: Draft): readonly [string, string] | null {
  const all = [d.ask, ...(d.scene?.text ?? []), ...(d.scene?.rows ?? []).flat()].flatMap((t) => [...t.matchAll(/`([^`]*)`/g)].map((m) => m[1].split('___'))).filter((x) => x.length === 2)
  return all.length === 1 ? [all[0][0].trim(), all[0][1].replace(/[.?!]+$/, '').trim()] : null
}
/** The gap filled in and typed with the word before it, the word after it, or the whole line: "ho mangiato", "dell’acqua". Those are right answers too. */
function filled(gap: readonly [string, string] | null, w: string): string[] {
  if (!gap) return []
  const [before, after] = gap, join = (x: string, y: string) => (x === '' || y === '' || x.endsWith('’') ? x + y : `${x} ${y}`), last = before.split(' ').at(-1)!, next = after.split(' ')[0]
  return [join(last, w), join(w, next), join(join(last, w), next), join(join(before, w), after)].filter((x) => x !== w)
}
function typed(d: Draft): Draft {
  // A wrong word a letter away from the right one would pass for a slip of spelling once it's in its line, so it's listed there too.
  const gap = gapOf(d), base = d.words ?? [], near = (d.slips ?? []).flatMap(([x, why]) => [[x, why] as const, ...(base.some((w) => oneOff(plainWord(String(x)), plainWord(w))) ? filled(gap, String(x)).map((y) => [y, why] as const) : [])])
  const words = [...new Set([...base, ...base.flatMap((w) => filled(gap, w))].flatMap(ways))], right = new Set(words.map(plainWord)), had = new Set<string>()
  const slips = near.flatMap(([x, why]) => ways(String(x)).filter((y) => !right.has(plainWord(y)) && !had.has(plainWord(y)) && had.add(plainWord(y))).map((y) => [y, why] as const))
  return { ...d, words, slips }
}

/** A thing by its name, and with the right “the” or “a” in front, which some people type. Feminine if it ends in a, à or -zione, unless it's said. */
export function named(w: string, fem = /a$|à$|zione$/.test(w)): string[] {
  const vowel = /^[aeiou]/.test(w), lo = /^(s[^aeiou]|z|gn|ps)/.test(w)
  return [w, vowel ? `l’${w}` : `${fem ? 'la' : lo ? 'lo' : 'il'} ${w}`, fem ? (vowel ? `un’${w}` : `una ${w}`) : `${lo ? 'uno' : 'un'} ${w}`]
}
/** A time as someone may type it: "4:05", "04:05", "4 05", with am or pm, and on a clock that goes to 24 if `both`. */
export function timed(t: string, halves: readonly ('am' | 'pm')[] = ['am', 'pm'], both = false): string[] {
  const [h, m] = t.split(':'), bare = [t, `${h} ${m}`, ...(h.length < 2 ? [`0${t}`, `0${h} ${m}`] : [])]
  const later = both ? [`${(Number(h) + 12) % 24}:${m}`].flatMap((x) => [x, x.replace(':', ' '), x.padStart(5, '0')]) : []
  return [...new Set([...bare, ...bare.slice(0, 2).flatMap((x) => halves.flatMap((a) => [`${x} ${a}`, `${x}${a}`])), ...later])]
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
