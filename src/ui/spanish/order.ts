// What a screen reader hears as words are put in order, by a press or by a key.

/** What changed between two orders of these words: the sentence so far, or the word that went back. */
export function toldOf(words: readonly string[], was: readonly number[], now: readonly number[]): { es: string; back: boolean } | null {
  const gone = was.filter((i) => !now.includes(i))
  if (gone.length) return { es: gone.map((i) => words[i]).join(' '), back: true }
  return now.length ? { es: now.map((i) => words[i]).join(' '), back: false } : null
}
