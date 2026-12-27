// Calling real matches (skill S4) on the team's event from FTCScout: a played
// qualification match with each team's OPR, the call (favoured, toss-up or
// underdog), then the working and the real score. Each call is an Elo-only
// attempt; this is a Coach drill, so it never discards a paused session.

import { useEffect, useRef, useState } from 'react'
import { attemptOf, CALLS, oneDp, parseMatches, question, result, shuffled, sideName, steps, type Call, type Question } from '../subjects/ftc/real-matches.ts'
import { matchesPath, parseTeams, scoutGet, strengths, teamsPath } from '../subjects/ftc/scout.ts'
import { SEASON, type CoachSettings } from '../subjects/ftc/team.ts'
import { useApp } from './ctx.tsx'
import { arrive } from './focus.ts'
import { Miss, Right } from './icons.tsx'

type Load =
  | { k: 'idle' }
  | { k: 'loading' }
  | { k: 'error'; offline: boolean; detail: string }
  | { k: 'ready'; code: string; qs: Question[] }

export function RealMatches({ cfg }: { cfg: CoachSettings }) {
  const [load, setLoad] = useState<Load>({ k: 'idle' })
  const [run, setRun] = useState(0)
  const code = cfg.event
  const fetchMatches = async () => {
    if (!code) return
    setLoad({ k: 'loading' })
    try {
      const [teams, matches] = await Promise.all([scoutGet(teamsPath(SEASON, code)), scoutGet(matchesPath(SEASON, code))])
      const oprs = strengths(parseTeams(teams))
      const qs = shuffled(parseMatches(matches)).map((m) => question(m, oprs, cfg.team)).filter((q): q is Question => q !== null)
      setLoad({ k: 'ready', code, qs })
      setRun((r) => r + 1)
    } catch (err) {
      const status = /FTCScout (\d+)/.exec(err instanceof Error ? err.message : '')?.[1]
      setLoad({ k: 'error', offline: navigator.onLine === false, detail: status ? `error ${status}` : 'no answer' })
    }
  }
  // A different event code in settings: the loaded matches no longer apply.
  const shown = load.k === 'ready' && load.code !== code ? { k: 'idle' as const } : load

  return (
    <section className="section" aria-labelledby="coach-matches">
      <h2 id="coach-matches">Real matches</h2>
      {!code ? (
        <p className="lead">Add the event code under Team to call that event’s real matches from FTCScout.</p>
      ) : shown.k === 'idle' ? (
        <>
          <p className="lead">
            Played matches from {code}, with each team’s OPR, about how many points it adds. Say if a side goes in ahead, behind, or within 15 points (a toss-up), then see the score.
          </p>
          <div className="fb-actions"><button type="button" className="secondary" onClick={() => void fetchMatches()}>Load {code} matches</button></div>
        </>
      ) : shown.k === 'loading' ? (
        <p className="lead" role="status" aria-busy="true">Loading {code} matches from FTCScout…</p>
      ) : shown.k === 'error' ? (
        <>
          <p className="note" role="alert">
            {shown.offline
              ? 'This device is offline, so the matches can’t load. They need the internet; the checklist and timing card don’t.'
              : `FTCScout didn’t send the matches (${shown.detail}). Check the event code, or try again in a minute.`}
          </p>
          <div className="fb-actions"><button type="button" className="secondary" onClick={() => void fetchMatches()}>Retry</button></div>
        </>
      ) : (
        <Ready key={run} qs={shown.qs} code={shown.code} onAgain={() => void fetchMatches()} />
      )}
    </section>
  )
}

function Ready({ qs, code, onAgain }: { qs: Question[]; code: string; onAgain: () => void }) {
  const { booted } = useApp()
  const [i, setI] = useState(0)
  const [picked, setPicked] = useState<Call | null>(null)
  const [tally, setTally] = useState({ right: 0, of: 0 })
  const shownAt = useRef(0)
  const head = useRef<HTMLHeadingElement>(null)
  const nextBtn = useRef<HTMLButtonElement>(null)
  // A call's time runs from when its match shows.
  useEffect(() => { shownAt.current = performance.now() }, [i])

  if (qs.length === 0) return <p className="lead">FTCScout has no played qualification matches for {code} yet.</p>
  const tallyText = `${tally.right} of ${tally.of} called right`
  if (i >= qs.length) {
    return (
      <>
        <h3 ref={head} tabIndex={-1}>That’s all {qs.length === 1 ? '1 match' : `${qs.length} matches`}</h3>
        <p className="lead">{tallyText}.</p>
        <div className="fb-actions"><button type="button" className="secondary" onClick={onAgain}>Start over</button></div>
      </>
    )
  }

  const q = qs[i]
  const choose = async (c: Call) => {
    if (picked) return
    setPicked(c)
    setTally((t) => ({ right: t.right + (c === q.answer ? 1 : 0), of: t.of + 1 }))
    requestAnimationFrame(() => nextBtn.current?.focus({ preventScroll: true }))
    try { await booted.store.record(attemptOf(q, c, performance.now() - shownAt.current, code)) } catch { /* practice only: the call still shows */ }
  }
  const next = () => {
    setPicked(null)
    setI(i + 1)
    requestAnimationFrame(() => arrive(head.current, document.activeElement))
  }
  const other = q.side === 'Red' ? 'Blue' : 'Red'
  const label = (c: Call) => CALLS.find((x) => x.id === c)!.label.toLowerCase()
  const ok = picked === q.answer
  return (
    <>
      <p className="real-count">Match {i + 1} of {qs.length}{tally.of ? `. ${tallyText}.` : '.'}</p>
      <h3 ref={head} tabIndex={-1}>Qualification match {q.match.id}</h3>
      <dl className="real-sides">
        <div>
          <dt>{q.side}{q.ours ? ', your alliance' : ''}</dt>
          {q.us.map((t) => <dd key={t.team}>{t.team}<span>OPR {oneDp(t.opr)}</span></dd>)}
        </div>
        <div>
          <dt>{other}</dt>
          {q.them.map((t) => <dd key={t.team}>{t.team}<span>OPR {oneDp(t.opr)}</span></dd>)}
        </div>
      </dl>
      <p id="real-q" className="real-q">Going in, {sideName(q)} was:</p>
      <div className="choices three" role="group" aria-labelledby="real-q">
        {CALLS.map((c) => (
          <button key={c.id} type="button" aria-pressed={picked === c.id} disabled={picked !== null && picked !== c.id} onClick={() => void choose(c.id)}>{c.label}</button>
        ))}
      </div>
      <div aria-live="polite">
        {picked && (
          <div className="real-feedback">
            <p className={`verdict ${ok ? 'right' : 'wrong'}`}>{ok ? <Right /> : <Miss />}<span>{ok ? 'Right.' : `Not quite. OPR says ${label(q.answer)}.`}</span></p>
            {steps(q).map((s) => <p key={s}>{s}</p>)}
            <p>{result(q)}</p>
          </div>
        )}
      </div>
      {picked && (
        <div className="fb-actions">
          <button ref={nextBtn} type="button" className="secondary" onClick={next}>{i + 1 < qs.length ? 'Next match' : 'Finish'}</button>
        </div>
      )}
      <p className="real-note">These OPRs are the event’s final ones, so they include this match. Before a real match you’d have the ones from the matches played so far.</p>
    </>
  )
}
