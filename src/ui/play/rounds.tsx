// One round of each game: what it shows, how it's answered, and what it says
// after. Sitting.tsx deals them and keeps the count. Only Number recall and Lit
// path show something for a moment; everything else waits as long as it takes.

import { useEffect, useRef, useState, type ReactNode } from 'react'
import { display, press } from '../../app/keypad.ts'
import { ASKED, isMatch, matchesIn, SLIPS } from '../../games/brain/back.ts'
import type { Dealt } from '../../games/brain/deal.ts'
import { sayFigure } from '../../games/brain/figure.ts'
import { isNear, numberAt, placeOf, plain, type Spot } from '../../games/brain/line.ts'
import type { Board, Sequence } from '../../games/brain/missing.ts'
import { GAP_MS, PATH_SIDE, SHOW_MS, spot, wanted } from '../../games/brain/recall.ts'
import { isTrio, whyTrio, type Deal } from '../../games/brain/trios.ts'
import { sayShape, type Turned } from '../../games/brain/turned.ts'
import { list } from '../../games/logic/grid.ts'
import { Arrow } from '../icons.tsx'
import { Hint, Keypad } from '../Session.tsx'
import { watchAway } from '../timing.ts'
import { FigureArt, ShapeArt } from './art.tsx'
import { useKeys } from './keys.ts'
import { Ask, Bar, Result, Tiles } from './kit.tsx'

export interface Answered { resp: string; ok: boolean }

export interface RoundProps {
  /** Set once it's answered. */
  done: Answered | null
  last: boolean
  onAnswer: (resp: string, ok: boolean) => void
  onNext: () => void
  /** Deals this round again with something new: after the app was away while it was showing. */
  onAgain: () => void
}

export function RoundView({ dealt, ...p }: RoundProps & { dealt: Dealt }) {
  switch (dealt.id) {
    case 'recall': return <Recall {...p} seq={dealt.seq} backward={dealt.backward} />
    case 'path': return <PathRound {...p} seq={dealt.seq} backward={dealt.backward} />
    case 'back': return <Back {...p} xs={dealt.letters} back={dealt.back} />
    case 'shapes': return <Shapes {...p} board={dealt.board} />
    case 'numbers': return <Numbers {...p} seq={dealt.seq} />
    case 'trios': return <Trios {...p} deal={dealt.deal} />
    case 'turned': return <TurnedRound {...p} t={dealt.t} />
    case 'line': return <Line {...p} spot={dealt.spot} />
  }
}

/** Enter checks or goes on. */
function useEnter({ ready, done, onCheck, onNext, more }: { ready: boolean; done: boolean; onCheck: () => void; onNext: () => void; more?: (key: string, single: boolean, e: KeyboardEvent) => boolean | void }) {
  useKeys((k, { single, e }) => {
    if (k === 'Enter') { if (done) onNext(); else if (ready) onCheck(); return true }
    return done ? false : more?.(k, single, e)
  })
}

// ---------- shown for a moment, then given back ----------

/** Shows items one at a time: which one is showing (-1 between them), whether that's over, or that the app was away and it stopped. */
function useShowing(count: number): { at: number; over: boolean; away: boolean } {
  const [st, setSt] = useState({ at: -1, k: 0, over: false, away: false })
  useEffect(() => {
    if (st.over || st.away) return
    const next = st.at === -1
      ? setTimeout(() => setSt((s) => (s.k >= count ? { ...s, over: true } : { ...s, at: s.k })), GAP_MS)
      : setTimeout(() => setSt((s) => ({ ...s, at: -1, k: s.k + 1 })), SHOW_MS)
    return () => clearTimeout(next)
  }, [st, count])
  useEffect(() => watchAway(window, document, () => setSt((s) => (s.over ? s : { ...s, away: true }))), [])
  return st
}

function Away({ what, onAgain }: { what: string; onAgain: () => void }) {
  useKeys((k) => { if (k === 'Enter') { onAgain(); return true } })
  return (
    <>
      <div className="item">
        <Ask on="away">Paused</Ask>
        <p className="lead">The app was out of sight for a moment, so this one is put away. Nothing is counted.</p>
      </div>
      <div className="actionbar"><button type="button" className="primary" onClick={onAgain}>Show {what}<Hint k="Enter" /></button></div>
    </>
  )
}

