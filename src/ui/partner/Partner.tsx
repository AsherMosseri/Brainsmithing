// A talk with a made-up partner, one exchange at a time, and a made-up match to
// look back on, one question at a time. This file and the talks are fetched when
// the first one opens. Nothing is kept of either but that a talk was finished:
// leaving halfway leaves nothing behind, and says nothing.

import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { rng } from '../../engine/rng.ts'
import { TALKS } from '../../gen/partner/bank.ts'
import { begin, ending, isOver, linesAt, say, YOURS, type Line, type Talk, type Walk } from '../../gen/partner/kit.ts'
import { KINDS, MATCHES, type Kind, type PastMatch } from '../../gen/partner/matches.ts'
import { QUESTIONS } from '../../subjects/ftc/debrief.ts'
import { talkedEvent } from '../../subjects/ftc/talks.ts'
import { useApp } from '../ctx.tsx'
import { useKeys } from '../play/keys.ts'
import { Ask } from '../play/kit.tsx'
import { Hint, SessHead } from '../SessHead.tsx'
import { isSecondHalf } from '../tap.ts'
import './partner.css'

export type Open = { k: 'talk'; id: string } | { k: 'match' }

export default function Partner({ open, onOut }: { open: Open; onOut: () => void }) {
  const talk = open.k === 'talk' ? TALKS.find((t) => `talk.${t.id}` === open.id) : undefined
  const [run, setRun] = useState(0)
  if (talk) return <Talking key={run} talk={talk} onAgain={() => setRun(run + 1)} onOut={onOut} />
  return <Matches onOut={onOut} />
}

const newSeed = () => crypto.getRandomValues(new Uint32Array(1))[0]
/** Both taps of a double tap are one. Past the way out, it's the Coach page that drops the second. */
function useOnce(): (what: () => void) => void {
  const last = useRef<number | null>(null)
  // The tap that brought this up counts as the first.
  useLayoutEffect(() => { last.current ??= performance.now() }, [])
  return (what) => {
    const now = performance.now()
    if (isSecondHalf(last.current, now)) return
    last.current = now
    what()
  }
}
/** Every new thing starts at the top of the screen. */
const useTop = (on: unknown) => useLayoutEffect(() => { window.scrollTo(0, 0) }, [on])

// ---------- a talk ----------

function Talking({ talk, onAgain, onOut }: { talk: Talk; onAgain: () => void; onOut: () => void }) {
  const { booted: { store } } = useApp()
  const [seed] = useState(newSeed), [met, setMet] = useState(false), [shown, setShown] = useState(false)
  const [walk, setWalk] = useState(begin)
  const once = useOnce()
  useTop(`${met} ${walk.turns.length} ${shown}`)
  if (!met) return <Meet talk={talk} onStart={() => once(() => setMet(true))} onOut={onOut} />
  if (shown) return <End talk={talk} walk={walk} onAgain={() => once(onAgain)} onOut={() => once(onOut)} />
  const pick = (x: Line) => once(() => {
    const next = say(talk, walk, x)
    setWalk(next)
    // All it changes is a "done" in the list, so a device that can't take it has lost nothing worth a word here.
    if (isOver(next)) void store.record(talkedEvent(store.derived, `talk.${talk.id}`)).catch(() => undefined)
  })
  // In a new order each time, and the same one for as long as they're on screen.
  const lines = rng(`${seed}:${walk.turns.length}`).shuffle(linesAt(talk, walk))
  return <TalkView talk={talk} walk={walk} lines={lines} onPick={pick} onShow={() => once(() => setShown(true))} onOut={onOut} />
}

/** Who it is, and what your own robot does, before anyone says anything. */
export function Meet({ talk, onStart, onOut }: { talk: Talk; onStart: () => void; onOut: () => void }) {
  useKeys((k) => { if (k === 'Escape') { onOut(); return true } if (k === 'Enter') { onStart(); return true } })
  return (
    <div className="screen session pt">
      <SessHead label="Talk with a partner" out="Back" onPause={onOut} />
      <div className="item">
        <Ask on={talk.id}>{talk.name}</Ask>
        <p>{talk.scene}</p>
        <p>{YOURS}</p>
      </div>
      <div className="actionbar"><button type="button" className="primary" onClick={onStart}>Start talking<Hint k="Enter" /></button></div>
    </div>
  )
}

