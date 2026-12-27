// Coach, after the match: four short questions on one page. What's written is
// saved the way the evidence log is (subjects/ftc/debrief.ts), and any of it can
// be put in the log's own box with one press. Below it is a way to practice on a
// match that's made up.

import { useRef, useState, type FormEvent, type RefObject } from 'react'
import { BLANK, cleanDebrief, dayText, debriefsOf, forEvidence, MAX_ANSWER, newId, PREFIX, QUESTIONS, type Answers, type Debrief, type Key } from '../subjects/ftc/debrief.ts'
import { cleanDate } from '../subjects/ftc/team.ts'
import { useApp, useDerived, useNow } from './ctx.tsx'
import { Fold } from './Fold.tsx'
import { Status } from './Status.tsx'

const todayIso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
const SHOWN = 3
/** What's typed and not saved, while a talk, a drill or another page is open. Gone once the app is closed. */
let typed: Answers = BLANK

export function AfterMatch({ head, onPractice, onCopy }: { head?: RefObject<HTMLHeadingElement | null>; onPractice: () => void; onCopy: (day: string, text: string) => void }) {
  const { booted } = useApp()
  const d = useDerived(), now = useNow()
  const list = debriefsOf(d.settings)
  const [f, setF] = useState<Answers>(typed), [day, setDay] = useState(() => todayIso(now))
  const [err, setErr] = useState<{ meant?: string; day?: string } | null>(null)
  const [msg, setMsg] = useState<string | null>(null), [undo, setUndo] = useState<Debrief | null>(null), [all, setAll] = useState(false)
  const first = useRef<HTMLTextAreaElement>(null), dayBox = useRef<HTMLInputElement>(null)

  const put = (id: string, val: unknown) => booted.store.record({ k: 'st', key: PREFIX + id, val })
  const set = (key: Key, x: string) => { typed = { ...f, [key]: x }; setF(typed); setMsg(null) }
  const save = async (e: FormEvent) => {
    e.preventDefault()
    const entry = cleanDebrief({ ...f, day })
    if (!entry) {
      const bad = cleanDate(day) ? { meant: 'Answer at least one of these.' } : { day: 'Use a date like 2030-01-31.' }
      setErr(bad)
      ;(bad.day ? dayBox : first).current?.focus()
      return
    }
    setErr(null)
    try {
      await put(newId(), entry)
      typed = BLANK
      setF(BLANK)
      setUndo(null)
      setMsg('Logged.')
    } catch {
      setMsg('That didn’t save on this device. Try again.')
    }
  }
  const remove = async (x: Debrief) => {
    try { await put(x.id, null) } catch { setMsg('That didn’t delete. Try again.'); return }
    setUndo(x)
    setMsg('Match deleted.')
  }
  const restore = async () => {
    const x = undo
    if (!x) return
    try { await put(x.id, cleanDebrief(x)) } catch { return }
    setUndo(null)
    setMsg('Match back.')
  }

  const shown = all ? list : list.slice(0, SHOWN)
  return (
    <Fold id="coach-after" title="After the match" line={list.length === 0 ? 'Four short questions, while it’s fresh' : list.length === 1 ? '1 match' : `${list.length} matches`} head={head}>
      <form onSubmit={(e) => void save(e)} noValidate>
        {QUESTIONS.map((q, i) => (
          <div key={q.key} className="field">
            <label htmlFor={`af-${q.key}`}>{q.ask}</label>
            <small id={`af-${q.key}-help`}>{q.help}</small>
            <textarea id={`af-${q.key}`} ref={i === 0 ? first : undefined} className="short" rows={2} maxLength={MAX_ANSWER} value={f[q.key]} onChange={(e) => set(q.key, e.target.value)}
              aria-invalid={i === 0 && err?.meant ? true : undefined} aria-describedby={`af-${q.key}-help${i === 0 && err?.meant ? ' af-err' : ''}`} />
            {i === 0 && err?.meant && <small id="af-err" className="field-err">{err.meant}</small>}
          </div>
        ))}
        <div className="field">
          <label htmlFor="af-day">Day of the match</label>
          <input id="af-day" ref={dayBox} type="date" value={day} onChange={(e) => setDay(e.target.value)} aria-invalid={err?.day ? true : undefined} aria-describedby={err?.day ? 'af-day-err' : undefined} />
          {err?.day && <small id="af-day-err" className="field-err">{err.day}</small>}
        </div>
        <div className="fb-actions"><button type="submit" className="secondary">Log this match</button></div>
      </form>
      <Status msg={msg}>
        {undo && <button type="button" className="linkish" onClick={() => void restore()}>Undo</button>}
      </Status>
      {list.length > 0 && (
        <>
          <ul className="evidence">
            {shown.map((x) => (
              <li key={x.id}>
                <p className="ev-meta">{dayText(x.day)}</p>
                {QUESTIONS.map((q) => x[q.key] && <p key={q.key}><b>{q.copied}:</b> {x[q.key]}</p>)}
                <div className="af-does">
                  <button type="button" className="linkish" aria-label={`Copy the match from ${dayText(x.day)} to the evidence log`} onClick={() => onCopy(x.day, forEvidence(x))}>Copy to the evidence log</button>
                  <button type="button" className="linkish" aria-label={`Delete the match from ${dayText(x.day)}`} onClick={() => void remove(x)}>Delete</button>
                </div>
              </li>
            ))}
          </ul>
          {list.length > SHOWN && <button type="button" className="quiet" onClick={() => setAll(!all)}>{all ? `Show the latest ${SHOWN}` : `Show all ${list.length}`}</button>}
        </>
      )}
      <div className="fb-actions"><button type="button" className="secondary" onClick={onPractice}>Practice on a made-up match</button></div>
    </Fold>
  )
}
