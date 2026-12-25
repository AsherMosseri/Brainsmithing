// What the rest of the app knows of Money, Clear thinking and How computers work
// without fetching their lessons: small data only, since it's in the main file.

export interface Plain { screen: 'money' | 'thinking' | 'computers'; name: string; prefix: string }
export const PLAIN: readonly Plain[] = [
  { screen: 'money', name: 'Money', prefix: 'mo.' },
  { screen: 'thinking', name: 'Clear thinking', prefix: 'logic.' },
  { screen: 'computers', name: 'How computers work', prefix: 'cs.how.' },
]
const of = (id: string) => PLAIN.find((s) => id.startsWith(s.prefix))
export const isPlain = (id: string): boolean => of(id) !== undefined
/** A name for the few places outside the page that list a skill: "Money: sales tax". */
export const titlePlain = (id: string): string | undefined => { const s = of(id); return s && `${s.name}: ${id.slice(s.prefix.length).replace(/-/g, ' ')}` }

/** Bump a skill's version when its questions change after it has shipped. Anything not listed is at 1. */
const VERSIONS: Readonly<Record<string, number>> = {}
export const plainVersion = (id: string): number => VERSIONS[id] ?? 1
