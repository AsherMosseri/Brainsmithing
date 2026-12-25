// One Java question: what to do, the code with its places to type, a row of
// signs above the phone's keyboard, and what came of each try. The rules for
// tries and hints are in subjects/java/sitting.ts.

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { flushSync } from 'react-dom'
import { answerText } from '../../gen/java/index.ts'
import { filled, inputs, keyAnswer, textOf, usedBy, type Answer, type Piece, type Problem } from '../../gen/java/program.ts'
import { check, comesBack, fixed, hasHints, hint, hintsNow, lastOne, problemNow, ready, showMe, typing, type Sitting, type Took } from '../../subjects/java/sitting.ts'
import { likelyInput } from '../ctx.tsx'
import { isTextEntry } from '../../app/shortcuts.ts'
import { arrive } from '../focus.ts'
import { Arrow, Miss, Right } from '../icons.tsx'
import { useKeys } from '../play/keys.ts'
import { Head } from '../play/kit.tsx'
import { Hint } from '../Session.tsx'
import { watchAway } from '../timing.ts'
import { useRoom } from '../useRoom.ts'
import { Blank, Colored, Line, LineBox, Lines } from './Code.tsx'
import { indentOf, useField } from './field.ts'
import { KeyRow } from './Keys.tsx'

const HINTS = ['The idea', 'One run, a step at a time', 'Where to look']

