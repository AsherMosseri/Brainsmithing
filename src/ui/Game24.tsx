// The 24 game: four numbers, make 24. Two tiles merge into one, down to the
// last. Untimed, with a hint or a whole way whenever they're wanted, and
// nothing recorded (decision 98), so it can be left at any point.

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { isHeld, isPhysicalKey } from '../app/shortcuts.ts'
import { rng } from '../engine/rng.ts'
import { showFrac, type Frac } from '../gen/frac.ts'
import {
  dealer24, game24Offered, gameKey, gameTime, hint, isSolved, levelAt, listed, loadStep, moveOn, newGame, saveStep, showWay, startOver, tapOp, tapSlot,
  tilesOf, undo, type Game, type GameAction, type Shown, type Went,
} from '../games/game24.ts'
import { OPS, stepText, type Op } from '../games/solve24.ts'
import { useApp, useDerived, useNow, useSettings } from './ctx.tsx'
import { arrive } from './focus.ts'
import { Hint } from './Session.tsx'

const OP_NAME: Record<Op, string> = { '+': 'Plus', '−': 'Minus', '×': 'Times', '÷': 'Divided by' }
const spoken = (v: Frac) => showFrac(v).replace('−', 'minus ').replace('/', ' over ')

const storage = (): Storage | null => { try { return localStorage } catch { return null } }

/** Keys for a game screen. Layout effects, so a key pressed as a screen appears isn't lost. */
function useGameKeys(on: (a: GameAction) => void) {
  const { shortcuts } = useSettings()
  const ref = useRef({ shortcuts, on })
  useLayoutEffect(() => { ref.current = { shortcuts, on } })
  useLayoutEffect(() => {
    const fn = (e: KeyboardEvent) => {
      if (isPhysicalKey(e)) document.body.classList.add('kb')
      if (isHeld(e)) { e.preventDefault(); return }
      const a = gameKey(e, ref.current.shortcuts)
      if (!a) return
      e.preventDefault()
      ref.current.on(a)
    }
    document.addEventListener('keydown', fn)
    return () => document.removeEventListener('keydown', fn)
  }, [])
}

export function Game24Screen() {
  const { router } = useApp()
  const d = useDerived()
  const s = useSettings()
  const now = useNow()
  // Asked once, as it opens: a puzzle already on screen can be finished into the evening.
  const [open] = useState(() => game24Offered(d, now, s))
  useEffect(() => { if (!open) router.go('home', { replace: true }) }, [open, router])
  return open ? <Play /> : <div className="screen session" aria-busy="true" />
}

/** Which puzzle of this visit, and where it stands. `shown` is set once a way has been shown. */
interface Round { n: number; game: Game; helped: boolean; shown: Shown | null }

function Play() {
  const { booted, router } = useApp()
  const s = useSettings()
  const calm = !gameTime(useNow(), s)
  const [deal] = useState(() => dealer24(rng(`${booted.store.writer}:24:${Date.now()}`)))
  const [saved] = useState(() => loadStep(storage()))
  const step = useRef(saved)
  const [round, setRound] = useState<Round>(() => ({ n: 1, game: newGame(deal(levelAt(saved))), helped: false, shown: null }))
  const { game } = round
  const done = isSolved(game) || round.shown !== null

  const went = (how: Went) => { step.current = moveOn(step.current, how); saveStep(storage(), step.current) }
  const home = () => router.go('home')
  const play = (next: Game) => {
    if (isSolved(next) && !isSolved(game)) went(round.helped ? 'helped' : 'solved')
    setRound({ ...round, game: next })
  }
  const another = () => {
    if (!gameTime(new Date(), s)) { home(); return }
    if (!done) went('passed')
    setRound({ n: round.n + 1, game: newGame(deal(levelAt(step.current))), helped: false, shown: null })
  }
  const show = () => { went('shown'); setRound({ ...round, shown: showWay(game.numbers) }) }

  // Each puzzle and each ending starts at its top.
  useLayoutEffect(() => { window.scrollTo(0, 0) }, [round.n, done])

  if (round.shown) {
    return (
      <Ending title="One way to make 24" calm={calm} onAnother={another} onHome={home}>
        <p className="lead">Some of these hide well. Here’s one way, a step at a time.</p>
        <ol className="steps">
          {round.shown.steps.map((x, i) => <li key={i}>{stepText(x)} = {showFrac(x.out)}</li>)}
        </ol>
        <p className="made">{round.shown.text} = 24</p>
      </Ending>
    )
  }
  if (done) {
    return (
      <Ending title="That makes 24." calm={calm} onAnother={another} onHome={home}>
        <p className="made">{tilesOf(game.slots)[0].text} = 24</p>
      </Ending>
    )
  }
  return (
    <Board key={round.n} game={game} intro={round.n === 1} onPlay={play} onHint={() => setRound({ ...round, helped: true, game: hint(game) })}
      onShow={show} onAnother={calm ? null : another} onStop={home} />
  )
}

