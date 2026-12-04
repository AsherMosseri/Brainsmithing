// Every answer is an immutable event; everything else is derived by folding
// events in canonical order. Field names are short because a heavy year is
// ~150k events.

/** Event kinds. */
export type Kind = 'rv' | 'at' | 'gr' | 'ss' | 'fx' | 'st'

interface Base {
  k: Kind
  /** Epoch ms, strictly increasing per writer: max(now, lastT + 1). */
  t: number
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
  g: 1 | 2 | 3 | null
  vis?: boolean
  hint?: boolean
  /** Which block the attempt was in (warm-up, review, learn, placement, ...). */
  blk?: string
  self?: boolean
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
}

/** A correction ("I was right", a typo) pointing at another event. */
export interface FixEv extends Base {
  k: 'fx'
  ref: string
  fix: 'right' | 'void'
}

/** A settings change. Folded newest-wins, ties broken by writer. */
export interface SettingEv extends Base {
  k: 'st'
  key: string
  val: unknown
}

export type Ev = ReviewEv | AttemptEv | GradeEv | SessionEv | FixEv | SettingEv

/** An event with its id, as held in memory after reading buckets. */
export type Stored = Ev & { id: string }

/** An event before the store stamps its time and id (Omit applied to each member of the union). */
type DistOmit<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never
export type NewEv = DistOmit<Ev, 't'>
