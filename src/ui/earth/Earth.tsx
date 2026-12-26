// The Earth and space page. This file and everything only it needs is fetched when
// the page first opens.

import { EARTH_SPACE } from '../../gen/earth/index.ts'
import { plainPage } from '../../subjects/plain/course.ts'
import { plainScreen } from '../plain/screen.tsx'

const Earth = plainScreen('earth', 'How rocks, quakes, weather, the Moon and starlight say what happened and what comes next. A lake or a planet you’ve never heard of is made up, and a count that changes says its year.', plainPage('earth', EARTH_SPACE))
export default Earth
