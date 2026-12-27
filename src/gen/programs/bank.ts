// Every small program there is, under its headings. Fetched with the page.

import { FIRST } from './bank/first.ts'
import { GRIDS } from './bank/grids.ts'
import { ROBOTS } from './bank/robots.ts'
import { STATE } from './bank/state.ts'
import { WORDS_AND_NUMBERS } from './bank/words.ts'
import type { Group, Program } from './kit.ts'

export const GROUPS: readonly Group[] = [
  { title: 'To begin with', of: FIRST },
  { title: 'Words and numbers', of: WORDS_AND_NUMBERS },
  { title: 'Programs that remember', of: STATE },
  { title: 'On a grid', of: GRIDS },
  { title: 'Robots', of: ROBOTS },
]
export const PROGRAMS: readonly Program[] = GROUPS.flatMap((g) => g.of)
const byId = new Map(PROGRAMS.map((p) => [p.id, p]))
export const programOf = (id: string): Program | undefined => byId.get(id)
