// The date and the section tabs, on every screen outside a session.

import type { MouseEvent } from 'react'
import { pathOf, type Screen } from '../app/router.ts'
import { useApp, useNow } from './ctx.tsx'
import { longDate, shortDate } from './format.ts'

const TABS: [Screen, string][] = [['home', 'Today'], ['stats', 'Stats'], ['coach', 'Coach'], ['settings', 'Settings']]

export function Header({ at }: { at: Screen }) {
  const { router } = useApp()
  const now = useNow()
  const go = (s: Screen) => (e: MouseEvent) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return
    e.preventDefault()
    router.go(s)
  }
  return (
    <header className="home-head">
      <p className="date"><span className="long">{longDate(now)}</span><span className="short" aria-hidden="true">{shortDate(now)}</span></p>
      <nav className="tabs" aria-label="Sections">
        {TABS.map(([s, label]) => (
          <a key={s} href={pathOf(s)} onClick={go(s)} aria-current={at === s ? 'page' : undefined}>{label}</a>
        ))}
      </nav>
    </header>
  )
}
