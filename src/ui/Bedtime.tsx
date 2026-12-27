// Bedtime and wake times. Asked once at first run: when school nights end, with
// the other times at their usual values, in words, and behind "Change the
// times". Settings shows them all. After bedtime a session is light review only.

import { useState } from 'react'
import { twelveHour } from '../engine/settings.ts'
import { useApp, useSettings } from './ctx.tsx'

const DEFAULT = { bedtime: { school: '22:00', weekend: '23:00' }, wake: { school: '06:30', weekend: '08:30' } }

export function BedtimeForm({ first = false, onDone }: { first?: boolean; onDone?: () => void }) {
  const { booted } = useApp()
  const s = useSettings()
  const [bed, setBed] = useState(s.bedtime ?? DEFAULT.bedtime)
  const [wake, setWake] = useState(s.wake ?? DEFAULT.wake)
  const [wind, setWind] = useState(s.windDown !== null)
  const [asked] = useState(s.bedtime === null)
  const rec = (key: string, val: unknown) => booted.store.record({ k: 'st', key, val })
  const save = async () => {
    await rec('bedtime', bed)
    await rec('wake', wake)
    if ((s.windDown !== null) !== wind) await rec('windDown', wind ? 30 : null)
    onDone?.()
  }
  const box = (v: string, set: (v: string) => void, by?: string) => <input type="time" value={v} required aria-labelledby={by} onChange={(e) => { if (e.target.value) set(e.target.value) }} />
  const time = (label: string, v: string, set: (v: string) => void) => <label className="field"><span>{label}</span>{box(v, set)}</label>
  const school = (v: string) => setBed({ ...bed, school: v })
  const others = (
    <>
      <div className="pair">
        {!asked && time('School-night bedtime', bed.school, school)}
        {time('School-day wake time', wake.school, (v) => setWake({ ...wake, school: v }))}
        {time('Weekend bedtime', bed.weekend, (v) => setBed({ ...bed, weekend: v }))}
        {time('Weekend wake time', wake.weekend, (v) => setWake({ ...wake, weekend: v }))}
      </div>
      <label className="toggle">
        <span>Wind-down: calmer sessions in the 30 minutes before bedtime</span>
        <input type="checkbox" checked={wind} onChange={(e) => setWind(e.target.checked)} />
      </label>
    </>
  )
  return (
    <form className="section bedtime" onSubmit={(e) => { e.preventDefault(); void save() }}>
      <h2 id="bedtime-ask">{asked ? 'When’s bedtime on school nights?' : 'Bedtime'}</h2>
      <p className="lead">After that there’s only a short, calm review. Lessons and games wait until morning.</p>
      {asked ? (
        <>
          <div className="field">{box(bed.school, school, 'bedtime-ask')}</div>
          <p className="lead bedtime-rest">Weekends: {twelveHour(bed.weekend)}. Up at {twelveHour(wake.school)}, or {twelveHour(wake.weekend)} on weekends.</p>
          <details className="plan-in">
            <summary>Change the times, or add a wind-down</summary>
            {others}
          </details>
        </>
      ) : others}
      <div className="fb-actions">
        <button type="submit" className="secondary">Save</button>
        {first && <button type="button" className="quiet" onClick={() => void rec('asked.bedtime', true)}>Not now</button>}
      </div>
    </form>
  )
}
