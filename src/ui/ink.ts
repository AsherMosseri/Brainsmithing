import type { Passage } from '../gen/reading/kit.ts'

export interface Ink { text: string; as?: 'word' | 'line' }
type Span = { at: number; to: number; as: 'word' | 'line' }

/** A whole word or phrase, whatever its capitals: "content", not the start of "contents". */
export function findWordIn(text: string, word: string): number {
  const low = text.toLowerCase(), w = word.toLowerCase(), letter = (c: string | undefined) => c !== undefined && /[a-z]/i.test(c)
  for (let at = low.indexOf(w); at >= 0; at = low.indexOf(w, at + 1)) if (!letter(low[at - 1]) && !letter(low[at + w.length])) return at
  return -1
}

/**
 * Each part of a passage in pieces, some of them marked: the first place it has
 * the word a question asks about, and the line that shows an answer. In a
 * question about a word the line usually holds it, so the word is looked for
 * where the line is; and then the line's mark takes its place.
 */
export function inkOf(p: Passage, { word, line, near }: { word?: string; line?: string; near?: string }): Ink[][] {
  const texts = p.parts.map((x) => (x.kind === 'text' ? x.text : '')), lineIn = line ? texts.findIndex((t) => t.includes(line)) : -1
  const by = near ? texts.findIndex((t) => t.includes(near)) : -1
  const wordIn = !word || lineIn >= 0 ? -1 : by >= 0 && findWordIn(texts[by], word) >= 0 ? by : texts.findIndex((t) => findWordIn(t, word) >= 0)
  return texts.map((t, i) => {
    let span: Span | null = null
    if (i === lineIn) { const at = t.indexOf(line!); span = { at, to: at + line!.length, as: 'line' } }
    else if (i === wordIn) {
      const from = i === by ? t.indexOf(near!) : -1, inside = from >= 0 ? findWordIn(near!, word!) : -1, at = inside >= 0 ? from + inside : findWordIn(t, word!)
      span = { at, to: at + word!.length, as: 'word' }
    }
    if (!span) return [{ text: t }]
    const s = span
    return [{ text: t.slice(0, s.at) }, { text: t.slice(s.at, s.to), as: s.as }, { text: t.slice(s.to) }].filter((x) => x.text)
  })
}
