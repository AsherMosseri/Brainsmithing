// Trivia, riddles and spelling from the games list: each a short sitting that
// can be stopped at any point with nothing lost. Trivia and riddles are kept as
// a game's answers are. Spelling is the same as in a session: a missed word
// gets a card.

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { flushSync } from 'react-dom'
import { studyDay } from '../../engine/day.ts'
import { rng } from '../../engine/rng.ts'
import { BLANK } from '../../gen/english/blank.ts'
import { findFamily, makeSpelling } from '../../gen/spelling/spelling.ts'
import { makeFact, whyFact } from '../../gen/trivia/trivia.ts'
import type { Riddle } from '../../gen/riddles/riddles.ts'
import { WORDY, type WordyId } from '../../games/catalog.ts'
import { gameTime } from '../../games/game24.ts'
import { check, formToFix, noteOn, SELF_RATINGS, type SelfRating } from '../../subjects/items.ts'
import { ideaFor } from '../../subjects/spelling/items.ts'
import { nextRiddles, riddleEvents, RIDDLES_A_SITTING } from '../../subjects/riddles/catalog.ts'
import { sittingEvents, sittingWords, type Sat } from '../../subjects/spelling/catalog.ts'
import { setEvents, setFacts } from '../../subjects/trivia/catalog.ts'
import type { NewEv } from '../../sync/events.ts'
import { useApp, useNow, useSettings } from '../ctx.tsx'
import { FAMILY_NOTE, MISHEARD, RATING_LABEL } from '../format.ts'
import { HearWord } from '../Hear.tsx'
import { useHearing } from '../hearing.ts'
import { Miss, Right } from '../icons.tsx'
import { Hint } from '../Session.tsx'
import { watchAway } from '../timing.ts'
import { useFacts, useRiddles, useSpellings } from '../useWords.ts'
import { useKeys } from './keys.ts'
import { Ask, Ending, Head, Result } from './kit.tsx'
import { Intro } from './Sitting.tsx'
import { Paragraphs } from '../Paragraphs.tsx'

const HOW: Record<WordyId, ReactNode> = {
  trivia: <p>Six questions about all sorts of things, and why each answer is so. Most people will guess at plenty of them, and that’s part of it.</p>,
  riddles: <><p>Five riddles. Think as long as you like, look at the hint or don’t, then see the answer and say how it went.</p><p>Some have more than one good answer. If yours fits as well, count it.</p></>,
  spelling: <><p>A pattern that trips people up, then a few words that have it, about eight in all. Hear each word if you like, and type it.</p><p>Spell one right and it’s done for good. The ones you miss come back in reviews.</p></>,
}

/** How a sitting ends: a line or two, no score to beat. */
type St = { k: 'intro' } | { k: 'play'; key: number } | { k: 'end'; says: string }

export function WordySitting({ id, onList }: { id: WordyId; onList: () => void }) {
  const { router } = useApp()
  const s = useSettings()
  const calm = !gameTime(useNow(), s)
  const [st, setSt] = useState<St>({ k: 'intro' })
  const facts = useFacts(id === 'trivia'), riddles = useRiddles(id === 'riddles'), spellings = useSpellings(id === 'spelling')
  const bank = id === 'trivia' ? facts : id === 'riddles' ? riddles : spellings
  const start = () => { if (gameTime(new Date(), s)) setSt({ k: 'play', key: Date.now() }); else router.go('home') }
  useLayoutEffect(() => { window.scrollTo(0, 0) }, [st])
  const title = WORDY.find((x) => x.id === id)!.title
  if (st.k === 'intro') return <Intro title={title} onStart={start} onList={onList}>{HOW[id]}</Intro>
  if (st.k === 'end') {
    return (
      <Ending title="That’s it for this one." calm={calm} again={AGAIN[id]} onAgain={start} onList={onList} onHome={() => router.go('home')}>
        <p className="lead">{st.says}</p>
      </Ending>
    )
  }
  if (bank === 'failed') return <Unloaded title={title} onList={onList} />
  if (bank === 'loading') return <div className="screen session game" aria-busy="true"><Head title={title} onStop={onList} /></div>
  const Play = id === 'trivia' ? TriviaSet : id === 'riddles' ? RiddleSet : SpellingSet
  return <Play key={st.key} seed={st.key} onStop={onList} onEnd={(says) => setSt({ k: 'end', says })} />
}
const AGAIN: Record<WordyId, string> = { trivia: 'Six more', riddles: 'Five more', spelling: 'More words' }