function Recall({ seq, backward, done, last, onAnswer, onNext, onAgain }: RoundProps & { seq: number[]; backward: boolean }) {
  const show = useShowing(seq.length)
  const [typed, setTyped] = useState('')
  const want = wanted(seq, backward).join('')
  const check = () => onAnswer([...typed].join(' '), typed === want)
  const add = (d: string) => setTyped((x) => (x.length < seq.length ? x + d : x))
  const ready = typed.length === seq.length
  useEnter({ ready, done: done !== null, onCheck: check, onNext, more: (k) => {
    if (!show.over) return
    if (/^[1-9]$/.test(k)) { add(k); return true }
    if (k === 'Backspace') { setTyped((x) => x.slice(0, -1)); return true }
  } })
  if (show.away) return <Away what="new digits" onAgain={onAgain} />
  if (!show.over) {
    return (
      <div className="item">
        <Ask on="show">Remember these, {backward ? 'to type backward' : 'in order'}</Ask>
        <p className="pl-flash" aria-live="assertive">{show.at === -1 ? '\u00a0' : seq[show.at]}</p>
      </div>
    )
  }
  return (
    <>
      <div className="item">
        <Ask on="type">{backward ? 'Type them backward, the last one first' : 'Type them in order'}</Ask>
        <output className={`answer pl-digits${typed ? '' : ' empty'}`} aria-label="Your answer">{[...typed].join(' ')}{!done && <span className="caret" aria-hidden="true" />}</output>
        <Result ok={done && done.ok}>{done && !done.ok && <p className="slip">{backward ? 'Backward, they were' : 'They were'} {[...want].join(' ')}.</p>}</Result>
      </div>
      <div className="pad">
        <Digits n={9} disabled={done !== null} onDigit={(d) => add(String(d))} extra={{ label: 'Delete', face: 'Delete', on: () => setTyped((x) => x.slice(0, -1)) }} />
        <Bar ready={ready} done={done !== null} last={last} onCheck={check} onNext={onNext} />
      </div>
    </>
  )
}

/** Number keys, 44 px or more on the smallest phone: 1 to `n`, and one more. */
export function Digits({ n, disabled, onDigit, extra, dim }: {
  n: number; disabled?: boolean; onDigit: (d: number) => void; extra: { label: string; face: ReactNode; on: () => void }
  /** Numbers that are all placed: drawn lighter, and said so. */
  dim?: (d: number) => boolean
}) {
  return (
    <div className="pl-pad" role="group" aria-label="Numbers" style={{ gridTemplateColumns: `repeat(${n > 5 ? 5 : n + 1}, minmax(0, 1fr))` }}>
      {Array.from({ length: n }, (_, i) => i + 1).map((d) => (
        <button key={d} type="button" disabled={disabled} className={dim?.(d) ? 'dim' : undefined} aria-label={dim?.(d) ? `${d}, all placed` : undefined} onClick={() => onDigit(d)}>{d}</button>
      ))}
      <button type="button" className={`word${n > 5 && n < 9 ? ` span${10 - n}` : ''}`} disabled={disabled} aria-label={extra.label} onClick={extra.on}>{extra.face}</button>
    </div>
  )
}

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

function PathRound({ seq, backward, done, last, onAnswer, onNext, onAgain }: RoundProps & { seq: number[]; backward: boolean }) {
  const show = useShowing(seq.length)
  const [picked, setPicked] = useState<number[]>([])
  const want = wanted(seq, backward), ready = picked.length === seq.length
  const check = () => onAnswer(picked.map((x) => x + 1).join(' '), picked.every((x, i) => x === want[i]))
  const back = () => setPicked((x) => x.slice(0, -1))
  useEnter({ ready, done: done !== null, onCheck: check, onNext, more: (k) => { if (k === 'Backspace' && show.over) { back(); return true } } })
  if (show.away) return <Away what="a new path" onAgain={onAgain} />
  const lit = show.at === -1 ? -1 : seq[show.at]
  // After a miss, the board shows the right order.
  const order = done && !done.ok ? want : picked
  const tiles = Array.from({ length: PATH_SIDE ** 2 }, (_, i) => {
    const k = show.over ? order.indexOf(i) : -1
    return { label: `${cap(spot(i))}${k >= 0 ? `, number ${k + 1}` : ''}`, face: k >= 0 ? k + 1 : i === lit && !show.over ? <span className="pl-lit" /> : null, pressed: k >= 0 }
  })
  return (
    <>
      <div className="item">
        <Ask on={show.over ? 'tap' : 'show'}>{!show.over ? `Watch the squares, ${backward ? 'to tap backward' : 'in order'}` : backward ? 'Tap them backward, the last one first' : 'Tap them in order'}</Ask>
        <p className="visually-hidden" aria-live="assertive">{lit === -1 || show.over ? '' : cap(spot(lit))}</p>
        <Result ok={done && done.ok}>{done && !done.ok && <p className="slip">The board shows the {backward ? 'backward order' : 'order'} now.</p>}</Result>
      </div>
      <div className="pad">
        <Tiles className="pl-path" label="Board" cols={PATH_SIDE} tiles={tiles} disabled={!show.over || done !== null}
          onPick={(i) => setPicked((x) => (x.at(-1) === i ? x.slice(0, -1) : x.includes(i) || x.length === seq.length ? x : [...x, i]))} />
        {show.over && !done && <div className="tools"><button type="button" className="linkish" onClick={back}>Undo</button></div>}
        {show.over && <Bar ready={ready} done={done !== null} last={last} onCheck={check} onNext={onNext} />}
      </div>
    </>
  )
}

