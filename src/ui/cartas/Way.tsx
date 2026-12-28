// What's under Practice on the Spanish page besides its own sittings: saying it
// out loud, longer texts, and letters to answer. It's in that page's file, so
// nothing of the three comes with it.

import type { Screen } from '../../app/router.ts'
import { useApp } from '../ctx.tsx'

const WAYS: readonly (readonly [screen: Screen, name: string, what: string])[] = [
  ['say-spanish', 'Say it in Spanish', 'Hear a line, say it, and hear yourself beside it.'],
  ['spanish-reads', 'Longer reads', 'Signs, messages and very short stories.'],
  ['write-back', 'Write back', 'Answer an email in your own words.'],
]
export function MoreSpanish() {
  const { router } = useApp()
  return (
    <>
      <p className="lead jv-note">Or do something else with it:</p>
      <ul className="es-ways">{WAYS.map(([screen, name, what]) => <li key={screen}><button type="button" className="linkish" onClick={() => router.go(screen)}>{name}</button><span className="jv-under">{what}</span></li>)}</ul>
    </>
  )
}
