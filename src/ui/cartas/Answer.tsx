// One letter to answer: the letter and what an answer has to do, a page to
// write on, a look over one's own words, and one way someone might have
// answered. Nothing here is graded. What's written is kept on this device at
// every change, so any screen can be left at any moment.

import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { flushSync } from 'react-dom'
import { flagsOf } from '../../gen/cartas/flags.ts'
import type { Letter } from '../../gen/cartas/kit.ts'
import { LONGEST, type Rate } from '../../subjects/cartas/catalog.ts'
import type { KeptCarta } from '../../sync/cartas.ts'
import { arrive } from '../focus.ts'
import { touched, typeInto } from '../lessons/field.ts'
import { KeyRow } from '../lessons/Keys.tsx'
import { useKeys } from '../play/keys.ts'
import { useDropsSecond } from '../sayit/drops.ts'
import { Hint, SessHead } from '../SessHead.tsx'
import { accents, KEYS } from '../spanish/accents.ts'
import { mixed } from '../spanish/mixed.tsx'
import { useRoom } from '../useRoom.ts'
import { TextView } from './Text.tsx'
import { BY, LETTERS_NAME, NOT_KEPT, YOU } from './words.ts'

interface Shared { letter: Letter; onOut: () => void }
/** Focus on the heading as a page opens. */
function useHeading() {
  const h = useRef<HTMLHeadingElement>(null)
  useEffect(() => { arrive(h.current) }, [])
  return h
}
const NotKept = ({ on }: { on: boolean }) => <p role="status" className={on ? 'note' : 'visually-hidden'}>{on ? NOT_KEPT : ''}</p>
/** The letter as it came, and what the answer has to do. Shown first, and again beside the page. */
function Came({ letter }: { letter: Letter }) {
  return (
    <>
      <p className="lead">{mixed(letter.scene)}</p>
      <div className="source ct-came"><h2>{BY[letter.by]}</h2><TextView parts={letter.parts} /></div>
      <div className="source">
        <h2>Your answer has to</h2>
        <ul className="bullets">{letter.todo.map((x) => <li key={x}>{mixed(x[0].toLowerCase() + x.slice(1))}</li>)}</ul>
      </div>
      <p className="jv-under jv-note">Pick the “you” that fits: {mixed('`tú`, `usted` or `ustedes`')}. Made-up names and details are fine.</p>
    </>
  )
}

export function LetterView({ letter, kept, unkept, again = false, onOut, onWrite, onClear }: Shared & { kept: KeptCarta | undefined; unkept: boolean; /** Missed on another day, so it's to write on and not only to read. */ again?: boolean; onWrite: () => void; onClear: () => Promise<boolean> }) {
  const h = useHeading(), has = kept !== undefined && kept.text.trim() !== '', [sure, setSure] = useState(false), [msg, setMsg] = useState(''), ask = useRef<HTMLParagraphElement>(null), clear = useRef<HTMLButtonElement>(null)
  useDropsSecond(`letter ${sure}`)
  useEffect(() => { if (sure) ask.current?.focus() }, [sure])
  const back = () => { flushSync(() => setSure(false)); clear.current?.focus() }
  useKeys((k) => { if (k === 'Escape') { if (sure) back(); else onOut(); return true } if (k === 'Enter' && !sure) { onWrite(); return true } })
  return (
    <div className="screen session jv-lesson ct">
      <SessHead label={LETTERS_NAME} out="Back" onPause={onOut} />
      <div className="item">
        <h1 ref={h} tabIndex={-1} className="page-title">{letter.title}</h1>
        <Came letter={letter} />
        {has && !sure && <div className="hint-row"><button ref={clear} type="button" className="linkish" onClick={() => { setMsg(''); setSure(true) }}>Clear what I wrote</button></div>}
        {sure && (
          <div className="sure" role="group" aria-label="Clear your answer?">
            <p ref={ask} tabIndex={-1}><b>Clear your answer for good?</b> It’s only on this device, so it can’t be brought back.</p>
            <div className="fb-actions">
              <button type="button" className="secondary" onClick={() => { void onClear().then((gone) => { flushSync(() => { setSure(false); setMsg(gone ? 'Cleared.' : 'That didn’t clear. Try again.') }); h.current?.focus({ preventScroll: true }) }) }}>Clear it</button>
              <button type="button" className="quiet" onClick={back}>Keep it</button>
            </div>
          </div>
        )}
        <p role="status" className="jv-under">{msg}</p>
        <NotKept on={unkept} />
      </div>
      <div className="actionbar"><button type="button" className="primary" onClick={onWrite}>{!has ? 'Write back' : kept.done && !again ? 'Open your answer' : 'Go on with your answer'}<Hint k="Enter" /></button></div>
    </div>
  )
}

