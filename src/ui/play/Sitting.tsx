// One sitting at a game: how it works, a few rounds, and one quiet line on how
// they went. Each round is kept as it ends, so stopping loses nothing, and the
// next round's difficulty follows how the ones before it went.

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { hash32, rng, type Rng } from '../../engine/rng.ts'
import { dealRound, type Dealt, type Told } from '../../games/brain/deal.ts'
import { howItWent, roundEvent, ROUNDS, stepNow } from '../../games/brain/index.ts'
import { gameById, type GameId, type Track } from '../../games/catalog.ts'
import { gameTime } from '../../games/game24.ts'
import { useApp, useNow, useSettings } from '../ctx.tsx'
import { Hint } from '../Session.tsx'
import { watchAway } from '../timing.ts'
import { useKeys } from './keys.ts'
import { Ask, Ending, Head } from './kit.tsx'
import { RoundView, type Answered } from './rounds.tsx'
import { RuleGame } from './RuleGame.tsx'

/** How each game works, in the fewest words that do. */
const HOW: Record<GameId, ReactNode> = {
  recall: <><p>Digits show one at a time. Then type them back: in order for three rounds, and backward for three.</p></>,
  path: <><p>Squares light up one at a time. Then tap them back: in order for three rounds, and backward for three.</p></>,
  back: <><p>Letters come one at a time. For each one, say whether it’s the same as an earlier letter: the one just before it, or two or more before.</p><p>You set the pace. A new letter comes when you answer.</p></>,
  missing: <><p>Something follows a pattern, and one piece is left out. Work out which piece it is. Some are figures and some are numbers.</p></>,
  trios: <><p>Find the three cards that go together. For each feature (the shape, how many, how they’re filled, and sometimes a frame), the three have to be all the same or all different.</p><p>There’s always exactly one such three.</p></>,
  turned: <><p>One of four shapes is the same as the one shown, only turned. The others are flipped over like a mirror image, or have a square out of place.</p></>,
  rule: <><p>Put each card on one of three piles. It goes by a rule, like the shape or how many there are, but nobody says which. You’re told only whether each card fits.</p><p>Once you’ve found the rule, it changes without saying so.</p></>,
  line: <><p>You get a number, and a line with only its ends marked. Put the marker where the number goes. Near enough counts.</p></>,
}

type St = { k: 'intro' } | { k: 'play'; key: number } | { k: 'end'; oks: { ok: boolean }[]; extra?: string }

export function Sitting({ id, onList }: { id: GameId; onList: () => void }) {
  const { router } = useApp()
  const s = useSettings()
  const calm = !gameTime(useNow(), s)
  const [st, setSt] = useState<St>({ k: 'intro' })
  const info = gameById.get(id)!
  const start = () => { if (gameTime(new Date(), s)) setSt({ k: 'play', key: Date.now() }); else router.go('home') }
  useLayoutEffect(() => { window.scrollTo(0, 0) }, [st])
  if (st.k === 'intro') return <Intro title={info.title} onStart={start} onList={onList}>{HOW[id]}</Intro>
  if (st.k === 'end') {
    return (
      <Ending title="That’s it for this one." calm={calm} again="Play again" onAgain={start} onList={onList} onHome={() => router.go('home')}>
        <p className="lead">{howItWent(st.oks)}</p>
        {st.extra && <p className="lead">{st.extra}</p>}
      </Ending>
    )
  }
  return <Playing key={st.key} id={id} seed={st.key} onStop={onList} onEnd={(oks, extra) => setSt({ k: 'end', oks, extra })} />
}

export function Intro({ title, onStart, onList, children }: { title: string; onStart: () => void; onList: () => void; children: ReactNode }) {
  useKeys((k) => { if (k === 'Enter') { onStart(); return true } if (k === 'Escape') { onList(); return true } })
  return (
    <div className="screen session">
      <div className="item">
        <Ask on={title}>{title}</Ask>
        <div className="prose">{children}<p>There’s no clock, and stopping at any point is fine.</p></div>
      </div>
      <div className="actionbar">
        <button type="button" className="primary" onClick={onStart}>Start<Hint k="Enter" /></button>
        <button type="button" className="quiet" onClick={onList}>All games</button>
      </div>
    </div>
  )
}

