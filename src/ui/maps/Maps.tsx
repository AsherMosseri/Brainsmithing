// The Maps and flags page. This file and everything only it needs is fetched when
// the page first opens; a map or the flags, when one is first shown (Atlas.tsx).
// What draws them comes with the page, so a lost connection shows at the door
// and not in the middle of a question.

import './Atlas.tsx'
import { LEAD, MAPS, NOTE } from '../../gen/maps/index.ts'
import { plainPage } from '../../subjects/plain/course.ts'
import { plainScreen } from '../plain/screen.tsx'

const Maps = plainScreen('maps', LEAD, plainPage('maps', MAPS), { note: NOTE })
export default Maps
