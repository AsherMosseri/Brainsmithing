// Stats, with no streaks and no levels: each subject is one line on where it
// stands, and the rest of it is folded under that. In the folds: predicted
// accuracy (Pref), review success where it means something, retention, plain
// counts and what's fading; mental math's number ranges and speeds; and last the
// review load ahead across subjects.

import { useMemo } from 'react'
import { SUBJECT, type Status } from '../subjects/mental/catalog.ts'
import { studyDay } from '../engine/day.ts'
import { played } from '../games/catalog.ts'
import { prefChange, prefSeries } from '../engine/trend.ts'
import { factFluency, mentalStats } from '../subjects/mental/stats.ts'
import { FTC } from '../subjects/ftc/catalog.ts'
import { ftcStats, hasFtc } from '../subjects/ftc/stats.ts'
import { ENGLISH } from '../subjects/english/catalog.ts'
import { englishStats, hasEnglish } from '../subjects/english/stats.ts'
import { MATH } from '../subjects/math/catalog.ts'
import { hasMath, mathStats } from '../subjects/math/stats.ts'
import { wordStats, hasWords } from '../subjects/words/stats.ts'
import { hasReading, readingStats } from '../subjects/reading/stats.ts'
import { hasWriting, writingStats } from '../subjects/writing/stats.ts'
import { hasSpelling, spellingStats } from '../subjects/spelling/stats.ts'
import { wordyRows } from '../subjects/wordy.ts'
import { settingsOf } from '../engine/settings.ts'
import { going } from './lessons/next.ts'
import { LessonSection } from './LessonStats.tsx'
import { likelyInput, useApp, useDerived, useNow, usePieces } from './ctx.tsx'
import { useTitles, useTricks } from './useWords.ts'
import { pct, titleOf } from './format.ts'
import { Fold } from './Fold.tsx'
import { Header } from './Header.tsx'
import { EnglishSection, MathSection } from './MathStats.tsx'
import { ReadingSection } from './ReadingStats.tsx'
import { SpellingSection } from './SpellingStats.tsx'
import { WordSection } from './WordStats.tsx'
import { WritingSection } from './WritingStats.tsx'
import { baselineInput } from './timing.ts'

const STATUS: Record<Status, string> = { new: 'Not started', setback: 'Back tomorrow', lesson: 'In a lesson', learning: 'Learning', known: 'Known' }
const STRANDS: Record<string, string> = { A: 'Adding and subtracting', B: 'Multiplying', C: 'Dividing, fractions, percents', D: 'Products, squares, roots', E: 'Estimates, dates and checks' }

