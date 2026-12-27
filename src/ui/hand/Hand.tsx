// The Handwriting page: a letter to try, the rest under their headings, joins
// and words, a longer text to copy fast, and what's kept of your own writing.
// This file and everything only it needs is fetched when the page first opens,
// and that's also when the writing's own database is.

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import { flushSync } from 'react-dom'
import { InkPad } from '../../app/ink.ts'
import { gamesOffered } from '../../games/catalog.ts'
import { COPIES, PAIRS, SENTENCES, SETS, ways, WORDS, type Letter, type Sheet } from '../../gen/hand/bank.ts'
import type { Hand } from '../../gen/hand/write.ts'
import { doneEvent, isDone, nextLetter, nextSheet } from '../../subjects/hand/catalog.ts'
import { InkStore, type KeptInk } from '../../sync/ink.ts'
import { useApp, useDerived, useNow, useSettings } from '../ctx.tsx'
import { storage, useKeys } from '../play/keys.ts'
import { Ask } from '../play/kit.tsx'
import { Hint } from '../SessHead.tsx'
import { afterLetter, afterSheet } from './look.ts'
import { Picture } from './Model.tsx'
import { loadPrefs, savePrefs, type Prefs, type Size } from './paper.ts'
import { Practice, type PenPrefs } from './Practice.tsx'
import { Copied, Copying, FastCopy } from './Sheets.tsx'
import { nameOf, NO_POINTER, PRIVATE, TABLET } from './words.ts'
import '../lessons/lessons.css'
import './hand.css'

/** Opened once, the first time the page is. Where it won't open, everything works and nothing is kept; the next visit tries again. */
let opening: Promise<InkStore | null> | null = null
const openInk = () => (opening ??= InkStore.open(undefined, undefined, 'brainsmithing-ink').catch(() => { opening = null; return null }))
const tablet = () => matchMedia('(min-width: 700px) and (any-pointer: coarse)').matches
/** After this many letters in one go, it says that's plenty. */
const PLENTY = 5

type At = { k: 'page' } | { k: 'letter'; letter: Letter } | { k: 'sheet'; sheet: Sheet } | { k: 'fast'; sheet: Sheet }

export default function Handwriting() {
  const { booted: { store } } = useApp()
  const [at, setAt] = useState<At>({ k: 'page' }), [kept] = useState(openInk), [ink, setInk] = useState<InkStore | null>(null)
  const [prefs, setPrefs] = useState(() => loadPrefs(storage(), tablet())), [pad] = useState(() => new InkPad({ pen: prefs.pen, finger: prefs.finger })), [done, setDone] = useState(0)
  const d = useDerived()
  useEffect(() => { let live = true; void kept.then((s) => { if (live) setInk(s) }); return () => { live = false } }, [kept])
  const set = useCallback((x: Partial<Prefs>) => setPrefs((p) => ({ ...p, ...x })), [setPrefs])
  useEffect(() => savePrefs(storage(), prefs), [prefs])
  const onPen = useCallback(() => set({ pen: true }), [set]), onFinger = useCallback((finger: boolean) => { pad.setFinger(finger); set({ finger }) }, [pad, set])
  const id = at.k === 'letter' ? at.letter.id : at.k === 'page' ? '' : at.sheet.id
  useLayoutEffect(() => { window.scrollTo(0, 0) }, [at.k, id])
  const page = () => { pad.fresh(); setAt({ k: 'page' }) }
  const open = (to: At) => { pad.fresh(); if (!prefs.told) set({ told: true }); setAt(to) }
  // It's been written, whether or not the log could take it.
  const mark = (what: string) => { setDone((n) => n + 1); void store.record(doneEvent(store.derived, what)).catch(() => undefined) }
  const pen: PenPrefs = { size: prefs.size, pen: prefs.pen, finger: prefs.finger, onFinger, onPen }
  switch (at.k) {
    case 'letter': {
      const after = afterLetter(at.letter)
      return <Practice key={at.letter.id} letter={at.letter} pad={pad} prefs={pen} store={ink} after={after} plenty={done >= PLENTY} onDone={() => mark(at.letter.id)} onNext={() => open({ k: 'letter', letter: after })} onOut={page} />
    }
    case 'sheet': {
      const after = afterSheet(at.sheet)
      return <Copying key={at.sheet.id} sheet={at.sheet} hand="cursive" pad={pad} prefs={pen} after={after} onDone={() => mark(at.sheet.id)} onNext={() => open({ k: 'sheet', sheet: after })} onOut={page} />
    }
    case 'fast': return <FastCopy key={at.sheet.id} sheet={at.sheet} pad={pad} prefs={pen} store={ink} onDone={() => mark(at.sheet.id)} onOut={page} />
    default: return <Page prefs={prefs} ink={ink} onSet={set} up={nextLetter(d, prefs.hand)} onLetter={(letter) => open({ k: 'letter', letter })} onSheet={(sheet) => open({ k: 'sheet', sheet })} onFast={(sheet) => open({ k: 'fast', sheet })} />
  }
}
/** The folds opened by hand, until the app is closed. */
const opened = new Set<string>()
const SIZE_NAMES: readonly [Size, string][] = [['big', 'Big'], ['real', 'Everyday'], ['small', 'Small']]
const HANDS: readonly [Hand, string][] = [['print', 'Print'], ['cursive', 'Cursive']]

