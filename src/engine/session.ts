// The shapes a day's plan is made of. A plan is a list of blocks; each block
// is a list of slots ("a review item for A6"), and the runner turns each slot
// into a concrete item when it's served, so difficulty tracks the latest estimate.

import type { Tier } from '../gen/mental/types.ts'

/** 'check' is one part of math's or English's placement check; 'new' teaches today's new cards, 'recall' asks each one once at the end, 'dive' is an FTC deep dive, or a turn at word parts, spelling, reading or writing; 'close' ends the day with a new word, and then a fact. */
export type BlockKind = 'baseline' | 'warmup' | 'review' | 'lesson' | 'practice' | 'rebuild' | 'new' | 'dive' | 'recall' | 'check' | 'close'

export type Role =
  | 'baseline' | 'probe' | 'review' | 'practice' | 'decoy'
  | 'explain' | 'example' | 'gate' | 'twin' | 'retry'
  /** A new card's first recall, later in the session it was taught: its first review. */
  | 'first'
  /** A place in a placement check, filled in with a skill when it's reached (each answer decides the next question), and the check's one uncounted problem. */
  | 'check' | 'calib'
  /** The word of the day's card, before its first question. */
  | 'meet'
  /** A spelling word's first time: right, and it's never asked again; missed, and it gets a card. */
  | 'try'

export interface Slot {
  tech: string
  role: Role
  decoy?: boolean
  /** Fixed tier (lessons, placement); otherwise chosen to match the target difficulty. */
  tier?: Tier
  /** Faded example: how many of the last worked steps are hidden. */
  fade?: 1 | 2
  /** In a math lesson: only a problem of one of these kinds (gen/math/types.ts). */
  kinds?: string[]
  /** An example of a kind of problem this lesson hasn't shown yet. */
  fresh?: true
  /** Lesson gate items: whether "Show steps" is offered. */
  stepsHelp?: boolean
  /** Success target for this item, instead of the block's (rebuild items: 0.90, then 0.80). */
  pt?: number
  /** A passage's question, by its place in the passage; and whether it's the one the passage opens with. */
  q?: number
  opens?: true
  /** One trick practised several in a row (not a mixed round), so the trick's name can show. */
  blocked?: true
}

export interface Block {
  kind: BlockKind
  /** The subject of a lesson, practice, rebuild or check, when it isn't mental math. */
  subject?: string
  /** The lesson's or practice's technique, when it has one. */
  tech?: string
  slots: Slot[]
  /** Soft time budget in seconds; null runs every slot (baseline, lesson). */
  budgetS: number | null
  /**
   * Content chosen by the subject's runner when the block starts: 'lesson'
   * picks the next trick then (the first session's lesson depends on the
   * baseline). 'word', 'parts', 'spelling', 'reading', 'writing' and 'fact' come from
   * banks a plan is made without. Plain data, so a plan can be saved and resumed.
   */
  defer?: 'lesson' | 'word' | 'parts' | 'spelling' | 'reading' | 'writing' | 'fact'
  /** How long a reading block's passages are: a couple of short ones, or a medium one. */
  read?: 's' | 'm'
  /** How long a writing block's piece is: a sentence or two, or a short paragraph. */
  write?: 1 | 2
  /** Reading that takes English's turn, not time to spare; writing always does. */
  turn?: true
  /** With writing on: English's turn went to grammar, which is noted so the three can share the turns (writing/plan.ts). */
  grammar?: true
}


export type Mode = 'first' | 'normal' | 'light' | 'catchup'

export interface Plan {
  mode: Mode
  blocks: Block[]
  /** Rough length, for the home screen. */
  minutes: number
  /** The whole plan in one plain sentence. Today shows less of it at once (ui/today.ts). */
  line: string
  /** What the sentence lists, a part at a time: "a mental-math warm-up". Nothing on a first day, or with nothing to do. */
  parts?: string[]
  /** Everything else is known well enough that this is all there is today. */
  solid?: true
  /** Catching up takes about this many sessions, this one included. Not set when this one does it. */
  left?: number
  /** Winding down before bed: nothing new. */
  calm?: true
  /** Due reviews today, and how many fit in this session. */
  due: number
  planned: number
}
