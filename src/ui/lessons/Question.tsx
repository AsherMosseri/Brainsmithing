// The frame of one question on a lesson page: what's asked, a place to answer, a
// row of keys above the phone's keyboard, and what came of each try. What's in
// it is the page's own (ui/java, ui/spanish). The rules for tries and hints are
// in subjects/lessons/sitting.ts.

import { useEffect, useLayoutEffect, useRef, type ReactNode } from 'react'
import { flushSync } from 'react-dom'
import { isTextEntry } from '../../app/shortcuts.ts'
import { hasHints, isWaiting, placeOf, type Now, type Sitting, type Sittings, type Took } from '../../subjects/lessons/sitting.ts'
import type { Skilled } from '../../subjects/lessons/catalog.ts'
import { likelyInput } from '../ctx.tsx'
import { arrive } from '../focus.ts'
import { Miss, Right } from '../icons.tsx'
import { useKeys } from '../play/keys.ts'
import { Head } from '../play/kit.tsx'
import { Hint } from '../Session.tsx'
import { watchAway } from '../timing.ts'
import type { Scratch } from '../scratch/Scratch.tsx'
import { useRoom } from '../useRoom.ts'
import { bringIn, useField } from './field.ts'
import { KeyRow, type Key } from './Keys.tsx'

export interface QuestionProps<K extends string, A> {
  s: Sitting<K, A>; title: string
  /** This sitting was picked up again: its first question's time says nothing. */
  again: boolean
  /** The device isn't saving. */
  unkept: boolean
  onChange: (s: Sitting<K, A>) => void; onStop: () => void; onNext: () => void
  /** Asked among other subjects' questions (Over.tsx). */
  among?: Among
}
export interface Among {
  /** The subject it's from. */
  from: string
  /** Which question this is, and of how many, and whether anything comes after it. */
  place: readonly [number, number]
  last: boolean
  /** It was missed, and another like it is still to come. */
  back: boolean
  /** Opens the lesson it's from, once it's been missed. */
  onLesson: () => void
  /** Goes on without the ones that have to be heard. */
  onSkip: () => void
}
/** What a page's answer area is handed. */
export interface Fill<A> { a: A; over: boolean; type: (a: Partial<A>) => void; onEnter: () => void }
interface Parts<K extends string, S extends Skilled, P, A extends object> extends QuestionProps<K, A> {
  sit: Sittings<K, S, P, A>
  ask: ReactNode
  body: (f: Fill<A>) => ReactNode
  /** More about a try than its own words, above them and under them. */
  before?: ReactNode
  after?: ReactNode
  /** What's said of an answer the page doesn't know, or can't read. */
  strange: string
  /** Shown once it's over. */
  end: ReactNode
  /** How what's said about a try, and a hint, is set: with its code or its Spanish apart. */
  text?: (s: string) => ReactNode
  /** What the hint at `i` of `n` is called. */
  hintName: (i: number, n: number) => string
  keys: { label: string; keys: readonly Key[] } | null
  /** The key that checks, where Enter has another use in the box. */
  checks?: string
  /** A key the question itself has a use for. Enter comes here first too, until the question is over. */
  onKey?: (key: string, f: Fill<A>) => boolean
  /** Nothing to answer yet, as when nothing has been heard: no hints, no answer shown, no keys. */
  shut?: boolean
  /** Paper to work it out on, where the question has a use for some. */
  scratch?: Scratch | null
}

