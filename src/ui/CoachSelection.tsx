// Mock alliance selection on live FTCScout data (skill S10). The event's
// rankings load on request; the computer captains pick by strongestFirst and
// the learner decides whenever it's their team's turn: invite, accept or
// decline, by the 13.7.1 rules. After each of the learner's invitations the
// screen says where that team stood by OPR among the teams they could invite,
// and every alliance's summed OPR. It never calls a pick right or wrong: OPR
// misses defense, reliability and fit. Nothing here is recorded.

import { useRef, useState } from 'react'
import { allianceCount, strongestFirst, type Team } from '../subjects/ftc/selection.ts'
import { withLearner, strengthPlace, type LearnerNeed } from '../subjects/ftc/selection-steps.ts'
import { asSelectionTeams, parseTeams, scoutGet, strengths, teamsPath, type ScoutTeamStats } from '../subjects/ftc/scout.ts'
import { SEASON, type CoachSettings } from '../subjects/ftc/team.ts'
import { arrive } from './focus.ts'
import { Fold } from './Fold.tsx'

type Load =
  | { k: 'idle' }
  | { k: 'loading' }
  | { k: 'error'; offline: boolean; detail: string }
  | { k: 'ready'; code: string; stats: ScoutTeamStats[] }

const one = new Intl.NumberFormat('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 })
/** OPR to one decimal, with a true minus sign. */
const oprText = (x: number) => one.format(x).replace('-', '−')
const ordinal = (n: number) => {
  const s = n % 100 >= 11 && n % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] ?? 'th'
  return `${n}${s}`
}
const record = (t: ScoutTeamStats) => `${t.wins}–${t.losses}–${t.ties}`

export function MockSelection({ cfg }: { cfg: CoachSettings }) {
  const [load, setLoad] = useState<Load>({ k: 'idle' })
  const [run, setRun] = useState(0)
  const code = cfg.event
  const fetchRanks = async () => {
    if (!code) return
    setLoad({ k: 'loading' })
    try {
      const stats = parseTeams(await scoutGet(teamsPath(SEASON, code)))
      setLoad({ k: 'ready', code, stats })
      setRun(0)
    } catch (err) {
      const status = /FTCScout (\d+)/.exec(err instanceof Error ? err.message : '')?.[1]
      setLoad({ k: 'error', offline: navigator.onLine === false, detail: status ? `error ${status}` : 'no answer' })
    }
  }
  // A different event code in settings: the loaded rankings no longer apply.
  const shown = load.k === 'ready' && load.code !== code ? { k: 'idle' as const } : load

  return (
    <Fold id="coach-select" title="Mock alliance selection" line="Choose and be chosen, on real rankings">
      {!code ? (
        <p className="lead">Add the event code under Team to load that event’s rankings from FTCScout.</p>
      ) : shown.k === 'idle' ? (
        <>
          <p className="lead">Plays a selection on {code}’s real rankings. The other captains go by OPR, about how many points a team adds to a match. You decide for your team.</p>
          <div className="fb-actions"><button type="button" className="secondary" onClick={() => void fetchRanks()}>Load {code} rankings</button></div>
        </>
      ) : shown.k === 'loading' ? (
        <p className="lead" role="status" aria-busy="true">Loading {code} rankings from FTCScout…</p>
      ) : shown.k === 'error' ? (
        <>
          <p className="note" role="alert">
            {shown.offline
              ? 'This device is offline, so the rankings can’t load. They need the internet; the checklist and timing card don’t.'
              : `FTCScout didn’t send the rankings (${shown.detail}). Check the event code, or try again in a minute.`}
          </p>
          <div className="fb-actions"><button type="button" className="secondary" onClick={() => void fetchRanks()}>Retry</button></div>
        </>
      ) : (
        <Ready key={run} stats={shown.stats} code={shown.code} team={cfg.team} onAgain={() => setRun((r) => r + 1)} />
      )}
    </Fold>
  )
}

interface Pick { allianceNo: number; team: string; place: number; of: number }

