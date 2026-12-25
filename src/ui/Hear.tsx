// The spoken half of a spelling question: a button that says the word, its
// sentence, and the word again. With no voice on this device, or when its
// learner can't listen just now, the first letter shows instead. The sentence
// and the meaning are on screen either way, so nothing hangs on hearing it.

import { useEffect, useRef, useState, type ReactNode } from 'react'
import { flushSync } from 'react-dom'
import type { SpellAnswer } from '../gen/mental/types.ts'
import { firstLetter } from '../gen/spelling/spelling.ts'
import { arrive } from './focus.ts'
import type { Hearing } from './hearing.ts'

/** The button, or the first letter in its place. */
export function HearWord({ answer, h, hint }: { answer: SpellAnswer; h: Hearing; hint?: ReactNode }) {
  const [heard, setHeard] = useState(false)
  const button = useRef<HTMLButtonElement>(null), note = useRef<HTMLParagraphElement>(null)
  // What was pressed goes away, so focus moves at once to what took its place.
  const put = (off: boolean) => { flushSync(() => h.setOff(off)); (off ? note : button).current?.focus({ preventScroll: true }) }
  // The same when the voice turns out not to work and the button goes by itself.
  useEffect(() => { if (heard && !h.can) arrive(note.current) }, [heard, h.can])
  return h.can ? (
    <div className="hear">
      <button ref={button} type="button" className="secondary" onClick={() => { setHeard(true); h.hear() }}>{heard ? 'Hear it again' : 'Hear the word'}{hint}</button>
      <button type="button" className="linkish" onClick={() => put(true)}>I can’t listen now</button>
    </div>
  ) : (
    <div className="hear">
      <p ref={note} tabIndex={-1} role="status">{firstLetter(answer.text)}</p>
      {h.off && <button type="button" className="linkish" onClick={() => put(false)}>Listen after all</button>}
    </div>
  )
}