export function Page({ prefs, ink, up, onSet, onLetter, onSheet, onFast }: { prefs: Prefs; ink: InkStore | null; up: Letter; onSet: (x: Partial<Prefs>) => void; onLetter: (l: Letter) => void; onSheet: (s: Sheet) => void; onFast: (s: Sheet) => void }) {
  const { router } = useApp(), d = useDerived(), s = useSettings(), now = useNow()
  // Left open into the evening, it says so, as Lessons does.
  const late = d.lastEnd !== null && !gamesOffered(d, now, s), home = () => router.go('home'), press = (fn: () => void) => () => { if (!late) fn() }, off = late || undefined
  const shape = useMemo(() => ways(up)[0], [up]), fast = nextSheet(d, COPIES)
  useKeys((k) => { if (k === 'Escape') { home(); return true } })
  const fold = (key: string) => ({ open: opened.has(key), onToggle: (e: { currentTarget: HTMLDetailsElement }) => { if (e.currentTarget.open) opened.add(key); else opened.delete(key) } })
  const sheets = (title: string, of: readonly Sheet[], says: string) => (
    <details className="jv-unit" {...fold(title)}>
      <summary><h3>{title}</h3></summary>
      <p className="jv-under">{says}</p>
      <ul className={`hw-chips${of === SENTENCES ? ' long' : ''}`}>{of.map((x) => <li key={x.id}><button type="button" aria-disabled={off} onClick={press(() => onSheet(x))}>{x.text}{isDone(d, x.id) && <Done />}</button></li>)}</ul>
    </details>
  )
  return (
    <div className="screen jv-page hw">
      <div className="sess-head"><button type="button" className="quiet" onClick={home}>Today<Hint k="Esc" /></button></div>
      <Ask on="hand">Handwriting</Ask>
      <p className="lead" role="status">{late ? 'It’s late enough that this is done for today. It keeps until tomorrow.' : 'Letters to watch, trace and write, with a pen, a finger or a mouse. Nothing is scored.'}</p>
      {!prefs.told && <p className="hw-phone jv-under jv-note">{TABLET}</p>}
      <p className="hw-keys jv-under jv-note">{NO_POINTER}</p>
      <div className="hw-hands lengths" role="radiogroup" aria-label="Which hand">
        {HANDS.map(([v, name]) => <button key={v} type="button" role="radio" aria-checked={prefs.hand === v} onClick={() => onSet({ hand: v })}>{name}</button>)}
      </div>
      <section className="section" aria-labelledby="hw-next">
        <h2 id="hw-next">Start with this {/[0-9]/.test(up.ch) ? 'numeral' : 'letter'}</h2>
        <div className="hw-up"><Picture shape={shape} name={`The ${/[0-9]/.test(up.ch) ? 'numeral' : 'letter'} ${nameOf(up)}`} /></div>
        <div className="jv-go"><button type="button" className="primary" aria-disabled={off} onClick={press(() => onLetter(up))}>Write it</button></div>
      </section>
      <section className="section jv-units" aria-labelledby="hw-all">
        <h2 id="hw-all">Or pick your own</h2>
        {SETS.filter((x) => x.hand === prefs.hand).map((x) => (
          <details key={x.title + x.hand} className="jv-unit" {...fold(x.title + x.hand)}>
            <summary><h3>{x.title}</h3></summary>
            {x.groups.map((g) => (
              <div key={g.title} className="hw-group">
                <h4>{g.title}</h4>
                <ul className="hw-chips">{g.of.map((l) => <li key={l.id}><button type="button" aria-label={`${nameOf(l)}${isDone(d, l.id) ? ', done' : ''}`} aria-disabled={off} onClick={press(() => onLetter(l))}><Small letter={l} />{isDone(d, l.id) && <Done />}</button></li>)}</ul>
              </div>
            ))}
          </details>
        ))}
        {prefs.hand === 'cursive' && sheets('Joins', PAIRS, 'Pairs where the line between is the hard part.')}
        {prefs.hand === 'cursive' && sheets('Words', WORDS, 'Copy one under the model.')}
        {prefs.hand === 'cursive' && sheets('Sentences', SENTENCES, 'A line or two each.')}
      </section>
      <section className="section" aria-labelledby="hw-fast">
        <h2 id="hw-fast">Neat, then fast</h2>
        <p className="lead">Copy a few lines neatly for about a minute, then the same lines faster. You’ll see both beside each other.</p>
        <div className="jv-go"><button type="button" className="secondary" aria-disabled={off} onClick={press(() => onFast(fast))}>Copy some lines</button></div>
      </section>
      <section className="section" aria-labelledby="hw-size">
        <h2 id="hw-size">Your paper</h2>
        <p className="lead">Everyday is about the size of lined paper on a tablet.</p>
        <div className="lengths" role="radiogroup" aria-label="How big the lines are">
          {SIZE_NAMES.map(([v, name]) => <button key={v} type="button" role="radio" aria-checked={prefs.size === v} onClick={() => onSet({ size: v })}>{name}</button>)}
        </div>
      </section>
      <Mine store={ink} />
      <div className="spacer" />
    </div>
  )
}
const Done = () => <span className="hw-done"><span className="visually-hidden">, done</span></span>
/** A letter as its button: the model itself, small. */
function Small({ letter }: { letter: Letter }) {
  const shape = useMemo(() => ways(letter)[0], [letter])
  return <Picture shape={shape} name="" />
}

