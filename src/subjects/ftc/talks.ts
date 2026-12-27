// The talks with a made-up partner as the Coach page lists them, and what the
// log hears. The talks themselves are fetched when one opens (gen/partner).

import type { Derived } from '../../engine/fold.ts'
import type { NewEv } from '../../sync/events.ts'

export interface TalkRow { id: string; name: string; who: string }
/** In the bank's order; a test holds them to it. An id is in people's logs once it's been live, so none is ever renamed. */
export const TALK_LIST: readonly TalkRow[] = [
  { id: 'talk.wren', name: 'Wren', who: 'First event, and nervous' },
  { id: 'talk.jett', name: 'Jett', who: 'Says their robot never misses' },
  { id: 'talk.sol', name: 'Sol', who: 'Hardly says a word' },
  { id: 'talk.cam', name: 'Cam', who: 'Doesn’t think you need a plan' },
  { id: 'talk.blair', name: 'Blair', who: 'Has the whole plan already' },
  { id: 'talk.theo', name: 'Theo', who: 'Their launcher just broke' },
  { id: 'talk.marcus', name: 'Marcus', who: 'Shows up right before the match' },
  { id: 'talk.ines', name: 'Ines', who: 'Their robot is better than yours' },
]

export const isTalked = (d: Derived, id: string): boolean => d.marks[id]?.placed !== undefined

/** What the log hears when a talk is finished: that it was, and nothing of what was said. The marks are those of a finished piece of writing. */
export const talkedEvent = (d: Derived, id: string): NewEv => ({ k: 'mk', skill: id, mark: isTalked(d, id) ? 'rebuilt' : 'placed' })
