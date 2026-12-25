// The passages a session can hold: short and medium.
import medium1 from './medium1.ts'
import medium2 from './medium2.ts'
import medium3 from './medium3.ts'
import { shelve } from './order.ts'
import short1 from './short1.ts'
import short2 from './short2.ts'
import short3 from './short3.ts'

export const PASSAGES = shelve([short1, short2, short3, medium1, medium2, medium3])
