// A logic puzzle, from choosing one to finishing it. The board is kept on the
// device after every move, so leaving at any point costs nothing: the next
// visit offers to carry on. Only a finished puzzle goes in the log.

import { useEffect, useLayoutEffect, useRef, useState, type ComponentType, type ReactNode } from 'react'
import type { Rng } from '../../engine/rng.ts'
import { GRADES, puzzleById, puzzleSkill, type CluedId, type PuzzleId } from '../../games/catalog.ts'
import { gameTime } from '../../games/game24.ts'
import { makeSoon, MAKER_V, seedOf, type AnyPuzzle } from '../../games/logic/index.ts'
import type { Grade } from '../../games/logic/grid.ts'
import { BLANK, FULL } from '../../games/logic/nonogram.ts'
import { answerOf, check, hint, isDone, loadPlay, nameOf, newPlay, note, put, savePlay, undo, withHint, type Play } from '../../games/logic/play.ts'
import { useApp, useNow, useSettings } from '../ctx.tsx'
import { Backspace } from '../icons.tsx'
import { Hint } from '../Session.tsx'
import { another } from './another.ts'
import { NonogramBoard, People, SquareBoard } from './boards.tsx'
import { storage, useKeys } from './keys.ts'
import { Ask, Ending, Head } from './kit.tsx'
import { Digits } from './rounds.tsx'

type OwnId = Exclude<PuzzleId, CluedId>
const RULES: Record<OwnId, ReactNode> = {
  sudoku: <p>Every row, every column and every box has each number once.</p>,
  futoshiki: <p>Every row and column has each number once. Each sign between two squares points at the smaller number.</p>,
  calcudoku: <ul className="bullets"><li>Every row and column has each number once.</li><li>The numbers in an outlined cage make its target. A cage marked 6× could hold 2 and 3, in any order.</li><li>A cage can hold a number twice, if not in one row or column.</li></ul>,
  skyscrapers: <ul className="bullets"><li>Each number is a building that many floors high.</li><li>Every row and column has each height once.</li><li>A number at the edge says how many buildings show from there. A tall one hides the shorter ones behind it.</li></ul>,
  nonogram: <p>The numbers by a row or column are its runs of filled squares, in order. There’s at least one empty square between two runs.</p>,
  knights: <p>Everyone is a knight or a knave. A knight always tells the truth, and a knave always lies. Work out who is which from what they say.</p>,
}

export interface PlayingProps { g: Play<AnyPuzzle>; title: string; onChange: (g: Play<AnyPuzzle>) => void; onStop: () => void }
/** What a kind of puzzle brings to the screen they share: its rules, how one is made, and its board. */
export interface Kit {
  /** Goes in the log with each one finished. */
  v: number
  rules: ReactNode
  sizes: string
  /** What a grade is like, when there's more to say than its name. */
  gradeNote?: (g: Grade) => string
  make: (size: number, grade: Grade, r: Rng) => Promise<AnyPuzzle>
  /** Whether one kept on the device can still be played. */
  canRead?: (p: AnyPuzzle) => boolean
  /** For a kind that could come up the same twice running: what one is known again by, and whether this one is it. */
  again?: { trace: (p: AnyPuzzle) => string; is: (p: AnyPuzzle, last: string) => boolean }
  isDone: (g: Play<AnyPuzzle>) => boolean
  /** The answer, for the log. */
  answer: (p: AnyPuzzle) => string
  Playing: ComponentType<PlayingProps>
}
const kitOf = (id: OwnId): Kit => ({
  v: MAKER_V, rules: RULES[id], sizes: id === 'knights' ? 'How many people' : 'How big', make: (size, grade, r) => makeSoon({ id, size, grade }, r),
  isDone: (g) => isDone(g as Play), answer: (p) => answerOf(p as Play['p']).join(''), Playing: Playing as Kit['Playing'],
})