/** What's kept on this device, and a way to be rid of it at once. */
export function Mine({ store }: { store: InkStore | null }) {
  return store ? <Kept store={store} /> : <section className="section" aria-labelledby="hw-mine"><h2 id="hw-mine">Your writing</h2><p className="lead">{PRIVATE}</p></section>
}
function Kept({ store }: { store: InkStore }) {
  const ids = useSyncExternalStore(store.subscribe, store.read, store.read), [msg, setMsg] = useState(''), [sure, setSure] = useState(false), [fast, setFast] = useState<readonly [KeptInk, KeptInk] | null>(null)
  const heading = useRef<HTMLHeadingElement>(null), ask = useRef<HTMLParagraphElement>(null), letters = [...ids].filter((x) => !x.startsWith('fast.')).length, both = ids.has('fast.neat') && ids.has('fast.quick')
  useEffect(() => { if (sure) ask.current?.focus() }, [sure])
  useEffect(() => { let live = true; if (both) void Promise.all([store.get('fast.neat'), store.get('fast.quick')]).then(([a, b]) => { if (live && a && b && a.of === b.of) setFast([a, b]) }, () => undefined); return () => { live = false } }, [store, both, ids])
  const clear = async () => {
    try { await store.clear() } catch { setMsg('That didn’t delete. Try again.'); return }
    flushSync(() => { setSure(false); setMsg('All of it is deleted.') })
    heading.current?.focus({ preventScroll: true })
  }
  return (
    <section className="section" aria-labelledby="hw-mine">
      <h2 id="hw-mine" ref={heading} tabIndex={-1}>Your writing</h2>
      <p className="lead">{PRIVATE}</p>
      <p role="status" className="hw-note">{msg}</p>
      {both && fast && (
        <details className="jv-unit">
          <summary><h3>Your newest fast copy</h3></summary>
          <div className="hw-both">{fast.map((x, i) => <Copied key={x.id} name={i ? 'Fast' : 'Neat'} level={4} c={{ strokes: x.strokes, wide: x.wide, ms: x.ms ?? 0, letters: x.letters ?? 0 }} />)}</div>
        </details>
      )}
      {ids.size > 0 && (sure ? (
        <div className="sure" role="group" aria-label="Delete all your writing?">
          <p ref={ask} tabIndex={-1}><b>Delete all your writing?</b> It goes for good, and the app has no other copy. The list of letters you’ve done stays.</p>
          <div className="fb-actions">
            <button type="button" className="secondary" onClick={() => void clear()}>Delete it all</button>
            <button type="button" className="quiet" onClick={() => setSure(false)}>Keep it</button>
          </div>
        </div>
      ) : <button type="button" className="quiet" onClick={() => { setMsg(''); setSure(true) }}>{letters ? `Delete all your writing (${letters} letter${letters === 1 ? '' : 's'}${both ? ' and a fast copy' : ''})` : 'Delete all your writing'}</button>)}
    </section>
  )
}
