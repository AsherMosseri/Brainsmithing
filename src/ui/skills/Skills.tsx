// The Everyday skills page. This file and everything only it needs is fetched when the
// page first opens.

import { SKILLS } from '../../gen/skills/index.ts'
import { plainPage } from '../../subjects/plain/course.ts'
import { plainScreen } from '../plain/screen.tsx'

const Skills = plainScreen('skills', 'Cooking, the house, first aid, getting around, and getting hired. The first aid is practice, not certification.', plainPage('skills', SKILLS))
export default Skills