const pickKey = (id: PuzzleId) => `puzzle.pick.${id}`
/** The size and difficulty last chosen here, or the gentlest. */
function lastPick(id: PuzzleId): { size: number; grade: Grade } {
  const { sizes } = puzzleById.get(id)!
  let saved: string | null = null
  try { saved = storage()?.getItem(pickKey(id)) ?? null } catch { /* The gentlest, then. */ }
  const [size, grade] = (saved ?? '').split(':').map(Number)
  return sizes.some((s) => s.size === size && s.grades.includes(grade as Grade)) ? { size, grade: grade as Grade } : { size: sizes[0].size, grade: 1 }
}

type St = { k: 'setup' } | { k: 'making' } | { k: 'play' | 'done'; g: Play<AnyPuzzle> }

/** `kit` comes with the kinds that have a file of their own. */
export function PuzzleScreen({ id, onList, kit = kitOf(id as OwnId) }: { id: PuzzleId; onList: () => void; kit?: Kit }) {
  const { booted, router } = useApp()
  const s = useSettings()
  const calm = !gameTime(useNow(), s)
  const info = puzzleById.get(id)!
  const [st, setSt] = useState<St>({ k: 'setup' })
  const live = useRef(true)
  useEffect(() => { live.current = true; return () => { live.current = false } }, [])
  useLayoutEffect(() => { window.scrollTo(0, 0) }, [st.k])

  const start = async (size: number, grade: Grade) => {
    if (!gameTime(new Date(), s)) { router.go('home'); return }
    try { storage()?.setItem(pickKey(id), `${size}:${grade}`) } catch { /* It isn't remembered, and that's all. */ }
    setSt({ k: 'making' })
    const from = `${booted.store.writer}:${id}:${Date.now()}`
    const { p, seed } = await another(kit, id, size, grade, (k) => seedOf(k ? `${from}:${k}` : from), storage())
    if (!live.current) return
    const g = { ...newPlay(p, Date.now()), seed }
    savePlay(storage(), g, id)
    setSt({ k: 'play', g })
  }
  const change = (g: Play<AnyPuzzle>) => {
    if (!kit.isDone(g)) { savePlay(storage(), g, id); setSt({ k: 'play', g }); return }
    savePlay(storage(), null, id)
    const { p } = g, ans = kit.answer(p)
    void booted.store.record({
      k: 'at', skill: puzzleSkill(id, p.n, p.grade), gen: `lp-${id}@${kit.v}`, seed: g.seed, tier: p.grade, prompt: nameOf(g.p), ans, resp: ans, ok: true,
      ms: g.ms, b: p.grade - 2.5, g: null, ...(g.helped ? { hint: true } : {}), blk: 'puzzle',
    })
    setSt({ k: 'done', g })
  }

  if (st.k === 'setup') return <Setup id={id} kit={kit} saved={left(id, kit)} onStart={(size, grade) => void start(size, grade)} onCarryOn={(g) => setSt({ k: 'play', g: { ...g, at: Date.now() } })} onList={onList} />
  if (st.k === 'making') {
    return (
      <div className="screen session" aria-busy="true">
        <Head title={info.title} onStop={onList} heading />
        <div className="item"><p className="lead" role="status">Making a puzzle…</p></div>
      </div>
    )
  }
  if (st.k === 'done') {
    const { p } = st.g
    return (
      <Ending title="That’s it, all of it fits." calm={calm} again="Another one" onAgain={() => void start(p.n, p.grade)} onList={onList} onHome={() => router.go('home')}>
        <p className="lead">{nameOf(st.g.p)}.{st.g.helped ? ' A hint along the way is part of learning how these go.' : ''}</p>
        {p.kind === 'nonogram' && (
          <svg className="pl-picture" viewBox={`0 0 ${p.n} ${p.n}`} role="img" aria-label="The finished pattern">
            {p.solution.map((m, i) => (m === FULL ? <rect key={i} x={i % p.n} y={Math.floor(i / p.n)} width="1.02" height="1.02" fill="currentColor" /> : null))}
          </svg>
        )}
      </Ending>
    )
  }
  return <kit.Playing g={st.g} title={info.title} onChange={change} onStop={onList} />
}

