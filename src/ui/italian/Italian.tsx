// The Italian page. This file and everything only it needs is fetched when the page
// first opens.

import { ITALIAN } from '../../gen/italian/index.ts'
import { plainPage } from '../../subjects/plain/course.ts'
import { plainScreen } from '../plain/screen.tsx'
import { ITALIAN_TONGUE } from './tongue.ts'

const Italian = plainScreen('italian', 'Italian from the very start, leaning on Spanish wherever that helps. The Spanish comes with its English, so a little of it is enough.', plainPage('italian', ITALIAN), { tongue: ITALIAN_TONGUE })
export default Italian