// ---------- at the learner's own pace ----------

const nth = (n: number) => `${n}${n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] ?? 'th'}`
const WORDS = ['', 'one', 'two', 'three', 'four', 'five']

function Back({ xs, back, done, last, onAnswer, onNext }: RoundProps & { xs: string[]; back: number }) {
  const [at, setAt] = useState(0)
  const slips = useRef(0)
  const asked = at >= back
  const say = (same: boolean | null) => {
    if (done) return
    if (same !== null && same !== isMatch(xs, at, back)) slips.current++
    if (at + 1 < xs.length) setAt(at + 1)
    else onAnswer(`${ASKED - slips.current} of ${ASKED}`, slips.current <= SLIPS)
  }
  useKeys((k, { single }) => {
    if (k === 'Enter') { if (done) onNext(); else if (!asked) say(null); return true }
    if (!done && asked && single && (k === '1' || k === '2')) { say(k === '1'); return true }
  })
  const which = back === 1 ? 'the one just before it' : `the one ${WORDS[back]} before it`
  return (
    <>
      <div className="item">
        <Ask on={done ? 'done' : 'go'}>{done ? 'That set is done' : `Is each letter the same as ${which}?`}</Ask>
        {!done && <p className="lead">{asked ? `Letter ${at + 1} of ${xs.length}` : `Letter ${at + 1} of ${xs.length}. Nothing to compare yet, just remember it.`}</p>}
        {!done && <p className="pl-flash" aria-live="polite"><span className="visually-hidden">Letter {at + 1}: </span>{xs[at]}</p>}
        <Result ok={done && done.ok} yes="That went well." no="A hard one.">
          <p className="slip">{done?.resp} right. The ones that matched were the {list(matchesIn(xs, back).map((i) => nth(i + 1)))} letters.</p>
        </Result>
      </div>
      {done ? <Bar ready done last={last} onCheck={onNext} onNext={onNext} />
        : asked ? (
          <div className="actionbar pl-two">
            <button type="button" className="secondary" onClick={() => say(true)}>Same<Hint k="1" /></button>
            <button type="button" className="secondary" onClick={() => say(false)}>Different<Hint k="2" /></button>
          </div>
        ) : <div className="actionbar"><button type="button" className="primary" onClick={() => say(null)}>Next letter<Hint k="Enter" /></button></div>}
    </>
  )
}

/** Four pictures to choose from: tap one, or press its number, then Check. */
function useChoice(done: Answered | null, right: number, onAnswer: RoundProps['onAnswer'], onNext: () => void) {
  const [pick, setPick] = useState<number | null>(null)
  const check = () => { if (pick !== null) onAnswer(String(pick + 1), pick === right) }
  useEnter({ ready: pick !== null, done: done !== null, onCheck: check, onNext, more: (k, single) => { if (single && /^[1-4]$/.test(k)) { setPick(Number(k) - 1); return true } } })
  const mark = (i: number) => (!done ? undefined : i === right ? 'right' as const : i === pick ? 'wrong' as const : undefined)
  const tail = (i: number) => (!done ? '' : i === right ? ', the right one' : i === pick ? ', your choice' : '')
  return { pick, setPick, check, mark, tail }
}
const Numbered = ({ n, children }: { n: number; children: ReactNode }) => <>{children}<span className="pl-n">{n}</span></>