/** Which of a game's tracks a round is for: the first half in order and the rest backward, or figures and numbers by turns. */
function trackFor(id: GameId, n: number): Track {
  const { tracks } = gameById.get(id)!
  return tracks.length === 1 ? tracks[0] : id === 'missing' ? tracks[n % 2] : tracks[n < ROUNDS[id] / 2 ? 0 : 1]
}

interface Current { n: number; again: number; track: Track; step: number; dealt: Dealt & { told: Told } }

function Playing({ id, seed, onStop, onEnd }: { id: GameId; seed: number; onStop: () => void; onEnd: (oks: { ok: boolean }[], extra?: string) => void }) {
  const { store } = useApp().booted
  const [name] = useState(() => `${store.writer}:${id}:${seed}`)
  const [r] = useState<Rng>(() => rng(name))
  const oks = useRef<{ ok: boolean; track: string }[]>([])
  const saving = useRef<Promise<unknown>>(Promise.resolve())
  const deal = (n: number, again: number, before: readonly { ok: boolean; track: string }[] = []): Current => {
    const track = trackFor(id, n), recent = before.filter((x) => x.track === track.skill).map((x) => x.ok)
    const step = stepNow(store.derived, track, recent)
    return { n, again, track, step, dealt: dealRound(id as Exclude<GameId, 'rule'>, track, step, r) }
  }
  const [cur, setCur] = useState<Current | null>(() => (id === 'rule' ? null : deal(0, 0)))
  const [ruleStep] = useState(() => stepNow(store.derived, trackFor(id, 0), []))
  const [done, setDone] = useState<Answered | null>(null)
  const answered = useRef(false)
  // Time counts only while the app is in front.
  const since = useRef(0), away = useRef(false)
  useEffect(() => { since.current = performance.now(); away.current = false }, [cur])
  useEffect(() => watchAway(window, document, () => { away.current = true }), [])
  useKeys((k) => { if (k === 'Escape') { onStop(); return true } })

  const keep = (track: Track, x: { step: number; ok: boolean; prompt: string; ans: string; resp: string; ms: number }) => {
    oks.current.push({ ok: x.ok, track: track.skill })
    saving.current = store.record(roundEvent({ ...x, track, vis: !away.current }, hash32(name))).catch(() => undefined)
  }
  const answer = (resp: string, ok: boolean) => {
    if (answered.current || !cur) return
    answered.current = true
    keep(cur.track, { step: cur.step, ok, ...cur.dealt.told, resp, ms: performance.now() - since.current })
    setDone({ resp, ok })
  }
  const next = () => {
    if (!answered.current || !cur) return
    answered.current = false
    // The next round is set from what this one left in the log.
    void saving.current.then(() => {
      if (cur.n + 1 === ROUNDS[id]) { onEnd(oks.current); return }
      setDone(null)
      setCur(deal(cur.n + 1, 0, oks.current))
      window.scrollTo(0, 0)
    })
  }
  return (
    <div className="screen session game">
      <Head title={gameById.get(id)!.title} onStop={onStop} />
      {cur === null
        ? <RuleGame seed={name} step={ruleStep} onRound={(x) => keep(trackFor(id, 0), x)} onEnd={(rules) => { void saving.current.then(() => onEnd(oks.current, rules)) }} />
        : <RoundView key={`${cur.n}:${cur.again}`} dealt={cur.dealt} done={done} last={cur.n + 1 === ROUNDS[id]} onAnswer={answer} onNext={next} onAgain={() => setCur(deal(cur.n, cur.again + 1, oks.current))} />}
    </div>
  )
}
