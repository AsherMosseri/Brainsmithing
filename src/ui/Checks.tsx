// Questions to check: the ones marked "I was right" or reported, and the ones
// missed twice in 3+ tries although the model expected them right. A broken
// generator or a wrong answer key shows up here; each case becomes a test
// (src/gen/mental/regressions.json). A row drops off once its generator has a
// newer version, or once it's hidden here (synced, so every device agrees).

import { useEffect, useState } from 'react'
import { DiagramView } from '../diagram/Diagram.tsx'
import { checkList } from '../engine/fold.ts'
import type { Stored } from '../sync/events.ts'
import { useApp, useDerived } from './ctx.tsx'
import { hideKey } from '../gen/mental/report.ts'
import { flaggedRow, markedRow, wantsMaker } from './checks.ts'
import { isVocab } from '../subjects/words/catalog.ts'
import { isSpelling } from '../subjects/spelling/catalog.ts'
import { isTrivia } from '../subjects/trivia/catalog.ts'
import { isReading } from '../subjects/reading/catalog.ts'
import { useFacts, useLonger, useMakers, useSpellings, useTricks, useWords } from './useWords.ts'

export function Checks() {
  const { booted } = useApp()
  const d = useDerived()
  const [evs, setEvs] = useState<Stored[]>([])
  const [copied, setCopied] = useState<string | null>(null)
  useEffect(() => { void booted.store.events(d.anomalies).then(setEvs) }, [booted.store, d.anomalies])
  // A word's question, a spelling word's, a fact's or a passage's is asked again from its bank, which is fetched only when there's one to show.
  const holds = (is: (id: string) => boolean) => evs.some((e) => e.k === 'rv' && is(e.card)) || checkList(d).some(is)
  useWords(holds(isVocab)); useSpellings(holds(isSpelling)); useFacts(holds(isTrivia)); useLonger(holds(isReading)); useMakers(evs.some(wantsMaker)); useTricks(holds((id) => /^mm\.[de]/.test(id)))
  const shown = (id: string) => d.settings[hideKey(id)]?.val !== true
  const marked = evs.filter((e) => shown(e.id)).flatMap((e) => { const row = markedRow(e); return row ? [{ id: e.id, row }] : [] })
  const flagged = checkList(d).filter(shown).flatMap((key) => { const row = flaggedRow(key, d.items[key]); return row ? [{ key, row }] : [] })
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
        {marked.map(({ id, row }) => {
          const right = d.fixed[id] === 'right'
          return (
            <li key={id}>
              <span className="k">{row.prompt}{row.picture && <span className="figure"><DiagramView {...row.picture} /></span>}{row.graphs?.map((g) => <span key={g.name} className="figure"><small>{g.name}</small><DiagramView diagram={g.diagram} /></span>)}<small>Key {row.ans}, you wrote {row.resp}. {right ? 'Marked right.' : 'Reported.'} From {row.from}.</small></span>
              {actions(id, row.report(right ? 'marked right' : 'reported'))}
            </li>
          )
        })}
        {flagged.map(({ key, row }) => (
          <li key={key}>
            <span className="k">{row.title}<small>{row.detail}</small></span>
            {actions(key, row.report)}
          </li>
        ))}
      </ul>
    </section>
  )
}
