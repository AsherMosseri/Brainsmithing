// How the longer reads and the letters to answer are written, and what they
// turn into. docs/cartas.md has the rest.
//
// A longer read:
//   @ key|level|kind|lesson|its title, in Spanish|what it is, in English
//   ~ Where you'd meet it, in English.
//   # a heading
//   - something on a list        1. a step or a rule
//   > who|what they write        & what an interviewer asks
//   % something written on it by hand
//   ^ who signs it               and a plain line is a paragraph
//   ? a question
//   * the line of the text that answers it, copied exactly
//   + the right choice ~ why     - a wrong one ~ why not
//
// A letter to answer:
//   @ key|level|email, message or note|tú, usted or ustedes|its title, in English
//   ~ What's so on your side, in English.
//   a plain line is a paragraph of it, and ^ its close|and who signs it
//   ! something the answer has to do
//   & why it's that "you"
//   ? something to look for in one's own answer
//   = a paragraph of an answer
//   " a phrase of that answer :: why it's worth keeping
//
// {word=meaning} is a harder word, which tells its meaning when it's pressed.
// Spanish inside English stands between backticks.

export type Level = 1 | 2 | 3
export const LEVELS: readonly Level[] = [1, 2, 3]
export type ReadKind = 'sign' | 'notice' | 'recipe' | 'messages' | 'label' | 'review' | 'news' | 'match' | 'instructions' | 'interview' | 'story' | 'column' | 'notes'
export type Channel = 'email' | 'message' | 'note'
export type You = 'tú' | 'usted' | 'ustedes'

/** Some of a line. `means` is there on a word that can tell what it means. */
export interface Ink { text: string; means?: string }
export interface Part {
  as: 'head' | 'p' | 'item' | 'step' | 'say' | 'ask' | 'hand' | 'sign'
  /** Who writes or says it, and when. */
  who?: string
  ink: readonly Ink[]
}
export interface Choice { text: string; ok: boolean; why: string }
export interface Question {
  ask: string
  /** What the question and its choices are in. The reasons are always English. */
  lang: 'en' | 'es'
  /** The line that answers it, as it stands in the text. */
  line: string
  choices: readonly Choice[]
}
export interface Read {
  /** "cartas.lee.gato". It's in people's logs, so it never changes. */
  id: string
  level: Level
  kind: ReadKind
  /** The lesson of the Spanish page that it can't do without. */
  lesson: string
  title: string
  about: string
  from: string
  parts: readonly Part[]
  questions: readonly Question[]
}
export interface Phrase { es: string; why: string }
export interface Letter {
  /** "cartas.escribe.gato", the name it's kept and logged under. It never changes. */
  id: string
  level: Level
  by: Channel
  you: You
  title: string
  /** What's so on the learner's side, so there's something to say. */
  scene: string
  parts: readonly Part[]
  todo: readonly string[]
  /** Why it's that "you". */
  why: string
  checks: readonly string[]
  model: readonly Part[]
  phrases: readonly Phrase[]
}

export const READ = 'cartas.lee.', WRITE = 'cartas.escribe.'
/** Whether a name in the log is one of these. */
export const isCarta = (id: string): boolean => id.startsWith('cartas.')

export const inkOf = (s: string): Ink[] => s.split(/(\{[^}]+\})/).filter(Boolean).map((x) => { const m = /^\{([^=}]+)=([^}]+)\}$/.exec(x); return m ? { text: m[1], means: m[2] } : { text: x } })
export const textOf = (p: Pick<Part, 'ink'>): string => p.ink.map((x) => x.text).join('')
/** Everything in it, a part to a line. */
export const plainOf = (parts: readonly Part[]): string => parts.map(textOf).join('\n')
export const wordsIn = (s: string): number => s.match(/[\p{L}\p{N}]+(?:[.:,]\d+)*/gu)?.length ?? 0

/** A line's ink with one stretch of it marked. A word that tells its meaning stays whole. */
export function marked(ink: readonly Ink[], line: string | undefined): (Ink & { on: boolean })[] {
  const all = ink.map((x) => x.text).join(''), from = line ? all.indexOf(line) : -1, to = from < 0 ? -1 : from + line!.length
  let at = 0
  return ink.flatMap((x) => {
    const start = at, end = at += x.text.length
    if (from < 0 || end <= from || start >= to) return [{ ...x, on: false }]
    if (x.means || (start >= from && end <= to)) return [{ ...x, on: true }]
    const cut = [start, Math.max(start, from), Math.min(end, to), end]
    return cut.slice(1).map((e, i) => ({ text: x.text.slice(cut[i] - start, e - start), on: i === 1 })).filter((y) => y.text)
  })
}

