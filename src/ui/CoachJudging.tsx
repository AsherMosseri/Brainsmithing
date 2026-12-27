// Coach, judging: a practice timer for the interview's 5-minute presentation
// (skill J4), and the evidence log the portfolio and interview draw on. The
// timer records nothing to the log; a recording, if asked for, stays on this
// screen and is never saved or sent. Evidence entries are settings events
// (see subjects/ftc/evidence.ts), so they sync like the team settings.

import { useEffect, useRef, useState, type FormEvent } from 'react'
import { asText, AWARD_NAME, AWARDS, dayText, evidenceOf, gaps, MAX_PROOF, MAX_TEXT, newId, PREFIX, type Award, type Evidence } from '../subjects/ftc/evidence.ts'
import { CHIMES, chimesDue, clock, leftText, runText } from '../subjects/ftc/presentation.ts'
import { cleanDate } from '../subjects/ftc/team.ts'
import { useApp, useDerived, useNow } from './ctx.tsx'
import { Fold } from './Fold.tsx'
import { Status } from './Status.tsx'
import { primeTones, releaseTones, tone } from './tones.ts'

type WakeLock = { release(): Promise<void> }
const wakeLock = () => (navigator as Navigator & { wakeLock?: { request(t: 'screen'): Promise<WakeLock> } }).wakeLock

export function Presentation() {
  const [record, setRecord] = useState(false)
  const [start, setStart] = useState<number | null>(null)
  const [now, setNow] = useState(0)
  const [runs, setRuns] = useState<number[]>([])
  const [clip, setClip] = useState<string | null>(null)
  const [msg, setMsg] = useState<string | null>(null)
  const recorder = useRef<MediaRecorder | null>(null)
  const chimed = useRef(0)
  const silent = useRef(false)
  const wake = useRef<WakeLock | null>(null)
  const clipRef = useRef<string | null>(null)
  // This section took the audio session (tones), so it's the one to give it back.
  const primed = useRef(false)
  const starting = useRef(false)
  const gone = useRef(false)

  const stopRecorder = () => {
    const r = recorder.current
    recorder.current = null
    if (r && r.state !== 'inactive') r.stop()
    else r?.stream.getTracks().forEach((t) => t.stop())
  }
  const showClip = (url: string | null) => {
    if (clipRef.current) URL.revokeObjectURL(clipRef.current)
    clipRef.current = url
    setClip(url)
  }

  // Leaving the screen mid-run ends it: no recorder, wake lock or audio session left behind.
  useEffect(() => {
    gone.current = false
    return () => {
      gone.current = true
      stopRecorder()
      void wake.current?.release().catch(() => undefined)
      // Only if it's this section's: starting the timed-calls drill also leaves this screen, just after taking the session for its own tones.
      if (primed.current) releaseTones()
      if (clipRef.current) URL.revokeObjectURL(clipRef.current)
    }
  }, [])

  useEffect(() => {
    if (start === null) return
    const tick = () => {
      const t = performance.now()
      setNow(t)
      const n = chimesDue(t - start, chimed.current)
      if (n > chimed.current) {
        const c = CHIMES[n - 1]
        chimed.current = n
        if (!silent.current) tone(c.last ? 'end' : 'event')
        setMsg(c.say)
      }
    }
    const id = window.setInterval(tick, 200)
    return () => window.clearInterval(id)
  }, [start])

  const begin = async () => {
    if (starting.current) return
    starting.current = true
    try { await startRun() } finally { starting.current = false }
  }
  const startRun = async () => {
    showClip(null)
    setMsg(null)
    chimed.current = 0
    silent.current = record
    primed.current = !record
    if (!record) primeTones() // from the tap: iOS starts audio only from a gesture
    if (record) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
        // The screen was left while the browser was asking: don't keep the microphone on.
        if (gone.current) { stream.getTracks().forEach((t) => t.stop()); return }
        const r = new MediaRecorder(stream)
        const parts: Blob[] = []
        r.ondataavailable = (e) => { if (e.data.size) parts.push(e.data) }
        r.onstop = () => {
          stream.getTracks().forEach((t) => t.stop())
          if (parts.length && !gone.current) showClip(URL.createObjectURL(new Blob(parts, { type: r.mimeType })))
        }
        r.start()
        recorder.current = r
      } catch {
        if (gone.current) return
        setMsg('No microphone, so this run isn’t recorded.')
      }
    }
    void wakeLock()?.request('screen').then((w) => { if (gone.current) void w.release(); else wake.current = w }, () => undefined)
    const t = performance.now()
    setNow(t)
    setStart(t)
  }

  const stop = () => {
    if (start === null) return
    const ms = performance.now() - start
    setStart(null)
    stopRecorder()
    void wake.current?.release().catch(() => undefined)
    wake.current = null
    if (primed.current) releaseTones()
    primed.current = false
    setRuns((r) => [ms, ...r].slice(0, 5))
    setMsg(runText(ms))
  }

  const running = start !== null
  const ms = running ? now - start : runs[0] ?? 0
  return (
    <Fold id="coach-present" title="Presentation practice" line="Up to 5 minutes, out loud">
      <p className="lead">The team has up to 5 minutes before the judges’ questions (rules A205, A207). Tones play at 4:00, 4:30 and 5:00.</p>
      <label className="toggle">
        <span>Record it to listen back<small>It stays on this screen, never saved or sent. The tones are off while it records.</small></span>
        <input type="checkbox" checked={record} disabled={running} onChange={(e) => setRecord(e.target.checked)} />
      </label>
      <div className={`pres-clock${running && ms >= 300_000 ? ' over' : ''}`}>
        <p className="pres-time">{clock(ms)}</p>
        <p className="pres-left">{running ? leftText(ms) : runs.length ? 'Last run' : 'Up to 5:00'}</p>
      </div>
      <div className="fb-actions">
        {running
          ? <button type="button" className="primary" onClick={stop}>Stop</button>
          : <button type="button" className="secondary" onClick={() => void begin()}>{runs.length ? 'Start again' : 'Start'}</button>}
      </div>
      <Status msg={msg} />
      {clip && !running && (
        <div className="field">
          <span id="coach-clip">Your last run</span>
          <audio controls src={clip} aria-labelledby="coach-clip" />
        </div>
      )}
      {runs.length > 1 && <p className="pres-runs">Runs this visit, latest first: {runs.map((r) => clock(r)).join(', ')}.</p>}
    </Fold>
  )
}

