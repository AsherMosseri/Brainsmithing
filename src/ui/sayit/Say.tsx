// One thing to say: hear it, say it, then hear yourself beside the device's own
// voice, with one thing to listen for, and say how it went. The voice never
// speaks while the microphone is on. With no voice, the words are there to read.

import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react'
import { hushClips } from '../../app/clip.ts'
import { deviceGear, Recorder, type RecState } from '../../app/recorder.ts'
import { firstCapitals, hasCapitals, type Item, type Line, type Model, type Turn } from '../../gen/sayit/kit.ts'
import type { Lang } from '../../gen/listening/tongues.ts'
import type { Rate } from '../../subjects/sayit/catalog.ts'
import { TakeBar } from '../aloud/Bar.tsx'
import { homeScreen } from '../aloud/home.ts'
import { NoSound, Player } from '../aloud/Player.tsx'
import { useTake } from '../aloud/take.ts'
import { SILENT, STOPPED } from '../aloud/words.ts'
import { mixed } from '../listening/text.tsx'
import { SLOWER, usePlayer } from '../listening/voice.ts'
import { useKeys } from '../play/keys.ts'
import { Ask } from '../play/kit.tsx'
import { Hint, SessHead } from '../SessHead.tsx'
import { useDropsSecond } from './drops.ts'
import { SayItSitting, type Look } from './sitting.ts'
import { CAPITALS, NAMES, NO_SOUND } from './words.ts'

/** What a tap changes on these screens. A button that goes once it's pressed leaves its place to the next one, so what's been asked for counts too. */
const placeOf = (x: Look): string => [x.at, x.turn, x.stage, x.tries, x.heard, x.words, x.hint].join(' ')

/** What can be heard. `there` is false where the device has no voice in the language, and `failed` once one made no sound. */
export interface Voiced { there: boolean; failed: boolean; play: (say: string, rate?: number) => void }

export function Sitting({ lang, items, there, onRate, onTalk, onOut, onOver }: {
  lang: Lang; items: readonly Item[]; there: boolean; onRate: (x: Item, rate: Rate) => void; onTalk: () => void; onOut: () => void; onOver: (missed: number, taped: boolean) => void
}) {
  const [sit] = useState(() => new SayItSitting(items, new Recorder(deviceGear(hushClips)), onRate))
  const look = useSyncExternalStore(sit.subscribe, sit.read), player = usePlayer(lang), { hush, clear } = player, [first] = useState(() => firstCapitals(items))
  const { state, ms, line } = useTake(sit.recorder)
  // Leaving ends a take, and gives the microphone back.
  useEffect(() => () => sit.leave(), [sit])
  // What was playing belongs to the thing before.
  const { at, turn, stage, over } = look
  useEffect(() => hush, [at, turn, stage, hush])
  // So does a voice that made no sound: the next line gets a try of its own.
  useEffect(() => clear, [at, turn, clear])
  useEffect(() => { if (over) onOver(sit.look.missed, sit.look.taped) }, [over, sit, onOver])
  const voice: Voiced = { there, failed: player.failed, play: (say, rate) => { hushClips(); player.play([say], rate) } }
  const shared = { lang, item: sit.item, now: sit.now, look, of: items.length, voice, onOut }
  if (stage === 'say') return <SayView {...shared} state={state} able={sit.recorder.able()} ms={ms} line={line} homeScreen={homeScreen()} onHeard={() => sit.hear()} onShow={(x) => sit.show(x)} onTalk={onTalk} onPress={() => { player.hush(); sit.recorder.press() }} onSaid={() => sit.said()} />
  return <LookView {...shared} last={sit.last} capitals={first?.[0] === at && first[1] === turn} onHush={hush} onAgain={() => sit.again()} onNext={() => sit.next()} onRate={(x) => sit.rate(x)} />
}

