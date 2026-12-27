// Coach: the drive coach's screen. For the queue, the pre-match checklist and
// the timing card (plain data, so they work in airplane mode), and four
// questions for after the match. For practice, the timed-calls drill (skill C2),
// talks with a made-up partner, calling real matches (S4) and a mock alliance
// selection (S10), both on live FTCScout data. For judging, a presentation timer
// (J4) and the evidence log. Then the team settings. The team number, event code and evidence live
// only in `st` settings events, never in the code.

import { useEffect, useRef, useState, type ChangeEvent, type FormEvent, type MouseEvent, type InputHTMLAttributes, type RefObject } from 'react'
import { CHECKLIST, TIMING } from '../subjects/ftc/checklist.ts'
import { cleanCycle, cleanDate, cleanEvent, cleanTeam, coachSettings, CYCLE, KEYS, SEASON, type CoachSettings } from '../subjects/ftc/team.ts'
import { STALE, STALE_SINCE } from '../subjects/ftc/stale.ts'
import { checkCount, loadTicks, saveTicks, tickKey } from '../subjects/ftc/ticks.ts'
import { AfterMatch } from './CoachAfter.tsx'
import { Drill, type DrillMode } from './CoachDrill.tsx'
import { EvidenceLog, Presentation, type Handed } from './CoachJudging.tsx'
import { RealMatches } from './CoachMatches.tsx'
import { PartnerDoor, Talks } from './CoachPartner.tsx'
import { MockSelection } from './CoachSelection.tsx'
import { useApp, useDerived } from './ctx.tsx'
import { arrive } from './focus.ts'
import type { Open } from './partner/Partner.tsx'
import { Fold } from './Fold.tsx'
import { Header } from './Header.tsx'
import { Status } from './Status.tsx'
import { isSecondHalf } from './tap.ts'
import { primeTones } from './tones.ts'

export function CoachScreen() {
  const d = useDerived()
  const cfg = coachSettings(d.settings)
  const [drill, setDrill] = useState<{ mode: DrillMode; run: number } | null>(null)
  const [mode, setMode] = useState<DrillMode>('tap')
  const [open, setOpen] = useState<Open | null>(null)
  const [handed, setHanded] = useState<Handed | null>(null)
  const drillHead = useRef<HTMLHeadingElement>(null), talkHead = useRef<HTMLHeadingElement>(null), afterHead = useRef<HTMLHeadingElement>(null)
  /** The part a drill, a talk or a made-up match was opened from. */
  const back = useRef<RefObject<HTMLHeadingElement | null> | null>(null)
  /** When a talk or a made-up match was left: the second half of a double tap on its way out lands on this page, where it would open another. */
  const left = useRef<number | null>(null)

  // Back from one of them: to its part, with focus on the heading.
  useEffect(() => {
    if (drill || open || !back.current) return
    const head = back.current.current
    back.current = null
    head?.scrollIntoView({ block: 'start' })
    arrive(head)
  }, [drill, open])

  const start = (m: DrillMode) => { primeTones(); setHanded(null); setDrill((d0) => ({ mode: m, run: (d0?.run ?? 0) + 1 })) }
  if (drill) {
    return <Drill key={drill.run} mode={drill.mode} cycle={cfg.cycle} onAgain={() => start(drill.mode)} onExit={() => { back.current = drillHead; setDrill(null) }} />
  }
  if (open) return <PartnerDoor open={open} onOut={() => { left.current = performance.now(); back.current = open.k === 'talk' ? talkHead : afterHead; setOpen(null) }} />
  // The press goes too, and not only the click: it would take the focus off the heading.
  const drop = (e: MouseEvent) => { if (isSecondHalf(left.current, performance.now(), e.detail)) { e.preventDefault(); e.stopPropagation() } }
  return (
    <div className="screen coach" onMouseDownCapture={drop} onClickCapture={drop}>
      <Header at="coach" />
      <h1 className="page-title" tabIndex={-1}>Drive coach</h1>
      <div className="coach-cols">
        <div className="coach-col">
          <Checklist />
          <TimingCard />
          <AfterMatch head={afterHead} onPractice={() => { setHanded(null); setOpen({ k: 'match' }) }} onCopy={(day, text) => setHanded((h) => ({ n: (h?.n ?? 0) + 1, day, text }))} />
        </div>
        <div className="coach-col">
          <DrillSetup cfg={cfg} mode={mode} setMode={setMode} onStart={() => start(mode)} head={drillHead} />
          <Talks head={talkHead} onOpen={(id) => { setHanded(null); setOpen({ k: 'talk', id }) }} />
          <RealMatches cfg={cfg} />
          <MockSelection cfg={cfg} />
          <Presentation />
          <EvidenceLog handed={handed} />
          <TeamForm cfg={cfg} />
        </div>
      </div>
      <div className="spacer" />
    </div>
  )
}

