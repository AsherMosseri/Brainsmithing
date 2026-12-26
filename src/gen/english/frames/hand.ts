// For skills whose every choice is written by hand: one line of text a frame.
//
//   the sentence, or what's wanted | the right choice ~ why it's right | a wrong one ~ why it isn't | … | …
//
// A frame that opens with "?" asks its own question first. A third part after a
// wrong choice's reason names its mistake, when it isn't the skill's usual one.

import { w, type Fault, type Made } from './kit.ts'

/** Turns a frame's parts into a question. `why` stands in for a right choice with no reason of its own. */
export const hand = (ask: string, usual: Fault, why = '') => (parts: string[]): Made => {
  const own = parts[0].startsWith('?'), [text, right, ...wrong] = own ? parts.slice(1) : parts, [key, says] = right.split('~')
  return {
    text, ask: own ? `Which ${parts[0].slice(1)}?` : ask, key, why: says ?? why,
    wrong: wrong.map((x) => { const [t, y, f] = x.split('~'); return w(t, (f as Fault | undefined) ?? usual, y || undefined) }),
  }
}
