// Fetches the tricks that aren't in the app's main file, strands D and E. A
// session waits for them, as it does for the stories and the words.

import { bringPages } from './content.ts'
import { bringTricks } from './late.ts'
import type { Problem } from './types.ts'
import type { Way } from './ways.ts'

export { tricksLoaded } from './late.ts'

type Ways = (p: Pick<Problem, 'tech' | 'expr' | 'decoy'>, has: (tech: string) => boolean) => Way[]
let ways: Ways | null = null
let loading: Promise<void> | null = null
/** Once; a failed try can be made again. */
export function loadTricks(): Promise<void> {
  loading ??= import('./later.ts').then((m) => { bringPages(m.PAGES); ways = m.otherWays; bringTricks(m.TRICKS) }, (e: unknown) => { loading = null; throw e })
  return loading
}
/** Other ways to work out the product just answered (ways.ts), from tricks that `has` allows. */
export const otherWays: Ways = (p, has) => ways?.(p, has) ?? []
