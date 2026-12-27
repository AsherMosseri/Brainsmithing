// What a talk with a made-up alliance partner is made of, and how one is walked.
// A talk is a graph of beats: at each, three or four lines to pick from, each
// with the partner's own answer to it and the beat it leads to. What a line
// settles is written on that line, so what's said at the end can only be what
// was agreed on the way.
//
// Nobody in these is real, and the numbers are the made-up teams' own. A number
// that belongs to the game comes from the dated config (biobuzz.ts).

/** What a talk can settle: what the robots can really do, the trouble this talk is about, autonomous, the middle, the end, and what to do when something breaks. */
export const TOPICS = ['can', 'own', 'auto', 'mid', 'end', 'broke'] as const
export type Topic = (typeof TOPICS)[number]
/** The parts of a plan, in match order: what saying it back has in it. */
export const PLAN = ['auto', 'mid', 'end', 'broke'] as const
export type Part = (typeof PLAN)[number]
/** For the end page, and for a part of the plan how you'd say it to them. */
export type Settled = string | readonly [note: string, said: string]
export type Sets = { readonly [T in Topic]?: Settled }

export interface Line {
  say: string
  /** What they answer. For the line that says the plan back, their answer when nothing is missing. */
  back: string
  to: string
  sets?: Sets
  /** Their answer instead, when the talk's own trouble has come out already. */
  known?: string
  /** Says the plan back: what was settled follows it, in its own words. */
  recap?: true
}
/** Where a talk is over. */
export const BYE = 'bye'

export interface Talk {
  id: string
  name: string
  /** Who they are in a few words, for the list. */
  who: string
  scene: string
  /** The first thing they say. */
  start: string
  /** The numbers said in it, which are these teams' own. */
  own: readonly string[]
  /** `open` comes first. */
  beats: Readonly<Record<string, readonly Line[]>>
  /** Saying the plan back shows a hole in it: what they ask, and what you could say. */
  gaps: Readonly<Record<'auto' | 'end' | 'broke', readonly [asks: string, ...lines: Line[]]>>
  /** What's said of each thing that wasn't settled, and a line to try for it. The one to try is the first that's missing, in this order. */
  open: { readonly [T in Topic | 'back']?: readonly [left: string, next: string] }
  /** A line to try when nothing was left open. */
  more: string
}

/** What the learner's own team can do, the same in every talk. */
export const YOURS = 'Your robot tips the hive about three times a match and nearly always parks. In auto it tips once, then parks.'

export const l = (say: string, back: string, to: string, sets?: Sets, known?: string): Line => ({ say, back, to, ...(sets && { sets }), ...(known && { known }) })
/** A line that ends the talk. */
export const g = (say: string, back: string, sets?: Sets): Line => l(say, back, BYE, sets)
/** The line that says the plan back. */
export const r = (say: string, back: string): Line => ({ say, back, to: BYE, recap: true })

export interface Turn { you: string; they: string }
export interface Walk {
  at: string
  turns: readonly Turn[]
  got: Sets
  /** The plan was said back, and what that turned up. */
  recap?: 'whole' | 'gap'
}

export const begin = (): Walk => ({ at: 'open', turns: [], got: {} })
export const isOver = (w: Walk): boolean => w.at === BYE

const GAP = 'gap.'
const beatAt = (t: Talk, at: string): readonly Line[] => (at.startsWith(GAP) ? t.gaps[at.slice(GAP.length) as keyof Talk['gaps']].slice(1) as Line[] : t.beats[at])
const saidOf = (x: Settled | undefined): string | null => (Array.isArray(x) ? (x as readonly string[])[1] : null)
export const noteOf = (x: Settled): string => (typeof x === 'string' ? x : x[0])

/** The lines on offer now. There's no saying back a plan with nothing in it. */
export function linesAt(t: Talk, w: Walk): readonly Line[] {
  if (isOver(w)) return []
  return beatAt(t, w.at).filter((x) => !x.recap || PLAN.some((p) => w.got[p]))
}

/** What you say when you pick a line, in full. */
export const spoken = (x: Line, w: Walk): string => (x.recap ? [x.say, ...PLAN.flatMap((p) => saidOf(w.got[p]) ?? [])].join(' ') : x.say)

export function say(t: Talk, w: Walk, x: Line): Walk {
  const you = spoken(x, w)
  if (x.recap) {
    const gap = (['auto', 'end', 'broke'] as const).find((p) => !w.got[p])
    return { ...w, at: gap ? GAP + gap : BYE, turns: [...w.turns, { you, they: gap ? t.gaps[gap][0] : x.back }], recap: gap ? 'gap' : 'whole' }
  }
  return { ...w, at: x.to, turns: [...w.turns, { you, they: x.known && w.got.own ? x.known : x.back }], got: { ...w.got, ...x.sets } }
}

export interface Ending { settled: string[]; left: string[]; next: string }
/** How it stands once the talk is over. */
export function ending(t: Talk, w: Walk): Ending {
  const back = w.recap === 'whole' ? `You said the plan back, and ${t.name} agreed.` : w.recap === 'gap' ? 'You said the plan back, and that turned up something you’d both missed.' : null
  const missing = (Object.keys(t.open) as (Topic | 'back')[]).filter((k) => (k === 'back' ? !back : !w.got[k]))
  const order = [...TOPICS, 'back'] as const
  return {
    settled: [...TOPICS.flatMap((k) => (w.got[k] ? noteOf(w.got[k]) : [])), ...(back ? [back] : [])],
    left: order.filter((k) => missing.includes(k)).map((k) => t.open[k]![0]),
    next: missing.length ? t.open[missing[0]]![1] : t.more,
  }
}
