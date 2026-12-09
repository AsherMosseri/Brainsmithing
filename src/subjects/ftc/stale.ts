// Written by scripts/ftc-team-update.ts. Items citing a rule that a Team Update
// changed, held back from sessions (and flagged on the Coach screen) until
// they're re-checked. Empty it, and move the season config's version on, once
// they are.

export const STALE_SINCE: string | null = null

export const STALE: ReadonlySet<string> = new Set<string>()
