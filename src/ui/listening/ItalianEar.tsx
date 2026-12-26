// The Italian by ear page. This file and everything only it needs is fetched
// when the page first opens.

import { ORECCHIO } from '../../gen/listening/it/index.ts'
import { earPage } from '../../subjects/listening/course.ts'
import { earScreen } from './Ear.tsx'

const ItalianEar = earScreen('italian-by-ear', 'How Italian sounds and how that’s spelled, then sentences and short talks. Play each one as often as you like, slower too. It all counts the same.', earPage('italian-by-ear', ORECCHIO, 'it'), [{ screen: 'italian', name: 'Italian' }, { screen: 'spanish-reading', name: 'Spanish reading' }])
export default ItalianEar
