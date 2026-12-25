// The How computers work page. This file and everything only it needs is fetched
// when the page first opens.

import { COMPUTERS } from '../../gen/computers/index.ts'
import { plainPage } from '../../subjects/plain/course.ts'
import { plainScreen } from '../plain/screen.tsx'

const Computers = plainScreen('computers', 'From ones and zeros to web pages, passwords and AI that writes. Nothing to install, and no code to know first.', plainPage('computers', COMPUTERS))
export default Computers
