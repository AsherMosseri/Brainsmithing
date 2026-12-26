// The rest of strands g to k, before the map turns them on: the same checks as
// the live skills get (english.test.ts), and 3,000 seeds a tier. Once they're
// live, english.test.ts and seeds/ cover them, and this can go.

import { vi } from 'vitest'
import { checkAhead } from './ahead-checks.ts'

vi.mock('./skills.gen.json', () => import('./ahead.ts'))

checkAhead(/^en\.g\.(g(0[234589]|1[01235789]|21)|h0[245689]|i0[3-8]|j(02|0[7-9]|1\d)|k(0[3-9]|1\d))$/)