export function Question({ s, title, again, unkept, onChange, onStop, onNext }: {
  s: Sitting; title: string
  /** This sitting was picked up again: its first question's time says nothing. */
  again: boolean
  /** The device isn't saving. */
  unkept: boolean
  onChange: (s: Sitting) => void; onStop: () => void; onNext: () => void
}) {
  const p = problemNow(s), { now } = s, over = now.done !== null
  const screen = useRef<HTMLDivElement>(null), scroll = useRef<HTMLElement>(null), ask = useRef<HTMLHeadingElement>(null), go = useRef<HTMLButtonElement>(null), said = useRef<HTMLDivElement>(null), hinted = useRef<HTMLDivElement>(null)
  const room = useRoom(screen)
  const { into, onFocus } = useField(scroll)
  const since = useRef(0), away = useRef(again)
  useEffect(() => { since.current = performance.now(); if (over) go.current?.focus({ preventScroll: true }); else arrive(ask.current, document.activeElement) }, []) // oxlint-disable-line react/exhaustive-deps -- once, as it opens
  useEffect(() => watchAway(window, document, () => { away.current = true }), [])
  // The keyboard coming up, or growing a row of words, can cover the box it came up for: whenever what's visible changes, the box is brought back into it. After useRoom, which fits the screen to it first.
  useLayoutEffect(() => {
    const see = () => { const el = document.activeElement; if (el?.classList.contains('jv-blank')) el.scrollIntoView({ block: 'nearest' }) }
    const both = () => { see(); requestAnimationFrame(see) }
    see()
    const vv = window.visualViewport
    vv?.addEventListener('resize', both)
    window.addEventListener('resize', both)
    return () => { vv?.removeEventListener('resize', both); window.removeEventListener('resize', both) }
  }, [room])
  const took = (): Took => ({ ms: performance.now() - since.current, vis: !away.current, inp: likelyInput() })
  const can = !over && ready(p, now.answer)

  /** After a try: on to Next once it's over; else what was said about it is brought into view, and the cursor stays. */
  const settle = (to: Sitting) => {
    flushSync(() => onChange(to))
    if (to.now.done) { go.current?.focus({ preventScroll: true }); said.current?.scrollIntoView({ block: 'start' }) }
    else said.current?.scrollIntoView({ block: 'nearest' })
  }
  const tryIt = () => {
    if (over) return
    if (can) { settle(check(s, took())); return }
    // Enter in one blank with another still empty goes on to that one.
    scroll.current?.querySelectorAll<HTMLInputElement>('.jv-blank').forEach((x, _, all) => { if (x === [...all].find((y) => !y.value.trim())) x.focus() })
  }
  const show = () => settle(showMe(s, took()))
  const more = () => { flushSync(() => onChange(hint(s))); hinted.current?.lastElementChild?.scrollIntoView({ block: 'nearest' }); (hinted.current?.lastElementChild as HTMLElement | null)?.focus({ preventScroll: true }) }
  const type = (a: Partial<Answer>) => onChange(typing(s, { ...now.answer, ...a }))
  useKeys((key) => {
    if (key === 'Escape') { onStop(); return true }
    if (key === 'Enter') { if (over) onNext(); else tryIt(); return true }
    // The first letter or sign typed goes to the box, and focus with it: the rest it takes itself.
    if (!over && /^[!-~]$/.test(key)) return into(key)
  })

  const { given } = p.draft, hints = hasHints(s) ? hintsNow(s) : []
  const back = comesBack(s)
  return (
    <div ref={screen} className={`screen session editing jv${room}`} onFocus={onFocus}
      // Everywhere else on the screen Esc is useKeys's. In a box it does what Stop says too, but not while it's closing the phone's or the Mac's own list of words.
      onKeyDown={(e) => { if (e.key === 'Escape' && !e.nativeEvent.isComposing && isTextEntry(e.target)) { e.preventDefault(); onStop() } }}>
      <Head title={title} onStop={onStop} right={`${s.at + 1} of ${s.asks.length}`} />
      <Unkept on={unkept} />
      <section ref={scroll} className="jv-scroll" tabIndex={0} aria-label="The question">
        <h1 ref={ask} tabIndex={-1} className="prompt long story jv-ask">{p.draft.ask}</h1>
        {given && (p.draft.level ?? 'body') === 'body' && <p className="jv-given">Already there: <code><Colored>{given}</Colored></code></p>}
        <CodeToFill key={`${p.skill}${p.kind}${p.seed}`} p={p} a={now.answer} over={over} type={type} onEnter={tryIt} />
        {p.draft.beside && <div className="jv-beside"><p className="skill">Another class, already written</p><Lines label="Another class" code={p.draft.beside.split('\n')} /></div>}
        <div ref={said} className={now.said || over ? 'feedback shown' : undefined}>
          <div aria-live="polite">
            {now.said && <Said p={p} said={now.said} over={over} />}
            {over && <Over p={p} s={s} />}
          </div>
          {over && (
            <div className="fb-actions">
              {(now.misses > 0) && <button type="button" className="quiet" disabled={!!now.fix} onClick={() => { flushSync(() => onChange(fixed(s, 'right'))); go.current?.focus({ preventScroll: true }) }}>{now.fix === 'right' ? 'Counted as right' : 'I was right'}</button>}
              <button type="button" className="quiet" disabled={!!now.fix} onClick={() => { flushSync(() => onChange(fixed(s, 'report'))); go.current?.focus({ preventScroll: true }) }}>{now.fix === 'report' ? 'Reported' : 'Report a problem'}</button>
            </div>
          )}
          {back && <p className="gate-note">Another one like it comes at the end.</p>}
        </div>
        {!over && (
          <>
            <div ref={hinted}>
              {hints.slice(0, now.hints).map((h, i) => (
                <div key={i} tabIndex={-1} className="jv-hint">
                  <p className="skill">{hints.length === 3 ? HINTS[i] : i ? HINTS[2] : HINTS[0]}</p>
                  {h.map((x, n) => <p key={n}>{x}</p>)}
                </div>
              ))}
            </div>
            <div className="hint-row">
              {now.hints < hints.length && <button type="button" className="linkish" onClick={more}>{now.hints ? 'Another hint' : 'Show a hint'}</button>}
              <button type="button" className="linkish" onClick={show}>Show me</button>
            </div>
          </>
        )}
      </section>
      {!over && <KeyRow into={into} />}
      <div className="actionbar jv-bar">
        <button ref={go} type="button" className="primary" disabled={!over && !can} onMouseDown={(e) => { if (!over) e.preventDefault() }} onClick={(e) => { if (!over) tryIt(); else if (e.detail < 2) onNext() }}>{over ? (lastOne(s) ? 'Finish' : 'Next') : 'Check'}<Hint k="Enter" /></button>
      </div>
    </div>
  )
}

