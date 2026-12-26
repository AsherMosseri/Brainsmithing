// What's Spanish on the Spanish reading page. gen/lectura/tongue.ts says which
// questions and choices are. What's between backticks always is, and so is a text.

import { tongue } from '../../gen/lectura/tongue.ts'
import type { Tongue } from '../plain/tongue.ts'

/** An answer to type is Spanish where the question says so, or has a gap in a Spanish line. The rest are English words and times. */
const TYPED = /in Spanish|the Spanish for|the missing word|the small word|the right past|Which verb is this/
export const LECTURA_TONGUE: Tongue = {
  marked: () => 'es',
  cell: () => 'es',
  whole: (p) => { const { ask, options } = tongue(p); return { ...(ask ? { ask: 'es' } : {}), ...(options ? { options: 'es' } : {}), ...(p.kind === 'word' && TYPED.test(p.ask) ? { typed: 'es' } : {}) } },
}