const storage = (): Storage | null => { try { return localStorage } catch { return null } }

function Checklist() {
  const [ticks, setTicks] = useState(() => loadTicks(storage()))
  const [undo, setUndo] = useState<Set<string> | null>(null)
  const put = (next: Set<string>) => { setTicks(next); saveTicks(storage(), next) }
  const flip = (key: string, on: boolean) => {
    const next = new Set(ticks)
    if (on) next.add(key); else next.delete(key)
    setUndo(null)
    put(next)
  }
  const newMatch = () => { setUndo(ticks); put(new Set()) }
  const total = checkCount()
  return (
    <Fold id="coach-checks" title="Pre-match checklist" line={`${ticks.size} of ${total} done`} open={ticks.size > 0}>
      <p className="lead">Ticks stay on this device.</p>
      {CHECKLIST.map((g) => (
        <fieldset key={g.id} className="checks">
          <legend>{g.title}</legend>
          {g.checks.map((c) => {
            const key = tickKey(g.id, c.id)
            return (
              <label key={c.id} className="check">
                <input type="checkbox" checked={ticks.has(key)} onChange={(e) => flip(key, e.target.checked)} />
                <span>{c.text}{c.rules && <small>{c.rules.length > 1 ? 'Rules' : 'Rule'} {c.rules.join(', ')}</small>}{STALE.has(`check.${c.id}`) && <Changed />}</span>
              </label>
            )
          })}
        </fieldset>
      ))}
      <div className="fb-actions">
        <button type="button" className="secondary" disabled={ticks.size === 0} onClick={newMatch}>New match</button>
      </div>
      <Status msg={undo ? `Cleared ${undo.size === 1 ? '1 tick' : `${undo.size} ticks`} for the next match.` : null}>
        <button type="button" className="linkish" onClick={() => { const u = undo; setUndo(null); if (u) put(u) }}>Undo</button>
      </Status>
    </Fold>
  )
}

/** A line whose rule a Team Update changed, until it's re-checked. */
const Changed = () => <small className="changed">{STALE_SINCE ?? 'A Team Update'} changed this rule: check the manual until this line is updated.</small>

function TimingCard() {
  return (
    <Fold id="coach-timing" title="Timing" line="How long each part of a match is">
      <dl className="timing">
        {TIMING.map((l) => (
          <div key={l.label}>
            <dt>{l.label}{l.rules && <small>{l.rules.length > 1 ? 'Rules' : 'Rule'} {l.rules.join(', ')}</small>}{STALE.has(`timing.${l.label}`) && <Changed />}</dt>
            <dd>{l.value}</dd>
          </div>
        ))}
      </dl>
    </Fold>
  )
}

function DrillSetup({ cfg, mode, setMode, onStart, head }: { cfg: CoachSettings; mode: DrillMode; setMode: (m: DrillMode) => void; onStart: () => void; head: RefObject<HTMLHeadingElement | null> }) {
  const modes: [DrillMode, string][] = [['tap', 'Tap the call'], ['say', 'Say it']]
  return (
    <Fold id="coach-drill" title="Timed calls" line="Make the calls through a whole match" head={head}>
      <p className="lead">A tone plays, you see what happens, and you have 3 seconds to make the call. Tips come on a {cfg.cycle}-second tip cycle, set under Team.</p>
      <div className="field">
        <span id="coach-mode">How you answer</span>
        <div className="lengths" role="radiogroup" aria-labelledby="coach-mode">
          {modes.map(([m, label]) => (
            <button key={m} type="button" role="radio" aria-checked={mode === m} onClick={() => setMode(m)}>{label}</button>
          ))}
        </div>
        <small>{mode === 'tap' ? 'Tap the right call from four, or press 1 to 4.' : 'Say it out loud, then rate yourself: called it, late or missed.'}</small>
      </div>
      <div className="fb-actions">
        <button type="button" className="secondary" onClick={onStart}>Start a match</button>
      </div>
    </Fold>
  )
}