function Unloaded({ title, onList }: { title: string; onList: () => void }) {
  return (
    <div className="screen session">
      <div className="item">
        <Ask on={title}>{title} didn’t load</Ask>
        <p className="lead">Check the connection, then try again. After the first time, it works without one.</p>
      </div>
      <div className="actionbar">
        <button type="button" className="primary" onClick={() => location.reload()}>Try again</button>
        <button type="button" className="quiet" onClick={onList}>All games</button>
      </div>
    </div>
  )
}

interface Play { seed: number; onStop: () => void; onEnd: (says: string) => void }

/** Time on one question, counted only while the app is in front, and answers kept in order. */
function useKeeping(on: unknown) {
  const { store } = useApp().booted
  const since = useRef(0), away = useRef(false), last = useRef<Promise<unknown>>(Promise.resolve())
  useEffect(() => { since.current = performance.now(); away.current = false }, [on])
  useEffect(() => watchAway(window, document, () => { away.current = true }), [])
  return {
    store,
    timed: () => ({ ms: performance.now() - since.current, vis: !away.current }),
    keep: (evs: readonly NewEv[]) => { last.current = evs.reduce<Promise<unknown>>((p, ev) => p.then(() => store.record(ev)), last.current).catch(() => undefined) },
    /** Once everything so far is in the log. */
    after: (fn: () => void) => { void last.current.then(fn) },
  }
}
/** Focus on the one button a question has left, at once: a quick Enter would land on the button just used. */
function useNextButton() {
  const btn = useRef<HTMLButtonElement>(null)
  return { btn, focus: () => btn.current?.focus({ preventScroll: true }) }
}
const some = (n: number, of: number, all: string) => (n === of ? all : `${n} of ${of}`)

function TriviaSet({ seed, onStop, onEnd }: Play) {
  const s = useSettings()
  const [i, setI] = useState(0)
  const k = useKeeping(i), next = useNextButton()
  const [facts] = useState(() => setFacts(k.store.derived, studyDay(new Date())))
  const [picked, setPicked] = useState<string | null>(null)
  const [done, setDone] = useState(false)
  const right = useRef(0), id = facts[i], last = i + 1 === facts.length, at = seed % 2 ** 31
  const p = makeFact(id, at), options = p.answer.options.map((o) => o.text)
  const pick = (o: string) => { if (done) return; flushSync(() => setPicked(o)); next.focus() }
  const answer = () => {
    if (done || picked === null) return
    const { ms, vis } = k.timed()
    if (picked === p.answer.text) right.current++
    k.keep(setEvents(k.store.derived, p, at, picked, ms, vis))
    flushSync(() => setDone(true)); next.focus()
  }
  const go = () => {
    if (last) { k.after(() => onEnd(`${some(right.current, facts.length, `All ${facts.length}`)} right.${right.current < facts.length ? ' Missed ones are asked once more another day.' : ''}`)); return }
    setDone(false); setPicked(null); setI(i + 1); window.scrollTo(0, 0)
  }
  useKeys((key, { single }) => {
    if (key === 'Escape') { onStop(); return true }
    if (key === 'Enter') { if (done) go(); else answer(); return true }
    if (single && !done && /^[1-4]$/.test(key) && options[Number(key) - 1]) { pick(options[Number(key) - 1]); return true }
  })
  return (
    <div className="screen session game">
      <Head title="Trivia" onStop={onStop} right={`${i + 1} of ${facts.length}`} />
      <div className="item">
        <Ask on={id} className="prompt long story">{p.prompt}</Ask>
        <div className="choices stacked" role="group" aria-label="Your answer">
          {options.map((o, n) => (
            <button key={o} type="button" aria-pressed={picked === o} disabled={done} className={done && o === p.answer.text ? 'right' : done && o === picked ? 'wrong' : undefined} onClick={() => pick(o)}>
              <span>{o}</span>{done && o === p.answer.text ? <Right /> : done && o === picked ? <Miss /> : s.shortcuts && <Hint k={String(n + 1)} />}
            </button>
          ))}
        </div>
        <Result ok={done ? picked === p.answer.text : null} no="Not quite. The answer is:">
          {picked !== p.answer.text && <p className="chosen">{p.answer.text}</p>}
          <p className="slip">{whyFact(id)}</p>
        </Result>
      </div>
      <div className="actionbar">
        <button ref={next.btn} type="button" className="primary" disabled={!done && picked === null} onClick={done ? go : answer}>{done ? (last ? 'Finish' : 'Next') : 'Check'}<Hint k="Enter" /></button>
      </div>
    </div>
  )
}

