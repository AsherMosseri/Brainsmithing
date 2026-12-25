import type { Block } from '../../engine/session.ts'
import { SPELLING, TURN_S } from './catalog.ts'

/** A family's idea and a few of its words. The runner picks them when it gets there: only then is the bank surely in. */
export const spellingBlock = (): Block => ({ kind: 'dive', subject: SPELLING, slots: [], budgetS: TURN_S, defer: 'spelling' })