function TeamForm({ cfg }: { cfg: CoachSettings }) {
  const { booted } = useApp()
  const init = () => ({ team: cfg.team ?? '', event: cfg.event ?? '', cycle: String(cfg.cycle), next: cfg.next ?? '' })
  const [f, setF] = useState(init)
  const [err, setErr] = useState<Partial<Record<keyof typeof f, string>>>({})
  const [msg, setMsg] = useState<string | null>(null)
  // A change from another device shows here when it arrives, unless this form has edits in progress.
  const saved = JSON.stringify(init())
  const [prev, setPrev] = useState(saved)
  if (saved !== prev) {
    setPrev(saved)
    if (JSON.stringify(f) === prev) setF(JSON.parse(saved))
  }

  const set = (k: keyof typeof f) => (e: ChangeEvent<HTMLInputElement>) => { setF({ ...f, [k]: e.target.value }); setMsg(null) }
  const submit = (e: FormEvent) => {
    e.preventDefault()
    const team = f.team.trim() ? cleanTeam(f.team) : null
    const event = f.event.trim() ? cleanEvent(f.event) : null
    const cycle = cleanCycle(f.cycle)
    const next = f.next.trim() ? cleanDate(f.next) : null
    const bad: typeof err = {}
    if (f.team.trim() && !team) bad.team = 'Use the team number: up to 6 digits.'
    if (f.event.trim() && !event) bad.event = 'Use letters and digits only, as in the FTCScout address.'
    if (cycle === null) bad.cycle = `Use whole seconds from ${CYCLE.min} to ${CYCLE.max}.`
    if (f.next.trim() && !next) bad.next = 'Use a date like 2030-01-31.'
    setErr(bad)
    const first = (['team', 'event', 'cycle', 'next'] as const).find((k) => bad[k])
    if (first) {
      setMsg(null)
      document.getElementById(`team-${first}`)?.focus()
      return
    }
    const changes: [string, unknown][] = []
    if (team !== cfg.team) changes.push([KEYS.team, team])
    if (event !== cfg.event) changes.push([KEYS.event, event])
    if (cycle !== cfg.cycle) changes.push([KEYS.cycle, cycle])
    if (next !== cfg.next) changes.push([KEYS.next, next])
    const clean = { team: team ?? '', event: event ?? '', cycle: String(cycle), next: next ?? '' }
    setF(clean)
    if (!changes.length) { setMsg('Nothing changed.'); return }
    setMsg(null)
    // "Saved." only once the device has stored every change.
    Promise.all(changes.map(([key, val]) => booted.store.record({ k: 'st', key, val }))).then(
      () => setMsg('Saved.'),
      () => setMsg('That didn’t save on this device. Try Save again.'),
    )
  }
  const input = (k: keyof typeof f, label: string, help: string | null, props: InputHTMLAttributes<HTMLInputElement>) => (
    <div className="field">
      <label htmlFor={`team-${k}`}>{label}</label>
      {help && <small id={`team-${k}-help`}>{help}</small>}
      <input {...props} id={`team-${k}`} value={f[k]} onChange={set(k)} aria-invalid={err[k] ? true : undefined}
        aria-describedby={[help ? `team-${k}-help` : '', err[k] ? `team-${k}-err` : ''].filter(Boolean).join(' ') || undefined} />
      {err[k] && <small id={`team-${k}-err`} className="field-err">{err[k]}</small>}
    </div>
  )
  return (
    <Fold id="coach-team" title="Team" line={cfg.team ? `Team ${cfg.team}${cfg.event ? `, ${cfg.event}` : ''}` : 'Your number, your event and your tip cycle'}>
      <form onSubmit={submit} noValidate>
        {input('team', 'Team number', 'Your team makes its own choices in the mock selection.', { inputMode: 'numeric', autoComplete: 'off', maxLength: 6 })}
        {input('event', 'Event code', `From the event’s FTCScout address: ftcscout.org/events/${SEASON}/ then the code.`, { autoComplete: 'off', autoCapitalize: 'characters', spellCheck: false, maxLength: 20 })}
        {input('cycle', 'Tip cycle, in seconds', 'Load, drive and launch, timed on the real robot. The drill paces its tips with it.', { type: 'number', inputMode: 'numeric', min: CYCLE.min, max: CYCLE.max, step: 1 })}
        {input('next', 'Next event', 'In the week before it, sessions have FTC practice three times, not two.', { type: 'date' })}
        <div className="fb-actions">
          <button type="submit" className="secondary">Save</button>
        </div>
      </form>
      <Status msg={msg} />
    </Fold>
  )
}
