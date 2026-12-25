// What the rest of the app knows of the plain subjects, Money to Physics, without
// fetching their lessons: small data only, since it's in the main file.

export interface Plain { screen: 'money' | 'thinking' | 'computers' | 'biology' | 'chemistry' | 'physics'; name: string; prefix: string }
export const PLAIN: readonly Plain[] = [
  { screen: 'money', name: 'Money', prefix: 'mo.' },
  { screen: 'thinking', name: 'Clear thinking', prefix: 'logic.' },
  { screen: 'computers', name: 'How computers work', prefix: 'cs.how.' },
  { screen: 'biology', name: 'Biology', prefix: 'sci.bio.' },
  { screen: 'chemistry', name: 'Chemistry', prefix: 'sci.chem.' },
  { screen: 'physics', name: 'Physics', prefix: 'sci.phys.' },
]
const of = (id: string) => PLAIN.find((s) => id.startsWith(s.prefix))
export const isPlain = (id: string): boolean => of(id) !== undefined
/** Names that don't read right from their ids alone. */
const READ: Readonly<Record<string, string>> = { 'sci.bio.dna': 'DNA', 'sci.bio.x-linked': 'genes on the X' }
/** A name for the few places outside the page that list a skill: "Money: sales tax". */
export const titlePlain = (id: string): string | undefined => { const s = of(id); return s && `${s.name}: ${READ[id] ?? id.slice(s.prefix.length).replace(/-/g, ' ')}` }

/** Bump a skill's version when its questions change after it has shipped. Anything not listed is at 1. */
const VERSIONS: Readonly<Record<string, number>> = {}
export const plainVersion = (id: string): number => VERSIONS[id] ?? 1