/** One exchange: what you just said, what they say to it, and what you could say next. */
export function TalkView({ talk, walk, lines, onPick, onShow, onOut }: { talk: Talk; walk: Walk; lines: readonly Line[]; onPick: (x: Line) => void; onShow: () => void; onOut: () => void }) {
  const over = isOver(walk), now = walk.turns.at(-1)
  useKeys((k, { single }) => {
    if (k === 'Escape') { onOut(); return true }
    if (over && k === 'Enter') { onShow(); return true }
    const x = single && /^[1-4]$/.test(k) ? lines[Number(k) - 1] : undefined
    if (x) { onPick(x); return true }
  })
  return (
    <div className="screen session pt">
      <SessHead label="Talk with a partner" out="Back" onPause={onOut} />
      <div className="item">
        {now && <p className="pt-you"><b>You:</b> “{now.you}”</p>}
        <Ask on={walk.turns.length} className="prompt long pt-they"><span>{talk.name}:</span> “{now ? now.they : talk.start}”</Ask>
        {now && (
          <details key={walk.turns.length} className="later pt-far">
            <summary>The talk so far</summary>
            <ol>
              <li><b>{talk.name}:</b> “{talk.start}”</li>
              {walk.turns.slice(0, -1).flatMap((x, i) => [<li key={`y${i}`}><b>You:</b> “{x.you}”</li>, <li key={`t${i}`}><b>{talk.name}:</b> “{x.they}”</li>])}
            </ol>
          </details>
        )}
      </div>
      {over ? (
        <div className="actionbar"><button type="button" className="primary" onClick={onShow}>See how it stands<Hint k="Enter" /></button></div>
      ) : (
        <div className="pad">
          <p id="pt-say" className="pt-ask">What do you say?</p>
          <Stack of={lines.map((x) => x.say)} label="pt-say" onPick={(i) => onPick(lines[i])} />
        </div>
      )}
    </div>
  )
}

/** Lines to pick from, one under another. */
function Stack({ of, label, picked, onPick }: { of: readonly string[]; label: string; picked?: number | null; onPick: (i: number) => void }) {
  return (
    <div className="choices stacked" role="group" aria-labelledby={label}>
      {of.map((x, i) => <button key={x} type="button" aria-pressed={picked === undefined ? undefined : picked === i} onClick={() => onPick(i)}><span>{x}</span><Hint k={String(i + 1)} /></button>)}
    </div>
  )
}

export function End({ talk, walk, onAgain, onOut }: { talk: Talk; walk: Walk; onAgain: () => void; onOut: () => void }) {
  const e = ending(talk, walk)
  useKeys((k) => { if (k === 'Escape' || k === 'Enter') { onOut(); return true } })
  return (
    <div className="screen session pt">
      <div className="item">
        <Ask on="end">How it stands with {talk.name}</Ask>
        <section className="section" aria-labelledby="pt-yes">
          <h2 id="pt-yes">Settled</h2>
          {e.settled.length ? <ul className="pt-list">{e.settled.map((x) => <li key={x}>{x}</li>)}</ul> : <p>Nothing yet.</p>}
        </section>
        {e.left.length > 0 && (
          <section className="section" aria-labelledby="pt-no">
            <h2 id="pt-no">Still open</h2>
            <ul className="pt-list">{e.left.map((x) => <li key={x}>{x}</li>)}</ul>
          </section>
        )}
        <section className="section" aria-labelledby="pt-try">
          <h2 id="pt-try">One to try next time</h2>
          <p className="pt-try">“{e.next}”</p>
        </section>
      </div>
      <div className="actionbar">
        <button type="button" className="primary" onClick={onOut}>Back to Coach<Hint k="Enter" /></button>
        <button type="button" className="secondary" onClick={onAgain}>Try it another way</button>
      </div>
    </div>
  )
}

// ---------- a made-up match ----------

/** Which one is next, until the app is closed. */
let upNext = 0