/** Said when the device won't keep what's done here, and again when it will. */
export const Unkept = ({ on }: { on: boolean }) => <p role="status" className={on ? 'note' : 'visually-hidden'}>{on ? 'This device isn’t saving right now. You can go on, but what you do here may not be kept.' : ''}</p>
/** What a try came to, when it wasn't right. */
function Said({ p, said, over }: { p: Problem; said: NonNullable<Sitting['now']['said']>; over: boolean }) {
  const used = said.say.some((x) => x.startsWith('Wanted: ')) ? usedBy(p.draft) : []
  return (
    <>
      <p className={`verdict ${said.v === 'miss' ? 'wrong' : 'jv-slip'}`}>{said.v === 'miss' && <Miss />}{said.v === 'miss' ? 'Not yet.' : said.v === 'beyond' ? 'This page can’t read that.' : 'Almost.'}</p>
      {used.length > 0 && <Used code={used} />}
      {said.say.map((x, i) => <p key={i} className="jv-told">{x}</p>)}
      {!over && <p className="gate-note">{said.v === 'miss' ? 'One more try, then the answer shows.' : 'That one isn’t counted. Try it again.'}</p>}
    </>
  )
}
/** Right, or one answer that works, and why. */
function Over({ p, s }: { p: Problem; s: Sitting }) {
  const { now } = s, right = now.done === 'right', key = keyAnswer(p)
  const marked = new Set(p.kind === 'fix' ? [p.bug!.line] : p.lines.flatMap((row, i) => (row.some((x) => typeof x !== 'string') ? [i] : [])))
  return (
    <>
      {right && <p className="verdict right"><Right />{now.misses ? 'That works.' : 'Right.'}</p>}
      {right && p.kind !== 'says' && <Checked p={p} printed={now.printed} />}
      {!right && (p.kind === 'says' ? <><p className="jv-label">It prints</p><p className="jv-out">{answerText(p)}</p></> : <><p className="jv-label">One that works</p><Lines label="One that works" code={filled(p, key)} marked={marked} /></>)}
      {p.draft.why && <p className="slip">{p.draft.why}</p>}
    </>
  )
}
/** The code that called it, for a method or a class. */
const Used = ({ code }: { code: readonly string[] }) => <><p className="jv-label">Tried with</p><p className="jv-out">{code.join('\n')}</p></>
/** What it did with the values it was tried on: three at most. */
function Checked({ p, printed }: { p: Problem; printed: readonly string[] }) {
  const runs = printed.slice(0, 3).map((o, i) => ({ given: inputs(p.draft, i), lines: o.trimEnd().split('\n').filter(Boolean).slice(0, 6) })).filter((x) => x.lines.length)
  if (!runs.length) return null
  const used = usedBy(p.draft)
  return (
    <div className="jv-runs">
      {used.length > 0 && <Used code={used} />}
      {runs.map((x, i) => <div key={i}><p className="jv-label">{x.given ? `With ${x.given}` : used.length ? 'It prints' : 'When it runs'}</p><p className="jv-out">{x.lines.join('\n')}</p></div>)}
    </div>
  )
}

interface Fills { p: Problem; a: Answer; over: boolean; type: (a: Partial<Answer>) => void; onEnter: () => void }
/** The code, with whatever this kind of question has to type, move or change. */
function CodeToFill({ p, a, over, type, onEnter }: Fills) {
  if (p.kind === 'says') {
    return (
      <>
        <Lines label="The code" code={p.lines.map((row) => textOf(row))} />
        <label className="jv-prints"><span>It prints</span><LineBox label="It prints" value={a.typed[0]} readOnly={over} onChange={(v) => type({ typed: [v] })} onEnter={onEnter} /></label>
      </>
    )
  }
  if (p.kind === 'fix') return <Fix p={p} a={a} over={over} type={type} onEnter={onEnter} />
  if (p.kind === 'order') return <Order p={p} a={a} over={over} type={type} onEnter={onEnter} />
  return <ol className="jv-code" aria-label="The code">{p.lines.map((row, i) => <Row key={i} n={i + 1} row={row} a={a} over={over} type={type} onEnter={onEnter} />)}</ol>
}