export function QuestionFrame<K extends string, S extends Skilled, P, A extends object>({ s, title, again, unkept, among, onChange, onStop, onNext: goOn, sit, ask, body, before, after, strange, end, text = (x) => x, hintName, keys, checks = 'Enter', onKey, shut = false, scratch }: Parts<K, S, P, A>) {
  const p = sit.problemNow(s), { now } = s, over = now.done !== null, waiting = isWaiting(s), aside = now.done === 'aside', [place, of] = among?.place ?? placeOf(s), last = among ? among.last : sit.lastOne(s)
  const screen = useRef<HTMLDivElement>(null), scroll = useRef<HTMLElement>(null), head = useRef<HTMLHeadingElement>(null), go = useRef<HTMLButtonElement>(null), said = useRef<HTMLDivElement>(null), hinted = useRef<HTMLDivElement>(null), same = useRef<HTMLParagraphElement>(null)
  const room = useRoom(screen)
  const { into, onFocus } = useField(scroll)
  const since = useRef(0), away = useRef(again)
  useEffect(() => { since.current = performance.now(); if (over) go.current?.focus({ preventScroll: true }); else arrive(head.current, document.activeElement) }, []) // oxlint-disable-line react/exhaustive-deps -- once, as it opens
  useEffect(() => watchAway(window, document, () => { away.current = true }), [])
  // The keyboard coming up, or growing a row of words, can cover the box it came up for: whenever what's visible changes, the box is brought back into it. After useRoom, which fits the screen to it first.
  useLayoutEffect(() => {
    const see = () => { const el = document.activeElement; if (el?.classList.contains('jv-blank')) bringIn(el) }
    const both = () => { see(); requestAnimationFrame(see) }
    see()
    const vv = window.visualViewport
    vv?.addEventListener('resize', both)
    window.addEventListener('resize', both)
    return () => { vv?.removeEventListener('resize', both); window.removeEventListener('resize', both) }
  }, [room])
  const onNext = () => { scratch?.done(); goOn() }
  const took = (): Took => ({ ms: performance.now() - since.current, vis: !away.current, inp: likelyInput() })
  const can = !over && !waiting && !shut && sit.ready(p, now.answer)

  /** After a try: on to Next once it's over, or to the question whether it was right; else what was said about it is brought into view, and the cursor stays. */
  const settle = (to: Sitting<K, A>) => {
    flushSync(() => onChange(to))
    if (to.now.done) { go.current?.focus({ preventScroll: true }); said.current?.scrollIntoView({ block: 'start' }) }
    else if (isWaiting(to)) { same.current?.focus({ preventScroll: true }); said.current?.scrollIntoView({ block: 'start' }) }
    else said.current?.scrollIntoView({ block: 'nearest' })
  }
  const tryIt = () => {
    if (over || waiting) return
    if (can) { settle(sit.check(s, took())); return }
    // Enter in one blank with another still empty goes on to that one.
    scroll.current?.querySelectorAll<HTMLInputElement>('.jv-blank').forEach((x, _, all) => { if (x === [...all].find((y) => !y.value.trim())) x.focus() })
  }
  const show = () => settle(sit.showMe(s, took()))
  const more = () => { flushSync(() => onChange(sit.hint(s))); hinted.current?.lastElementChild?.scrollIntoView({ block: 'nearest' }); (hinted.current?.lastElementChild as HTMLElement | null)?.focus({ preventScroll: true }) }
  const mark = (fix: 'right' | 'report') => { flushSync(() => onChange(sit.fixed(s, fix))); go.current?.focus({ preventScroll: true }) }
  const fill: Fill<A> = { a: now.answer, over: over || waiting, type: (a) => onChange(sit.typing(s, { ...now.answer, ...a })), onEnter: tryIt }
  useKeys((key, { single }) => {
    if (key === 'Escape') { onStop(); return true }
    if (key === 'Enter') { if (over) onNext(); else if (!onKey?.('Enter', fill)) tryIt(); return true }
    if (!over && !waiting && (single || key.length > 1) && onKey?.(key, fill)) return true
    // The first letter or sign typed goes to the box, and focus with it: the rest it takes itself.
    if (!over && /^[!-~\u00a1-\u017f]$/.test(key)) return into(key)
  })

  const hints = hasHints(s) ? sit.hintsNow(s) : []
  const back = among ? among.back : sit.comesBack(s)
  const asked = (
    <>
      {among && <p id="jv-from" className="skill">{among.from}</p>}
      <h1 ref={head} tabIndex={-1} className="prompt long story jv-ask" aria-describedby={among && 'jv-from'}>{ask}</h1>
      {body(fill) /* oxlint-disable-line react/refs -- nothing in it is called while drawing, only by a key or a press */}
      <div ref={said} className={now.said || over ? 'feedback shown' : undefined}>
        <div aria-live="polite">
          {aside && <Aside last={last} />}
          {now.said && now.own !== 'yes' && <Said said={now.said} over={over} strange={strange} text={text} once={over && now.misses === 1} before={before} after={after} />}
          {waiting && <p ref={same} id="jv-same" tabIndex={-1} className="jv-same">Did you say the same thing?</p>}
          {over && !aside && end}
        </div>
        {over && !aside && (
          <div className="fb-actions">
            {among && (now.misses > 0 || now.done === 'shown') && <button type="button" className="quiet" onClick={among.onLesson}>See the lesson</button>}
            {((now.misses > 0 && now.own === undefined) || now.fix === 'right') && <button type="button" className="quiet" disabled={!!now.fix} onClick={() => mark('right')}>{now.fix === 'right' ? 'Counted as right' : 'I was right'}</button>}
            <button type="button" className="quiet" disabled={!!now.fix} onClick={() => mark('report')}>{now.fix === 'report' ? 'Reported' : 'Report a problem'}</button>
          </div>
        )}
        {back && <p className="gate-note">Another one like it comes at the end.</p>}
      </div>
      {!over && (
        <>
          <div ref={hinted}>
            {hints.slice(0, now.hints).map((h, i) => (
              <div key={i} tabIndex={-1} className="jv-hint">
                <p className="skill">{hintName(i, hints.length)}</p>
                {h.map((x, n) => <p key={n}>{text(x)}</p>)}
              </div>
            ))}
          </div>
          {!waiting && !shut && (
            <div className="hint-row">
              {now.hints < hints.length && <button type="button" className="linkish" onClick={more}>{now.hints ? 'Another hint' : 'Show a hint'}</button>}
              <button type="button" className="linkish" onClick={show}>Show me</button>
            </div>
          )}
        </>
      )}
    </>
  )
  return (
    <div ref={screen} className={`screen session editing jv${room}${scratch?.open ? ' padded' : ''}`} onFocus={onFocus}
      // Everywhere else on the screen Esc is useKeys's. In a box it does what Stop says too, but not while it's closing the phone's or the Mac's own list of words.
      onKeyDown={(e) => { if (e.key === 'Escape' && !e.nativeEvent.isComposing && isTextEntry(e.target)) { e.preventDefault(); onStop() } }}>
      <Head title={title} onStop={onStop} right={`${place} of ${of}`} tool={scratch?.tool} />
      <Unkept on={unkept} />
      <section ref={scroll} className="jv-scroll" tabIndex={0} aria-label="The question">
        {scratch ? <div className="jv-beside"><div>{asked}</div>{scratch.paper}</div> : asked}
      </section>
      {!over && !waiting && !shut && keys && <KeyRow keys={keys.keys} label={keys.label} into={into} />}
      {waiting ? (
        <div className="actionbar jv-bar jv-two" role="group" aria-labelledby="jv-same">
          <button type="button" className="secondary" onClick={() => settle(sit.own(s, true, took()))}>Yes, mine works</button>
          <button type="button" className="secondary" onClick={() => settle(sit.own(s, false, took()))}>No, I missed it</button>
        </div>
      ) : <div className="actionbar jv-bar">
        <button ref={go} type="button" className="primary" disabled={!over && !can} onMouseDown={(e) => { if (!over) e.preventDefault() }} onClick={(e) => { if (!over) tryIt(); else if (e.detail < 2) onNext() }}>{over ? (last ? 'Finish' : 'Next') : 'Check'}<Hint k={over ? 'Enter' : checks} /></button>
      </div>}
    </div>
  )
}