function Matches({ onOut }: { onOut: () => void }) {
  const [n, setN] = useState(() => upNext % MATCHES.length)
  useEffect(() => { upNext = n + 1 }, [n])
  return <LookBack key={n} m={MATCHES[n]} onNext={() => setN((n + 1) % MATCHES.length)} onOut={onOut} />
}

function LookBack({ m, onNext, onOut }: { m: PastMatch; onNext: () => void; onOut: () => void }) {
  const [at, setAt] = useState(-1), [picks, setPicks] = useState<readonly Kind[]>([]), [seed] = useState(newSeed)
  const once = useOnce()
  useTop(at)
  if (at < 0) return <Story m={m} onStart={() => once(() => setAt(0))} onOut={onOut} />
  if (at >= QUESTIONS.length) return <Reads m={m} picks={picks} onNext={() => once(onNext)} onOut={() => once(onOut)} />
  return (
    <QuestionView m={m} at={at} order={rng(`${seed}:${at}`).shuffle(KINDS)} picked={picks[at] ?? null}
      onPick={(k) => setPicks([...picks.slice(0, at), k])} onNext={() => once(() => setAt(at + 1))} onOut={onOut} />
  )
}

export function Story({ m, onStart, onOut }: { m: PastMatch; onStart: () => void; onOut: () => void }) {
  useKeys((k) => { if (k === 'Escape') { onOut(); return true } if (k === 'Enter') { onStart(); return true } })
  return (
    <div className="screen session pt">
      <SessHead label="A made-up match" out="Back" onPause={onOut} />
      <div className="item">
        <Ask on={m.id}>{m.title}</Ask>
        {m.story.map((x) => <p key={x}>{x}</p>)}
      </div>
      <div className="actionbar"><button type="button" className="primary" onClick={onStart}>Look back at it<Hint k="Enter" /></button></div>
    </div>
  )
}

export function QuestionView({ m, at, order, picked, onPick, onNext, onOut }: { m: PastMatch; at: number; order: readonly Kind[]; picked: Kind | null; onPick: (k: Kind) => void; onNext: () => void; onOut: () => void }) {
  const said = m.asks[at]
  useKeys((k, { single }) => {
    if (k === 'Escape') { onOut(); return true }
    if (k === 'Enter' && picked) { onNext(); return true }
    const x = single && /^[1-3]$/.test(k) ? order[Number(k) - 1] : undefined
    if (x) { onPick(x); return true }
  })
  return (
    <div className="screen session pt">
      <SessHead label="A made-up match" out="Back" onPause={onOut} />
      <div className="item">
        <Ask on={at} className="prompt long">{QUESTIONS[at].ask}</Ask>
        <details className="later pt-far">
          <summary>The match again</summary>
          {m.story.map((x) => <p key={x}>{x}</p>)}
        </details>
      </div>
      <div className="pad">
        <p id="pt-say" className="pt-ask">Pick one to see what it gives you. You can change it.</p>
        <Stack of={order.map((k) => said[k][0])} label="pt-say" picked={picked && order.indexOf(picked)} onPick={(i) => onPick(order[i])} />
        <p role="status" className="pt-back">{picked && said[picked][1]}</p>
        <div className="actionbar"><button type="button" className="primary" aria-disabled={!picked || undefined} onClick={() => { if (picked) onNext() }}>{at + 1 < QUESTIONS.length ? 'Next' : 'See it together'}<Hint k="Enter" /></button></div>
      </div>
    </div>
  )
}

export function Reads({ m, picks, onNext, onOut }: { m: PastMatch; picks: readonly Kind[]; onNext: () => void; onOut: () => void }) {
  useKeys((k) => { if (k === 'Escape' || k === 'Enter') { onOut(); return true } })
  return (
    <div className="screen session pt">
      <div className="item">
        <Ask on="reads">How it reads</Ask>
        <p className="lead">Could your team play the next match from this?</p>
        <dl className="pt-reads">{QUESTIONS.map((q, i) => <div key={q.key}><dt>{q.ask}</dt><dd>{m.asks[i][picks[i]][0]}</dd></div>)}</dl>
      </div>
      <div className="actionbar">
        <button type="button" className="primary" onClick={onOut}>Back to Coach<Hint k="Enter" /></button>
        <button type="button" className="secondary" onClick={onNext}>Another match</button>
      </div>
    </div>
  )
}
