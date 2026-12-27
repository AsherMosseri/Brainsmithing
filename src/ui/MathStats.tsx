// Math and English on the Stats screen: predicted accuracy, reviews, counts by
// strand and what's fading. Kept apart from Stats.tsx, which lays the subjects out.

import type { ReactNode } from 'react'
import type { MathStats } from '../subjects/math/stats.ts'
import { Fold } from './Fold.tsx'
import { pct } from './format.ts'

interface Words { id: string; name: string; check: Record<Exclude<MathStats['check'], 'done'>, string>; accuracy: string }
/** The line on the fold, before there's anything to count. */
const CHECK: Words['check'] = { 'part-way': 'Its check is part-way through', 'new topics': 'New topics to check', 'not started': 'Starts with a short check' }
const MATH_WORDS: Words = {
  id: 'st-math', name: 'Math',
  check: {
    'part-way': 'The math check is part-way through. Counts by topic show once it’s done.',
    'new topics': 'Math has new topics. A short check of them comes in your next sessions.',
    'not started': 'Math starts with a short check of what you already know.',
  },
  accuracy: 'Your chance of getting a typical problem right today, across the math here.',
}
const ENGLISH_WORDS: Words = {
  id: 'st-english', name: 'English',
  check: {
    'part-way': 'The English check is part-way through. Counts by topic show as their questions are done.',
    'new topics': 'English has new topics. A short check of them comes in your next sessions.',
    'not started': 'English starts with a short check of what you already know.',
  },
  accuracy: 'Your chance of knowing the right choice in a typical question today, lucky guesses aside.',
}
export const MathSection = (p: { m: MathStats; trend: ReactNode }) => <Section {...p} words={MATH_WORDS} />
export const EnglishSection = (p: { m: MathStats; trend: ReactNode }) => <Section {...p} words={ENGLISH_WORDS} />

function Section({ m, trend, words }: { m: MathStats; trend: ReactNode; words: Words }) {
  const known = m.strands.reduce((n, s) => n + s.known, 0), learning = m.strands.reduce((n, s) => n + s.learning, 0)
  return (
    <Fold id={words.id} title={words.name} line={m.strands.length > 0 ? `${known} known, ${learning} learning` : m.check === 'done' ? undefined : CHECK[m.check]}>
      {m.check !== 'done' && (
        <section className="section">
          <p className="lead">{words.check[m.check]}</p>
        </section>
      )}
      {m.pref !== null && (
        <section className="section">
          <h3>Predicted accuracy</h3>
          <p className="big">{pct(m.pref)}</p>
          <p className="lead">{words.accuracy}</p>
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
            <li><span className="k">Skills you’d likely remember today</span><span className="v">{m.retention === null ? 'None yet' : pct(m.retention)}</span></li>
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
    </Fold>
  )
}
