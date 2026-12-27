// What the word bank is made of. A word is a handful of lines, read once when
// the bank loads; the first character of each line after the first says what it
// holds. docs/words.md has the rules for writing one.
//
//   mitigate|v|MIT-uh-gayt|to make something harmful or unpleasant less severe
//   <mit:soft + ig:make + -ate:verb ending      its parts, in order, where they help
//   >From a Latin word for …                    or where it comes from, in a sentence
//   +mitigate the damage, mitigate the risk     words it goes with
//   ~A note on tone, or on a near neighbor
//   =lessen, reduce, ease                       near in meaning: never a wrong choice beside it
//   .A sentence that shows it {mitigated} here  two of them
//   ?A sentence with a {gap}|three,wrong,words  four of them; the wrong words take the gap's form
//   #lessen|celebrate,repeat,measure            closest in meaning, then three that aren't
//   @Another [meaning] of it|right|wrong;wrong;wrong
//
// A part's lines: spect|root|spect, spic|look, see|Latin specere, then
//   *inspect:look into closely;…                its family
//   ?In [retrospect], we …|looking back;a;b;c   an unfamiliar word, from its parts and the sentence
//   !The {inspection} found …|inspect,…         the right form of the word

export type Pos = 'v' | 'n' | 'adj'
/** A sentence with its word taken out: what's before the gap, the form that was there, what's after. */
export interface Gap { before: string; form: string; after: string }
export interface Cloze extends Gap { wrong: string[] }
export interface Sense { text: string; word: string; right: string; wrong: string[] }
export interface Word {
  id: string
  word: string
  pos: Pos
  /** A noun with no plural ("candor"). */
  mass?: true
  say: string
  means: string
  parts: { piece: string; means: string }[]
  origin?: string
  partners: string[]
  note?: string
  near: string[]
  examples: Gap[]
  clozes: Cloze[]
  closest: { right: string; wrong: string[] }
  senses: Sense[]
}
export type PartKind = 'prefix' | 'root' | 'suffix'
export interface Part {
  id: string
  kind: PartKind
  /** As it's written in words: "in-, im-, il-, ir-". */
  shown: string
  means: string
  from: string
  note?: string
  family: { word: string; means: string }[]
  infer: Sense[]
  forms: Cloze[]
}

export const VOCAB = 'vo'
export const wordId = (word: string) => `${VOCAB}.${word}`
export const partId = (key: string) => `${VOCAB}.p.${key}`

const list = (s: string, by: RegExp | string = ', ') => s.split(by).map((x) => x.trim()).filter(Boolean)
const gap = (s: string): Gap => {
  const m = /^(.*)\{(.+?)\}(.*)$/s.exec(s)
  if (!m) throw new Error(`no {gap} in: ${s}`)
  return { before: m[1], form: m[2], after: m[3] }
}
const sense = (s: string): Sense => {
  const [text, ...rest] = s.split('|'), [right, ...wrong] = rest.join(';').split(';'), word = /\[(.+?)\]/.exec(text)?.[1]
  if (!word) throw new Error(`no [word] in: ${s}`)
  return { text: text.replace(/[[\]]/g, ''), word, right, wrong }
}
const cloze = (s: string): Cloze => { const [text, wrong] = s.split('|'); return { ...gap(text), wrong: list(wrong, ',') } }
const entries = (file: string): string[][] => file.trim().split(/\n{2,}/).map((e) => e.split('\n'))

export const readWords = (file: string): Word[] => entries(file).map(([head, ...lines]) => {
  const [word, pos, say, means] = head.split('|')
  const w: Word = { id: wordId(word), word, pos: pos === 'nm' ? 'n' : pos as Pos, ...(pos === 'nm' ? { mass: true as const } : {}), say, means, parts: [], partners: [], near: [], examples: [], clozes: [], closest: { right: '', wrong: [] }, senses: [] }
  for (const line of lines) {
    const rest = line.slice(1)
    switch (line[0]) {
      case '<': w.parts = rest.split(' + ').map((x) => { const i = x.indexOf(':'); return { piece: x.slice(0, i), means: x.slice(i + 1) } }); break
      case '>': w.origin = rest; break
      case '+': w.partners = list(rest); break
      case '~': w.note = rest; break
      case '=': w.near = list(rest); break
      case '.': w.examples.push(gap(rest)); break
      case '?': w.clozes.push(cloze(rest)); break
      case '#': { const [right, wrong] = rest.split('|'); w.closest = { right, wrong: list(wrong, ',') }; break }
      case '@': w.senses.push(sense(rest)); break
      default: throw new Error(`${word}: ${line}`)
    }
  }
  return w
})

export const readParts = (file: string): Part[] => entries(file).map(([head, ...lines]) => {
  const [key, kind, shown, means, from] = head.split('|')
  const p: Part = { id: partId(key), kind: kind as PartKind, shown, means, from, family: [], infer: [], forms: [] }
  for (const line of lines) {
    const rest = line.slice(1)
    switch (line[0]) {
      case '*': p.family = rest.split(';').map((x) => { const i = x.indexOf(':'); return { word: x.slice(0, i), means: x.slice(i + 1) } }); break
      case '~': p.note = rest; break
      case '?': p.infer.push(sense(rest)); break
      case '!': p.forms.push(cloze(rest)); break
      default: throw new Error(`${key}: ${line}`)
    }
  }
  return p
})

// ---------- the forms of a word ----------

export type Form = 'base' | 's' | 'ed' | 'ing'
const PAST: Readonly<Record<string, string>> = { withstand: 'withstood', uphold: 'upheld', forbid: 'forbade' }
const PLURAL: Readonly<Record<string, string>> = { criterion: 'criteria', hypothesis: 'hypotheses', epoch: 'epochs' }
/** Verbs that double their last letter: the stress is on it. */
const DOUBLES = new Set(['infer', 'compel', 'deter', 'defer', 'dispel', 'repel', 'omit', 'concur', 'stem', 'forbid'])

export function inflect(word: string, form: Form): string {
  const y = /[^aeiou]y$/.test(word), es = /(s|x|z|ch|sh)$/.test(word)
  switch (form) {
    case 'base': return word
    case 's': return PLURAL[word] ?? (y ? `${word.slice(0, -1)}ies` : es ? `${word}es` : `${word}s`)
    case 'ed': return PAST[word] ?? (word.endsWith('e') ? `${word}d` : y ? `${word.slice(0, -1)}ied` : DOUBLES.has(word) ? `${word}${word.at(-1)}ed` : `${word}ed`)
    case 'ing': return word.endsWith('ie') ? `${word.slice(0, -2)}ying` : word.endsWith('e') && !/(ee|oe|ye)$/.test(word) ? `${word.slice(0, -1)}ing` : DOUBLES.has(word) ? `${word}${word.at(-1)}ing` : `${word}ing`
  }
}
const FORMS: Readonly<Record<Pos, readonly Form[]>> = { v: ['base', 's', 'ed', 'ing'], n: ['base', 's'], adj: ['base'] }
/** Every form of a word, its own first. */
export const formsOf = (word: string, pos: Pos, mass = false): string[] => (mass ? [word] : FORMS[pos].map((f) => inflect(word, f)))
/** Which form of a word this is. */
export function formIs(word: string, pos: Pos, text: string): Form {
  const f = FORMS[pos].find((x) => inflect(word, x) === text.toLowerCase())
  if (!f) throw new Error(`${text} isn't a form of ${word}`)
  return f
}