function RiddleSet({ seed, onStop, onEnd }: Play) {
  const s = useSettings()
  const [i, setI] = useState(0)
  const k = useKeeping(i)
  const [riddles] = useState<Riddle[]>(() => nextRiddles(k.store.derived, rng(`${k.store.writer}:riddles:${seed}`), RIDDLES_A_SITTING))
  const [hint, setHint] = useState(false)
  const [shown, setShown] = useState<{ ms: number; vis: boolean } | null>(null)
  const got = useRef(0), busy = useRef(false), x = riddles[i], last = i + 1 === riddles.length
  const hintAt = useRef<HTMLParagraphElement>(null), answerAt = useRef<HTMLDivElement>(null)
  const showHint = () => { if (hint || shown) return; flushSync(() => setHint(true)); hintAt.current?.focus({ preventScroll: true }) }
  const show = () => { if (shown) return; const t = k.timed(); flushSync(() => setShown(t)); answerAt.current?.focus({ preventScroll: true }) }
  const rate = (r: SelfRating) => {
    if (!shown || busy.current) return
    busy.current = true
    if (r === 'got') got.current++
    k.keep(riddleEvents(x, r, hint, shown.ms, shown.vis))
    k.after(() => {
      busy.current = false
      if (last) { onEnd(got.current ? `You got ${some(got.current, riddles.length, `all ${riddles.length}`)}.` : 'Those were hard ones. They come round again another time.'); return }
      setHint(false); setShown(null); setI(i + 1); window.scrollTo(0, 0)
    })
  }
  useKeys((key, { single }) => {
    if (key === 'Escape') { onStop(); return true }
    if ((key === 'Enter' || key === ' ') && !shown) { show(); return true }
    if (single && key.toLowerCase() === 'h') { showHint(); return true }
    if (single && shown && /^[1-3]$/.test(key)) { rate(SELF_RATINGS[Number(key) - 1]); return true }
  })
  return (
    <div className="screen session game">
      <Head title="Riddles" onStop={onStop} right={`${i + 1} of ${riddles.length}`} />
      <div className="item">
        <Ask on={x.id} className="prompt long story">{x.ask}</Ask>
        {hint ? <p ref={hintAt} tabIndex={-1} className="slip">Hint: {x.hint}</p>
          : !shown && <div className="hint-row"><button type="button" className="linkish" onClick={showHint}>Show a hint{s.shortcuts && <Hint k="H" />}</button></div>}
        {shown && (
          <div ref={answerAt} tabIndex={-1} className="reveal">
            <p className="skill">The answer</p>
            <p className="explain-text">{x.answer}</p>
            {x.more && <p className="slip">{x.more}</p>}
            <div className="choices three" role="group" aria-label="How did it go?">
              {SELF_RATINGS.map((r, n) => <button key={r} type="button" onClick={() => rate(r)}>{RATING_LABEL[r]}{s.shortcuts && <Hint k={String(n + 1)} />}</button>)}
            </div>
          </div>
        )}
      </div>
      {!shown && <div className="actionbar"><button type="button" className="primary" onClick={show}>Show the answer<Hint k="Enter" /></button></div>}
    </div>
  )
}

function SpellingSet({ onStop, onEnd }: Play) {
  const [i, setI] = useState(0)
  const [idea, setIdea] = useState(true)
  const k = useKeeping(`${i}:${idea}`)
  const [list, setList] = useState<Sat[]>(() => sittingWords(k.store.derived, studyDay(new Date())))
  const tally = useRef({ right: 0, of: 0 })
  const x = list[i] as Sat | undefined
  const empty = x === undefined
  useKeys((key) => {
    if (key === 'Escape') { onStop(); return true }
    if (key === 'Enter' && x?.idea && idea) { setIdea(false); return true }
    if (key === 'Enter' && empty) { onStop(); return true }
  })
  if (!x) {
    return (
      <div className="screen session game">
        <Head title="Spelling" onStop={onStop} />
        <div className="item">
          <Ask on="none">No words left to try</Ask>
          <p className="lead">You’ve been through all of them. The ones you missed come back in reviews.</p>
        </div>
        <div className="actionbar"><button type="button" className="primary" onClick={onStop}>All games<Hint k="Enter" /></button></div>
      </div>
    )
  }
  if (x.idea && idea) {
    const family = findFamily(x.idea)!
    return (
      <div className="screen session game">
        <Head title="Spelling" onStop={onStop} />
        <div className="item">
          <Ask on={family.id}>{family.title}</Ask>
          <Paragraphs text={family.idea} />
          <p className="lead">{FAMILY_NOTE}</p>
        </div>
        <div className="actionbar"><button type="button" className="primary" onClick={() => setIdea(false)}>Try a few<Hint k="Enter" /></button></div>
      </div>
    )
  }
  const answered = (resp: string, ok: boolean) => {
    const { ms, vis } = k.timed()
    if (x.how !== 'retry') { tally.current.of++; if (ok) tally.current.right++ }
    k.keep(sittingEvents(k.store.derived, x, resp, ok, ms, vis, studyDay(new Date())))
    // A missed word comes back once, after the rest.
    if (!ok && x.how !== 'retry') setList((l) => [...l, { word: x.word, how: 'retry' }])
  }
  const go = () => k.after(() => {
    if (i + 1 < list.length) { setI(i + 1); setIdea(true); window.scrollTo(0, 0); return }
    const { right, of } = tally.current
    onEnd(`${some(right, of, `All ${of}`)} right the first time.${right < of ? ' The ones you missed come back in reviews.' : ''}`)
  })
  return (
    <div className="screen session game">
      <Head title="Spelling" onStop={onStop} right={`${i + 1} of ${list.length}`} />
      <SpellingRound key={i} x={x} last={i + 1 === list.length} onAnswer={answered} onNext={go} />
    </div>
  )
}