/** In "I know this", what may be right says no more than that until it's over: a model would give the rest away. */
const Aside = ({ last }: { last: boolean }) => (
  <>
    <p className="verdict jv-slip">That may be right. This app can’t tell.</p>
    <p className="gate-note">{last ? 'It isn’t counted.' : 'It isn’t counted. Another one comes in its place.'}</p>
  </>
)

/** Said when the device won't keep what's done here, and again when it will. */
export const Unkept = ({ on }: { on: boolean }) => <p role="status" className={on ? 'note' : 'visually-hidden'}>{on ? 'This device isn’t saving right now. You can go on, but what you do here may not be kept.' : ''}</p>
/** What a try came to, when it wasn't right. */
function Said({ said, over, once, strange, text, before, after }: { said: NonNullable<Now<unknown>['said']>; over: boolean; /** A miss that had no second try. */ once: boolean; strange: string; text: (s: string) => ReactNode; before?: ReactNode; after?: ReactNode }) {
  return (
    <>
      <p className={`verdict ${said.v === 'miss' ? 'wrong' : 'jv-slip'}`}>{said.v === 'miss' && <Miss />}{said.v === 'miss' ? once ? 'Not quite.' : 'Not yet.' : said.v === 'beyond' || said.v === 'unsure' ? strange : 'Almost.'}</p>
      {before}
      {said.say.map((x, i) => <p key={i} className="jv-told">{text(x)}</p>)}
      {after}
      {!over && said.v !== 'unsure' && <p className="gate-note">{said.v === 'miss' ? 'One more try, then the answer shows.' : 'That one isn’t counted. Try it again.'}</p>}
    </>
  )
}
/** "Right.", or "That works." after a try that wasn't. */
export const RightNow = ({ now }: { now: Now<unknown> }) => (now.done === 'right' ? <p className="verdict right"><Right />{now.misses ? 'That works.' : 'Right.'}</p> : null)
