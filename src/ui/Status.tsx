// A message that screen readers announce. The live region stays in the page,
// empty, and only its words change: one inserted with its words already in is
// often not read out. A button for the message sits beside the region, not in
// it, so it isn't read as part of the message.

import type { ReactNode } from 'react'

export function Status({ msg, children }: { msg: string | null; children?: ReactNode }) {
  return (
    <div className={msg ? 'banner' : undefined}>
      <span role="status">{msg}</span>
      {msg && children}
    </div>
  )
}
