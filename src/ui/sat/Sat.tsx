// The SAT page. This file and everything only it needs is fetched when the page
// first opens.

import { isSatMath, SAT } from '../../gen/sat/index.ts'
import { plainPage } from '../../subjects/plain/course.ts'
import { plainScreen } from '../plain/screen.tsx'
import { WayToSets } from './Way.tsx'
import { NOTE } from './words.ts'

const Sat = plainScreen('sat', 'What the test asks for, one skill at a time. Every question was written here. None is from a real test.', plainPage('sat', SAT), { note: NOTE, scratch: isSatMath, Extra: WayToSets })
export default Sat
