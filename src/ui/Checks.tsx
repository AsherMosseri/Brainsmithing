// Questions to check: the ones marked "I was right" or reported, and the ones
// missed twice in 3+ tries although the model expected them right. A broken
// generator or a wrong answer key shows up here; each case becomes a test
// (src/gen/mental/regressions.json). A row drops off once its generator has a
// newer version, or once it's hidden here (synced, so every device agrees).

import { useEffect, useState } from 'react'
import { display } from '../app/keypad.ts'
import { checkList } from '../engine/fold.ts'
import type { Stored } from '../sync/events.ts'
import { useApp, useDerived } from './ctx.tsx'
import { byId } from '../gen/mental/index.ts'
import { genParts, hideKey, reportLine, superseded } from '../gen/mental/report.ts'
import { titleOf } from './format.ts'

const num = (s: string) => (/^-?[\d.]+$/.test(s) ? display(s.replace('-', '−')) : s)

export function Checks() {
  const { booted } = useApp()
  const d = useDerived()
  const [evs, setEvs] = useState<Stored[]>([])
  const [copied, setCopied] = useState<string | null>(null)
  useEffect(() => { void booted.store.events(d.anomalies).then(setEvs) }, [booted.store, d.anomalies])
  const open = (id: string, gen: string) => d.settings[hideKey(id)]?.val !== true && !superseded(gen)
  const marked = evs.filter((e) => e.k === 'at' && open(e.id, e.gen))
  const flagged = checkList(d).filter((k) => open(k, k.split(':')[0]))
  if (!marked.length && !flagged.length) return null
  const copy = async (id: string, line: string) => {
    try { await navigator.clipboard.writeText(line); setCopied(id) } catch { setCopied(null) }
  }
  const hide = (id: string) => void booted.store.record({ k: 'st', key: hideKey(id), val: true })
  const actions = (id: string, line: string) => (
    <span className="v">
      <button type="button" className="linkish" onClick={() => void copy(id, line)}>{copied === id ? 'Copied' : 'Copy for a report'}</button>
      <button type="button" className="linkish" onClick={() => hide(id)}>Hide</button>
    </span>
  )
  return (
    <section className="section">
      <h2>Questions to check</h2>
      <p className="lead">Marked “I was right”, reported, or missed more than expected. Each one gets checked and fixed; a row goes away once its fix ships.</p>
      <ul className="rows">
        {marked.map((e) => e.k === 'at' ? (
          <li key={e.id}>
            <span className="k">{e.prompt}<small>Key {num(e.ans)}, you wrote {num(e.resp)}. {d.fixed[e.id] === 'right' ? 'Marked right.' : 'Reported.'} From {e.gen}, tier {e.tier}, seed {e.seed}.</small></span>
            {actions(e.id, reportLine({ gen: e.gen, tier: e.tier, seed: e.seed, prompt: e.prompt, ans: e.ans, resp: e.resp, note: d.fixed[e.id] === 'right' ? 'marked right' : 'reported' }))}
          </li>
        ) : null)}
        {flagged.map((k) => {
          const [gen, tier] = k.split(':')
          const { tech } = genParts(gen)
          const x = d.items[k]
          return (
            <li key={k}>
              <span className="k">{titleOf(tech)}<small>{byId.get(tech)?.ranges[Number(tier) - 1] ?? ''}: missed {x.wrong} of {x.n} though expected right. From {gen}, tier {tier}.</small></span>
              {actions(k, reportLine({ gen, tier: Number(tier), note: `missed ${x.wrong} of ${x.n}, mean predicted ${(x.p / x.n).toFixed(2)}` }))}
            </li>
          )
        })}
      </ul>
    </section>
  )
}
