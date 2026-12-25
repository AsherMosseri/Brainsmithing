// The Money page. This file and everything only it needs is fetched when the
// page first opens.

import { MONEY } from '../../gen/money/index.ts'
import { plainPage } from '../../subjects/plain/course.ts'
import { plainScreen } from '../plain/screen.tsx'

const Money = plainScreen('money', 'Pay, taxes, prices, saving and borrowing, with made-up people and the real rules. The yearly numbers are for 2026.', plainPage('money', MONEY))
export default Money
