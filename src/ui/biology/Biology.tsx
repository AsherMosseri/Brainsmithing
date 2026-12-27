// The Biology page. This file and everything only it needs is fetched when the
// page first opens.

import { BIOLOGY } from '../../gen/biology/index.ts'
import { plainPage } from '../../subjects/plain/course.ts'
import { plainScreen } from '../plain/screen.tsx'

const Biology = plainScreen('biology', 'Why living things are the way they are. The people and families in it are made up.', plainPage('biology', BIOLOGY))
export default Biology
