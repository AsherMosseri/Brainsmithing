// Riddles: think, look at the hint if you like, then see the answer. They're a
// file of their own, fetched when they open from the games list.

import type { Riddle } from './bank/riddles.ts'

let loaded: readonly Riddle[] | null = null
let loading: Promise<void> | null = null
/** Fetches the riddles once; a failed try can be made again. */
export function loadRiddles(): Promise<void> {
  loading ??= import('./bank/riddles.ts').then((m) => { loaded = m.RIDDLES }, (e: unknown) => { loading = null; throw e })
  return loading
}
export const riddlesLoaded = (): boolean => loaded !== null
/** Every riddle, in the order they come up. */
export function allRiddles(): readonly Riddle[] {
  if (!loaded) throw new Error('the riddles aren’t loaded yet')
  return loaded
}
/** Bump a riddle's version when its words change. Anything not listed is at 1. */
const VERSIONS: Readonly<Record<string, number>> = {}
export const riddleVersion = (id: string): number => VERSIONS[id] ?? 1

export type { Riddle }
