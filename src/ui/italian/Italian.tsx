// The Italian page. This file and everything only it needs is fetched when the page
// first opens.

import { ITALIAN } from '../../gen/italian/index.ts'
import { plainPage } from '../../subjects/plain/course.ts'
import { plainScreen } from '../plain/screen.tsx'
import { wayToSay } from '../sayit/Way.tsx'
import { ITALIAN_TONGUE } from './tongue.ts'

const Italian = plainScreen('italian', 'Italian from the very start, with Spanish wherever that helps. A little Spanish is enough: it comes with its English.', plainPage('italian', ITALIAN), { tongue: ITALIAN_TONGUE, Extra: wayToSay('say-italian', 'Say it in Italian') })
export default Italian
