// The Chemistry page. This file and everything only it needs is fetched when the
// page first opens.

import { CHEMISTRY } from '../../gen/chemistry/index.ts'
import { plainPage } from '../../subjects/plain/course.ts'
import { plainScreen } from '../plain/screen.tsx'

const Chemistry = plainScreen('chemistry', 'What things are made of, why they react, and the chemistry in a kitchen, a battery and a bar of soap. Every weight and charge a question needs is printed with it.', plainPage('chemistry', CHEMISTRY))
export default Chemistry
