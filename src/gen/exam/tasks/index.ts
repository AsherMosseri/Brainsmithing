// The longer questions in parts, under their headings.

import type { Task, TaskGroup } from './kit.ts'
import { ECONOMICS, SCIENCE } from './work.ts'
import { GEOGRAPHY, HISTORY } from './world.ts'

export const TASK_GROUPS: readonly TaskGroup[] = [GEOGRAPHY, HISTORY, ECONOMICS, SCIENCE]
export const PART_TASKS: readonly Task[] = TASK_GROUPS.flatMap((g) => g.of)
export const taskOf = (id: string): Task | undefined => PART_TASKS.find((t) => t.id === id)