/** The one left half done, if it can still be played. */
function left(id: PuzzleId, kit: Kit): Play<AnyPuzzle> | null {
  const g = loadPlay(storage(), id)
  return g && (kit.canRead?.(g.p) ?? true) ? g : null
}

function Setup({ id, kit, saved, onStart, onCarryOn, onList }: { id: PuzzleId; kit: Kit; saved: Play<AnyPuzzle> | null; onStart: (size: number, grade: Grade) => void; onCarryOn: (g: Play<AnyPuzzle>) => void; onList: () => void }) {
  const info = puzzleById.get(id)!
  const [pick, setPick] = useState(() => lastPick(id))
  const grades = info.sizes.find((s) => s.size === pick.size)!.grades
  const go = () => { if (saved) onCarryOn(saved); else onStart(pick.size, pick.grade) }
  useKeys((k) => { if (k === 'Enter') { go(); return true } if (k === 'Escape') { onList(); return true } })
  return (
    <div className="screen session">
      <div className="item">
        <Ask on={id} className="page-title pl-name">{info.title}</Ask>
        <div className="prose">{kit.rules}<p>No guessing is needed, and there’s no clock. It’s kept as you go.</p></div>
        <Radios label={kit.sizes} options={info.sizes.map((s) => ({ v: s.size, text: s.label }))} value={pick.size}
          onPick={(size) => setPick((p) => { const gs = info.sizes.find((s) => s.size === size)!.grades; return { size, grade: gs.includes(p.grade) ? p.grade : gs.at(-1)! } })} />
        {grades.length > 1 && <Radios label="How hard" options={grades.map((g) => ({ v: g as number, text: GRADES[g] }))} value={pick.grade} onPick={(g) => setPick((p) => ({ ...p, grade: g as Grade }))} />}
        {kit.gradeNote && <p className="lead pl-under" aria-live="polite">{kit.gradeNote(pick.grade)}</p>}
      </div>
      <div className="actionbar">
        {saved && <button type="button" className="primary" onClick={() => onCarryOn(saved)}>Carry on where you left off<Hint k="Enter" /></button>}
        <button type="button" className={saved ? 'secondary' : 'primary'} onClick={() => onStart(pick.size, pick.grade)}>{saved ? 'Start a new one instead' : 'Start'}{!saved && <Hint k="Enter" />}</button>
        <button type="button" className="quiet" onClick={onList}>All games</button>
      </div>
    </div>
  )
}

function Radios({ label, options, value, onPick }: { label: string; options: { v: number; text: string }[]; value: number; onPick: (v: number) => void }) {
  const group = useRef<HTMLDivElement>(null)
  return (
    <div className="pl-pick">
      <p id={`pick-${label.replace(/ /g, '-')}`}>{label}</p>
      <div ref={group} className="lengths" role="radiogroup" aria-labelledby={`pick-${label.replace(/ /g, '-')}`}
        onKeyDown={(e) => {
          const by = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0
          if (!by) return
          e.preventDefault()
          const k = (options.findIndex((o) => o.v === value) + by + options.length) % options.length
          onPick(options[k].v)
          group.current?.querySelectorAll('button')[k]?.focus()
        }}>
        {options.map((o) => <button key={o.v} type="button" role="radio" aria-checked={o.v === value} tabIndex={o.v === value ? 0 : -1} onClick={() => onPick(o.v)}>{o.text}</button>)}
      </div>
    </div>
  )
}

