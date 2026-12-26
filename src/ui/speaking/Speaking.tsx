// The Speaking and people page. This file and everything only it needs is fetched when the
// page first opens.

import { SPEAKING } from '../../gen/speaking/index.ts'
import { plainPage } from '../../subjects/plain/course.ts'
import { plainScreen } from '../plain/screen.tsx'

const Speaking = plainScreen('speaking', 'Saying it so it lands: talks, questions, asking, saying no, and apologizing. The people in it are made up, unless it says otherwise.', plainPage('speaking', SPEAKING))
export default Speaking
