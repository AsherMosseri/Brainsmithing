// The line under Practice on the Spanish and Italian pages that opens "Say it".
// It's in their files, so nothing of "Say it" itself comes with it.

import type { ComponentType } from 'react'
import type { Screen } from '../../app/router.ts'
import { useApp } from '../ctx.tsx'

export const wayToSay = (screen: Screen, name: string): ComponentType => function Way() {
  const { router } = useApp()
  return (
    <>
      <p className="lead jv-note">Or say it out loud: hear a line, say it, and hear yourself beside it.</p>
      <button type="button" className="linkish" onClick={() => router.go(screen)}>{name}</button>
    </>
  )
}
