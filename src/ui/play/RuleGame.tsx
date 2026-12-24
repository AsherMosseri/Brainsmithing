// Find the rule: cards keep coming, and a right or wrong after each is all
// there is to go on. The rule changes without a word, so nothing marks where
// one stretch ends; the rules are told when it's over.

import { useEffect, useRef, useState } from 'react'
import { rng } from '../../engine/rng.ts'
import { FEATURE_WORDS, sayFigure, type Third } from '../../games/brain/figure.ts'
import { card, nextRule, piles, place, RULE_LEVELS, wentWell, type Stretch } from '../../games/brain/rule.ts'
import { ROUNDS } from '../../games/brain/index.ts'
import { list } from '../../games/logic/grid.ts'
import { Miss, Right } from '../icons.tsx'
import { FigureArt } from './art.tsx'
import { useKeys } from './keys.ts'
import { Ask, Tiles } from './kit.tsx'

export interface RuleRound { ok: boolean; step: number; prompt: string; ans: string; resp: string; ms: number }

/** One difficulty for the whole sitting: a change in what the piles show would give a new rule away. */
export function RuleGame({ seed, step, onRound, onEnd }: { seed: string; step: number; onRound: (x: RuleRound) => void; onEnd: (rules: string) => void }) {
  const [r] = useState(() => rng(seed))
  const [st, setSt] = useState(() => ({ s: nextRule(r, step), c: card(r, step), n: 0, last: null as boolean | null }))
  const rules = useRef<string[]>([])
  const since = useRef(0)
  useEffect(() => { since.current = performance.now() }, [])
  const over = useRef(false)

  const put = (pile: number) => {
    if (over.current) return
    const got = place(st.s, st.c, pile as Third)
    let s: Stretch = got.s
    if (got.over) {
      const now = performance.now()
      onRound({ ok: wentWell(s, step), step, prompt: `Sort by ${FEATURE_WORDS[s.rule]}`, ans: `at most ${RULE_LEVELS[step].features - 1} missed`, resp: `${s.misses} missed of ${s.cards}`, ms: now - since.current })
      since.current = now
      rules.current.push(FEATURE_WORDS[s.rule])
      if (rules.current.length === ROUNDS.rule) { over.current = true; onEnd(`The rules were, in order: the ${list(rules.current)}.`); return }
      s = nextRule(r, step, s.rule)
    }
    setSt({ s, c: card(r, step, st.c), n: st.n + 1, last: got.ok })
  }
  useKeys((k, { single }) => { if (single && /^[1-3]$/.test(k)) { put(Number(k) - 1); return true } })
  return (
    <>
      <div className="item">
        <Ask on="go">Which pile does this card go on?</Ask>
        <div className="pl-card" role="img" aria-label={`The card: ${sayFigure(st.c)}`}><FigureArt f={st.c} /></div>
        {/* Read out after each card: whether the last one fit, and what the new one is. */}
        <p className="game-note pl-verdict" role="status">
          {st.last !== null && <><span className={`verdict ${st.last ? 'right' : 'wrong'}`}>{st.last ? <Right /> : <Miss />}{st.last ? 'That fits.' : 'Not that pile.'}</span><span className="visually-hidden"> Card {st.n + 1}: {sayFigure(st.c)}.</span></>}
        </p>
      </div>
      <div className="pad">
        <Tiles label="Piles" cols={3} onPick={put} className="pl-piles"
          tiles={piles(step).map((f, i) => ({ label: `Pile ${i + 1}: ${sayFigure(f)}`, face: <><FigureArt f={f} /><span className="pl-n">{i + 1}</span></> }))} />
        <p className="lead pl-under">The rule changes now and then, without saying so.</p>
        <div className="actionbar" />
      </div>
    </>
  )
}
