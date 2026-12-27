// A task for "Out loud": something to say, about how long, one idea to try, and
// three questions a listener could answer yes to. Nothing here is ever scored.

/** The lengths asked for, in seconds. They're a guide: nothing cuts a take off at one, and nothing says a take was too long. */
export const LENGTHS = [15, 30, 45, 60, 90, 120] as const
export type Secs = (typeof LENGTHS)[number]

/** One time through. A task that's said more than once has a name and a line for each. */
export interface Turn { secs: Secs; name?: string; ask?: string }

/** Something to say it from. `lines` are facts in no special order; `text` is read aloud as it stands. */
export interface Show { title: string; kind: 'lines' | 'text'; of: readonly string[] }

export interface SayTask {
  /** "say.last-bus". It's in the log once it's done, so it never changes. */
  id: string
  title: string
  ask: readonly string[]
  show?: Show
  /** Questions to be handed one of, unseen until it's asked for. */
  deal?: readonly string[]
  turns: readonly [Turn, ...Turn[]]
  /** One idea, in one sentence, and the lesson of Speaking and people it leans on. */
  tip: string
  lesson: Lesson
  /** What someone listening would get: a yes is a tick. */
  checks: readonly [string, string, string]
}
/** The lessons of Speaking and people that a tip leans on, by the end of their ids ("life.say.point"), as that page calls them. A test says when one is off. */
export const LESSONS = {
  point: 'The point first', 'one-idea': 'One idea a sentence', newcomer: 'Explaining to someone new', exact: 'Saying exactly what you mean', story: 'A story with a turn', ends: 'Opening and ending a talk',
  pace: 'Pace, and a pause for “um”', slides: 'Slides that help', questions: 'Questions, and “I don’t know”', 'small-talk': 'Small talk, and joining in', 'ask-help': 'Asking for help', 'more-time': 'More time, or another look',
  no: 'Saying no', disagree: 'Disagreeing without a fight', criticism: 'Giving criticism, and taking it', sorry: 'Apologizing', readers: 'One message, three readers', kind: 'Kind, small and specific', mistakes: 'What a mistake can teach you',
} as const
export type Lesson = keyof typeof LESSONS

export interface SayUnit {
  title: string
  /** What went well, asked before anything else. */
  well: string
  tasks: readonly SayTask[]
}

const MINUTES: Partial<Record<Secs, string>> = { 60: 'a minute', 90: 'a minute and a half', 120: 'two minutes' }
/** "45 seconds", "a minute and a half". */
export const lengthOf = (secs: Secs): string => MINUTES[secs] ?? `${secs} seconds`
/** What a list says about how long: "About a minute", "Twice, about 45 seconds each", "60 seconds, then 45, then 30". */
export function timesOf(t: SayTask): string {
  const all = t.turns.map((x) => x.secs)
  if (all.length === 1) return `About ${lengthOf(all[0])}`
  if (new Set(all).size === 1) return `${all.length === 2 ? 'Twice' : `${all.length} times`}, about ${lengthOf(all[0])} each`
  return `${all[0]} seconds, then ${all.slice(1).join(', then ')}`
}
