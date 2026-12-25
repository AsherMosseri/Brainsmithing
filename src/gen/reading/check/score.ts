// How hard a passage is to read, worked out here: Flesch-Kincaid's grade, from
// the length of its sentences and of its words, and how many of its words are
// rare. Tests run it to keep each passage in the band it's filed under; the app
// doesn't ship it.
//
// What was checked and what wasn't (docs/reading.md): the syllable counter was
// compared with a pronouncing dictionary. "Rare" means rare in the app's own
// writing, not in English at large, and the bands' edges are set by eye.

/** Words the rules below get wrong and that passages use a lot. */
const ODD: Readonly<Record<string, number>> = {
  every: 2, everything: 3, everyone: 3, everybody: 4, mr: 2, mrs: 2, anyone: 3, evening: 2, evenings: 2, something: 2, sometimes: 2, somewhere: 2, someone: 2, somebody: 3, idea: 3, ideas: 3, area: 3, areas: 3, business: 2,
  scientist: 3, scientists: 3, science: 2, quiet: 2, poem: 2, poetry: 3, create: 2, created: 3, theory: 3, museum: 3, usual: 3, usually: 4, actual: 3, actually: 4, colleague: 2, whole: 1, naked: 2, hundred: 2, hundreds: 2,
}
/** A word's syllables: its groups of vowels, less the ones that aren't said, and more where two side by side are. */
export function syllables(word: string): number {
  const w = word.toLowerCase().replace(/’(s|d|ll|re|ve|t|m)$/, '').replace(/[^a-z]/g, '')
  if (ODD[w] !== undefined) return ODD[w]
  let n = (w.match(/[aeiouy]+/g) ?? []).length
  // The e that isn't said: "make", "makes", "jumped", "careful", "statement"; but "table", "boxes" and "wanted" keep theirs.
  if (/([^aeiouy]|[aeiou]u|[aeiou]y)e$/.test(w) && !/[^aeiouy]le$/.test(w)) n--
  else if (/[^aeiouycgsxz]es$/.test(w) && !/([sc]h|[^aeiouy]l)es$/.test(w)) n--
  else if (/[^aeiouytd]ed$/.test(w) && !/[^aeiouyl]led$/.test(w)) n--
  else if (/[^aeiouy]e(ful|ment|ments|ly|less|ness)$/.test(w) && !/[^aeiouy]le(ment|ments|ness)$/.test(w)) n--
  // Said apart: "being", "radio", "quiet", "poet", "violin", "earlier", "carrying", "-ism".
  if (/[aeiouy]ing/.test(w)) n++
  if (/(^|[^tcsg])ia(?!ge)|io(?!u|n(s|al|ed|ing|ary)?$)|[dnrlv]ious|iet|iest$|[^tc]ier$|eo(?!us|p|n$)|oe[mt]|ua(?!r[dt]|l$)|[^qg]ui[nt]?i|uous|creat/.test(w)) n++
  if (/[st]hms?$|sms?$/.test(w)) n++
  if (/[^aeiouyr]n’t$/i.test(word) && !/^mustn/i.test(word)) n++
  return Math.max(1, n)
}

const tokens = (s: string) => s.match(/[A-Za-z][A-Za-z’-]*[A-Za-z]|[A-Za-z]/g) ?? []
/** Sentences end at . ? or !, not at the point in "St." or an initial. */
export const sentences = (s: string): string[] => s.replace(/\*/g, '').replace(/\b(Mr|Mrs|Ms|Dr|St|T|K|E|J|a\.m|p\.m)\./g, '$1').split(/(?<=[.?!][”’]?)\s+(?=[“‘A-Z0-9])/).filter((x) => /[a-z]/i.test(x))

export function grade(text: string): number {
  const words = tokens(text).flatMap((w) => w.split('-')).filter(Boolean)
  const heard = words.reduce((n, w) => n + syllables(w), 0)
  return 0.39 * (words.length / sentences(text).length) + 11.8 * (heard / words.length) - 15.59
}

/** A word cut back to what it shares with its other forms, roughly. */
const stem = (w: string) => w.toLowerCase().replace(/’.*$/, '').replace(/(ing|ings|ed|er|ers|est|ly|es|s|e|y)$/, '')
/** How many of the app's pieces of writing each word is in. */
export function common(pieces: readonly string[]): ReadonlyMap<string, number> {
  const seen = new Map<string, number>()
  for (const p of pieces) for (const w of new Set(tokens(p).flatMap((x) => x.split('-')).map(stem))) seen.set(w, (seen.get(w) ?? 0) + 1)
  return seen
}
/** Fewer pieces of the app's writing than this have a rare word in them. */
export const RARE_UNDER = 5
/** The share of a text's words that are rare, leaving out names. */
export function rarity(text: string, seen: ReadonlyMap<string, number>): number {
  const words = sentences(text).flatMap((x) => tokens(x).filter((w, i) => i === 0 || /^[a-z]/.test(w))).flatMap((x) => x.split('-')).filter((w) => w.length > 2)
  return words.filter((w) => (seen.get(stem(w)) ?? 0) < RARE_UNDER).length / words.length
}

/** Grade, moved up or down by its rare words: 12% rare changes nothing, and each ten points more adds a grade. */
export const readingScore = (text: string, seen: ReadonlyMap<string, number>): number => grade(text) + (rarity(text, seen) - 0.12) * 10

/** The scores a passage of each band may have. They overlap: the score sees only sentences and words, and a passage is filed by its ideas and questions too. */
export const BAND_SCORES = { 1: [0, 6.2], 2: [4.4, 7.5], 3: [4.9, 14] } as const
/** Forms the score reads as easier than they are, since people in them talk or a table does the telling: only the upper edge holds for them. */
export const TALKED: readonly string[] = ['story', 'letter', 'pair', 'data']
