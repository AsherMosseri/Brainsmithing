// The head of a session's screens, and the key hints on its buttons.

import type { ReactNode } from 'react'

/** A key hint, shown after the first keypress. Hidden from screen readers, which would otherwise read "CheckEnter". */
export const Hint = ({ k }: { k: string }) => <span className="kbd-hint" aria-hidden="true">{k}</span>

export function SessHead({ label, onPause, right, tool, out = 'Pause' }: { label: string; onPause: () => void; right?: string; /** A button in place of what's on the right. */ tool?: ReactNode; out?: string }) {
  return (
    <header className="sess-head">
      <button type="button" className="quiet" onClick={onPause}>{out}<Hint k="Esc" /></button>
      <p className="block">{label}</p>
      {tool ?? <p className="count" aria-live="off">{right ?? ''}</p>}
    </header>
  )
}
