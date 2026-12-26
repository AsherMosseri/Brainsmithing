// What the rest of the app knows of the plain subjects, Money and the rest, without
// fetching their lessons: small data only, since it's in the main file.

export interface Plain { screen: 'money' | 'thinking' | 'computers' | 'biology' | 'chemistry' | 'physics' | 'business' | 'skills' | 'speaking'; name: string; prefix: string }
export const PLAIN: readonly Plain[] = [
  { screen: 'money', name: 'Money', prefix: 'mo.' },
  { screen: 'thinking', name: 'Clear thinking', prefix: 'logic.' },
  { screen: 'computers', name: 'How computers work', prefix: 'cs.how.' },
  { screen: 'biology', name: 'Biology', prefix: 'sci.bio.' },
  { screen: 'chemistry', name: 'Chemistry', prefix: 'sci.chem.' },
  { screen: 'physics', name: 'Physics', prefix: 'sci.phys.' },
  { screen: 'business', name: 'Business', prefix: 'biz.' },
  { screen: 'skills', name: 'Everyday skills', prefix: 'life.do.' },
  { screen: 'speaking', name: 'Speaking and people', prefix: 'life.say.' },
]
const of = (id: string) => PLAIN.find((s) => id.startsWith(s.prefix))
export const isPlain = (id: string): boolean => of(id) !== undefined
/** Names that don't read right from their ids alone. */
const READ: Readonly<Record<string, string>> = { 'sci.bio.dna': 'DNA', 'sci.bio.x-linked': 'genes on the X', 'biz.past': 'asking what they did', 'biz.word': 'keeping your word', 'life.do.call': 'calling 911', 'life.do.cpr': 'CPR', 'life.do.food-safe': 'food safety', 'life.do.stroke-seizure': 'stroke and seizure', 'life.say.ends': 'opening and ending', 'life.say.no': 'saying no' }
/** A name for the few places outside the page that list a skill: "Money: sales tax". */
export const titlePlain = (id: string): string | undefined => { const s = of(id); return s && `${s.name}: ${READ[id] ?? id.slice(s.prefix.length).replace(/-/g, ' ')}` }

/** Bump a skill's version when its questions change after it has shipped. Anything not listed is at 1. */
const VERSIONS: Readonly<Record<string, number>> = {}
export const plainVersion = (id: string): number => VERSIONS[id] ?? 1
