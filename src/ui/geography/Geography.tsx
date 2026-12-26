// The Geography page. This file and everything only it needs is fetched when the
// page first opens.

import { GEOGRAPHY } from '../../gen/geography/index.ts'
import { plainPage } from '../../subjects/plain/course.ts'
import { plainScreen } from '../plain/screen.tsx'

const Geography = plainScreen('geography', 'Why people live where they do, and why borders, cities and rain are where they are. A place you can’t find on a map is made up, and a count that changes says its year.', plainPage('geography', GEOGRAPHY))
export default Geography