function put(a: Answer, i: number, v: string): Partial<Answer> { return { typed: a.typed.map((x, n) => (n === i ? v : x)) } }
function Row({ n, row, a, over, type, onEnter, after }: { n: number; row: readonly Piece[]; a: Answer; over: boolean; type: (a: Partial<Answer>) => void; onEnter: () => void; after?: ReactNode }) {
  const indent = typeof row[0] === 'string' ? indentOf(row[0]) : 0, holes = row.filter((x) => typeof x !== 'string')
  // The whole line is the answer: a box as wide as the page, that wraps.
  const alone = holes.length === 1 && row.every((x) => typeof x !== 'string' || !x.trim())
  return (
    <Line n={n} indent={indent} after={after} className={alone ? 'jv-alone' : undefined}>
      {alone ? <LineBox label={`Line ${n}`} value={a.typed[holes[0].hole]} readOnly={over} onChange={(v) => type(put(a, holes[0].hole, v))} onEnter={onEnter} />
        : row.map((x, i) => (typeof x === 'string' ? <code key={i}><Colored>{i ? x : x.trimStart()}</Colored></code>
          : <Blank key={i} label={holes.length > 1 ? `Blank ${holes.indexOf(x) + 1} on line ${n}` : `Blank on line ${n}`} value={a.typed[x.hole]} readOnly={over} onChange={(v) => type(put(a, x.hole, v))} onEnter={onEnter} />))}
    </Line>
  )
}

/** Lines to put in order, each moved a place at a time by its own two buttons. */
function Order({ p, a, over, type, onEnter }: Fills) {
  const list = useRef<HTMLOListElement>(null)
  const [told, setTold] = useState('')
  const order = a.order ?? p.start
  const move = (at: number, by: 1 | -1) => {
    const to = at + by
    if (to < 0 || to >= order.length) return
    const next = [...order];
    [next[at], next[to]] = [next[to], next[at]]
    flushSync(() => { type({ order: next }); setTold(`Now line ${to + 1} of ${order.length}: ${textOf(p.lines[order[at]], 'blank').trim()}`) })
    // The line's own button keeps focus, wherever the line went.
    list.current?.querySelector<HTMLElement>(`[data-line="${order[at]}"] [data-by="${by}"]`)?.focus({ preventScroll: true })
  }
  return (
    <>
      <ol ref={list} className="jv-code jv-order" aria-label="The lines to put in order">
        {order.map((line, at) => (
          <Row key={line} n={at + 1} row={p.lines[line]} a={a} over={over} type={type} onEnter={onEnter} after={(
            <div className="jv-moves" data-line={line}>
              {!over && ([-1, 1] as const).map((by) => (
                <button key={by} type="button" data-by={by} aria-label={`Move line ${at + 1} ${by < 0 ? 'up' : 'down'}`} aria-disabled={(by < 0 ? at === 0 : at === order.length - 1) || undefined} onClick={() => move(at, by)}><Arrow turn={by * 90} /></button>
              ))}
            </div>
          )} />
        ))}
      </ol>
      <p className="visually-hidden" role="status">{told}</p>
    </>
  )
}

/** Code with a mistake: choose a line, and change it. */
function Fix({ p, a, over, type, onEnter }: Fills) {
  const list = useRef<HTMLOListElement>(null)
  const lines = p.lines.map((row) => textOf(row)), at = a.edit?.line ?? -1
  const open = (line: number) => {
    flushSync(() => type({ edit: { line, text: lines[line] } }))
    const box = list.current?.querySelector('textarea')
    box?.focus()
    box?.setSelectionRange(box.value.length, box.value.length)
  }
  const close = () => { flushSync(() => type({ edit: undefined })); list.current?.querySelectorAll<HTMLElement>('.jv-pick')[0]?.focus({ preventScroll: true }) }
  return (
    <>
      {!over && <p className="jv-given">{at < 0 ? 'Choose the line to change.' : 'Change it, or choose another line.'}</p>}
      <ol ref={list} className="jv-code jv-fix" aria-label="The code">
        {lines.map((line, i) => {
          const indent = indentOf(line), text = line.trimStart()
          return (
            <Line key={i} n={i + 1} indent={indent} after={at === i && !over ? <button type="button" className="linkish jv-back" onClick={close}>Put it back</button> : undefined}>
              {at === i ? <LineBox label={`Line ${i + 1}`} value={a.edit!.text.trimStart()} readOnly={over} onChange={(v) => type({ edit: { line: i, text: ' '.repeat(indent) + v } })} onEnter={onEnter} />
                : over || !text ? <code><Colored>{text}</Colored></code>
                  : <button type="button" className="jv-pick" onClick={() => open(i)}><span className="visually-hidden">Change line {i + 1}: </span><code><Colored>{text}</Colored></code></button>}
            </Line>
          )
        })}
      </ol>
    </>
  )
}
