// Every answer is an immutable event; everything else is derived by folding
// events in canonical order. Field names are short because a heavy year is
// ~150k events.

/** Event kinds. */
export type Kind = 'rv' | 'at' | 'gr' | 'ss' | 'fx' | 'st' | 'mk' | 'cp'

interface Base {
  k: Kind
  /** Epoch ms, strictly increasing per writer: max(now, lastT + 1). */
  t: number
  /**
   * The device's UTC offset when recorded, in minutes east of UTC. Not read
   * yet: study days still come from the folding device's zone (decision 63);
   * it lets a later fold count each event in the zone it happened in.
   */
  z?: number
}

/** A review of a bank item (card, item and content version, grade, right or wrong, ms). */
export interface ReviewEv extends Base {
  k: 'rv'
  card: string
  item: string
  skill: string
  /** Item difficulty used. */
  b: number
  /** Guess floor (1/k for multiple choice), when not 0. */
  c?: number
  /** Content version of the item. */
  cv: number
  /** FSRS grade sent (1-3), or null for a practice attempt that isn't a review. */
  g: 1 | 2 | 3 | null
  ok: boolean
  ms: number
  /** The page stayed visible and focused (timing is valid). */
  vis?: boolean
  hint?: boolean
  /** Self-graded (counts at half weight). */
  self?: boolean
  blk?: string
  /** What was answered: typed text, yes or no, or a self-rating (got, close, missed). */
  resp?: string
}

/** An attempt on a generated item. The rendered prompt and answer are kept so history survives generator changes. */
export interface AttemptEv extends Base {
  k: 'at'
  skill: string
  /** Generator id and version, e.g. "mm.a1@1". */
  gen: string
  seed: number
  tier: number
  prompt: string
  ans: string
  resp: string
  ok: boolean
  ms: number
  /** Item difficulty used. */
  b: number
  /** Guess floor (1/k for k choices), when not 0. */
  c?: number
  g: 1 | 2 | 3 | null
  vis?: boolean
  hint?: boolean
  /**
   * Which block the attempt was in (warm-up, review, learn, placement, ...).
   * "calib" is a check's one extra problem: kept in the log for tuning the
   * check later, and counted toward nothing.
   */
  blk?: string
  self?: boolean
  /** For a twin: the id of the missed attempt it follows. Its grade is the pair's grade. */
  tw?: string
  /** How the answer was typed: on-screen keypad or a hardware keyboard. */
  inp?: Input
}

/** A writing, speech or handwriting grade pointing at a submission. */
export interface GradeEv extends Base {
  k: 'gr'
  ref: string
  score: number
  rubric: string
  fb: string
  model: string
}

/** Session start or end. */
export interface SessionEv extends Base {
  k: 'ss'
  phase: 'start' | 'end'
  len?: number
  /** At the end: due reviews the session didn't reach (they wait for tomorrow). */
  left?: number
  /** At the end: the study day the session started on (a session ended after midnight still counts for its own day). */
  day?: number
}

/** A correction ("I was right", a typo) pointing at another event. */
export interface FixEv extends Base {
  k: 'fx'
  ref: string
  /** right: re-score as correct. void: drop it. report: flag it for checking, scoring unchanged. */
  fix: 'right' | 'void' | 'report'
}

/** A skill milestone: lesson started, placed by a probe, lesson gate passed or failed, set back a day, lesson stopped. */
export interface MarkEv extends Base {
  k: 'mk'
  skill: string
  mark: 'started' | 'placed' | 'passed' | 'gate-fail' | 'setback' | 'stopped' | 'rebuilt' | 'dive'
  /** On a finished piece of writing: which one (sync/pieces.ts; it may have been deleted since), and how many words. The fold reads neither. */
  sub?: string
  w?: number
}

/** A settings change. Folded newest-wins, ties broken by writer. */
export interface SettingEv extends Base {
  k: 'st'
  key: string
  val: unknown
}

export type Input = 'pad' | 'kbd'

/** The `resp` of an attempt answered with "I haven't learned this" in a placement check: a miss, and a surer one than a wrong answer. */
export const NOT_LEARNED = 'not learned'

/**
 * One copy-a-number item: the time to type a shown number, per device (the
 * event's writer) and input method. It sets the speed baseline for fluency
 * timing and placement, and never touches the ability model.
 */
export interface CopyEv extends Base {
  k: 'cp'
  text: string
  resp: string
  ms: number
  inp: Input
}

export type Ev = ReviewEv | AttemptEv | GradeEv | SessionEv | FixEv | SettingEv | MarkEv | CopyEv

/** An event with its id, as held in memory after reading buckets. */
export type Stored = Ev & { id: string }

/** An event before the store stamps its time and id (Omit applied to each member of the union). */
type DistOmit<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never
export type NewEv = DistOmit<Ev, 't'>
