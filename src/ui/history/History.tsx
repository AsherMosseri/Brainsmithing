// The History page. This file and everything only it needs is fetched when the
// page first opens.

import { HISTORY } from '../../gen/history/index.ts'
import { plainPage } from '../../subjects/plain/course.ts'
import { plainScreen } from '../plain/screen.tsx'

const History = plainScreen('history', 'How one thing led to another, from the first farms to the web. No dates to learn by heart. The diaries, posters and sea captains are made up.', plainPage('history', HISTORY))
export default History
