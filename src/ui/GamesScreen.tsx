// The door to the games and logic puzzles. They're a file of their own, fetched
// the first time this opens and kept on the device with the rest of the app.

import { useEffect, useState, type ComponentType } from 'react'
import { gamesOffered } from '../games/catalog.ts'
import { useApp, useDerived, useNow, useSettings } from './ctx.tsx'

/** Not written with its .then: the build would leave the styles' failing out of it (loading.test.ts). */
const games = () => import('./play/Games.tsx')

export function GamesScreen() {
  const { router } = useApp()
  const d = useDerived()
  const s = useSettings()
  const now = useNow()
  // Asked once, as it opens: whatever is on screen by then can be finished into the evening.
  const [open] = useState(() => gamesOffered(d, now, s))
  const [Games, setGames] = useState<ComponentType | null>(null)
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    if (!open) { router.go('home', { replace: true }); return }
    let live = true
    games().then((m) => { if (live) setGames(() => m.default) }, () => { if (live) setFailed(true) })
    return () => { live = false }
  }, [open, router])
  if (Games) return <Games />
  if (!failed) return <div className="screen session" aria-busy="true" />
  return (
    <div className="screen session">
      <div className="item">
        <h1 className="page-title">The games didn’t load</h1>
        <p className="lead">Check the connection, then try again. After the first time, they work without one.</p>
      </div>
      <div className="actionbar">
        <button type="button" className="primary" onClick={() => location.reload()}>Try again</button>
        <button type="button" className="quiet" onClick={() => router.go('home')}>Back to today</button>
      </div>
    </div>
  )
}
