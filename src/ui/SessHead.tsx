// The head of a session's screens, and the key hints on its buttons.

/** A key hint, shown after the first keypress. Hidden from screen readers, which would otherwise read "CheckEnter". */
export const Hint = ({ k }: { k: string }) => <span className="kbd-hint" aria-hidden="true">{k}</span>

export function SessHead({ label, onPause, right, out = 'Pause' }: { label: string; onPause: () => void; right?: string; out?: string }) {
  return (
    <header className="sess-head">
      <button type="button" className="quiet" onClick={onPause}>{out}<Hint k="Esc" /></button>
      <p className="block">{label}</p>
      <p className="count" aria-live="off">{right ?? ''}</p>
    </header>
  )
}
