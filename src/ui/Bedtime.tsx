// Bedtime and wake times: asked once at first run, editable in Settings.
// After bedtime a session is light review only, with a nudge to stop.

import { useState } from 'react'
import { useApp, useSettings } from './ctx.tsx'

const DEFAULT = { bedtime: { school: '22:00', weekend: '23:00' }, wake: { school: '06:30', weekend: '08:30' } }

export function BedtimeForm({ first = false, onDone }: { first?: boolean; onDone?: () => void }) {
  const { booted } = useApp()
  const s = useSettings()
  const [bed, setBed] = useState(s.bedtime ?? DEFAULT.bedtime)
  const [wake, setWake] = useState(s.wake ?? DEFAULT.wake)
  const [wind, setWind] = useState(s.windDown !== null)
  const rec = (key: string, val: unknown) => booted.store.record({ k: 'st', key, val })
  const save = async () => {
    await rec('bedtime', bed)
    await rec('wake', wake)
    if ((s.windDown !== null) !== wind) await rec('windDown', wind ? 30 : null)
    onDone?.()
  }
  const time = (label: string, v: string, set: (v: string) => void) => (
    <label className="field">
      <span>{label}</span>
      <input type="time" value={v} required onChange={(e) => { if (e.target.value) set(e.target.value) }} />
    </label>
  )
  return (
    <form className="section bedtime" onSubmit={(e) => { e.preventDefault(); void save() }}>
      <h2>{first ? 'One thing first: when do you sleep?' : 'Bedtime'}</h2>
      <p className="lead">After bedtime the app offers only a short, calm review and suggests stopping. It never locks you out.</p>
      <div className="pair">
        {time('School-night bedtime', bed.school, (v) => setBed({ ...bed, school: v }))}
        {time('School-day wake time', wake.school, (v) => setWake({ ...wake, school: v }))}
        {time('Weekend bedtime', bed.weekend, (v) => setBed({ ...bed, weekend: v }))}
        {time('Weekend wake time', wake.weekend, (v) => setWake({ ...wake, weekend: v }))}
      </div>
      <label className="toggle">
        <span>Wind-down: calmer sessions in the 30 minutes before bedtime</span>
        <input type="checkbox" checked={wind} onChange={(e) => setWind(e.target.checked)} />
      </label>
      <div className="fb-actions">
        <button type="submit" className="secondary">Save</button>
        {first && <button type="button" className="quiet" onClick={() => void rec('asked.bedtime', true)}>Not now</button>}
      </div>
    </form>
  )
}
