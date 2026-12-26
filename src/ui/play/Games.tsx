// The list of games and logic puzzles, and whichever one is open. This file and
// everything only it needs is fetched when the list is first opened.

import { useLayoutEffect, useState } from 'react'
import { GAMES, PUZZLES, puzzleById, WORDY, type GameId, type Group, type PuzzleId, type WordyId } from '../../games/catalog.ts'
import { loadPlay, nameOf } from '../../games/logic/play.ts'
import { useApp } from '../ctx.tsx'
import { Hint } from '../Session.tsx'
import { storage, useKeys } from './keys.ts'
import { Ask } from './kit.tsx'
import { PuzzleScreen } from './Puzzle.tsx'
import { Sitting } from './Sitting.tsx'
import { WordySitting } from './Wordy.tsx'
import './play.css'

/** The rough guesses have an address of their own (Guesses.tsx). */
const GUESSES = { title: 'Rough guesses', open: 'guesses' } as const
type Open = { game: GameId } | { puzzle: PuzzleId } | { wordy: WordyId } | null

export default function Games() {
  const [open, setOpen] = useState<Open>(null)
  const list = () => setOpen(null)
  useLayoutEffect(() => { window.scrollTo(0, 0) }, [open])
  if (open && 'game' in open) return <Sitting id={open.game} onList={list} />
  if (open && 'wordy' in open) return <WordySitting id={open.wordy} onList={list} />
  if (open) return <PuzzleScreen id={open.puzzle} onList={list} />
  return <List onOpen={setOpen} />
}

const GROUPS: readonly Group[] = ['Memory', 'Patterns', 'Focus and numbers']

function List({ onOpen }: { onOpen: (o: Open) => void }) {
  const { router } = useApp()
  const home = () => router.go('home')
  useKeys((k) => { if (k === 'Escape') { home(); return true } })
  const half = PUZZLES.flatMap((p) => { const g = loadPlay(storage(), p.id); return g ? [g] : [] })
  const rows: { group: Group | 'Words and facts'; items: { title: string; open: Open | 'guesses' }[] }[] = [
    ...GROUPS.map((group) => ({ group, items: [...GAMES.filter((g) => g.group === group).map((g) => ({ title: g.title, open: { game: g.id } })), ...(group === 'Focus and numbers' ? [GUESSES] : [])] })),
    { group: 'Logic puzzles', items: PUZZLES.map((p) => ({ title: p.title, open: { puzzle: p.id } })) },
    { group: 'Words and facts', items: WORDY.map((x) => ({ title: x.title, open: { wordy: x.id } })) },
  ]
  return (
    <div className="screen">
      <div className="sess-head"><button type="button" className="quiet" onClick={home}>Today<Hint k="Esc" /></button></div>
      <Ask on="list">Games and puzzles</Ask>
      <p className="lead">The games take a minute or three. The puzzles take as long as they take. Practice at one makes you better at that one, and that’s all it’s for. Nothing here changes your lessons or reviews, except that spelling words you miss come back in them.</p>
      {half.length > 0 && (
        <section className="section" aria-labelledby="half-done">
          <h2 id="half-done">Half done</h2>
          <div className="pl-row">{half.map((g) => <button key={g.p.kind} type="button" className="linkish" onClick={() => onOpen({ puzzle: puzzleById.get(g.p.kind)!.id })}>{nameOf(g.p)}</button>)}</div>
        </section>
      )}
      {rows.map(({ group, items }) => (
        <section key={group} className="section" aria-labelledby={`group-${group.split(' ')[0]}`}>
          <h2 id={`group-${group.split(' ')[0]}`}>{group}</h2>
          <div className="pl-row">{items.map((x) => <button key={x.title} type="button" className="linkish" onClick={() => (x.open === 'guesses' ? router.go('guesses') : onOpen(x.open))}>{x.title}</button>)}</div>
        </section>
      ))}
      <div className="spacer" />
    </div>
  )
}
