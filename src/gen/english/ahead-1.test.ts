// The rest of strands a to f and l, before the map turns them on: the same
// checks as the live skills get (english.test.ts), and 3,000 seeds a tier.
// Once they're live, english.test.ts and seeds/ cover them, and this can go.

import { vi } from 'vitest'
import { checkAhead } from './ahead-checks.ts'

vi.mock('./skills.gen.json', () => import('./ahead.ts'))

checkAhead(/^en\.g\.(a\d\d|b0[147]|b11|c(06|09|1[013457-9]|21)|d(01|06|09|11|12)|e0[256789]|f0[15]|l(0[6-9]|10))$/)
