// "My writing": every piece kept, newest first, with its versions. Each can be
// read again, copied and deleted. A piece carries its own title and task, so
// this page needs nothing else to show it.

import { useEffect, useMemo, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { written, type Written } from '../sync/pieces.ts'
import { useApp, usePieces } from './ctx.tsx'
import { Header } from './Header.tsx'
import { Status } from './Status.tsx'
import { OwnText } from './Write.tsx'

const day = (t: number) => new Date(t).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
const WHICH = ['First version', 'Second version'] as const

export function MyWritingScreen() {
  const { booted, router } = useApp()
  const kept = usePieces(), all = useMemo(() => written(kept), [kept])
  const [open, setOpen] = useState<string | null>(null)
  const [msg, setMsg] = useState<string | null>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const remove = async (x: Written): Promise<boolean> => {
    try { await booted.store.deletePiece(x.of) } catch { setMsg('That didn’t delete. Try again.'); return false }
    flushSync(() => { setOpen(null); setMsg(`“${x.title}” is deleted.`) })
    window.scrollTo(0, 0)
    heading.current?.focus({ preventScroll: true })
    return true
  }
  const copy = async (text: string) => {
    try { await navigator.clipboard.writeText(text); setMsg('Copied.') } catch { setMsg('That didn’t copy. Press and hold the text to select it instead.') }
  }
  if (!booted.store.pieces) {
    return (
      <div className="screen">
        <Header at="mine" />
        <h1 ref={heading} className="page-title" tabIndex={-1}>My writing</h1>
        <p className="prose">This device didn’t open the place your writing is kept. Nothing has been deleted. Close the app, then open it again.</p>
        <div className="hint-row"><button type="button" className="linkish" onClick={() => router.go('home')}>Back to today</button></div>
      </div>
    )
  }
  const total = all.length === 1 ? '1 piece' : `${all.length} pieces`
  return (
    <div className="screen">
      <Header at="mine" />
      <h1 ref={heading} className="page-title" tabIndex={-1}>My writing</h1>
      <p className="lead">{all.length ? `${total}, newest first. Only you can see ${all.length === 1 ? 'it' : 'them'}.` : 'Nothing here yet. A piece you finish is kept here, and a draft stays under “Write something” on Today.'}</p>
      {/* Beside what was pressed, wherever down the list that is. */}
      <div className="told"><Status msg={msg}><button type="button" className="linkish" onClick={() => setMsg(null)}>OK</button></Status></div>
      <ul className="words">
        {all.map((x) => {
          const on = open === x.of, body = `piece-${x.of}`, last = x.versions.at(-1)!
          return (
            <li key={x.of}>
              <h2>
                <button type="button" aria-expanded={on} aria-controls={on ? body : undefined} onClick={() => { setOpen(on ? null : x.of); setMsg(null) }}>
                  <span className="k">{x.title}<small>{day(x.t)}. {last.words} {last.words === 1 ? 'word' : 'words'}{x.versions.length > 1 ? ', two versions' : ''}.</small></span>
                </button>
              </h2>
              {on && <Piece id={body} x={x} onCopy={copy} onDelete={() => remove(x)} />}
            </li>
          )
        })}
      </ul>
      <div className="hint-row"><button type="button" className="linkish" onClick={() => router.go('home')}>Back to today</button></div>
      <div className="spacer" />
    </div>
  )
}

function Piece({ id, x, onCopy, onDelete }: { id: string; x: Written; onCopy: (text: string) => Promise<void>; onDelete: () => Promise<boolean> }) {
  const [sure, setSure] = useState(false), [busy, setBusy] = useState(false)
  const ask = useRef<HTMLParagraphElement>(null), start = useRef<HTMLButtonElement>(null), asked = useRef(false)
  // Into the question as it opens, and back to the button when it's put away.
  useEffect(() => { if (sure) { asked.current = true; ask.current?.focus() } else if (asked.current) start.current?.focus() }, [sure])
  const two = x.versions.length > 1
  return (
    <div id={id} className="word-open">
      {x.prompt.split('\n').map((p) => <p key={p} className="lead">{p}</p>)}
      {x.versions.map((v) => (
        <section key={v.id} className="kept-version" aria-label={two ? WHICH[v.n - 1] : 'The piece'}>
          {two && <h3>{WHICH[v.n - 1]}</h3>}
          <OwnText text={v.text} />
          <button type="button" className="linkish" onClick={() => void onCopy(v.text)}>{two ? `Copy the ${WHICH[v.n - 1].toLowerCase()}` : 'Copy it'}</button>
        </section>
      ))}
      {sure ? (
        <div className="sure" role="group" aria-label="Delete this piece?">
          <p ref={ask} tabIndex={-1}><b>Delete “{x.title}” for good?</b> {two ? 'Both versions go' : 'It goes'} from this device now, and from your other devices the next time each one is online. It can’t be brought back. The log keeps only that you did the task, and a backup you saved earlier still has the words in it.</p>
          <div className="fb-actions">
            <button type="button" className="secondary" disabled={busy} onClick={() => { setBusy(true); void onDelete().then((gone) => { if (!gone) setBusy(false) }) }}>Delete it</button>
            <button type="button" className="quiet" disabled={busy} onClick={() => setSure(false)}>Keep it</button>
          </div>
        </div>
      ) : <button ref={start} type="button" className="quiet" onClick={() => setSure(true)}>Delete this piece</button>}
    </div>
  )
}