const todayIso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
const listWords = (xs: string[]) => (xs.length <= 1 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`)
const SHOWN = 5

/** Words from After the match, for the box here. `n` tells one asking from the next. */
export interface Handed { n: number; day: string; text: string }

export function EvidenceLog({ handed = null }: { handed?: Handed | null }) {
  const { booted } = useApp()
  const d = useDerived()
  const now = useNow()
  const list = evidenceOf(d.settings)
  const [text, setText] = useState('')
  const [day, setDay] = useState(() => todayIso(now))
  const [awards, setAwards] = useState<ReadonlySet<Award>>(new Set())
  const [proof, setProof] = useState('')
  const [err, setErr] = useState<{ text?: string; day?: string } | null>(null)
  const [msg, setMsg] = useState<string | null>(null)
  const [undo, setUndo] = useState<Evidence | null>(null)
  const [all, setAll] = useState(false)
  const textBox = useRef<HTMLTextAreaElement>(null)
  const dayBox = useRef<HTMLInputElement>(null)
  // Handed over from After the match: into the box, after whatever is in it, and saved only by Add.
  const [had, setHad] = useState(handed?.n ?? 0)
  if (handed && handed.n !== had) {
    setHad(handed.n)
    // Pressed twice, it's there once.
    if (!text.includes(handed.text)) setText(text.trim() ? `${text.trim()}\n${handed.text}` : handed.text)
    if (!text.trim()) setDay(handed.day)
    setErr(null)
    setUndo(null)
    setMsg('Copied here. Tag it if you like, then press Add.')
  }
  useEffect(() => {
    const box = textBox.current
    if (!handed || !box) return
    const part = box.closest('details')
    if (part) part.open = true
    box.scrollIntoView({ block: 'center' })
    box.focus({ preventScroll: true })
  }, [handed])

  const put = (id: string, val: unknown) => booted.store.record({ k: 'st', key: PREFIX + id, val })
  const add = async (e: FormEvent) => {
    e.preventDefault()
    const t = text.trim()
    const dd = cleanDate(day)
    const bad = {
      ...(!t ? { text: 'Write what happened.' } : t.length > MAX_TEXT ? { text: `Keep it under ${MAX_TEXT} characters; split it into two entries.` } : {}),
      ...(!dd ? { day: 'Use a date like 2030-01-31.' } : {}),
    }
    if (bad.text || bad.day) {
      setErr(bad)
      ;(bad.text ? textBox : dayBox).current?.focus()
      return
    }
    setErr(null)
    try {
      await put(newId(), { day: dd, text: t, awards: AWARDS.filter((a) => awards.has(a)), proof: proof.trim() || null })
      setText('')
      setProof('')
      setAwards(new Set())
      setUndo(null)
      setMsg('Added.')
      textBox.current?.focus()
    } catch {
      setMsg('That didn’t save on this device. Try Add again.')
    }
  }
  const remove = async (e: Evidence) => {
    await put(e.id, null)
    setUndo(e)
    setMsg('Entry deleted.')
  }
  const restore = async () => {
    const e = undo
    setUndo(null)
    if (!e) return
    await put(e.id, { day: e.day, text: e.text, awards: e.awards, proof: e.proof })
    setMsg('Entry back.')
  }
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(asText(list))
      setMsg('Copied, grouped by award.')
    } catch {
      setMsg('Copying didn’t work in this browser.')
    }
  }
  const toggle = (a: Award, on: boolean) => {
    const next = new Set(awards)
    if (on) next.add(a); else next.delete(a)
    setAwards(next)
  }

  const missing = gaps(list).map((a) => AWARD_NAME[a])
  const shown = all ? list : list.slice(0, SHOWN)
  return (
    <Fold id="coach-evidence" title="Evidence log" line={list.length === 0 ? 'What the team did, for the portfolio' : list.length === 1 ? '1 entry' : `${list.length} entries`}>
      <p className="lead">Write down what the team did while it’s fresh. It’s for the portfolio and the interview.</p>
      <form onSubmit={(e) => void add(e)} noValidate className="evidence-form">
        <div className="field">
          <label htmlFor="ev-text">What happened</label>
          <small id="ev-text-help">One thing, with a number if there is one: what you tried, what changed, who you reached.</small>
          <textarea id="ev-text" ref={textBox} rows={3} maxLength={MAX_TEXT} value={text} onChange={(e) => setText(e.target.value)}
            aria-invalid={err?.text ? true : undefined} aria-describedby={`ev-text-help${err?.text ? ' ev-text-err' : ''}`} />
          {err?.text && <small id="ev-text-err" className="field-err">{err.text}</small>}
        </div>
        <div className="field">
          <label htmlFor="ev-day">When</label>
          <input id="ev-day" ref={dayBox} type="date" value={day} onChange={(e) => setDay(e.target.value)}
            aria-invalid={err?.day ? true : undefined} aria-describedby={err?.day ? 'ev-day-err' : undefined} />
          {err?.day && <small id="ev-day-err" className="field-err">{err.day}</small>}
        </div>
        <fieldset className="award-tags">
          <legend>Awards it could support</legend>
          {AWARDS.map((a) => (
            <label key={a}>
              <input type="checkbox" checked={awards.has(a)} onChange={(e) => toggle(a, e.target.checked)} />
              <span>{AWARD_NAME[a]}</span>
            </label>
          ))}
        </fieldset>
        <div className="field">
          <label htmlFor="ev-proof">Where the proof is</label>
          <small id="ev-proof-help">Optional: a notebook page, a photo, a link.</small>
          <input id="ev-proof" maxLength={MAX_PROOF} value={proof} onChange={(e) => setProof(e.target.value)} aria-describedby="ev-proof-help" />
        </div>
        <div className="fb-actions">
          <button type="submit" className="secondary">Add</button>
        </div>
      </form>
      <Status msg={msg}>
        {undo && <button type="button" className="linkish" onClick={() => void restore()}>Undo</button>}
      </Status>
      <p className="ev-summary">
        {list.length === 0 ? 'Nothing logged yet.' : `${list.length === 1 ? '1 entry' : `${list.length} entries`}. ${missing.length ? `Nothing yet for ${listWords(missing)}.` : 'Every award has at least one.'}`}
      </p>
      {list.length > 0 && (
        <>
          <ul className="evidence">
            {shown.map((e) => (
              <li key={e.id}>
                <p className="ev-meta">{dayText(e.day)}{e.awards.length ? `, for ${listWords(e.awards.map((a) => AWARD_NAME[a]))}` : ''}</p>
                <p>{e.text}</p>
                {e.proof && <p className="ev-proof">Proof: {e.proof}</p>}
                <button type="button" className="linkish" aria-label={`Delete the entry from ${dayText(e.day)}: ${e.text.slice(0, 40)}`} onClick={() => void remove(e)}>Delete</button>
              </li>
            ))}
          </ul>
          <div className="fb-actions">
            {list.length > SHOWN && <button type="button" className="quiet" onClick={() => setAll(!all)}>{all ? 'Show the latest 5' : `Show all ${list.length}`}</button>}
            <button type="button" className="secondary" onClick={() => void copy()}>Copy all</button>
          </div>
        </>
      )}
    </Fold>
  )
}
