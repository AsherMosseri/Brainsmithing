// Spanish on the page: marked as Spanish, so a screen reader says it right and a
// phone breaks its lines right, and read aloud by the device when it has a voice.

import { useEffect, useRef, useState } from 'react'
import { currentVoice, onVoices, say, stop } from '../../app/speech.ts'
import { meaning } from '../../gen/spanish/words.ts'
import type { Diff } from '../../subjects/lessons/catalog.ts'

/** Reads a sentence aloud with a voice on the device. Not there when there's none, or once it has failed. */
export function Hear({ text }: { text: string }) {
  const [voice, setVoice] = useState(() => currentVoice('es') !== null), [failed, setFailed] = useState(false)
  const mine = useRef(false), live = useRef(true)
  useEffect(() => {
    live.current = true
    const look = () => setVoice(currentVoice('es') !== null)
    look()
    const gone = onVoices(look), hush = () => { if (mine.current) stop() }, hidden = () => { if (document.visibilityState === 'hidden') hush() }
    document.addEventListener('visibilitychange', hidden)
    window.addEventListener('pagehide', hush)
    return () => { live.current = false; hush(); gone(); document.removeEventListener('visibilitychange', hidden); window.removeEventListener('pagehide', hush) }
  }, [])
  if (!voice || failed) return null
  const hear = () => {
    mine.current = true
    say([text], (how) => { mine.current = false; if (live.current && how === 'failed') setFailed(true) }, 'es')
  }
  return <button type="button" className="linkish" onClick={hear}>Hear it<span className="visually-hidden">: <span lang="es">{text}</span></span></button>
}

/** A sentence of an example, what it means, and each of its words if they're wanted. */
export function Sentence({ es, en }: { es: string; en: string }) {
  const [open, setOpen] = useState(false)
  const words = [...new Set(es.replace(/[¿?¡!.,;:«»]/g, ' ').split(/\s+/).filter(Boolean).map((w) => w.toLowerCase()))].map((w) => [w, meaning(w)] as const).filter(([, m]) => m)
  return (
    <li className="es-example">
      <p lang="es" className="es-line">{es}</p>
      <p className="es-means">{en}</p>
      <div className="es-tools">
        <Hear text={es} />
        <button type="button" className="linkish" aria-expanded={open} onClick={() => setOpen(!open)}>Word by word</button>
      </div>
      {open && <dl className="es-gloss">{words.map(([w, m]) => <div key={w}><dt lang="es">{w}</dt> <dd>{m}</dd></div>)}</dl>}
    </li>
  )
}

/** What was typed and what's right, one under the other, with what differs marked by a line as well as a color. */
export function Compared({ diff }: { diff: Diff }) {
  const row = (ws: Diff['typed'], Tag: 'del' | 'ins') => ws.map(([w, off], i) => <span key={i}>{i > 0 && ' '}{off ? <Tag className={Tag === 'del' ? 'es-off' : 'es-fix'}>{w}</Tag> : w}</span>)
  return (
    <div className="es-diff">
      <p className="jv-label">You wrote</p>
      <p lang="es" className="es-line">{row(diff.typed, 'del')}</p>
      <p className="jv-label">What works</p>
      <p lang="es" className="es-line">{row(diff.right, 'ins')}</p>
    </div>
  )
}
