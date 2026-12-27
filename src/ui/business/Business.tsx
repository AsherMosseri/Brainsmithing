// The Business page. This file and everything only it needs is fetched when the
// page first opens.

import { BUSINESS } from '../../gen/business/index.ts'
import { plainPage } from '../../subjects/plain/course.ts'
import { plainScreen } from '../plain/screen.tsx'

const Business = plainScreen('business', 'From finding a problem worth solving to making a fair deal. The people and shops are made up, unless it says otherwise.', plainPage('business', BUSINESS))
export default Business