function Shapes({ board, done, last, onAnswer, onNext }: RoundProps & { board: Board }) {
  const c = useChoice(done, board.right, onAnswer, onNext)
  const rows = [0, 1, 2].map((r) => `Row ${r + 1}: ${board.cells.slice(r * 3, r * 3 + 3).map((f, k) => (r === 2 && k === 2 ? 'the missing one' : sayFigure(f))).join(', ')}.`)
  return (
    <>
      <div className="item">
        <Ask on="ask">Which one is missing?</Ask>
        <div className="pl-board" role="img" aria-label={rows.join(' ')}>
          {board.cells.map((f, i) => <div key={i} className={i === 8 && !done ? 'gone' : undefined}>{i < 8 || done ? <FigureArt f={f} /> : <span>?</span>}</div>)}
        </div>
        <Result ok={done && done.ok}>{board.why.map((w) => <p key={w} className="slip">{w}</p>)}</Result>
      </div>
      <div className="pad">
        <Tiles label="Choices" cols={2} className="pl-wide" disabled={done !== null} onPick={c.setPick}
          tiles={board.options.map((f, i) => ({ label: `${i + 1}: ${sayFigure(f)}${c.tail(i)}`, face: <Numbered n={i + 1}><FigureArt f={f} /></Numbered>, pressed: c.pick === i, mark: c.mark(i) }))} />
        <Bar ready={c.pick !== null} done={done !== null} last={last} onCheck={c.check} onNext={onNext} pick={c.pick} />
      </div>
    </>
  )
}

function Numbers({ seq, done, last, onAnswer, onNext }: RoundProps & { seq: Sequence }) {
  const [raw, setRaw] = useState('')
  const ready = /\d$/.test(raw)
  const check = () => onAnswer(raw.replace('−', '-'), Number(raw.replace('−', '-')) === seq.next)
  useEnter({ ready, done: done !== null, onCheck: check, onNext, more: (k) => {
    if (/^\d$/.test(k)) { setRaw((r) => press(r, k as '0')); return true }
    if (k === 'Backspace') { setRaw((r) => press(r, 'del')); return true }
  } })
  return (
    <>
      <div className="item">
        <Ask on="ask">What comes next?</Ask>
        <p className="pl-numbers">{seq.shown.join(', ')}, …</p>
        <output className={`answer${raw ? '' : ' empty'}`} aria-label="Your answer">{display(raw)}{!done && <span className="caret" aria-hidden="true" />}</output>
        <Result ok={done && done.ok}>{done && !done.ok && <p className="slip">It’s {display(String(seq.next))}.</p>}<p className="slip">{seq.why}</p></Result>
      </div>
      <div className={`pad${done ? ' answered-pad' : ''}`}>
        <Keypad disabled={done !== null} onKey={(k) => setRaw((r) => press(r, k))} />
        <Bar ready={ready} done={done !== null} last={last} onCheck={check} onNext={onNext} />
      </div>
    </>
  )
}

function Trios({ deal: d, done, last, onAnswer, onNext }: RoundProps & { deal: Deal }) {
  const [picked, setPicked] = useState<number[]>([])
  const ready = picked.length === 3, three = picked.map((i) => d.cards[i])
  const check = () => { const by = [...picked].sort((a, b) => a - b); onAnswer(by.map((i) => i + 1).join(' '), isTrio(three[0], three[1], three[2])) }
  useEnter({ ready, done: done !== null, onCheck: check, onNext })
  const [a, b, c] = d.trio.map((i) => d.cards[i])
  return (
    <>
      <div className="item">
        <Ask on="ask">Find three that go together</Ask>
        <p className="lead">Each feature has to be the same on all three, or different on all three.</p>
        <Result ok={done && done.ok}>
          {done && !done.ok && <p className="slip">{whyTrio(three[0], three[1], three[2], d.features)} The three outlined now go together.</p>}
          <p className="slip">{whyTrio(a, b, c, d.features)}</p>
        </Result>
      </div>
      <div className="pad">
        <Tiles label="Cards" cols={3} disabled={done !== null}
          onPick={(i) => setPicked((x) => (x.includes(i) ? x.filter((y) => y !== i) : x.length === 3 ? [...x.slice(1), i] : [...x, i]))}
          tiles={d.cards.map((f, i) => ({
            label: `${sayFigure(f)}${done && d.trio.includes(i as 0) ? ', one of the three' : ''}`, face: <FigureArt f={f} />, pressed: picked.includes(i),
            mark: !done ? undefined : d.trio.includes(i) ? 'right' as const : picked.includes(i) ? 'wrong' as const : undefined,
          }))} />
        <Bar ready={ready} done={done !== null} last={last} onCheck={check} onNext={onNext} />
      </div>
    </>
  )
}

