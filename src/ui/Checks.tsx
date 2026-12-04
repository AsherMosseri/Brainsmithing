// Questions to check: the ones marked "I was right" or reported, and the ones
// missed twice in 3+ tries although the model expected them right. A broken
// generator or a wrong answer key shows up here; each case becomes a test.

import { useEffect, useState } from 'react'
import { display } from '../app/keypad.ts'
import { checkList } from '../engine/fold.ts'
import type { Stored } from '../sync/events.ts'
import { useApp, useDerived } from './ctx.tsx'
import { byId } from '../gen/mental/index.ts'
import { titleOf } from './format.ts'

const num = (s: string) => (/^-?[\d.]+$/.test(s) ? display(s.replace('-', '−')) : s)

export function Checks() {
  const { booted } = useApp()
  const d = useDerived()
  const [evs, setEvs] = useState<Stored[]>([])
  useEffect(() => { void booted.store.events(d.anomalies).then(setEvs) }, [booted.store, d.anomalies])
  const flagged = checkList(d)
  if (!evs.length && !flagged.length) return null
  return (
    <section className="section">
      <h2>Questions to check</h2>
      <p className="lead">Marked “I was right”, reported, or missed more than expected. Each one gets checked and fixed.</p>
      <ul className="rows">
        {evs.map((e) => e.k === 'at' ? (
          <li key={e.id}>
            <span className="k">{e.prompt}<small>Key {num(e.ans)}, you wrote {num(e.resp)}. {d.fixed[e.id] === 'right' ? 'Marked right.' : 'Reported.'}</small></span>
          </li>
        ) : null)}
        {flagged.map((k) => {
          const [gen, tier] = k.split(':')
          const tech = gen.split('@')[0]
          const x = d.items[k]
          return (
            <li key={k}>
              <span className="k">{titleOf(tech)}<small>{byId.get(tech)?.ranges[Number(tier) - 1] ?? ''}: missed {x.wrong} of {x.n} though expected right.</small></span>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