const cells = (s: string, n: number, line: string): string[] => { const c = s.split('|').map((x) => x.trim()); if (c.length !== n) throw new Error(`${n} cells: ${line}`); return c }
const levelOf = (s: string): Level => { const n = Number(s); if (n !== 1 && n !== 2 && n !== 3) throw new Error(`a level: ${s}`); return n }
const choiceOf = (s: string, ok: boolean): Choice => { const i = s.indexOf(' ~ '); if (i < 0) throw new Error(`a reason: ${s}`); return { text: s.slice(0, i), ok, why: s.slice(i + 3) } }
/** English has these, and Spanish hasn't. */
const ENGLISH = /\b(?:the|what|why|where|does|is|of)\b/i
const lines = (src: string): string[] => src.split('\n').map((l) => l.trim()).filter(Boolean)
const part = (as: Part['as'], s: string, who?: string): Part => ({ as, ...(who ? { who } : {}), ink: inkOf(s) })

type Mutable<T> = { -readonly [K in keyof T]: T[K] extends readonly (infer U)[] ? Mutable<U>[] : T[K] }
export function readReads(src: string): Read[] {
  const out: Mutable<Read>[] = []
  for (const l of lines(src)) {
    const rest = l.slice(2), x = out.at(-1), q = x?.questions.at(-1), step = /^\d+\. (.+)$/.exec(l)
    if (l.startsWith('@ ')) { const [key, level, kind, lesson, title, about] = cells(rest, 6, l); out.push({ id: READ + key, level: levelOf(level), kind: kind as ReadKind, lesson, title, about, from: '', parts: [], questions: [] }); continue }
    if (!x) throw new Error(`before any text: ${l}`)
    if (l.startsWith('? ')) { x.questions.push({ ask: rest, lang: ENGLISH.test(rest.replace(/`[^`]*`/g, '')) ? 'en' : 'es', line: '', choices: [] }); continue }
    if (q) {
      if (l.startsWith('* ')) q.line = rest
      else if (l.startsWith('+ ') || l.startsWith('- ')) q.choices.push(choiceOf(rest, l[0] === '+'))
      else throw new Error(`in a question: ${l}`)
      continue
    }
    if (l.startsWith('~ ')) x.from = rest
    else if (l.startsWith('# ')) x.parts.push(part('head', rest) as Mutable<Part>)
    else if (l.startsWith('- ')) x.parts.push(part('item', rest) as Mutable<Part>)
    else if (step) x.parts.push(part('step', step[1]) as Mutable<Part>)
    else if (l.startsWith('> ')) { const [who, says] = cells(rest, 2, l); x.parts.push(part('say', says, who) as Mutable<Part>) }
    else if (l.startsWith('& ')) x.parts.push(part('ask', rest) as Mutable<Part>)
    else if (l.startsWith('% ')) x.parts.push(part('hand', rest) as Mutable<Part>)
    else if (l.startsWith('^ ')) x.parts.push(part('sign', rest) as Mutable<Part>)
    else x.parts.push(part('p', l) as Mutable<Part>)
  }
  return out as Read[]
}
export function readLetters(src: string): Letter[] {
  const out: Mutable<Letter>[] = []
  for (const l of lines(src)) {
    const rest = l.slice(2), x = out.at(-1)
    if (l.startsWith('@ ')) { const [key, level, by, you, title] = cells(rest, 5, l); out.push({ id: WRITE + key, level: levelOf(level), by: by as Channel, you: you as You, title, scene: '', parts: [], todo: [], why: '', checks: [], model: [], phrases: [] }); continue }
    if (!x) throw new Error(`before any letter: ${l}`)
    if (l.startsWith('~ ')) x.scene = rest
    else if (l.startsWith('^ ')) for (const s of cells(rest, 2, l)) { if (s) x.parts.push(part('sign', s) as Mutable<Part>) }
    else if (l.startsWith('! ')) x.todo.push(rest)
    else if (l.startsWith('& ')) x.why = rest
    else if (l.startsWith('? ')) x.checks.push(rest)
    else if (l.startsWith('= ')) x.model.push(part('p', rest) as Mutable<Part>)
    else if (l.startsWith('" ')) { const i = rest.indexOf(' :: '); if (i < 0) throw new Error(`a phrase and why: ${l}`); x.phrases.push({ es: rest.slice(0, i), why: rest.slice(i + 4) }) }
    else x.parts.push(part('p', l) as Mutable<Part>)
  }
  return out as Letter[]
}
