import { readPassages, type Passage } from '../kit.ts'

/** The passages of these files, within each length and band in an order that keeps two of one form apart where it can: the form with the most left goes next, unless it has just been. */
export function shelve(files: readonly string[]): Passage[] {
  const levels = new Map<string, Passage[]>()
  for (const p of files.flatMap(readPassages)) { const k = `${p.size}${p.band}`; levels.set(k, [...(levels.get(k) ?? []), p]) }
  return [...levels.values()].flatMap((level) => {
    const left = [...level], out: Passage[] = []
    while (left.length) {
      const count = (f: string) => left.filter((p) => p.form === f).length, last = out.at(-1)?.form, before = out.at(-2)?.form
      const rank = (p: Passage) => (p.form === last ? 2 : p.form === before ? 1 : 0)
      const next = left.reduce((a, b) => (rank(b) < rank(a) || (rank(b) === rank(a) && count(b.form) > count(a.form)) ? b : a))
      out.push(...left.splice(left.indexOf(next), 1))
    }
    return out
  })
}
