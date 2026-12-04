// Stats, with no streaks and no levels: predicted accuracy (Pref), review
// success where it means something, retention, plain counts, what's fading,
// the review load ahead, and the number ranges each trick is handled at.

import { useMemo } from 'react'
import type { Status } from '../subjects/mental/catalog.ts'
import { mentalStats } from '../subjects/mental/stats.ts'
import { useApp, useDerived, useNow } from './ctx.tsx'
import { pct, titleOf } from './format.ts'
import { Header } from './Header.tsx'

const STATUS: Record<Status, string> = { new: 'Not started', setback: 'Back tomorrow', lesson: 'In a lesson', learning: 'Learning', known: 'Known' }
const STRANDS: Record<string, string> = { A: 'Adding and subtracting', B: 'Multiplying', C: 'Dividing, fractions, percents', D: 'Products, squares, roots', E: 'Estimating and checking' }

export function Stats() {
  const { booted } = useApp()
  const d = useDerived()
  const now = useNow()
  const at = now.getTime()
  const st = useMemo(() => mentalStats(d, booted.sch, new Date(at)), [d, booted.sch, at])
  const started = st.tricks.filter((t) => t.status !== 'new')
  const seenNote = d.settings['seen.mixedNote']?.val === true
  const maxDay = Math.max(1, ...st.forecast)
  const total = st.forecast.reduce((a, b) => a + b, 0)
  return (
    <div className="screen">
      <Header at="stats" />
      <h1 className="page-title">Mental math</h1>
      {st.pref === null ? (
        <p className="prose">Nothing to show yet. Stats start after your first session.</p>
      ) : (
        <>
          {!seenNote && (
            <div className="banner">
              <span>Mixed practice feels harder than one kind at a time, and it sticks better, so mixed rounds score a little lower on purpose.</span>
              <button type="button" className="linkish" onClick={() => void booted.store.record({ k: 'st', key: 'seen.mixedNote', val: true })}>Got it</button>
            </div>
          )}
          <section className="section">
            <h2>Predicted accuracy</h2>
            <p className="big">{pct(st.pref)}</p>
            <p className="lead">The chance you’d get a standard mental-math item right today. Practice is pitched near 80% on purpose, so this, not your session score, is the number that shows progress.</p>
          </section>
          <section className="section">
            <h2>Remembering</h2>
            <ul className="rows">
              <li><span className="k">Reviews right the first time, last 30 days</span><span className="v">{st.reviewSuccess.of ? `${st.reviewSuccess.right} of ${st.reviewSuccess.of}` : 'None yet'}</span></li>
              <li><span className="k">Tricks you’d likely remember today</span><span className="v">{st.retention === null ? 'None carded yet' : pct(st.retention)}</span></li>
              <li><span className="k">Known</span><span className="v">{st.counts.known} of {st.tricks.length}</span></li>
              <li><span className="k">Learning</span><span className="v">{st.counts.learning + st.counts.lesson}</span></li>
            </ul>
          </section>
          {st.fading.length > 0 && (
            <section className="section">
              <h2>Fading</h2>
              <p className="lead">These come back in reviews or a short refresher soon.</p>
              <ul className="rows">{st.fading.map((id) => <li key={id}><span className="k">{titleOf(id)}</span></li>)}</ul>
            </section>
          )}
          <section className="section">
            <h2>Review time ahead</h2>
            <p className="lead">{total > 0 ? `Minutes of review a day for the next 30 days: ${Math.round(total)} in all.` : 'Nothing comes due in the next 30 days yet.'}</p>
            {total > 0 && <svg className="forecast" viewBox="0 0 300 64" preserveAspectRatio="none" role="img" aria-label={`Today ${st.forecast[0]} minutes; most in a day ${maxDay} minutes`}>
              {st.forecast.map((m, i) => {
                const h = (m / maxDay) * 60
                return <rect key={i} x={i * 10 + 1} y={62 - h} width="8" height={Math.max(h, m > 0 ? 1 : 0)} rx="1" fill="currentColor" />
              })}
              <line x1="0" x2="300" y1="63" y2="63" stroke="currentColor" strokeOpacity=".3" />
            </svg>}
          </section>
          {started.length > 0 && (
            <section className="section">
              <h2>Tricks</h2>
              <p className="lead">Each trick names the hardest kind of problem you’ve shown you handle, once there are enough answers to say.</p>
              <ul className="rows">
                {started.map((t) => (
                  <li key={t.id}>
                    <span className="k">{t.title}{t.handles && <small>Handles {t.handles.charAt(0).toLowerCase()}{t.handles.slice(1)}</small>}</span>
                    <span className="v">{STATUS[t.status]}{t.medianS !== null ? <small>{t.medianS} s</small> : null}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}
          {Object.keys(st.strandMedianS).length > 0 && (
            <section className="section">
              <h2>Speed</h2>
              <ul className="rows">
                {Object.entries(st.strandMedianS).map(([k, s]) => (
                  <li key={k}><span className="k">{STRANDS[k] ?? k}</span><span className="v">{s} s, typical right answer</span></li>
                ))}
              </ul>
            </section>
          )}
        </>
      )}
      <div className="spacer" />
    </div>
  )
}
