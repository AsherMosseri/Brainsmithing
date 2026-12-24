// Math on the Stats screen: predicted accuracy, reviews, counts by strand and
// what's fading. Kept apart from Stats.tsx, which lays the subjects out.

import type { ReactNode } from 'react'
import type { MathStats } from '../subjects/math/stats.ts'
import { pct } from './format.ts'

export function MathSection({ m, trend }: { m: MathStats; trend: ReactNode }) {
  return (
    <>
      <h2 className="subject-name">Math</h2>
      {m.check !== 'done' && (
        <section className="section">
          <p className="lead">{m.check === 'part-way' ? 'The math check is part-way through. Counts by topic show once it’s done.' : m.check === 'new topics' ? 'Math has new topics. A short check of them comes in your next sessions.' : 'Math starts with a short check of what you already know.'}</p>
        </section>
      )}
      {m.pref !== null && (
        <section className="section">
          <h3>Predicted accuracy</h3>
          <p className="big">{pct(m.pref)}</p>
          <p className="lead">The chance you’d get a standard problem right today, across the math here so far.</p>
          {trend}
        </section>
      )}
      {m.strands.length > 0 && (
        <section className="section">
          <h3>Skills</h3>
          <ul className="rows">
            {m.strands.map((s) => (
              <li key={s.strand}>
                <span className="k">{s.title}</span>
                <span className="v">{s.known} known<small>{s.learning} learning, {s.toLearn} to learn</small></span>
              </li>
            ))}
          </ul>
        </section>
      )}
      {(m.retention !== null || m.reviewSuccess.of > 0) && (
        <section className="section">
          <h3>Remembering</h3>
          <ul className="rows">
            <li><span className="k">Reviews right the first time, last 30 days</span><span className="v">{m.reviewSuccess.of ? `${m.reviewSuccess.right} of ${m.reviewSuccess.of}` : 'None yet'}</span></li>
            <li><span className="k">Skills you’d likely remember today</span><span className="v">{m.retention === null ? 'None carded yet' : pct(m.retention)}</span></li>
          </ul>
        </section>
      )}
      {m.fading.length > 0 && (
        <section className="section">
          <h3>Fading</h3>
          <p className="lead">These come back in reviews or a short refresher soon.</p>
          <ul className="rows">{m.fading.map((t) => <li key={t}><span className="k">{t}</span></li>)}</ul>
        </section>
      )}
    </>
  )
}