export function Stats() {
  const { booted } = useApp()
  const d = useDerived(), pieces = usePieces()
  const now = useNow()
  const at = now.getTime()
  // Worked out again once strands D and E are here: what each of their tricks handles is in their file.
  const tricks = useTricks()
  // oxlint-disable-next-line react/exhaustive-deps
  const st = useMemo(() => mentalStats(d, booted.sch, new Date(at)), [d, booted.sch, at, tricks])
  const ft = useMemo(() => ftcStats(d, booted.sch, new Date(at)), [d, booted.sch, at])
  const ma = useMemo(() => mathStats(d, booted.sch, new Date(at)), [d, booted.sch, at])
  const today = studyDay(new Date(at))
  const mathChange = useMemo(() => prefChange(d, MATH, today), [d, today])
  const mathSeries = useMemo(() => prefSeries(d, MATH, today, 60), [d, today])
  const en = useMemo(() => englishStats(d, booted.sch, new Date(at)), [d, booted.sch, at])
  const enChange = useMemo(() => prefChange(d, ENGLISH, today), [d, today])
  const enSeries = useMemo(() => prefSeries(d, ENGLISH, today, 60), [d, today])
  const change = useMemo(() => prefChange(d, SUBJECT, today), [d, today])
  const series = useMemo(() => prefSeries(d, SUBJECT, today, 60), [d, today])
  const ftcChange = useMemo(() => prefChange(d, FTC, today), [d, today])
  const ftcSeries = useMemo(() => prefSeries(d, FTC, today, 60), [d, today])
  const facts = factFluency(d, booted.store.writer, baselineInput(d, booted.store.writer, likelyInput()))
  const games = played(d), wordy = wordyRows(d)
  // How many lessons a subject has comes with their names, a moment later.
  const some = going(d).length > 0
  useTitles(some)
  const lessons = going(d)
  const started = st.tricks.filter((t) => t.status !== 'new')
  const seenNote = d.settings['seen.mixedNote']?.val === true
  // FTC shows while it's on, or while there's anything of it to show.
  const showFtc = hasFtc(d) || (settingsOf(d).ftc && st.pref !== null)
  const { ftc, math, english, words, spelling } = settingsOf(d)
  const wo = useMemo(() => wordStats(d, booted.sch, new Date(at)), [d, booted.sch, at])
  const sp = useMemo(() => spellingStats(d, new Date(at)), [d, at])
  const showMath = hasMath(d) || (math && st.pref !== null)
  const showEnglish = hasEnglish(d) || (english && st.pref !== null)
  // Review minutes a day across subjects. With math, English, words, spelling or FTC off, sessions don't ask its cards.
  const forecast = st.forecast.map((m, i) => Math.round((m + (math ? ma.forecast[i] : 0) + (english ? en.forecast[i] : 0) + (words ? wo.forecast[i] : 0) + (spelling ? sp.forecast[i] : 0) + (ftc ? ft.forecast[i] : 0)) * 10) / 10)
  const maxDay = Math.max(1, ...forecast)
  const total = forecast.reduce((a, b) => a + b, 0)
  return (
    <div className="screen">
      <Header at="stats" />
      <h1 className="page-title">Stats</h1>
      {st.pref === null ? (
        some ? <><LessonSection x={lessons} /><p className="prose">The rest starts after your first session.</p></>
          : <p className="prose">Nothing to show yet. Stats start after your first session.</p>
      ) : (
        <>
          {!seenNote && (
            <div className="banner">
              <span>Mixed practice feels harder, and it sticks better. Scoring a little lower in it is expected.</span>
              <button type="button" className="linkish" onClick={() => void booted.store.record({ k: 'st', key: 'seen.mixedNote', val: true })}>Got it</button>
            </div>
          )}
          <Fold id="st-mental" title="Mental math" line={`${st.counts.known} known, ${st.counts.learning + st.counts.lesson} learning`}>
          <section className="section">
            <h3>Predicted accuracy</h3>
            <p className="big">{pct(st.pref)}</p>
            <p className="lead">Your chance of getting a typical problem right today. A session’s own score stays near 80% on purpose.</p>
            {change.last30 !== null && <p className="lead">{changeLine(change.last30, change.prev30)}</p>}
            <Trend series={series} />
          </section>
          <section className="section">
            <h3>Remembering</h3>
            <ul className="rows">
              <li><span className="k">Reviews right the first time, last 30 days</span><span className="v">{st.reviewSuccess.of ? `${st.reviewSuccess.right} of ${st.reviewSuccess.of}` : 'None yet'}</span></li>
              <li><span className="k">Tricks you’d likely remember today</span><span className="v">{st.retention === null ? 'None yet' : pct(st.retention)}</span></li>
              <li><span className="k">Known</span><span className="v">{st.counts.known} of {st.tricks.length}</span></li>
              <li><span className="k">Learning</span><span className="v">{st.counts.learning + st.counts.lesson}</span></li>
            </ul>
          </section>
          {st.fading.length > 0 && (
            <section className="section">
              <h3>Fading</h3>
              <p className="lead">These come back in reviews or a short refresher soon.</p>
              <ul className="rows">{st.fading.map((id) => <li key={id}><span className="k">{titleOf(id)}</span></li>)}</ul>
            </section>
          )}
          {started.length > 0 && (
            <section className="section">
              <h3>Tricks</h3>
              <p className="lead">With enough answers, each one says the hardest kind of problem you handle.</p>
              <ul className="rows">
                {started.map((t) => (
                  <li key={t.id}>
                    <span className="k">{t.title}{t.handles && <small>Handles {t.handles.charAt(0).toLowerCase()}{t.handles.slice(1)}</small>}</span>
                    <span className="v">{STATUS[t.status]}{t.pref !== null ? <small>{pct(t.pref)} predicted</small> : null}{t.medianS !== null ? <small>{t.medianS} s</small> : null}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}
          {Object.keys(st.strandMedianS).length > 0 && (
            <section className="section">
              <h3>Speed</h3>
              <ul className="rows">
                {Object.entries(st.strandMedianS).map(([k, s]) => (
                  <li key={k}><span className="k">{STRANDS[k] ?? k}</span><span className="v">{s} s, typical right answer</span></li>
                ))}
                {facts && (
                  <li>
                    <span className="k">
                      Times tables
                      <small>
                        Knowing them by heart means about {facts.barS} s on this device: {facts.copyS} s to type a number, plus a second to think.
                        {facts.mixed && ' Your time may include answers from another device or input.'}
                      </small>
                    </span>
                    <span className="v">{facts.medianS} s<small>{facts.fluent ? 'by heart' : 'typical right answer'}</small></span>
                  </li>
                )}
              </ul>
            </section>
          )}
          </Fold>
          {showMath && (
            <MathSection m={ma} trend={<>
              {mathChange.last30 !== null && <p className="lead">{changeLine(mathChange.last30, mathChange.prev30)}</p>}
              <Trend series={mathSeries} />
            </>} />
          )}
          {showEnglish && (
            <EnglishSection m={en} trend={<>
              {enChange.last30 !== null && <p className="lead">{changeLine(enChange.last30, enChange.prev30)}</p>}
              <Trend series={enSeries} />
            </>} />
          )}
          {hasWords(d) && <WordSection w={wo} />}
          {hasReading(d) && <ReadingSection x={readingStats(d)} />}
          {hasWriting(d) && <WritingSection x={writingStats(d, pieces)} />}
          {hasSpelling(d) && <SpellingSection x={sp} />}
          {showFtc && (
            <Fold id="st-ftc" title="FTC drive coaching" line={`${ft.cards.started} of ${ft.cards.total} cards started, ${ft.cards.due} due today`}>
              {ft.pref !== null && (
                <section className="section">
                  <h3>Predicted accuracy</h3>
                  <p className="big">{pct(ft.pref)}</p>
                  <p className="lead">Your chance of getting a typical rules or strategy question right today.</p>
                  {ftcChange.last30 !== null && <p className="lead">{changeLine(ftcChange.last30, ftcChange.prev30)}</p>}
                  <Trend series={ftcSeries} />
                </section>
              )}
              <section className="section">
                <h3>Match-day cards</h3>
                <ul className="rows">
                  <li><span className="k">Started</span><span className="v">{ft.cards.started} of {ft.cards.total}</span></li>
                  <li><span className="k">Due today</span><span className="v">{ft.cards.due}</span></li>
                  <li><span className="k">Reviews right the first time, last 30 days</span><span className="v">{ft.reviewSuccess.of ? `${ft.reviewSuccess.right} of ${ft.reviewSuccess.of}` : 'None yet'}</span></li>
                  <li><span className="k">Cards you’d likely remember today</span><span className="v">{ft.retention === null ? 'None yet' : pct(ft.retention)}</span></li>
                </ul>
              </section>
              {ft.fading.length > 0 && (
                <section className="section">
                  <h3>Fading cards</h3>
                  <p className="lead">These come back in reviews soon.</p>
                  <ul className="rows">{ft.fading.map((q) => <li key={q}><span className="k">{q}</span></li>)}</ul>
                </section>
              )}
              {ft.skills.length > 0 && (
                <section className="section">
                  <h3>Practice</h3>
                  <ul className="rows">
                    {ft.skills.map((k) => (
                      <li key={k.id}>
                        <span className="k">{k.title}</span>
                        <span className="v">{k.pref !== null ? `${pct(k.pref)} predicted` : ''}<small>{k.attempts === 1 ? '1 answer' : `${k.attempts} answers`}</small></span>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </Fold>
          )}
          {some && <LessonSection x={lessons} />}
          {games.length > 0 && (
            <Fold id="st-games" title="Games and puzzles" line={`${games.length} played`}>
              <section className="section">
                <p className="lead">What you’ve played, and how hard it is now. Each game keeps to about 4 in 5 right.</p>
                <ul className="rows">
                  {games.map((x) => <li key={x.title}><span className="k">{x.title}<small>{x.detail}</small></span><span className="v">{x.count}</span></li>)}
                </ul>
              </section>
            </Fold>
          )}
          {wordy.length > 0 && (
            <Fold id="st-wordy" title="Trivia and riddles" line={wordy.map((x) => x.count).join(', ')}>
              <section className="section">
                <ul className="rows">{wordy.map((x) => <li key={x.title}><span className="k">{x.title}<small>{x.detail}</small></span><span className="v">{x.count}</span></li>)}</ul>
              </section>
            </Fold>
          )}
          <Fold id="st-ahead" title="Review time ahead" line={total === 0 ? 'Nothing due in the next 30 days' : total < 1 ? 'Under a minute in the next 30 days' : `${minutes(total)} in the next 30 days`}>
          <section className="section">
            <p className="lead">{total > 0 ? 'Minutes of review a day.' : 'Reviews show here once something is due to come back.'}</p>
            {total > 0 && <svg className="forecast" viewBox="0 0 300 64" preserveAspectRatio="none" role="img" aria-label={`Today ${forecast[0]} minutes; most in a day ${maxDay} minutes`}>
              {forecast.map((m, i) => {
                const h = (m / maxDay) * 60
                return <rect key={i} x={i * 10 + 1} y={62 - h} width="8" height={Math.max(h, m > 0 ? 1 : 0)} rx="1" fill="currentColor" />
              })}
              <line x1="0" x2="300" y1="63" y2="63" stroke="currentColor" strokeOpacity=".3" />
            </svg>}
          </section>
          </Fold>
        </>
      )}
      <div className="spacer" />
    </div>
  )
}

const minutes = (n: number) => { const m = Math.round(n); return `About ${m} minute${m === 1 ? '' : 's'}` }
const points = (n: number) => `${Math.abs(n)} point${Math.abs(n) === 1 ? '' : 's'}`
const moved = (n: number) => (n === 0 ? 'no change' : `${n > 0 ? 'up' : 'down'} ${points(n)}`)

/** "Up 6 points over the last 30 days (the 30 before: up 3)." */
function changeLine(last30: number, prev30: number | null): string {
  const first = moved(last30)
  const line = `${first.charAt(0).toUpperCase()}${first.slice(1)} over the last 30 days`
  return prev30 === null ? `${line}.` : `${line} (the 30 days before: ${moved(prev30)}).`
}

/** Predicted accuracy as each of the last 60 study days ended; the first 30 days are lighter. */
function Trend({ series }: { series: (number | null)[] }) {
  const known = series.map((v, i) => ({ v, i })).filter((p): p is { v: number; i: number } => p.v !== null)
  if (known.length < 2) return null
  const lo = Math.max(0, Math.min(...known.map((p) => p.v)) - 0.05), hi = Math.min(1, Math.max(...known.map((p) => p.v)) + 0.05)
  const x = (i: number) => (i / (series.length - 1)) * 300
  const y = (v: number) => 60 - ((v - lo) / Math.max(hi - lo, 0.01)) * 56
  const line = (ps: typeof known) => ps.map((p) => `${x(p.i).toFixed(1)},${y(p.v).toFixed(1)}`).join(' ')
  const half = series.length / 2
  const before = known.filter((p) => p.i <= half), after = known.filter((p) => p.i >= half - 1)
  const first = known[0], last = known[known.length - 1]
  return (
    <svg className="forecast" viewBox="0 0 300 64" preserveAspectRatio="none" role="img"
      aria-label={`Predicted accuracy over the last ${series.length} days: from ${pct(first.v)} to ${pct(last.v)}`}>
      {before.length > 1 && <polyline points={line(before)} fill="none" stroke="currentColor" strokeOpacity=".4" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />}
      {after.length > 1 && <polyline points={line(after)} fill="none" stroke="currentColor" strokeWidth="2" vectorEffect="non-scaling-stroke" />}
      <line x1={x(half)} x2={x(half)} y1="0" y2="63" stroke="currentColor" strokeOpacity=".2" />
    </svg>
  )
}

