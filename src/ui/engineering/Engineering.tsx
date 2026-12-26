// The Engineering page. This file and everything only it needs is fetched when the
// page first opens.

import { ENGINEERING } from '../../gen/engineering/index.ts'
import { plainPage } from '../../subjects/plain/course.ts'
import { plainScreen } from '../plain/screen.tsx'

const Engineering = plainScreen('engineering', 'Choosing, measuring, building and testing, and why things break. The famous failures in it are real.', plainPage('engineering', ENGINEERING))
export default Engineering
