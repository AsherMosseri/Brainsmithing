// What a reading passage is made of. A bank file is plain text:
//
//   @ burrs|s1|history|What the dog brought home     key, length and band, form, title
//   A paragraph.
//                                                    a blank line between paragraphs
//   % In reply                                       a heading: the second of two texts
//   | Month | Rain                                   a table's rows, the first its heads
//   ? infer|Why did …?                               a kind of question, and the question
//   ? word:crude|As used here, “crude” …             the word it asks about, to be marked
//   = the right choice
//   > Why it's right, in a sentence that points to the line.
//   * the line itself, word for word
//   - a wrong choice ~half: Why it's wrong.
//
// *Stars* make italics. Where each true passage was checked is in
// data/reading/sources.json, which the app doesn't ship. docs/reading.md has
// the rules for writing one.

/** Short, medium, long and extra long. */
export type Size = 's' | 'm' | 'l' | 'x'
export type Band = 1 | 2 | 3
export const KINDS = ['central', 'detail', 'infer', 'evidence', 'word', 'structure', 'compare', 'data'] as const
export type Kind = (typeof KINDS)[number]
export const FORMS = ['explain', 'history', 'how', 'works', 'nature', 'profile', 'argument', 'letter', 'story', 'pair', 'data'] as const
export type Form = (typeof FORMS)[number]
/** What makes a wrong choice wrong: too broad, a detail and not the point, not in the text, the text turned around, half right, another sense of the word, or a line about something else. */
export const FAULTS = ['broad', 'detail', 'absent', 'reversed', 'half', 'sense', 'line'] as const
export type Fault = (typeof FAULTS)[number]

export type Part =
  | { kind: 'text'; text: string; /** Its number, counting paragraphs only. */ n: number }
  | { kind: 'head'; text: string }
  | { kind: 'table'; rows: string[][] }
export interface Wrong { text: string; fault: Fault; why: string }
export interface Question { kind: Kind; /** The word or phrase asked about, as it stands in the passage. */ word?: string; ask: string; right: string; why: string; evidence: string; wrong: Wrong[] }
export interface Passage { id: string; size: Size; band: Band; form: Form; title: string; parts: Part[]; questions: Question[] }

/** "rg.m2.anning": its length and band are in its name, so a day can be planned from the log alone. */
export const passageId = (level: string, key: string) => `rg.${level}.${key}`

const oneOf = <T extends string>(all: readonly T[], x: string, where: string): T => {
  if (!(all as readonly string[]).includes(x)) throw new Error(`${where}: no such thing as “${x}”`)
  return x as T
}

function readPart(lines: string[], n: () => number): Part {
  if (lines[0].startsWith('% ')) return { kind: 'head', text: lines[0].slice(2) }
  if (lines[0].startsWith('| ')) return { kind: 'table', rows: lines.map((l) => l.slice(2).split('|').map((c) => c.trim())) }
  return { kind: 'text', text: lines.join(' '), n: n() }
}

function readQuestion(lines: string[], where: string): Question {
  const [head, ...rest] = lines, at = head.indexOf('|'), [kind, word] = head.slice(2, at).split(':')
  const only = (mark: string) => {
    const found = rest.filter((l) => l.startsWith(mark))
    if (found.length !== 1) throw new Error(`${where}: ${found.length} lines with “${mark}” in “${head}”`)
    return found[0].slice(2)
  }
  const wrong = rest.filter((l) => l.startsWith('- ')).map((l): Wrong => {
    const m = /^- (.+) ~(\w+): (.+)$/.exec(l)
    if (!m) throw new Error(`${where}: not a wrong choice: ${l}`)
    return { text: m[1], fault: oneOf(FAULTS, m[2], where), why: m[3] }
  })
  if (rest.length !== wrong.length + 3) throw new Error(`${where}: a line too many in “${head}”`)
  return { kind: oneOf(KINDS, kind, where), ...(word ? { word } : {}), ask: head.slice(at + 1), right: only('= '), why: only('> '), evidence: only('* '), wrong }
}

export function readPassages(file: string): Passage[] {
  return file.trim().split(/^@ /m).slice(1).map((entry) => {
    const [head, ...lines] = entry.trim().split('\n'), [key, level, form, title] = head.split('|')
    const from = lines.findIndex((l) => l.startsWith('? '))
    if (!/^[smlx][123]$/.test(level) || !title || from < 0) throw new Error(`not a passage: ${head}`)
    let n = 0
    // A heading and a table each stand alone, with or without blank lines around them.
    const body = lines.slice(0, from).join('\n').replace(/^(% .+)$/gm, '\n$1\n').split(/\n{2,}/).map((x) => x.trim()).filter(Boolean)
    const asked = lines.slice(from).join('\n').split(/^(?=\? )/m).map((x) => x.trim().split('\n'))
    return {
      id: passageId(level, key), size: level[0] as Size, band: Number(level[1]) as Band, form: oneOf(FORMS, form, key), title,
      parts: body.map((x) => readPart(x.split('\n'), () => ++n)), questions: asked.map((x) => readQuestion(x, key)),
    }
  })
}

/** A passage's words as they read: its paragraphs, headings and tables in order. */
export const proseOf = (p: Passage): string => p.parts.flatMap((x) => (x.kind === 'text' ? [x.text] : [])).join('\n')
export const wordCount = (s: string): number => (s.match(/[A-Za-z0-9][A-Za-z0-9’'.,:%-]*/g) ?? []).length
