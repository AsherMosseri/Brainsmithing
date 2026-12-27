// One task: read it, say it, hear it back, look at it with a few plain questions,
// and stop or go again. The first take and the last are here to compare; the ones
// between are only among the device's newest few. Nothing is scored, and nothing
// about how it went is kept.

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import { hushClips } from '../../app/clip.ts'
import { longestPause } from '../../app/pause.ts'
import { deviceGear, Recorder, type RecState } from '../../app/recorder.ts'
import { unitOf } from '../../gen/aloud/bank.ts'
import { LESSONS, lengthOf, type SayTask, type Turn } from '../../gen/aloud/kit.ts'
import type { TakeStore } from '../../sync/takes.ts'
import { useKeys } from '../play/keys.ts'
import { Ask } from '../play/kit.tsx'
import { Paragraphs } from '../Paragraphs.tsx'
import { Hint, SessHead } from '../SessHead.tsx'
import { NoSound, Player } from './Player.tsx'
import { SaySitting, type Look, type Mine } from './sitting.ts'
import { clock, lengthSays, NOT_KEPT, pauseSays, reach, SILENT, STOPPED, troubleSays } from './words.ts'

const standalone = () => matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true
const apple = () => navigator.vendor.startsWith('Apple')
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches

export function Say({ task, store, onOut, onDone }: { task: SayTask; store: Promise<TakeStore | null>; onOut: () => void; onDone: (recorded: boolean) => void }) {
  const [sit] = useState(() => new SaySitting(task, new Recorder(deviceGear(hushClips)), store))
  const look = useSyncExternalStore(sit.subscribe, sit.read), [dealt, setDealt] = useState<number | null>(null)
  // Leaving ends a take, and gives the microphone back.
  useEffect(() => () => sit.leave(), [sit])
  if (look.stage === 'say') return <Saying task={task} turn={look.turn} rec={sit.recorder} dealt={dealt} onDeal={() => setDealt((x) => deal(task.deal!.length, x))} onSaid={() => sit.said()} onOut={onOut} />
  return <Check task={task} look={look} onDelete={(n) => sit.drop(n)} onAgain={() => sit.again()} onNext={() => sit.next()} onDone={() => onDone(look.last !== null)} onOut={onOut} />
}
/** Any but the one that's showing. */
const deal = (n: number, now: number | null): number => (now === null ? Math.floor(Math.random() * n) : (now + 1 + Math.floor(Math.random() * (n - 1))) % n)

/** Which time through this is, for a task that has more than one. */
const which = (task: SayTask, turn: number): string => (task.turns.length > 1 ? `${turn + 1} of ${task.turns.length}: ${task.turns[turn].name}` : '')