function TurnedRound({ t, done, last, onAnswer, onNext }: RoundProps & { t: Turned }) {
  const c = useChoice(done, t.right, onAnswer, onNext)
  return (
    <>
      <div className="item">
        <Ask on="ask">Which one is this shape, only turned?</Ask>
        <div className="pl-model" role="img" aria-label={`The shape. ${sayShape(t.shape)}.`}><ShapeArt s={t.shape} /></div>
        <Result ok={done && done.ok}><p className="slip">{done?.ok ? 'The others are flipped over or have a square out of place.' : `Number ${t.right + 1} is the same shape turned. The others are flipped over or have a square out of place.`}</p></Result>
      </div>
      <div className="pad">
        <Tiles label="Choices" cols={4} disabled={done !== null} onPick={c.setPick}
          tiles={t.options.map((s, i) => ({ label: `${i + 1}: ${sayShape(s)}${c.tail(i)}`, face: <Numbered n={i + 1}><ShapeArt s={s} /></Numbered>, pressed: c.pick === i, mark: c.mark(i) }))} />
        <Bar ready={c.pick !== null} done={done !== null} last={last} onCheck={c.check} onNext={onNext} pick={c.pick} />
      </div>
    </>
  )
}

const NUDGE: Record<string, number> = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1, PageDown: -10, PageUp: 10, Home: -100, End: 100 }

function Line({ spot: s, done, last, onAnswer, onNext }: RoundProps & { spot: Spot }) {
  // Null until the marker is first put somewhere: a marker already out would suggest a place.
  const [at, setAt] = useState<number | null>(null)
  const bar = useRef<HTMLDivElement>(null)
  const nudge = (by: number) => setAt((x) => Math.min(100, Math.max(0, (x ?? 50) + by)))
  const check = () => { if (at !== null) onAnswer(`${Math.round(at)}%`, isNear(s, at)) }
  useEnter({ ready: at !== null, done: done !== null, onCheck: check, onNext, more: (k) => { const by = NUDGE[k]; if (by) { nudge(by); return true } } })
  const from = (x: number) => { const b = bar.current!.getBoundingClientRect(); setAt(Math.round(Math.min(100, Math.max(0, ((x - b.left) / b.width) * 100)) * 2) / 2) }
  const right = placeOf(s)
  return (
    <>
      <div className="item">
        <Ask on="ask">Where does {plain(s.n)} go?</Ask>
        <div className="pl-line" ref={bar} role="slider" tabIndex={0} aria-label={`A line from ${plain(s.lo)} to ${plain(s.hi)}`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(at ?? 50)}
          aria-valuetext={at === null ? 'Not placed yet' : `${Math.round(at)} percent of the way along`} aria-disabled={done !== null}
          onPointerDown={(e) => { if (done) return; e.currentTarget.setPointerCapture(e.pointerId); from(e.clientX) }}
          onPointerMove={(e) => { if (!done && e.currentTarget.hasPointerCapture(e.pointerId)) from(e.clientX) }}>
          <span className="rail" />
          {done && <span className="pl-right" style={{ left: `${right}%` }} />}
          {at !== null && <span className="pl-mark" style={{ left: `${at}%` }} />}
        </div>
        <p className="pl-ends" aria-hidden="true"><span>{plain(s.lo)}</span><span>{plain(s.hi)}</span></p>
        <Result ok={done && done.ok} yes="Near enough." no="A bit far off.">
          <p className="slip">Your marker is at about {plain(numberAt(s, at ?? 0))}. The dashed line is at {plain(s.n)}.</p>
        </Result>
      </div>
      <div className="pad">
        <div className="pl-nudge" role="group" aria-label="Move the marker">
          <button type="button" aria-label="Left a little" disabled={done !== null} onClick={() => nudge(-1)}><Arrow turn={180} /></button>
          <button type="button" aria-label="Right a little" disabled={done !== null} onClick={() => nudge(1)}><Arrow turn={0} /></button>
        </div>
        <Bar ready={at !== null} done={done !== null} last={last} onCheck={check} onNext={onNext} />
      </div>
    </>
  )
}
