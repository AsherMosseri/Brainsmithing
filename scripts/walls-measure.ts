// What makes a page a wall, in numbers. Kept apart from walls.ts so that a test can use it.

/** `before`: the words before the first thing to press or answer, on a page that has one. `folded`: what's behind a fold. `source`: a text to read or work on, whose words count and whose paragraphs are its own. */
export interface Page { kind: string; name: string; paras: string[]; before?: number; folded?: string[]; source?: string[] }
export const words = (s: string): number => (s.match(/[\p{L}\p{N}$][^\s]*/gu) ?? []).length

/** The limits a paragraph is held to. */
export const PARAGRAPH = 45, SENTENCES = 3
/** Past this a sentence is counted as long. */
export const LONG = 20

/** Its sentences. A stop between backticks is part of the code, and one in "U.S." or "a.m." ends nothing. */
export const sentencesOf = (x: string): string[] => x.replace(/`[^`]*`/g, (c) => c.replace(/[.?!:]/g, '·')).split(/(?<=[.?!][”’)]?)(?<!\b(?:[A-Z]|Mr|Mrs|Ms|Dr|St|Jr|vs|a\.m|p\.m|e\.g|i\.e)\.)\s+(?=[“‘(`¿¡]?[\p{Lu}\p{N}$`])/u).filter((s) => words(s) > 0)

export interface Measured { kind: string; name: string; before?: number; total: number; folded: number; para: number; sentence: number; long: number; longest: string; all: string[]; past: string[] }
export function measure(p: Page): Measured {
  const each = [...p.paras, ...(p.folded ?? [])], by = each.map(words), at = by.indexOf(Math.max(0, ...by)), all = each.flatMap(sentencesOf).map(words)
  return {
    kind: p.kind, name: p.name, ...(p.before !== undefined ? { before: p.before } : {}), total: [...p.paras, ...(p.source ?? [])].reduce((n, x) => n + words(x), 0), folded: (p.folded ?? []).reduce((n, x) => n + words(x), 0),
    para: Math.max(0, ...by), sentence: Math.max(0, ...all), long: all.filter((n) => n > LONG).length, longest: each[at] ?? '', all: each, past: each.filter((x) => words(x) > PARAGRAPH || sentencesOf(x).length > SENTENCES),
  }
}
export const over = (p: Measured): boolean => p.past.length > 0
/** Worst first: by the words before anything can be done, then by the longest paragraph and the long sentences. A page with nothing to press goes by its words. */
export const sortWorst = (ps: readonly Measured[]): Measured[] => { const w = (p: Measured) => (p.before ?? p.total) + p.para + p.long * 10; return [...ps].sort((a, b) => w(b) - w(a)) }
