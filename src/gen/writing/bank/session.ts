// The tasks a session can hold: a sentence or two, and a short paragraph.
import { readTasks } from '../kit.ts'
import size1 from './size1.ts'
import size2 from './size2.ts'

export const TASKS = [size1, size2].flatMap(readTasks)
