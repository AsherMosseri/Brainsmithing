// A part of a long page, folded to its name and a line on how it stands. Tapping
// the line opens it. What was opened by hand stays so until the app is closed.

import { useState, type ReactNode, type Ref } from 'react'

const opened = new Map<string, boolean>()

export function Fold({ id, title, line, open = false, head, children }: {
  /** The heading's own id, and what's remembered by. */
  id: string
  title: string
  line?: ReactNode
  /** Whether it starts open, until it's been folded or unfolded by hand. */
  open?: boolean
  head?: Ref<HTMLHeadingElement>
  children: ReactNode
}) {
  const [start] = useState(() => opened.get(id) ?? open)
  return (
    <section aria-labelledby={id}>
      <details className="fold" open={start} onToggle={(e) => { if (e.currentTarget.open !== (opened.get(id) ?? start)) opened.set(id, e.currentTarget.open) }}>
        <summary><h2 id={id} ref={head} tabIndex={head ? -1 : undefined}>{title}</h2>{line && <span className="v">{line}</span>}</summary>
        {children}
      </details>
    </section>
  )
}
