// Written explanations for mental-math techniques (content/mental/*.json,
// CC BY-SA 4.0), and the code checks every one must pass. The worked examples
// shown with an explanation are made by the trick's own generator (examples.ts),
// so they are always right; these checks keep the prose honest too.

import strandA from '../../../content/mental/strandA.json'
import strandB from '../../../content/mental/strandB.json'
import strandC from '../../../content/mental/strandC.json'
import type { Explanation } from './explain-lint.ts'

const pages = new Map(([...strandA.items, ...strandB.items, ...strandC.items] as Explanation[]).map((e) => [e.id, e]))
/** By technique id, plus each strand's "pick your method" introduction (a round type, not a card: see MIXES). Strands D and E join when they're loaded (tricks.ts). */
export const EXPLANATIONS: ReadonlyMap<string, Explanation> = pages
export const bringPages = (xs: readonly Explanation[]): void => { for (const e of xs) pages.set(e.id, e) }
