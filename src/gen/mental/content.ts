// Written explanations for mental-math techniques (content/mental/*.json,
// CC BY-SA 4.0), and the code checks every one must pass. The worked examples
// shown with an explanation are made by the trick's own generator (examples.ts),
// so they are always right; these checks keep the prose honest too.

import strandA from '../../../content/mental/strandA.json'
import strandB from '../../../content/mental/strandB.json'
import strandC from '../../../content/mental/strandC.json'
import { type Explanation } from './explain-lint.ts'

export { equations, lintExplanation, type Explanation } from './explain-lint.ts'

/** By technique id, plus each strand's "pick your method" introduction (a round type, not a card: see MIXES). */
export const EXPLANATIONS: ReadonlyMap<string, Explanation> = new Map(([...strandA.items, ...strandB.items, ...strandC.items] as Explanation[]).map((e) => [e.id, e]))
