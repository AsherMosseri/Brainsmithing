// Today: one plain sentence of plan with its minutes, the length, and Begin.
// Notes appear only when they need doing (install, backup, sync, clock).

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { needsBackupNudge, saved, saveBackup } from '../app/backup.ts'
import { canSignIn } from '../app/firebase.ts'
import { currentEnv, installAdvice } from '../app/install.ts'
import { isControl } from '../app/shortcuts.ts'
import { dayStart, studyDay } from '../engine/day.ts'
import { isSkewed } from '../sync/clock.ts'
import type { Length } from '../engine/settings.ts'
import { settingsOf } from '../engine/settings.ts'
import type { MentalSession } from '../subjects/mental/runner.ts'
import { sprintOffered } from '../subjects/mental/sprint.ts'
import { BedtimeForm } from './Bedtime.tsx'
import { FirstSwap } from './FirstSwap.tsx'
import { likelyInput, useApp, useAuth, useDerived, useNow, useUnsynced } from './ctx.tsx'
import { backupText, minutesText } from './format.ts'
import { Header } from './Header.tsx'
import { Contours } from './icons.tsx'
import { previewPlan, resumable } from './session.ts'
import { Status } from './Status.tsx'

const LENGTHS: Length[] = [10, 20, 30]

/** "Hide for now" keeps the install tip away until the app is next opened (decision 10 wants it back then). */
let installHidden = false

