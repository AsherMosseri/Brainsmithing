// The SAT page. This file and everything only it needs is fetched when the page
// first opens.

import { isSatMath, SAT } from '../../gen/sat/index.ts'
import { plainPage } from '../../subjects/plain/course.ts'
import { plainScreen } from '../plain/screen.tsx'

const Sat = plainScreen('sat', 'What the test asks for, one skill at a time. Every question was written here. None is from a real test.', plainPage('sat', SAT), { note: 'SAT is a trademark of the College Board, which isn’t connected with this page.', scratch: isSatMath })
export default Sat
