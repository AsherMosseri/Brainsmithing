// The line under Practice on the SAT page that opens the mixed sets.

import { useApp } from '../ctx.tsx'

export function WayToSets() {
  const { router } = useApp()
  return (
    <>
      <p className="lead jv-note">Or take ten at once, mixed the way the test mixes them.</p>
      <button type="button" className="linkish" onClick={() => router.go('sat-sets')}>Mixed sets</button>
    </>
  )
}
