// The list of games and logic puzzles, and whichever one is open. This file and
// everything only it needs is fetched when the list is first opened.

import { useLayoutEffect, useState } from 'react'
import { GAMES, PUZZLES, puzzleById, WORDY, type GameId, type Group, type PuzzleId, type WordyId } from '../../games/catalog.ts'
import { game24Offered } from '../../games/game24.ts'
import { loadPlay, nameOf } from '../../games/logic/play.ts'
import { sprintOffered } from '../../subjects/mental/sprint.ts'
import { useApp, useDerived, useNow, useSettings } from '../ctx.tsx'
import { Hint } from '../Session.tsx'
import { storage, useKeys } from './keys.ts'
import { Ask } from './kit.tsx'
import { PuzzleScreen } from './Puzzle.tsx'
import { Sitting } from './Sitting.tsx'
import { WordySitting } from './Wordy.tsx'
import './play.css'

/** These have an address of their own. The 24 game and the sprint are here whenever their own rules offer them. */
type Page = 'guesses' | 'game24' | 'sprint'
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
  const { router } = useApp(), d = useDerived(), s = useSettings(), now = useNow()
  const home = () => router.go('home')
  useKeys((k) => { if (k === 'Escape') { home(); return true } })
  const half = PUZZLES.flatMap((p) => { const g = loadPlay(storage(), p.id); return g ? [g] : [] })
  const pages: { title: string; open: Page }[] = [{ title: 'Rough guesses', open: 'guesses' }, ...(game24Offered(d, now, s) ? [{ title: '24 game', open: 'game24' as const }] : []), ...(sprintOffered(d, now, s) ? [{ title: '60-second sprint', open: 'sprint' as const }] : [])]
  const rows: { group: Group | 'Words and facts'; items: { title: string; open: Open | Page }[] }[] = [
    ...GROUPS.map((group) => ({ group, items: [...GAMES.filter((g) => g.group === group).map((g) => ({ title: g.title, open: { game: g.id } })), ...(group === 'Focus and numbers' ? pages : [])] })),
    { group: 'Logic puzzles', items: PUZZLES.map((p) => ({ title: p.title, open: { puzzle: p.id } })) },
    { group: 'Words and facts', items: WORDY.map((x) => ({ title: x.title, open: { wordy: x.id } })) },
  ]
  return (
    <div className="screen">
      <div className="sess-head"><button type="button" className="quiet" onClick={home}>Today<Hint k="Esc" /></button></div>
      <Ask on="list">Games and puzzles</Ask>
      <p className="lead">A game takes a few minutes, and a puzzle as long as you like. Getting better at one makes you better at that one, and that’s all. Only spelling comes back in your reviews: the words you miss.</p>
      {half.length > 0 && (
        <section className="section" aria-labelledby="half-done">
          <h2 id="half-done">Half done</h2>
          <div className="pl-row">{half.map((g) => <button key={g.p.kind} type="button" className="linkish" onClick={() => onOpen({ puzzle: puzzleById.get(g.p.kind)!.id })}>{nameOf(g.p)}</button>)}</div>
        </section>
      )}
      {rows.map(({ group, items }) => (
        <section key={group} className="section" aria-labelledby={`group-${group.split(' ')[0]}`}>
          <h2 id={`group-${group.split(' ')[0]}`}>{group}</h2>
          <div className="pl-row">{items.map((x) => <button key={x.title} type="button" className="linkish" onClick={() => (typeof x.open === 'string' ? router.go(x.open) : onOpen(x.open))}>{x.title}</button>)}</div>
        </section>
      ))}
      <div className="spacer" />
    </div>
  )
}