interface Shared { lang: Lang; item: Item; now: Turn; look: Look; of: number; voice: Voiced; onOut: () => void }
/** A line, and its English under it. */
const Words = ({ lang, line }: { lang: Lang; line: Line }) => <><p lang={lang} className="hr-line">{line.say}</p><p className="hr-means">{line.en}</p></>
/** What a button has just been asked to show, in place of the button. It takes the focus that the button had, so a screen reader goes on from there. */
function Shown({ asked, children }: { asked: boolean; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => { if (asked) box.current?.focus({ preventScroll: true }) }, [asked])
  return <div ref={box} tabIndex={-1} className="sy-words">{children}</div>
}
/** In the page from the start, so a screen reader hears what comes up in it. */
const NoVoice = ({ failed }: { failed: boolean }) => <p role="status" className={failed ? 'hr-note' : 'visually-hidden'}>{failed ? NO_SOUND : ''}</p>
/** The line that's heard first: the one to say back, or what the other person says. */
const heardOf = (now: Turn, back: boolean): Line | null => (back ? now.models[0] : now.them)
const Where = ({ item }: { item: Item }) => (item.kind === 'goal' ? <div className="sy-where"><p className="skill">{item.title}</p><p className="lead">{item.scene}</p></div> : null)

export function SayView({ lang, item, now, look, of, voice, state, able, ms, line, homeScreen: installed, onOut, onHeard, onShow, onTalk, onPress, onSaid }: Shared & {
  state: RecState; able: boolean; ms: number; line?: React.Ref<HTMLSpanElement>; homeScreen: boolean
  onHeard: () => void; onShow: (what: 'words' | 'hint') => void; onTalk: () => void; onPress: () => void; onSaid: () => void
}) {
  const back = item.kind === 'back', first = heardOf(now, back), mute = !voice.there, on = state.at === 'recording', busy = state.at === 'asking' || state.at === 'stopping'
  const [asked, setAsked] = useState<'words' | 'hint' | null>(null), show = (x: 'words' | 'hint') => { setAsked(x); onShow(x) }
  // Enter hears it first, and after that it records.
  const toHear = first !== null && !mute && !look.heard && !on && !busy, words = first !== null && (mute || voice.failed || look.words)
  const hear = (rate?: number) => { if (!first || mute || on || busy) return; onHeard(); voice.play(first.say, rate) }
  useKeys((k, { single }) => {
    // Esc in the middle of a take ends the take. Out of the sitting is a second press.
    if (k === 'Escape') { if (on) onPress(); else onOut(); return true }
    if (k === 'Enter') { if (toHear) hear(); else if (!able) onSaid(); else if (!busy) onPress(); return true }
    if (single && first && !mute && !on && !busy && k.toLowerCase() === 'h') { hear(); return true }
    if (single && first && !mute && !on && !busy && look.heard && k.toLowerCase() === 's') { hear(SLOWER); return true }
  })
  const drops = useDropsSecond(placeOf(look))
  return (
    <div className="screen session jv-lesson al sy" {...drops}>
      <SessHead label={NAMES[item.kind]} out="Back" onPause={onOut} right={`${look.at + 1} of ${of}`} />
      <div className="item">
        <Where item={item} />
        <Ask on={`${look.at} ${look.turn} ${look.tries}`}>{back ? (mute ? 'Read it, then say it.' : 'Hear it, then say it.') : item.kind === 'answer' ? 'Answer in your own words.' : now.ask}</Ask>
        {item.kind === 'goal' && <p className="hr-what">{first ? (look.turn ? 'Then they say something.' : 'They speak first.') : 'You speak first.'}</p>}
        <NoVoice failed={voice.failed} />
        {first && !mute && !on && !busy && (
          <div className="hr-hear">
            <button type="button" className="secondary" onClick={() => hear()}>{look.heard ? 'Hear it again' : 'Hear it'}<Hint k={look.heard ? 'H' : 'Enter'} /></button>
            {look.heard && <button type="button" className="secondary" onClick={() => hear(SLOWER)}>Slower<Hint k="S" /></button>}
          </div>
        )}
        {words && <Shown asked={asked === 'words'}><Words lang={lang} line={first} /></Shown>}
        {look.hint && <Shown asked={asked === 'hint'}><p className="skill">Words to use</p><ul className="bullets">{now.hint.map((x) => <li key={x} lang={lang}>{x}</li>)}</ul></Shown>}
        {!on && !busy && (
          <div className="hint-row">
            {first && !words && <button type="button" className="linkish" onClick={() => show('words')}>Show the words</button>}
            {now.hint.length > 0 && !look.hint && <button type="button" className="linkish" onClick={() => show('hint')}>Words to use</button>}
            <button type="button" className="linkish" onClick={onTalk}>I can’t talk now</button>
          </div>
        )}
        {!able && look.at === 0 && look.turn === 0 && <p className="hr-note">This browser can’t record. Say it to the room, and judge by ear.</p>}
      </div>
      <TakeBar state={state} able={able} ms={ms} line={line} homeScreen={installed} enter={!toHear} onPress={onPress} onSaid={onSaid} />
    </div>
  )
}

