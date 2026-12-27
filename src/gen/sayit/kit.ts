// How the lines of "Say it" are written, and what they turn into. The format is
// the listening lessons' own (gen/listening/kit.ts): a line, its English, and a
// note, "Vivo muy cerca. = I live really close by. # vowel: …". docs/say-it.md
// has the rest.

import type { Lang } from '../listening/tongues.ts'

/** back: say the line again. answer: a question, in your own words. goal: a small errand in two or three turns. */
export type Kind = 'back' | 'answer' | 'goal'
export const KINDS: readonly Kind[] = ['back', 'answer', 'goal']

/** What a note is about. A test holds each word that a note names to what its kind says of the spelling. */
export type Sound =
  | 'roll' | 'tap' | 'vowel' | 'puff' | 'beat' | 'glide' | 'link' | 'h' | 'ny' | 'mute'
  | 'soft' | 'b' | 'j' | 's' | 'y'
  | 'double' | 'hard' | 'ch' | 'sh' | 'ly' | 'kw' | 'z'
export interface Line { say: string; en: string }
/** `note` is one thing to listen for in this very line, a word of the language between backticks. */
export interface Model extends Line { note?: { on: Sound; text: string } }
export interface Turn {
  /** What the other person says, or nothing where the learner speaks first. */
  them: Line | null
  /** What to get said, in English. Empty for saying a line back. */
  ask: string
  /** Words to use, shown when asked for. */
  hint: readonly string[]
  /** Ways to say it, the plainest first. */
  models: readonly [Model, ...Model[]]
  /** What they say back, before anything else happens. Only where the errand needs it to make sense. */
  reply?: Line
}
export interface Item {
  /** "sayit.es.back.vivo". It's in the log once it's been said, so it never changes. */
  id: string
  kind: Kind
  /** The lesson it takes, which is the latest one that anything in it comes from, and that lesson's name. */
  lesson: string
  from: string
  /** A goal's name, and where you are. */
  title: string
  scene: string
  turns: readonly [Turn, ...Turn[]]
}
export interface Bank { lang: Lang; items: readonly Item[]; of: Readonly<Record<Kind, readonly Item[]>> }
export const prefixOf = (lang: Lang): string => `sayit.${lang}.`

const ticks = (s: string) => s.replace(/[‹›]/g, '`')
const cells = (s: string) => s.split(' | ').map((x) => x.trim())
function lineOf(src: string): Model {
  const m = /^(.+?) = (.+?)(?: # ([a-z]+): (.+))?$/.exec(src)
  if (!m) throw new Error(`A line needs its English: ${src}`)
  return { say: m[1], en: m[2], ...(m[3] ? { note: { on: m[3] as Sound, text: ticks(m[4]) } } : {}) }
}
/**
 * One kind of a language's lines.
 * `@ es.g.ordering Ordering food` starts the lines of a lesson.
 * `[key]` starts an item: with a line to say back, with a question, or with a goal's name and where you are.
 * `a` is a way to say it, `>` what the other person says, `?` what to get said, and after bars the words to use.
 * With two `>` in a row, the first answers the turn before it.
 */
export function read(lang: Lang, kind: Kind, src: string): Item[] {
  type Draft = { them: Line | null; ask: string; hint: string[]; models: Model[]; reply?: Line }
  const out: (Omit<Item, 'turns'> & { turns: Draft[] })[] = []
  let lesson = '', from = '', them: Line | null = null
  const turn = (t: Partial<Draft>) => { out.at(-1)!.turns.push({ them: null, ask: '', hint: [], models: [], ...t }) }
  for (const l of src.split('\n').map((x) => x.trim()).filter(Boolean)) {
    const rest = l.slice(2).trim(), key = /^\[([a-z0-9-]+)\] (.+)$/.exec(l)
    if (l.startsWith('@ ')) { const i = rest.indexOf(' '); lesson = rest.slice(0, i); from = rest.slice(i + 1) }
    else if (key) {
      const [title, scene] = kind === 'goal' ? cells(key[2]) : ['', '']
      out.push({ id: `${prefixOf(lang)}${kind}.${key[1]}`, kind, lesson, from, title, scene, turns: [] })
      if (kind === 'back') turn({ models: [lineOf(key[2])] })
      if (kind === 'answer') turn({ them: lineOf(key[2]) })
    } else if (l.startsWith('> ')) { if (them) out.at(-1)!.turns.at(-1)!.reply = them; them = lineOf(rest) }
    else if (l.startsWith('? ')) { const [ask, ...hint] = cells(rest); turn({ them, ask, hint }); them = null }
    else if (l.startsWith('a ')) out.at(-1)!.turns.at(-1)!.models.push(lineOf(rest))
    else throw new Error(`What's this line? ${l}`)
  }
  return out as unknown as Item[]
}
export function bankOf(lang: Lang, src: Readonly<Record<Kind, string>>): Bank {
  const of = { back: read(lang, 'back', src.back), answer: read(lang, 'answer', src.answer), goal: read(lang, 'goal', src.goal) }
  return { lang, items: KINDS.flatMap((k) => of[k]), of }
}
/** Everything a voice says in it, in order. */
export const linesOf = (x: Item): Line[] => x.turns.flatMap((t) => [...(t.them ? [t.them] : []), ...t.models, ...(t.reply ? [t.reply] : [])])
/** The longest thing to say in it, in words. */
export const lengthOf = (x: Item): number => Math.max(...x.turns.map((t) => t.models[0].say.split(/\s+/).length))
/** Whether a note writes a word out by its beats, “peh-LEE-koo-lah,” with the strong one in capitals. */
export const hasCapitals = (m: Model): boolean => /“[^”]*\p{Lu}{2}[^”]*”/u.test(m.note?.text ?? '')
/** The first turn in these that shows one, which is where the capitals are explained: [which item, which turn], or null. */
export function firstCapitals(items: readonly Item[]): readonly [number, number] | null {
  for (const [i, x] of items.entries()) { const t = x.turns.findIndex((y) => y.models.some(hasCapitals)); if (t >= 0) return [i, t] }
  return null
}
