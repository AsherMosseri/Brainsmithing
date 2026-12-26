// What the rest of the app knows of Spanish by ear and Italian by ear without
// fetching their lessons: small data only, since it's in the main file.

export interface Ear { screen: 'spanish-by-ear' | 'italian-by-ear'; name: string; prefix: string }
// Not under es. or it.: Italian's own page takes everything that starts with it.
export const EARS: readonly Ear[] = [
  { screen: 'spanish-by-ear', name: 'Spanish by ear', prefix: 'hear.es.' },
  { screen: 'italian-by-ear', name: 'Italian by ear', prefix: 'hear.it.' },
]
export const isEar = (id: string): boolean => id.startsWith('hear.')
/** A name for the few places outside the page that list a skill: "Spanish by ear: prices". */
export function titleEar(id: string): string | undefined {
  const e = EARS.find((x) => id.startsWith(x.prefix))
  return e && `${e.name}: ${id.slice(e.prefix.length).replace(/-/g, ' ')}`
}

/** Bump a skill's version when its questions change after it has shipped. Anything not listed is at 1. */
const VERSIONS: Readonly<Record<string, number>> = {}
export const earVersion = (id: string): number => VERSIONS[id] ?? 1