function Head({ onStop }: { onStop: () => void }) {
  return (
    <header className="sess-head">
      <button type="button" className="quiet" onClick={onStop}>Stop<Hint k="Esc" /></button>
      <p className="block">24 game</p>
    </header>
  )
}

function Board({ game, intro, onPlay, onHint, onShow, onAnother, onStop }: {
  game: Game; intro: boolean; onPlay: (g: Game) => void; onHint: () => void; onShow: () => void; onAnother: (() => void) | null; onStop: () => void
}) {
  const { shortcuts } = useSettings()
  const heading = useRef<HTMLHeadingElement>(null)
  const tiles = useRef<(HTMLButtonElement | null)[]>([])
  const ops = useRef<Partial<Record<Op, HTMLButtonElement | null>>>({})
  // A new puzzle takes focus, even from "Another puzzle", so a screen reader reads its numbers.
  useEffect(() => { arrive(heading.current, document.activeElement) }, [])
  // If focus was on the tile that merged away, it goes to the result.
  const { slots, first } = game
  const result = first ?? (tilesOf(slots).length === 1 ? slots.findIndex((t) => t) : null)
  useEffect(() => { if (result !== null) arrive(tiles.current[result]) }, [slots]) // eslint-disable-line react-hooks/exhaustive-deps

  useGameKeys((a) => {
    switch (a.do) {
      // Focus follows the keys, so a screen reader says what was picked.
      case 'slot': tiles.current[a.i]?.focus(); onPlay(tapSlot(game, a.i)); break
      case 'op': ops.current[a.op]?.focus(); onPlay(tapOp(game, a.op)); break
      case 'undo': onPlay(undo(game)); break
      case 'over': onPlay(startOver(game)); break
      case 'hint': onHint(); break
      case 'stop': onStop(); break
    }
  })

  return (
    <div className="screen session game">
      <Head onStop={onStop} />
      <div className="item">
        <h1 ref={heading} tabIndex={-1} className="page-title">Make 24<span className="visually-hidden"> from {listed(game.numbers.map(String))}</span></h1>
        {intro && <p className="lead">Use each number once. Tap a number, an operation, then another number. There’s no timer.</p>}
        {shortcuts && <p className="lead game-keys">Keys: 1 to 4 pick a number by its place, then + − * or /. Backspace undoes.</p>}
        <p className="game-note" role="status">{game.note}</p>
      </div>
      <div className="pad">
        <div className="tiles" role="group" aria-label="Numbers">
          {slots.map((t, i) => {
            if (!t) return <div key={i} className="gap" />
            const text = showFrac(t.v)
            return (
              <button key={i} ref={(el) => { tiles.current[i] = el }} type="button" tabIndex={0} className={text.length > 6 ? 'long' : undefined}
                aria-pressed={first === i} aria-label={/^\d+$/.test(text) ? undefined : spoken(t.v)} onClick={() => onPlay(tapSlot(game, i))}>
                {text}{shortcuts && <Hint k={String(i + 1)} />}
              </button>
            )
          })}
        </div>
        <div className="ops" role="group" aria-label="Operations">
          {OPS.map((op) => (
            <button key={op} ref={(el) => { ops.current[op] = el }} type="button" aria-pressed={game.op === op} aria-label={OP_NAME[op]} onClick={() => onPlay(tapOp(game, op))}>{op}</button>
          ))}
        </div>
        <div className="tools">
          <button type="button" className="linkish" onClick={() => onPlay(undo(game))}>Undo</button>
          <button type="button" className="linkish" onClick={() => onPlay(startOver(game))}>Start over</button>
          <button type="button" className="linkish" onClick={onHint}>Hint</button>
          <button type="button" className="linkish" onClick={onShow}>Show a way</button>
        </div>
        {onAnother && (
          <div className="actionbar">
            <button type="button" className="secondary" onClick={onAnother}>Another puzzle</button>
          </div>
        )}
      </div>
    </div>
  )
}

/** A puzzle that's over: solved, or a way shown. In the evening it says so and offers no more. */
function Ending({ title, calm, onAnother, onHome, children }: { title: string; calm: boolean; onAnother: () => void; onHome: () => void; children: ReactNode }) {
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => { arrive(heading.current, document.activeElement) }, [])
  useGameKeys((a) => {
    if (a.do === 'stop') onHome()
    else if (a.do === 'next') { if (calm) onHome(); else onAnother() }
  })
  return (
    <div className="screen session game">
      <div className="item">
        <h1 ref={heading} tabIndex={-1} className="page-title">{title}</h1>
        {children}
        {calm && <p className="lead">It’s late enough that games are done for today. This keeps until tomorrow.</p>}
      </div>
      <div className="actionbar">
        {!calm && <button type="button" className="primary" onClick={onAnother}>Another puzzle<Hint k="Enter" /></button>}
        <button type="button" className={calm ? 'primary' : 'quiet'} onClick={onHome}>Back to today</button>
      </div>
    </div>
  )
}