export function Home() {
  const { booted, router, wantNewRef, updateReady } = useApp()
  const now = useNow()
  const { store, sch } = booted
  const d = useDerived()
  const s = settingsOf(d)
  const at = now.getTime()
  const plan = useMemo(() => previewPlan(d, sch, store.writer, new Date(at)), [d, sch, store.writer, at])
  const [paused, setPaused] = useState<MentalSession | null>(null)
  const [hideInstall, setHideInstall] = useState(installHidden)
  // The last backup's time (null: never) when a nudge is due, else undefined.
  const [backupDue, setBackupDue] = useState<number | null | undefined>(undefined)
  const [busy, setBusy] = useState(false)
  const beginBtn = useRef<HTMLButtonElement>(null)
  const today = studyDay(now)

  useEffect(() => {
    let live = true
    void resumable(store, sch, likelyInput()).then((r) => { if (live) setPaused(r) })
    return () => { live = false }
  }, [store, sch, d.last?.id, today]) // a new day too: yesterday's paused session can't resume

  useEffect(() => {
    const days = Object.keys(d.days).map(Number)
    const first = days.length ? dayStart(Math.min(...days)).getTime() : null
    void store.lastBackup().then((b) => setBackupDue(needsBackupNudge(b, first, now.getTime()) ? b : undefined))
  }, [store, d.days]) // eslint-disable-line react-hooks/exhaustive-deps

  const begin = () => { wantNewRef.current = !paused; router.go('session') }
  // Enter starts (or resumes) from anywhere on Today that isn't a control: Safari doesn't Tab to buttons by default.
  // Layout effects, so the listener is there before Begin is painted: a key pressed the moment it shows still begins.
  const beginRef = useRef(begin)
  useLayoutEffect(() => { beginRef.current = begin })
  useLayoutEffect(() => {
    const fn = (e: KeyboardEvent) => {
      // A held Enter (say, from Done's "Back to today") doesn't start another session.
      if (e.key !== 'Enter' || e.repeat || e.metaKey || e.ctrlKey || e.altKey || e.isComposing || isControl(e.target)) return
      if (!document.querySelector('.home .actionbar .primary, .home .actionbar .secondary')) return
      e.preventDefault()
      beginRef.current()
    }
    document.addEventListener('keydown', fn)
    return () => document.removeEventListener('keydown', fn)
  }, [])
  const end = async () => { if (!paused) return; setBusy(true); await paused.stop(); setPaused(null); setBusy(false) }
  const setLen = (len: Length) => {
    if (len !== s.len) void store.record({ k: 'st', key: 'len', val: len })
    // Focus moves on to Begin, so Enter begins rather than pressing the length again.
    beginBtn.current?.focus({ preventScroll: true })
  }
  const hide = () => { installHidden = true; setHideInstall(true) }
  const backup = async () => {
    const r = await saveBackup(await store.exportBackup(), new Date())
    if (saved(r)) { await store.markBackedUp(); setBackupDue(undefined) }
  }

  const snap = paused?.snapshot()
  const doneToday = d.lastEnd?.day === today && !paused
  const askBedtime = s.bedtime === null && d.settings['asked.bedtime'] === undefined
  const install = !hideInstall && installAdvice(currentEnv()) === 'ios'
  const { user, known: authKnown } = useAuth()
  const signInHere = canSignIn(location.host)
  const unsynced = useUnsynced()
  const skew = booted.clockSkew()
  const nothing = plan.blocks.length === 0

  let line = plan.line
  if (snap) {
    line = snap.answered ? `Paused, ${snap.answered === 1 ? '1 answer' : `${snap.answered} answers`} in.` : 'Paused before the first answer.'
  } else if (doneToday) line = nothing ? 'Done for today. This keeps until tomorrow.' : 'Done for today. Anything more is extra.'

  return (
    <div className="screen home">
      <Contours />
      <Header at="home" />
      <Status msg={updateReady && !snap ? 'A new version is ready.' : null}>
        <button type="button" className="linkish" onClick={updateReady ?? undefined}>Update now</button>
      </Status>
      <div className="plan">
        <p className="plan-label">Today</p>
        <h1 className="plan-line" tabIndex={-1}>{line}</h1>
        {doneToday && !nothing && <p className="plan-time">If you want more: {plan.line.charAt(0).toLowerCase() + plan.line.slice(1)}</p>}
        {!snap && !nothing && <p className="plan-time">{minutesText(plan.minutes)}</p>}
        {snap && <p className="plan-time">It picks up exactly where you stopped, any time today.</p>}
        {!snap && !nothing && plan.mode !== 'light' && plan.mode !== 'first' && <FirstSwap d={d} plan={plan} writer={store.writer} at={at} />}
      </div>
      {!snap && !nothing && plan.mode !== 'light' && plan.mode !== 'first' && (
        <div className="lengths" role="radiogroup" aria-label="Session length">
          {LENGTHS.map((m) => (
            <button key={m} type="button" role="radio" aria-checked={s.len === m} onClick={() => setLen(m)}>{m} min</button>
          ))}
        </div>
      )}
      {/* After the plan's heading, so the page's h1 comes first. */}
      {askBedtime ? <BedtimeForm first /> : null}
      <div className="notes">
        {plan.mode === 'light' && <p className="note">It’s past your bedtime, so today is light review only. Everything else keeps until tomorrow.</p>}
        {s.paused && <p className="note"><strong>Paused.</strong> No new tricks until you turn Pause off in Settings; reviews still come due.</p>}
        {install && (
          <p className="note">
            <strong>Add Brainsmithing to your Home Screen.</strong> In Safari, tap Share, then Add to Home Screen, and open it from there.
            Safari clears a site’s saved answers after 7 days without a visit; the Home Screen app keeps them.{' '}
            <button type="button" className="linkish" onClick={hide}>Hide for now</button>
          </p>
        )}
        {backupDue !== undefined && (
          <p className="note">
            {backupText(backupDue, now.getTime())}{' '}
            <button type="button" className="linkish" onClick={() => void backup()}>Save a backup</button>
          </p>
        )}
        {!user && authKnown && signInHere && <p className="note">Not signed in, so answers stay on this device. Sign in from Settings to sync them.</p>}
        {user && unsynced && <p className="note">Some answers haven’t reached the server yet. They’re safe on this device and sync when you’re online.</p>}
        {isSkewed(skew) && skew !== null && (
          <p className="note">This device’s clock is off by about {Math.round(Math.abs(skew) / 60_000)} minutes. Set it to update automatically, or reviews may land on the wrong day.</p>
        )}
      </div>
      {/* Quiet and only here: never part of a plan, and gone in wind-down and after bedtime. */}
      {!snap && sprintOffered(d, now, s) && (
        <div className="sprint-entry"><button type="button" className="linkish" onClick={() => router.go('sprint')}>60-second sprint</button></div>
      )}
      <div className="actionbar">
        {snap ? (
          <>
            <button type="button" className="primary" onClick={begin}>Resume</button>
            <button type="button" className="quiet" disabled={busy} onClick={() => void end()}>End this session</button>
          </>
        ) : !nothing ? (
          <button ref={beginBtn} type="button" className={doneToday ? 'secondary' : 'primary'} onClick={begin}>{doneToday ? 'Start another' : 'Begin'}</button>
        ) : null}
      </div>
    </div>
  )
}
