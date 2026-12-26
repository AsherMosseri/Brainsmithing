// The worked examples a trick's page shows. The words name the problem and the
// tier it comes from; its generator makes it, so the working is always the
// app's own. The seed that makes it is kept beside it (scripts/trick-examples.ts
// finds the seeds, and content.test.ts checks each one still gives its problem).

import { rng } from '../../engine/rng.ts'
import type { TrickExample } from './explain-lint.ts'
import type { Problem, Technique } from './types.ts'

export const exampleOf = (t: Technique, e: TrickExample): Problem => t.gen(rng(e.seed), e.tier)