function Saying({ task, turn, rec, dealt, onDeal, onSaid, onOut }: { task: SayTask; turn: number; rec: Recorder; dealt: number | null; onDeal: () => void; onSaid: () => void; onOut: () => void }) {
  const state = useSyncExternalStore(rec.subscribe, rec.read)
  const [time, setTime] = useState({ of: 0, ms: 0 }), line = useRef<HTMLSpanElement>(null), on = state.at === 'recording', since = on ? state.since : 0
  useEffect(() => {
    if (!on) return
    const id = setInterval(() => setTime({ of: since, ms: rec.elapsed() }), 250)
    let frame = 0
    // With reduced motion asked for, the line stays as it is, and the words beside it say that it hears you.
    const draw = () => { if (line.current) line.current.style.transform = `scaleX(${reach(rec.level)})`; frame = requestAnimationFrame(draw) }
    if (!still()) draw()
    return () => { clearInterval(id); cancelAnimationFrame(frame) }
  }, [on, since, rec])
  return <SayView task={task} turn={turn} state={state} able={rec.able()} ms={time.of === since ? time.ms : 0} line={line} dealt={dealt} homeScreen={apple() && standalone()} onDeal={onDeal} onPress={() => rec.press()} onSaid={onSaid} onOut={onOut} />
}
/** After this long with nothing heard, it says so. */
const DEAF_MS = 5000
/** Before and during a take. The page stays the same, so what's on it can be read from; the bar at the bottom changes. */
export function SayView({ task, turn, state, able, ms, line, dealt, homeScreen, onDeal, onPress, onSaid, onOut }: {
  task: SayTask; turn: number; state: RecState; able: boolean; ms: number; line?: React.Ref<HTMLSpanElement>; dealt: number | null; homeScreen: boolean
  onDeal: () => void; onPress: () => void; onSaid: () => void; onOut: () => void
}) {
  const now: Turn = task.turns[turn], on = state.at === 'recording', busy = state.at === 'asking' || state.at === 'stopping'
  // Esc in the middle of a take ends the take. Out of the task is a second press.
  useKeys((k) => { if (k === 'Escape') { if (on) onPress(); else onOut(); return true } if (k === 'Enter') { if (!able) onSaid(); else if (!busy) onPress(); return true } })
  const deaf = on && state.heard === false && ms >= DEAF_MS
  return (
    <div className="screen session jv-lesson al">
      <SessHead label="Out loud" out="Back" onPause={onOut} />
      <div className="item">
        <Ask on={turn}>{task.title}</Ask>
        {task.turns.length > 1 && <p className="skill">{which(task, turn)}</p>}
        <Paragraphs text={task.ask.join('\n')} />
        {task.deal && (
          <div className="al-deal">
            <p role="status" className="al-dealt">{dealt === null ? '' : task.deal[dealt]}</p>
            {!on && !busy && <button type="button" className="secondary" onClick={onDeal}>{dealt === null ? 'Get a question' : 'Get another'}</button>}
          </div>
        )}
        {task.show && (
          <div className="source">
            <h2>{task.show.title}</h2>
            {task.show.kind === 'lines' ? <ul className="bullets">{task.show.of.map((x) => <li key={x}>{x}</li>)}</ul> : task.show.of.map((x) => <p key={x}>{x}</p>)}
          </div>
        )}
        <div className="al-tip">
          <h2 className="skill">One idea to try</h2>
          <p className="explain-text">{task.tip}</p>
          <p className="lead">There’s more on it in “{LESSONS[task.lesson]}”, a lesson in Speaking and people.</p>
        </div>
        <p className="lead al-how">About {lengthOf(now.secs)}. That’s a guide, and nothing stops you there. Think first, for as long as you like.</p>
        {!able && <p className="lead">{troubleSays('cannot', homeScreen)} Say it to the room, then check yourself.</p>}
      </div>
      <div className="actionbar">
        {state.at === 'trouble' && able && <p role="alert" className="note">{troubleSays(state.what, homeScreen)}</p>}
        {/* In the page from the start, so what changes in it is read out. The time isn't: it would talk over the talk. */}
        <p role="status" className={state.at === 'asking' || deaf ? 'al-says' : 'visually-hidden'}>{state.at === 'asking' ? 'Waiting for the microphone.' : deaf ? 'Nothing heard yet. Is the microphone covered, or muted?' : on ? 'Recording.' : ''}</p>
        {on && (
          <div className="al-live">
            <p className="al-time" role="timer" aria-live="off">{clock(ms)}</p>
            <div className="al-hears" aria-hidden="true">
              {state.heard !== null && <><span className="al-line"><span ref={line} /></span><span>{state.heard ? 'It hears you' : 'Listening'}</span></>}
            </div>
          </div>
        )}
        {able && <button type="button" className="primary" aria-disabled={busy || undefined} onClick={() => { if (!busy) onPress() }}>{on ? 'Stop' : state.at === 'asking' ? 'Waiting' : state.at === 'stopping' ? 'Stopping' : 'Record'}<Hint k="Enter" /></button>}
        {!on && !busy && <button type="button" className={able ? 'secondary' : 'primary'} onClick={onSaid}>{able ? 'I’ve said it, no recording' : 'I’ve said it'}{!able && <Hint k="Enter" />}</button>}
      </div>
    </div>
  )
}