const RATES: readonly (readonly [Rate, string])[] = [['got', 'Got it'], ['close', 'Close'], ['missed', 'Missed']]
export function LookView({ lang, item, now, look, of, voice, last, capitals, onOut, onHush, onAgain, onNext, onRate }: Shared & {
  last: boolean; /** The first word written out by its beats in this sitting, which is where the capitals are explained. */ capitals: boolean; onHush: () => void; onAgain: () => void; onNext: () => void; onRate: (r: Rate) => void
}) {
  const { take } = look, mute = !voice.there, text = mixed(lang), back = item.kind === 'back', drops = useDropsSecond(placeOf(look))
  useKeys((k, { single }) => {
    if (k === 'Escape') { onOut(); return true }
    if (k === 'Enter' && !last) { onNext(); return true }
    if (single && last && /^[1-3]$/.test(k)) { onRate(RATES[Number(k) - 1][0]); return true }
  })
  const heard = (l: Line) => (
    <>
      <Words lang={lang} line={l} />
      {!mute && (
        <div className="hr-tools">
          <button type="button" className="linkish" onClick={() => voice.play(l.say)}>Hear it<span className="visually-hidden">: <span lang={lang}>{l.say}</span></span></button>
          <button type="button" className="linkish" onClick={() => voice.play(l.say, SLOWER)}>Slower<span className="visually-hidden">: <span lang={lang}>{l.say}</span></span></button>
        </div>
      )}
    </>
  )
  const row = (m: Model) => (
    <li key={m.say}>
      {heard(m)}
      {m.note && <div className="sy-note"><h2 className="skill">One thing to listen for</h2><p className="explain-text">{text(m.note.text)}{capitals && hasCapitals(m) && ` ${CAPITALS}`}</p></div>}
    </li>
  )
  return (
    // The second half of a double tap on Stop can land here, and isn't meant for anything on this page.
    <div className="screen session jv-lesson al sy" {...drops}>
      <SessHead label={NAMES[item.kind]} out="Back" onPause={onOut} right={`${look.at + 1} of ${of}`} />
      <div className="item">
        <Ask on={`${look.at} ${look.turn} ${look.tries}`}>{take ? (back ? 'Now hear them both.' : 'Hear yourself, then compare.') : 'Now compare.'}</Ask>
        {!back && now.them && <div className="sy-asked"><Words lang={lang} line={now.them} /></div>}
        <NoVoice failed={voice.failed} />
        {take && (
          // The device's voice stops for a recording, as one recording does for another.
          <div className="sy-you" onClickCapture={onHush}>
            <h2 className="skill">You</h2>
            {take.why !== 'pressed' && <p className="al-note">{STOPPED[take.why]}</p>}
            <Player key={`${look.at} ${look.turn} ${look.tries}`} bytes={take.bytes} type={take.type} ms={take.ms} name="your recording" />
            {take.silent && <p className="al-note">{SILENT}</p>}
            {look.at === 0 && look.turn === 0 && <NoSound />}
          </div>
        )}
        <h2 className="skill sy-head">{back ? 'The line' : item.kind === 'answer' ? 'What someone might say' : 'One way to say it'}</h2>
        <ul className="hr-examples">{now.models.map(row)}</ul>
        {now.reply && <><h2 className="skill sy-head">Then they say</h2><div className="sy-asked">{heard(now.reply)}</div></>}
        <div className="hint-row"><button type="button" className="linkish" onClick={onAgain}>Say it again</button></div>
      </div>
      <div className="actionbar">
        {last ? (
          <>
            <p id="sy-how" className="sy-how">How did it go?</p>
            <div className="sy-rate" role="group" aria-labelledby="sy-how">{RATES.map(([r, name], i) => <button key={r} type="button" className="secondary" onClick={() => onRate(r)}>{name}<Hint k={`${i + 1}`} /></button>)}</div>
          </>
        ) : <button type="button" className="primary" onClick={onNext}>Go on<Hint k="Enter" /></button>}
      </div>
    </div>
  )
}
