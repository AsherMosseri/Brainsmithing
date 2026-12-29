// /widget-trivia.json: every trivia question, for the widget's Next button. The
// app's own bank, whole, in one mixed order. /widget.json keeps its day's
// question, and only the short ones (docs/widget.md).

import { rng } from '../engine/rng.ts'
import { makeFact, type Fact } from '../gen/trivia/trivia.ts'

export interface TriviaQuestion { id: string; prompt: string; choices: string[]; answer: number; why: string }
export interface TriviaFile { v: 1; subject: 'Trivia'; url: string; questions: TriviaQuestion[] }

/** The longest each part can be, in characters: what the widget has been tried with. */
export const TRIVIA_ROOM = { prompt: 130, choice: 36, why: 160 } as const
/** Under 250 KB, counted in bytes. The widget keeps 40 questions of it at a time. */
export const TRIVIA_BYTES = 250_000

export function makeTrivia(facts: readonly Fact[], url: string): TriviaFile {
  const questions = rng('widget:trivia').shuffle(facts).map((f) => {
    const { options, text } = makeFact(f.id, 0).answer
    return { id: f.id, prompt: f.ask, choices: options.map((o) => o.text), answer: options.findIndex((o) => o.text === text), why: f.why }
  })
  return { v: 1, subject: 'Trivia', url, questions }
}

/** What's wrong with the file, in words; nothing when it's fit to write. */
export function triviaFaults(t: TriviaFile): string[] {
  const out: string[] = []
  const text = (where: string, s: string, most: number) => { if (!s.trim() || s.length > most) out.push(`${where} is ${s.length} characters, not 1 to ${most}`) }
  if (!t.questions.length) out.push('there are no questions')
  if (new Set(t.questions.map((q) => q.id)).size !== t.questions.length) out.push('a question comes twice')
  for (const q of t.questions) {
    text(`${q.id}: the question`, q.prompt, TRIVIA_ROOM.prompt)
    text(`${q.id}: the reason`, q.why, TRIVIA_ROOM.why)
    for (const c of q.choices) text(`${q.id}: a choice`, c, TRIVIA_ROOM.choice)
    if (q.choices.length < 2 || new Set(q.choices).size !== q.choices.length) out.push(`${q.id}: not two or more different choices`)
    if (q.choices[q.answer] === undefined) out.push(`${q.id}: no choice is the answer`)
  }
  return out
}

/** The file's text. Throws, and so fails the build, when anything is missing or too long. */
export function triviaToJson(t: TriviaFile): string {
  const faults = triviaFaults(t), json = JSON.stringify(t), bytes = new TextEncoder().encode(json).length
  if (bytes > TRIVIA_BYTES) faults.push(`it’s ${bytes} bytes, over ${TRIVIA_BYTES}`)
  if (faults.length) throw new Error(`widget-trivia.json: ${faults.join('; ')}`)
  return json
}
