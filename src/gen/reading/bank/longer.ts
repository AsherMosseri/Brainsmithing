// The passages only “A longer read” opens.
import extra from './extra.ts'
import long from './long.ts'
import { shelve } from './order.ts'

export const PASSAGES = shelve([long, extra])