function SpellingRound({ x, last, onAnswer, onNext }: { x: Sat; last: boolean; onAnswer: (resp: string, ok: boolean) => void; onNext: () => void }) {
  const [p] = useState(() => makeSpelling(x.word))
  const [raw, setRaw] = useState('')
  const [misheard, setMisheard] = useState(false)
  const [done, setDone] = useState<{ ok: boolean; resp: string } | null>(null)
  const next = useNextButton(), box = useRef<HTMLInputElement>(null)
  const h = useHearing(p.answer, done !== null)
  const answer = (resp: string) => {
    if (done) return
    if (formToFix(p, resp)) { setMisheard(true); box.current?.focus({ preventScroll: true }); return }
    const ok = check(p, resp)
    onAnswer(resp, ok)
    flushSync(() => { setMisheard(false); setDone({ ok, resp }) }); next.focus()
  }
  useKeys((key) => {
    if (key === 'Enter') { if (done) onNext(); else if (raw.trim()) answer(raw); return true }
    if (key === ' ' && !done) { h.hear(); return true }
    // The first letter typed brings focus to the box, which takes the rest itself.
    if (!done && /^[a-z]$/i.test(key)) { flushSync(() => setRaw(raw + key)); box.current?.focus({ preventScroll: true }); return true }
  })
  const [before, after] = p.prompt.slice(0, -String(p.params.ask).length).trimEnd().split(BLANK), note = done?.ok ? noteOn(p, done.resp) : null
  return (
    <>
      <div className="item">
        <Ask on={x.word} className="prompt long story">
          {before}{done ? <span className="filled">{p.answer.text}</span> : <><span className="blank" aria-hidden="true" /><span className="visually-hidden">blank</span></>}{after} <span className="ask">{String(p.params.ask)}</span>
        </Ask>
        {!done && <HearWord answer={p.answer} h={h} hint={<Hint k="Space" />} />}
        <form className="word-box" onSubmit={(e) => { e.preventDefault(); if (raw.trim() && !done) answer(raw) }}>
          <input ref={box} type="text" name="word" aria-label="Your answer" value={raw} readOnly={done !== null} onChange={(e) => { setMisheard(false); setRaw(e.target.value) }}
            autoComplete="off" autoCorrect="off" autoCapitalize="none" spellCheck={false} enterKeyHint="go" maxLength={40} />
        </form>
        {!done && <div className="hint-row"><button type="button" className="linkish" onClick={() => answer('')}>I’m not sure</button></div>}
        <div aria-live="polite">{misheard && <p className="gate-note">{MISHEARD}</p>}</div>
        <Result ok={done ? done.ok : null} no={done?.resp ? `Not quite. It’s “${p.answer.text}”.` : `The word is “${p.answer.text}”.`}>
          {done && !done.ok && done.resp && <p className="yours">You wrote “{done.resp.trim()}”.</p>}
          {note && <p className="slip">{note}</p>}
          {done && !done.ok && <p className="slip">{ideaFor(x.word)}</p>}
          {done && !done.ok && x.how !== 'retry' && <p className="gate-note">It comes back once more at the end.</p>}
        </Result>
      </div>
      <div className="actionbar">
        <button ref={next.btn} type="button" className="primary" disabled={!done && !raw.trim()} onClick={() => (done ? onNext() : answer(raw))}>{done ? (last ? 'Finish' : 'Next') : 'Check'}<Hint k="Enter" /></button>
      </div>
    </>
  )
}
