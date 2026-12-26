// The Business page. This file and everything only it needs is fetched when the
// page first opens.

import { BUSINESS } from '../../gen/business/index.ts'
import { plainPage } from '../../subjects/plain/course.ts'
import { plainScreen } from '../plain/screen.tsx'

const Business = plainScreen('business', 'Finding a problem worth solving, pricing it, pitching it, and making a fair deal. The people, shops and deals in it are made up, unless it says otherwise.', plainPage('business', BUSINESS))
export default Business
