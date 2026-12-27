// Coach: the list of talks with a made-up partner, and the door to them. The
// talks and the made-up matches are a file of their own, fetched when the first
// one opens and kept on the device with the rest of the app, so they work in a
// gym with no signal.

import { useEffect, useState, type ComponentType, type RefObject } from 'react'
import { isTalked, TALK_LIST } from '../subjects/ftc/talks.ts'
import { useDerived } from './ctx.tsx'
import { Fold } from './Fold.tsx'
import type { Open } from './partner/Partner.tsx'

export function Talks({ head, onOpen }: { head: RefObject<HTMLHeadingElement | null>; onOpen: (id: string) => void }) {
  const d = useDerived()
  return (
    <Fold id="coach-talk" title="Talk with a partner" line="Plan a match with somebody made up" head={head}>
      <p className="lead">You pick what to say, and they answer. Nothing is scored.</p>
      <ul className="jv-list talks">
        {TALK_LIST.map((t) => (
          <li key={t.id}><button type="button" onClick={() => onOpen(t.id)}><span>{t.name}<small>{t.who}</small></span>{isTalked(d, t.id) && <> <span className="v">done</span></>}</button></li>
        ))}
      </ul>
    </Fold>
  )
}

type Screen = ComponentType<{ open: Open; onOut: () => void }>
/** Not written with its .then: the build would leave the styles' failing out of it (loading.test.ts). */
const partner = () => import('./partner/Partner.tsx')

export function PartnerDoor({ open, onOut }: { open: Open; onOut: () => void }) {
  const [Partner, setPartner] = useState<Screen | null>(null)
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    let live = true
    partner().then((m) => { if (live) setPartner(() => m.default) }, () => { if (live) setFailed(true) })
    return () => { live = false }
  }, [])
  if (Partner) return <Partner open={open} onOut={onOut} />
  if (!failed) return <div className="screen session" aria-busy="true" />
  return (
    <div className="screen session">
      <div className="item">
        <h1 className="page-title">This didn’t load</h1>
        <p className="lead">Check the connection, then try again. After the first time, it works without one.</p>
      </div>
      <div className="actionbar">
        <button type="button" className="primary" onClick={() => location.reload()}>Try again</button>
        <button type="button" className="quiet" onClick={onOut}>Back to Coach</button>
      </div>
    </div>
  )
}
