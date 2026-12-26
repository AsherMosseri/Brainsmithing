// The Spanish by ear page. This file and everything only it needs is fetched
// when the page first opens.

import { OIDO } from '../../gen/listening/es/index.ts'
import { earPage } from '../../subjects/listening/course.ts'
import { earScreen } from './Ear.tsx'

const SpanishEar = earScreen('spanish-by-ear', 'Short lessons, then sentences to hear and write down. Play each one as often as you like, slower too. It all counts the same.', earPage('spanish-by-ear', OIDO, 'es'), [{ screen: 'spanish-reading', name: 'Spanish reading' }, { screen: 'spanish', name: 'Spanish' }])
export default SpanishEar
