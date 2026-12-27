// Settings: session length, bedtime, timer, shortcuts, theme, Pause, sync,
// offline storage and backups. Every change is an `st` event, so all devices agree.

import { useEffect, useRef, useState, type ChangeEvent } from 'react'
import { signOut } from 'firebase/auth'
import { saved, saveBackup } from '../app/backup.ts'
import { canSignIn, firebase, PRODUCTION_HOST, signIn } from '../app/firebase.ts'
import { twelveHour, type Length, type Theme } from '../engine/settings.ts'
import { BedtimeForm } from './Bedtime.tsx'
import { Checks } from './Checks.tsx'
import { useApp, useAuth, useDerived, useSettings } from './ctx.tsx'
import { COURSE_KEY, courseNow } from '../subjects/math/catalog.ts'
import { hasWriting } from '../subjects/writing/stats.ts'
import { CourseChoice } from './CourseChoice.tsx'
import { Header } from './Header.tsx'
import { Status } from './Status.tsx'

/** What the switches' one line each leaves out. */
const COVERS: readonly (readonly [string, string])[] = [
  ['Countdown timer', 'It counts down from twice your usual time.'],
  ['Pause new material', 'For trips, sick days or competitions. New things wait until you turn it off.'],
  ['Math', 'Arithmetic, fractions, ratios, algebra, functions and graphs, logs, matrices, geometry, trigonometry, statistics and probability, logic and networks, contest problems, and a first look at calculus. The lessons fill gaps first.'],
  ['English', 'Grammar, punctuation, verbs, joining sentences, word choice and tone. It starts with a short check and fills gaps first, and takes less of a session than math does.'],
  ['Word of the day', 'It comes at the end of a session, and you type the words you’ve met when they come back. With English on, word parts like “re-” and “port” come up now and then.'],
  ['Spelling', 'A pattern and a few words, in sessions with time to spare. Words you miss come back, and there’s more under Games and puzzles.'],
  ['Reading', 'Short passages with a few questions, in English’s turns, and a longer one where a session has time for it. “A longer read” is on Today, whenever you like.'],
  ['Writing', 'A sentence or a short paragraph, once a day at most, that you look over yourself before seeing two examples. Longer ones are under “Write something” on Today.'],
  ['Trivia', 'It comes at the end of a session. One you miss comes back a few days later.'],
  ['FTC drive coaching', 'A few new cards a day, with practice twice a week, and three times in the week before an event. Turn it off when the season ends.'],
]

