import type { Block } from '../../engine/session.ts'
import { TRIVIA } from './catalog.ts'

/** The fact at a session's very end. The runner picks it when it gets there. */
export const factBlock = (): Block => ({ kind: 'close', subject: TRIVIA, slots: [], budgetS: null, defer: 'fact' })
