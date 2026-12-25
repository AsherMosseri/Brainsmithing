// The longer tasks, which only "Write something" opens.
import { readTasks } from '../kit.ts'
import size3 from './size3.ts'
import size4 from './size4.ts'
import size5 from './size5.ts'

export const TASKS = [size3, size4, size5].flatMap(readTasks)