function Ready({ stats, code, team, onAgain }: { stats: ScoutTeamStats[]; code: string; team: string | null; onAgain: () => void }) {
  const teams = asSelectionTeams(stats)
  const n = allianceCount(teams.length)
  const me = team && stats.some((t) => t.team === team) ? team : null
  const byId = new Map(stats.map((t) => [t.team, t]))
  const opr = strengths(stats)
  const [sel, setSel] = useState<ReturnType<typeof withLearner> | null>(null)
  const [, render] = useState(0)
  const [picks, setPicks] = useState<Pick[]>([])
  const [choice, setChoice] = useState<string | null>(null)
  const [sort, setSort] = useState<'rank' | 'opr'>('rank')
  const prompt = useRef<HTMLHeadingElement>(null)

  if (stats.length === 0) return <p className="lead">FTCScout has no rankings for {code} yet. They appear once qualification matches have been played.</p>

  const start = () => {
    setSel(withLearner(teams, strongestFirst(opr, teams), me))
    setPicks([])
    requestAnimationFrame(() => arrive(prompt.current, document.activeElement))
  }
  const need: LearnerNeed | null = sel ? sel.need() : null
  const after = () => { setChoice(null); render((x) => x + 1); requestAnimationFrame(() => arrive(prompt.current, document.activeElement)) }
  const invite = () => {
    if (!sel || need?.kind !== 'invite' || !choice) return
    setPicks((p) => [...p, { allianceNo: need.allianceNo, team: choice, place: strengthPlace(choice, need.options, opr), of: need.options.length }])
    sel.invite(choice)
    after()
  }
  const answer = (ok: boolean) => { if (sel && need?.kind === 'accept') { sel.answer(ok); after() } }

  const answered = (p: Pick) => {
    const l = sel?.log.find((x) => x.allianceNo === p.allianceNo && x.invited === p.team)
    return l ? (l.accepted ? 'They accepted.' : 'They declined.') : ''
  }
  const name = (id: string) => (id === me ? `${id} (your team)` : id)
  const sum = (lead: string, pick: string | null) => (opr.get(lead) ?? 0) + (pick ? opr.get(pick) ?? 0 : 0)

  return (
    <>
      <p className="lead">
        {code}: {teams.length} ranked {teams.length === 1 ? 'team' : 'teams'}, so {n ? `${n} alliances` : 'no playoff alliances (it takes at least 4 teams)'}.{' '}
        {!team ? 'Add your team number under Team to make your team’s choices; until then the computer makes them all.'
          : !me ? `Team ${team} isn’t in these rankings, so the computer makes every choice.` : ''}
      </p>
      {!sel ? (
        n > 0 && <div className="fb-actions"><button type="button" className="secondary" onClick={start}>Start the selection</button></div>
      ) : (
        <div className="mock">
          <h3 ref={prompt} tabIndex={-1} className="mock-turn">
            {need?.kind === 'invite' ? `Alliance ${need.allianceNo}: your team invites` : need?.kind === 'accept' ? `Alliance ${need.allianceNo}’s captain invites your team` : 'Selection done'}
          </h3>
          {need?.kind === 'accept' && (
            <>
              <p>Team {need.lead}, ranked {byId.get(need.lead)?.rank}, OPR {oprText(opr.get(need.lead) ?? 0)}, invites team {need.team}. Together: {oprText(sum(need.lead, need.team))} OPR.</p>
              <p className="lead">If you decline, no captain can invite your team again.{sel.leads().includes(need.team) ? ' You still lead your own alliance.' : ' You’d still become a captain if a captain above you is picked and your team is the best-ranked one left.'}</p>
              <div className="fb-actions">
                <button type="button" className="secondary" onClick={() => answer(true)}>Accept</button>
                <button type="button" className="secondary" onClick={() => answer(false)}>Decline</button>
              </div>
            </>
          )}
          {need?.kind === 'invite' && (
            <>
              <div className="field">
                <span id="mock-sort">Sort</span>
                <div className="lengths" role="radiogroup" aria-labelledby="mock-sort">
                  {([['rank', 'By rank'], ['opr', 'By OPR']] as const).map(([k, l]) => (
                    <button key={k} type="button" role="radio" aria-checked={sort === k} onClick={() => setSort(k)}>{l}</button>
                  ))}
                </div>
              </div>
              <div className="swaps picks" role="radiogroup" aria-label="Teams you may invite">
                {[...need.options].sort((a, b) => (sort === 'opr' ? (opr.get(b.id) ?? 0) - (opr.get(a.id) ?? 0) : 0) || a.rank - b.rank).map((t: Team) => {
                  const st = byId.get(t.id)!
                  return (
                    <button key={t.id} type="button" role="radio" aria-checked={choice === t.id} onClick={() => setChoice(t.id)}>
                      <span className="pick-team">{t.id}</span>
                      <span className="pick-meta">Rank {t.rank}, OPR {oprText(st.opr)}, {record(st)}</span>
                    </button>
                  )
                })}
              </div>
              <div className="fb-actions">
                <button type="button" className="secondary" disabled={!choice} onClick={invite}>{choice ? `Invite team ${choice}` : 'Choose a team to invite'}</button>
              </div>
            </>
          )}
          {picks.length > 0 && (
            <ul className="mock-picks" aria-label="Your invitations">
              {picks.map((p) => (
                <li key={`${p.allianceNo}-${p.team}`}>
                  Alliance {p.allianceNo}: you invited team {p.team}, {ordinal(p.place)} by OPR of the {p.of} {p.of === 1 ? 'team' : 'teams'} you could invite.
                  {' '}{answered(p)}
                </li>
              ))}
            </ul>
          )}
          <table className="ranks alliances">
            <caption>{need?.kind === 'done' ? 'The alliances' : 'Alliances so far'}, with summed OPR</caption>
            <thead><tr><th scope="col">Alliance</th><th scope="col">Captain</th><th scope="col">Pick</th><th scope="col" className="num">OPR</th></tr></thead>
            <tbody>
              {sel.alliances.map((a, i) => (
                <tr key={i}><td>{i + 1}</td><td>{name(a.lead)}</td><td>{a.pick ? name(a.pick) : 'None'}</td><td className="num">{oprText(sum(a.lead, a.pick))}</td></tr>
              ))}
              {need?.kind !== 'done' && need && <tr><td>{need.allianceNo}</td><td>{name(need.lead)}</td><td>Choosing</td><td className="num">{oprText(sum(need.lead, null))}</td></tr>}
            </tbody>
          </table>
          {sel.log.length > 0 && (
            <details className="mock-log">
              <summary>Every invitation, in order</summary>
              <ol>
                {sel.log.map((l, i) => <li key={i}>Alliance {l.allianceNo}: {name(l.lead)} invited {name(l.invited)}. {l.accepted ? 'Accepted.' : 'Declined.'}</li>)}
              </ol>
            </details>
          )}
          {need?.kind === 'done' && (
            <>
              <p className="lead">OPR is one estimate from qualification scores. It doesn’t see defense, reliability, or how two robots share the field, so the sums are a rough guide, not a verdict.</p>
              <div className="fb-actions"><button type="button" className="secondary" onClick={onAgain}>Run it again</button></div>
            </>
          )}
        </div>
      )}
      <details className="mock-ranks" open={!sel}>
        <summary>Rankings</summary>
        <table className="ranks">
          <thead><tr><th scope="col" className="num">Rank</th><th scope="col">Team</th><th scope="col" className="num">OPR</th><th scope="col">Record</th></tr></thead>
          <tbody>
            {stats.map((t) => (
              <tr key={t.team} className={t.team === me ? 'mine' : undefined}>
                <td className="num">{t.rank}</td><td>{t.team === me ? <><strong>{t.team}</strong> <small>your team</small></> : t.team}</td>
                <td className="num">{oprText(t.opr)}</td><td>{record(t)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </>
  )
}
