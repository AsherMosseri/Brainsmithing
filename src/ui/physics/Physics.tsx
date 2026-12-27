// The Physics page. This file and everything only it needs is fetched when the
// page first opens.

import { PHYSICS } from '../../gen/physics/index.ts'
import { plainPage } from '../../subjects/plain/course.ts'
import { plainScreen } from '../plain/screen.tsx'

const Physics = plainScreen('physics', 'Why things move, float, heat up and light up, and how machines work. Units are metric.', plainPage('physics', PHYSICS))
export default Physics
