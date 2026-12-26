// Rough guesses (gen/mental/guesses.ts): a question with no exact answer you
// could know, a number typed on the keypad, then how near it was and one way to
// get there. Untimed, and nothing is recorded, so it can be left at any point.

import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { complete, display, press, type Key } from '../app/keypad.ts'
import { show, dec } from '../gen/dec.ts'
import { closeness, comparison, GUESS_RULE, type Closeness, type Guess } from '../gen/mental/guesses.ts'
import { arrive } from './focus.ts'
import { Right } from './icons.tsx'
import { Hint, SessHead } from './SessHead.tsx'
import { Keypad } from './Session.tsx'
import { useKeys } from './useKeys.ts'

const VERDICT: Record<Closeness, string> = { good: 'A good guess.', size: 'The right size.', far: 'Not near this time.' }

/** `guesses`: in the order to ask them. `single`: whether single-key shortcuts are on (Settings). */
export function GuessScreen({ guesses, single, onStop }: { guesses: readonly Guess[]; single: boolean; onStop: () => void }) {
  const [n, setN] = useState(0)
  useLayoutEffect(() => { window.scrollTo(0, 0) }, [n])
  return <OneGuess key={n} guess={guesses[n % guesses.length]} single={single} onNext={() => setN(n + 1)} onStop={onStop} />
}

export function OneGuess({ guess, single, onNext, onStop, answered = null }: { guess: Guess; single: boolean; onNext: () => void; onStop: () => void; /** A guess made already, to show how that looks. */ answered?: string | null }) {
  const [raw, setRaw] = useState(answered ?? '')
  const [sent, setSent] = useState<string | null>(answered)
  const prompt = useRef<HTMLHeadingElement>(null), next = useRef<HTMLButtonElement>(null)
  useEffect(() => { arrive(prompt.current, document.activeElement) }, [])
  const near = sent === null ? null : closeness(guess, sent), ready = complete(raw) && closeness(guess, raw) !== null
  const type = (k: Key) => { if (sent === null && k !== '−') setRaw((r) => press(r, k)) }
  const check = () => { if (sent !== null) onNext(); else if (ready) { setSent(raw); next.current?.focus({ preventScroll: true }) } }
  useKeys({ single, input: sent === null ? 'keypad' : null }, (a) => {
    if (a.do === 'type') type(a.key)
    else if (a.do === 'check') check()
    else if (a.do === 'pause') onStop()
  })
  return (
    <div className={`screen session${near ? ' answered-pad' : ''}`}>
      <SessHead label="Rough guesses" onPause={onStop} out="Stop" />
      <div className={`item${near ? ' answered' : ''}`}>
        <h1 ref={prompt} tabIndex={-1} className="prompt long" aria-describedby="rule">{guess.ask}</h1>
        <p id="rule" className="lead close-by">{GUESS_RULE}</p>
        <output className={`answer${raw ? '' : ' empty'}`} aria-label="Your guess" aria-live="off"><span>{display(raw)}</span><span className="caret" aria-hidden="true" /></output>
        <div className={`feedback${near ? ' shown' : ''}`}>
          <div aria-live="polite">
            {near && (
              <>
                <p className={`verdict${near === 'far' ? '' : ' right'}`}>{near !== 'far' && <Right />}<span>{VERDICT[near]}</span></p>
                <p className="yours">The figure is {show(dec(guess.value))}. Yours was {comparison(guess, sent!)}.</p>
                <h2 className="skill">One way to get near it</h2>
                <ol className="steps">{guess.steps.map((x) => <li key={x}>{x}</li>)}</ol>
                <p className="origin"><a href={guess.source.url} target="_blank" rel="noreferrer">{guess.source.name}</a></p>
              </>
            )}
          </div>
        </div>
      </div>
      <div className="pad">
        <Keypad kind="count" disabled={near !== null} onKey={type} />
        <div className="actionbar"><button ref={next} type="button" className="primary" disabled={near === null && !ready} onClick={check}>{near ? 'Another one' : 'Check'}<Hint k="Enter" /></button></div>
      </div>
    </div>
  )
}