export function SettingsScreen() {
  const { booted, router } = useApp()
  const { store } = booted
  const s = useSettings()
  const d = useDerived()
  const { user, known, refused, error } = useAuth()
  const [editBed, setEditBed] = useState(false)
  const [persisted, setPersisted] = useState<boolean | null>(null)
  const [msg, setMsg] = useState<string | null>(null)
  const file = useRef<HTMLInputElement>(null)
  useEffect(() => { void navigator.storage?.persisted?.().then(setPersisted) }, [])

  const set = (key: string, val: unknown) => void store.record({ k: 'st', key, val })
  const toggle = (key: 'timer' | 'shortcuts' | 'paused' | 'math' | 'english' | 'words' | 'spelling' | 'reading' | 'writing' | 'trivia' | 'ftc', label: string, help: string) => (
    <label className="toggle">
      <span>{label}<small>{help}</small></span>
      <input type="checkbox" checked={s[key]} onChange={(e) => set(key, e.target.checked)} />
    </label>
  )
  const radio = <T extends string | number>(label: string, value: T, options: [T, string][], key: string) => (
    <div className="field">
      <span>{label}</span>
      <div className="lengths" role="radiogroup" aria-label={label}>
        {options.map(([v, text]) => (
          <button key={String(v)} type="button" role="radio" aria-checked={value === v} onClick={() => { if (v !== value) set(key, v) }}>{text}</button>
        ))}
      </div>
    </div>
  )
  const backup = async () => {
    const r = await saveBackup(await store.exportBackup(), new Date())
    if (saved(r)) { await store.markBackedUp(); setMsg(`${r === 'shared' ? 'Backup saved.' : 'Backup downloaded.'}${!store.pieces && hasWriting(d) ? ' Your writing isn’t in it, because this device didn’t open the place it’s kept. Close the app, open it again, and save another.' : ''}`) }
    else if (r === 'failed') setMsg('The backup didn’t save. Tap Save a backup again.')
  }
  const restore = async (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]
    e.target.value = ''
    if (!f) return
    try {
      const { added, pieces = 0, unkept } = await store.importBackup(f), writing = pieces === 1 ? '1 piece of writing' : `${pieces} pieces of writing`
      setMsg((added ? `Restored ${added} answers and settings from the backup${pieces ? `, and ${writing}` : ''}.` : pieces ? `Restored ${writing} from the backup.` : unkept ? 'The answers in that backup were already here.' : 'Everything in that backup was already here.') + (unkept ? ' The writing in it isn’t restored, because this device didn’t open the place to keep it. Close the app, open it again, and restore the same file.' : ''))
    } catch (err) {
      setMsg(err instanceof Error ? err.message : 'That file could not be read.')
    }
  }
  const keepOffline = async () => {
    const ok = (await navigator.storage?.persist?.()) ?? false
    setPersisted(ok)
    setMsg(ok ? 'This device will keep the app and your answers.' : 'The browser didn’t agree to keep storage. Adding the app to the Home Screen usually fixes that.')
  }

  return (
    <div className="screen">
      <Header at="settings" />
      <h1 className="page-title" tabIndex={-1}>Settings</h1>

      <section className="section">
        <h2>Sessions</h2>
        {radio<Length>('Session length', s.len, [[10, '10 min'], [20, '20 min'], [30, '30 min']], 'len')}
        {toggle('timer', 'Countdown timer', 'Never affects scoring.')}
        {toggle('paused', 'Pause new material', 'Reviews still come.')}
        {toggle('math', 'Math', 'A short check, then lessons and practice.')}
        {s.math && <CourseChoice value={courseNow(d)} onPick={(c) => set(COURSE_KEY, c)} />}
        {toggle('english', 'English', 'Grammar, punctuation and word choice.')}
        {toggle('words', 'Word of the day', 'One new word, and reviews.')}
        {toggle('spelling', 'Spelling', 'About twice a week.')}
        {s.english && toggle('reading', 'Reading', 'Short passages. Never timed.')}
        {s.english && toggle('writing', 'Writing', 'A few lines. Never graded or timed.')}
        {toggle('trivia', 'Trivia', 'One quick fact.')}
        {toggle('ftc', 'FTC drive coaching', 'Match-day cards and the Coach screen.')}
        <details className="plan-in">
          <summary>What each one covers</summary>
          <ul className="covers">{COVERS.map(([k, what]) => <li key={k}><strong>{k}.</strong> {what}</li>)}</ul>
        </details>
      </section>

      <section className="section">
        {editBed || !s.bedtime ? (
          <BedtimeForm onDone={() => setEditBed(false)} />
        ) : (
          <>
            <h2>Bedtime</h2>
            <ul className="rows">
              <li><span className="k">School nights</span><span className="v">{twelveHour(s.bedtime.school)} to {twelveHour(s.wake?.school ?? '06:30')}</span></li>
              <li><span className="k">Weekends</span><span className="v">{twelveHour(s.bedtime.weekend)} to {twelveHour(s.wake?.weekend ?? '08:30')}</span></li>
              <li><span className="k">Wind-down</span><span className="v">{s.windDown ? `${s.windDown} minutes before` : 'Off'}</span></li>
            </ul>
            <button type="button" className="linkish" onClick={() => setEditBed(true)}>Change</button>
          </>
        )}
      </section>

      <section className="section">
        <h2>Look and keys</h2>
        {radio<Theme>('Theme', s.theme, [['auto', 'Auto'], ['light', 'Light'], ['dark', 'Dark']], 'theme')}
        {toggle('shortcuts', 'Single-key shortcuts', 'Press “?” for the list. Enter and Esc always work.')}
      </section>

      <section className="section">
        <h2>Sync</h2>
        {user ? (
          <>
            <p className="lead">Signed in. Answers sync across your devices.</p>
            <button type="button" className="secondary" onClick={() => void signOut(firebase().auth)}>Sign out</button>
          </>
        ) : canSignIn(location.host) ? (
          <>
            <p className="lead">{known ? 'Not signed in: answers stay on this device until you sign in.' : 'Checking sign-in…'}</p>
            {refused && <p className="note" role="status">{refused} isn’t the account this app belongs to, so it was signed out. Sign in with the app’s own Google account.</p>}
            {error && !refused && <p className="note" role="status">Sign-in didn’t finish ({error}). Try again; if it keeps failing, note the code.</p>}
            <button type="button" className="secondary" onClick={() => void signIn(firebase().auth).catch(() => signIn(firebase().auth, 'popup'))}>Sign in with Google</button>
          </>
        ) : (
          <p className="lead">This is a preview copy, so answers stay on this device. Sign-in works at {PRODUCTION_HOST}.</p>
        )}
      </section>

      <section className="section">
        <h2>This device</h2>
        <ul className="rows">
          <li><span className="k">Keep the app and answers offline</span><span className="v">{persisted ? 'On' : <button type="button" className="linkish" onClick={() => void keepOffline()}>Turn on</button>}</span></li>
        </ul>
        <div className="fb-actions">
          <button type="button" className="secondary" onClick={() => void backup()}>Save a backup</button>
          <button type="button" className="secondary" onClick={() => file.current?.click()}>Restore a backup</button>
          <input ref={file} type="file" accept=".gz,application/gzip" hidden onChange={(e) => void restore(e)} />
        </div>
        {/* Next to the buttons that set it: at the top of the page it showed off-screen on a phone or iPad. */}
        <Status msg={msg}><button type="button" className="linkish" onClick={() => setMsg(null)}>OK</button></Status>
      </section>

      <Checks />

      <section className="section">
        <button type="button" className="linkish" onClick={() => router.go('about')}>About, credits and licenses</button>
      </section>
      <div className="spacer" />
    </div>
  )
}
