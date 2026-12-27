// The Chemistry page. This file and everything only it needs is fetched when the
// page first opens.

import { CHEMISTRY } from '../../gen/chemistry/index.ts'
import { plainPage } from '../../subjects/plain/course.ts'
import { plainScreen } from '../plain/screen.tsx'

const Chemistry = plainScreen('chemistry', 'What things are made of, and why they react. Every weight and charge you need is printed with the question.', plainPage('chemistry', CHEMISTRY))
export default Chemistry
