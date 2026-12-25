// "If you'd like more": the opt-in extras on Today, in one quiet row. Never
// part of a plan, and gone in wind-down and after bedtime, as each one's own
// rule says. A new game is one more line in EXTRAS.

import type { Screen } from '../app/router.ts'
import type { Derived } from '../engine/fold.ts'
import type { Settings } from '../engine/settings.ts'
import { gamesOffered } from '../games/catalog.ts'
import { game24Offered } from '../games/game24.ts'
import { longerOffered } from '../subjects/reading/stats.ts'
import { sprintOffered } from '../subjects/mental/sprint.ts'
import { writeOffered } from '../subjects/writing/stats.ts'

const EXTRAS: { screen: Screen; label: string; offered: (d: Derived, now: Date, s: Settings) => boolean }[] = [
  { screen: 'sprint', label: '60-second sprint', offered: sprintOffered },
  { screen: 'game24', label: '24 game', offered: game24Offered },
  { screen: 'read', label: 'A longer read', offered: longerOffered },
  { screen: 'write', label: 'Write something', offered: writeOffered },
  { screen: 'games', label: 'Games and puzzles', offered: gamesOffered },
  { screen: 'java', label: 'Java', offered: gamesOffered },
  { screen: 'spanish', label: 'Spanish', offered: gamesOffered },
]

export function More({ d, now, s, go }: { d: Derived; now: Date; s: Settings; go: (screen: Screen) => void }) {
  const here = EXTRAS.filter((x) => x.offered(d, now, s))
  if (!here.length) return null
  return (
    <div className="more" role="group" aria-labelledby="more-label">
      <p id="more-label" className="more-label">If you’d like more</p>
      {here.map((x) => <button key={x.screen} type="button" className="linkish" onClick={() => go(x.screen)}>{x.label}</button>)}
    </div>
  )
}