export function WriteView({ letter, text, unkept, onOut, onType, onNext }: Shared & { text: string; unkept: boolean; onType: (s: string) => void; onNext: () => void }) {
  const screen = useRef<HTMLDivElement>(null), room = useRoom(screen), page = useRef<HTMLTextAreaElement>(null), [peek, setPeek] = useState(false), [typed] = useState(() => !touched()), body = useId(), note = useId(), ready = text.trim() !== ''
  useDropsSecond('write')
  useLayoutEffect(() => { const el = page.current; if (!el) return; el.focus({ preventScroll: true }); el.setSelectionRange(el.value.length, el.value.length) }, [])
  useKeys((k) => { if (k === 'Escape') { onOut(); return true } })
  const into = (s: string): boolean => {
    const el = page.current
    if (!el) return false
    if (document.activeElement !== el) el.focus({ preventScroll: true })
    typeInto(el, s)
    return true
  }
  return (
    <div ref={screen} className={`screen session writing editing ct${room}`}>
      <SessHead label={LETTERS_NAME} out="Back" onPause={onOut} />
      <h1 className="page-title">{letter.title}</h1>
      <div className="peek-row"><button type="button" className="linkish" aria-expanded={peek} aria-controls={peek ? body : undefined} onClick={() => setPeek(!peek)}>{peek ? 'Hide the letter' : 'See the letter'}</button></div>
      {peek && <div id={body} className="peek" tabIndex={0} role="group" aria-label="The letter, and what your answer has to do"><Came letter={letter} /></div>}
      <textarea ref={page} lang="es" className="page" aria-label="Your answer, in Spanish" aria-describedby={note} value={text} maxLength={LONGEST} autoComplete="off" autoCorrect="off" autoCapitalize="sentences" spellCheck={false}
        onChange={(e) => onType(e.target.value)} onKeyDown={(e) => { if (e.key === 'Escape' && !e.nativeEvent.isComposing) { e.preventDefault(); onOut() } else accents(e, true) }} />
      <p id={note} className="lead kept">{unkept ? '' : 'Kept on this device as you type.'}{typed ? ' Type ’ right after a letter for its accent: a’ makes á, and n~ makes ñ.' : ''}</p>
      <NotKept on={unkept} />
      <KeyRow keys={KEYS} label="Letters to type" into={into} always />
      <div className="actionbar write-bar"><button type="button" className="primary" disabled={!ready} onClick={onNext}>Look it over</button></div>
    </div>
  )
}

/** Writing as it was typed. */
const Own = ({ text }: { text: string }) => <div lang="es" className="own-text">{text}</div>

export function LookView({ letter, text, ticks, unkept, onOut, onTick, onBack, onNext }: Shared & { text: string; ticks: readonly number[]; unkept: boolean; onTick: (i: number, on: boolean) => void; onBack: () => void; onNext: () => void }) {
  const h = useHeading(), found = flagsOf(text)
  useDropsSecond('look')
  useKeys((k) => { if (k === 'Escape') { onOut(); return true } if (k === 'Enter') { onNext(); return true } })
  const box = (i: number, says: ReactNode) => <label key={i} className="toggle question"><input type="checkbox" checked={ticks.includes(i)} onChange={(e) => onTick(i, e.target.checked)} /><span>{says}</span></label>
  return (
    <div className="screen session writing looking ct">
      <SessHead label={LETTERS_NAME} out="Back" onPause={onOut} />
      <h1 ref={h} tabIndex={-1} className="page-title">Look it over</h1>
      <div className="look-cols">
        <section className="section" aria-labelledby="ct-mine"><h2 id="ct-mine">What you wrote</h2><Own text={text} /></section>
        <div>
          <section className="section" aria-labelledby="ct-look">
            <h2 id="ct-look">Look for these</h2>
            {letter.checks.map((q, i) => box(i, mixed(q)))}
            {box(letter.checks.length, <>Is it {mixed(YOU[letter.you])} all the way through? <small>{mixed(letter.why)}</small></>)}
          </section>
          {found.length > 0 && (
            <section className="section" aria-labelledby="ct-found">
              <h2 id="ct-found">Worth a second look</h2>
              <ul className="found">{found.map((f) => <li key={f.id}><q lang="es">{f.quotes.join(', ')}</q><span>{mixed(f.says)}</span></li>)}</ul>
            </section>
          )}
        </div>
      </div>
      <NotKept on={unkept} />
      <div className="actionbar two">
        <button type="button" className="secondary" onClick={onBack}>Back to writing</button>
        <button type="button" className="primary" onClick={onNext}>See one answer<Hint k="Enter" /></button>
      </div>
    </div>
  )
}

const RATES: readonly (readonly [Rate, string])[] = [['got', 'Got it'], ['close', 'Close'], ['missed', 'Missed']]
export function ModelView({ letter, text, unkept, onOut, onBack, onRate }: Shared & { text: string; unkept: boolean; onBack: () => void; onRate: (r: Rate) => void }) {
  const h = useHeading()
  useDropsSecond('model')
  useKeys((k, { single }) => {
    if (k === 'Escape') { onOut(); return true }
    if (single && /^[1-3]$/.test(k)) { onRate(RATES[Number(k) - 1][0]); return true }
  })
  return (
    <div className="screen session writing looking ct">
      <SessHead label={LETTERS_NAME} out="Back" onPause={onOut} />
      <h1 ref={h} tabIndex={-1} className="page-title">One way to answer</h1>
      <p className="lead">Yours doesn’t have to be like it. Is there a phrase you’d borrow?</p>
      <div className="look-cols">
        <div>
          <section className="section" aria-labelledby="ct-one"><h2 id="ct-one">Someone else’s answer</h2><TextView parts={letter.model} /></section>
          <section className="section" aria-labelledby="ct-keep">
            <h2 id="ct-keep">Worth keeping</h2>
            <ul className="found">{letter.phrases.map((p) => <li key={p.es}><q lang="es">{p.es}</q><span>{mixed(p.why)}</span></li>)}</ul>
          </section>
        </div>
        <section className="section" aria-labelledby="ct-yours">
          <h2 id="ct-yours">Yours</h2>
          <Own text={text} />
          <div className="hint-row"><button type="button" className="linkish" onClick={onBack}>Change something in it</button></div>
        </section>
      </div>
      <NotKept on={unkept} />
      <div className="actionbar">
        <p id="ct-how" className="ct-how">How did it go?</p>
        <div className="ct-rate" role="group" aria-labelledby="ct-how">{RATES.map(([r, name], i) => <button key={r} type="button" className="secondary" onClick={() => onRate(r)}>{name}<Hint k={`${i + 1}`} /></button>)}</div>
      </div>
    </div>
  )
}
