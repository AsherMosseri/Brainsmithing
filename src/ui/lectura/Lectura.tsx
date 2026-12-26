// The Spanish reading page. This file and everything only it needs is fetched when
// the page first opens.

import { LECTURA } from '../../gen/lectura/index.ts'
import { plainPage } from '../../subjects/plain/course.ts'
import { plainScreen } from '../plain/screen.tsx'
import { LECTURA_TONGUE } from './tongue.ts'

const Lectura = plainScreen('spanish-reading', 'Short texts to read, from a sign on a door to a legend, and the everyday words they’re made of. The questions start in English and turn to Spanish.', plainPage('spanish-reading', LECTURA), { tongue: LECTURA_TONGUE })
export default Lectura
