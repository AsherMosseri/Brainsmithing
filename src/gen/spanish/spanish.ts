// What the rest of the app knows of Spanish without fetching its lessons.

export const SPANISH = 'es.g.'
export const isSpanish = (id: string): boolean => id.startsWith(SPANISH)
/** A name for the few places outside the page that list a Spanish skill: "Spanish: two pasts". */
export const titleSpanish = (id: string): string | undefined => (isSpanish(id) ? `Spanish: ${id.slice(SPANISH.length).replace(/-/g, ' ')}` : undefined)

/** Bump a skill's version when its questions change after it has shipped. Anything not listed is at 1. */
const VERSIONS: Readonly<Record<string, number>> = {}
export const spanishVersion = (id: string): number => VERSIONS[id] ?? 1