/** Three times through, and it says that's plenty. */
const PLENTY = 3
export function Check({ task, look, onDelete, onAgain, onNext, onDone, onOut }: {
  task: SayTask; look: Look; onDelete: (n: number) => void; onAgain: () => void; onNext: () => void; onDone: () => void; onOut: () => void
}) {
  const { turn, tries, deleted, taped } = look, first = taped ? look.first : null, last = taped ? look.last : null
  const more = turn + 1 < task.turns.length, two = first !== null && last !== null && first.n !== last.n
  const pause = useMemo(() => (last ? longestPause(last.take.levels) : null), [last])
  const main = more ? onNext : onDone
  useKeys((k) => { if (k === 'Escape') { onOut(); return true } if (k === 'Enter') { main(); return true } })
  const row = (x: Mine, name: string, said: string) => (
    <div className="al-take">
      {two && <h2>{name}{task.turns.length > 1 && <small>{task.turns[x.turn].name}</small>}</h2>}
      <Player key={x.n} bytes={x.take.bytes} type={x.take.type} ms={x.take.ms} name={said} onDelete={() => onDelete(x.n)} />
      {x.take.silent && <p className="al-note">{SILENT}</p>}
      {x.kept === false && <p className="al-note">{NOT_KEPT}</p>}
    </div>
  )
  return (
    // The second half of a double tap on Stop can land here, and isn't meant for anything on this page.
    <div className="screen session jv-lesson al" onClickCapture={(e) => { if (e.detail > 1) e.stopPropagation() }}>
      <SessHead label="Out loud" out="Back" onPause={onOut} />
      <div className="item">
        <Ask on={`${turn} ${tries} ${first?.n} ${last?.n}`}>{last ? 'Hear it back' : 'Look back at it'}</Ask>
        <p className="skill">{task.title}{task.turns.length > 1 && `. ${which(task, turn)}`}</p>
        <p role="status" className={deleted ? 'lead' : 'visually-hidden'}>{deleted ? 'That recording is deleted.' : ''}</p>
        {last && (
          <>
            {last.take.why !== 'pressed' && <p className="lead">{STOPPED[last.take.why]}</p>}
            <div className={two ? 'al-takes two' : 'al-takes'}>
              {two && row(first, 'The first one', 'the first one')}
              {row(last, 'This one', two ? 'this one' : 'your recording')}
            </div>
            <p className="lead">{two ? 'This one is' : 'It’s'} {lengthSays(last.take.ms)} long.{pause && ` ${pauseSays(pause)}`}</p>
            <NoSound />
          </>
        )}
        <section className="section" aria-labelledby="al-well">
          <h2 id="al-well">First, what worked</h2>
          <p className="explain-text">{unitOf(task).well}</p>
        </section>
        {!more && (
          <section className="section" aria-labelledby="al-ask">
            <h2 id="al-ask">What they’d get</h2>
            <p className="lead">Tick what’s there. Nobody counts the ticks, and they aren’t kept.</p>
            {task.checks.map((q) => <label key={q} className="toggle question"><input type="checkbox" /><span>{q}</span></label>)}
          </section>
        )}
        {tries >= PLENTY && <p className="lead al-how">That’s {tries === 3 ? 'three' : tries} times through, which is plenty. You can stop here.</p>}
        {more && <div className="hint-row"><button type="button" className="linkish" onClick={onDone}>Stop here instead</button></div>}
      </div>
      <div className="actionbar two">
        <button type="button" className="secondary" onClick={onAgain}>Try it again</button>
        <button type="button" className="primary" onClick={main}>{more ? `Next: ${lower(task.turns[turn + 1].name!)}` : 'Good enough, stop here'}<Hint k="Enter" /></button>
      </div>
    </div>
  )
}
const lower = (s: string) => s.charAt(0).toLowerCase() + s.slice(1)