function Playing({ g, title, onChange, onStop }: { g: Play; title: string; onChange: (g: Play) => void; onStop: () => void }) {
  const { p } = g, { shortcuts } = useSettings()
  const [at, setAt] = useState(() => { const open = g.vals.indexOf(0); return open === -1 ? 0 : open })
  // Notes on a number board; on a nonogram, whether a tap fills a square or marks it empty.
  const [notes, setNotes] = useState(false)
  const [brush, setBrush] = useState<1 | 2>(FULL)
  const now = () => Date.now()
  const numbers = p.kind !== 'nonogram' && p.kind !== 'knights'

  const digit = (v: number, asNote = notes) => onChange(asNote ? note(g, at, v, now()) : put(g, at, v, now()))
  const paint = (i: number, m: 1 | 2 = brush) => onChange(put(g, i, m, now()))
  const clear = () => { if (g.vals[at] || g.notes[at]) onChange(put(g, at, 0, now())) }
  const back = () => onChange(undo(g))
  const tell = () => { const h = hint(g); if (h) { onChange(withHint(g, h, now())); if (p.kind !== 'knights') setAt(h.at) } }

  useKeys((k, { single, e }) => {
    if (k === 'Escape') { onStop(); return true }
    if (p.kind !== 'knights' && (k === 'Backspace' || k === 'Delete' || k === '0')) { clear(); return true }
    if (numbers) {
      // The key itself, so Shift and a number still says which.
      const d = Number(/^(?:Digit|Numpad)([1-9])$/.exec(e.code)?.[1] ?? (/^[1-9]$/.test(k) ? k : 0))
      if (d && d <= p.n) { digit(d, notes !== e.shiftKey); return true }
    }
    if (p.kind === 'nonogram' && (k === ' ' || k === 'Enter')) { paint(at); return true }
    if (!single) return false
    switch (k.toLowerCase()) {
      case 'n': if (numbers) { setNotes((x) => !x); return true } return false
      case 'x': if (p.kind === 'nonogram') { paint(at, BLANK); return true } return false
      case 'u': back(); return true
      case 'c': onChange(check(g, now())); return true
      case 'h': tell(); return true
    }
  })
  const placed = (d: number) => g.vals.filter((v) => v === d).length >= p.n
  return (
    <div className="screen session game pl-play">
      <Head title={title} onStop={onStop} heading />
      <div className="item">
        <div className="pl-say" role="status">{g.say.length > 1 ? <ol>{g.say.map((x, i) => <li key={i}>{x}</li>)}</ol> : <p>{g.say[0] ?? ''}</p>}</div>
        {p.kind === 'nonogram' ? <NonogramBoard g={g} at={at} onAt={setAt} onPaint={paint} />
          : p.kind === 'knights' ? <People g={g} onPut={(who, v) => onChange(put(g, who, v, now()))} />
          : <SquareBoard g={g} at={at} onAt={setAt} />}
      </div>
      <div className="pad">
        {numbers && <Digits n={p.n} onDigit={(d) => digit(d)} dim={placed} extra={{ label: 'Clear', face: <Backspace />, on: clear }} />}
        {p.kind === 'nonogram' && (
          <div className="pl-kinds" role="group" aria-label="A tap makes a square">
            <button type="button" aria-pressed={brush === FULL} onClick={() => setBrush(FULL)}>Filled</button>
            <button type="button" aria-pressed={brush === BLANK} onClick={() => setBrush(BLANK)}>Empty</button>
          </div>
        )}
        <div className="tools">
          {numbers && <button type="button" className="linkish pl-notes" aria-pressed={notes} onClick={() => setNotes(!notes)}>Notes{notes ? ' on' : ''}</button>}
          <button type="button" className="linkish" onClick={back}>Undo</button>
          <button type="button" className="linkish" onClick={() => onChange(check(g, now()))}>Check</button>
          <button type="button" className="linkish" onClick={tell}>Hint</button>
        </div>
        {shortcuts && <p className="lead game-keys">{keysLine(p.kind)}</p>}
      </div>
    </div>
  )
}
const keysLine = (k: Play['p']['kind']) => (k === 'knights' ? 'Keys: Tab to a person and Space to choose. U undoes, C checks, H hints.'
  : k === 'nonogram' ? 'Keys: arrows move, Space does what a tap does, X marks a square empty. U undoes, C checks, H hints.'
  : 'Keys: arrows move, a number fills the square, Shift and a number makes a note. U undoes, C checks, H hints.')
