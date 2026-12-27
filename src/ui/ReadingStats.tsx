// Reading on the Stats screen: passages read, and the kinds of question.

import type { Going, ReadingStats } from '../subjects/reading/stats.ts'
import { Fold } from './Fold.tsx'

const SAYS: Record<Going, string> = { well: 'Going well', mixed: 'Mixed so far', work: 'Needs work', early: 'Too few to say' }
const plural = (n: number, one: string) => `${n} ${one}${n === 1 ? '' : 's'}`

export function ReadingSection({ x }: { x: ReadingStats }) {
  const { s, m, l, x: extra } = x.read
  return (
    <Fold id="st-reading" title="Reading" line={`${plural(s + m + l + extra, 'passage')} read`}>
      <section className="section">
        <h3>Passages read</h3>
        <ul className="rows">
          <li><span className="k">Short</span><span className="v">{s}</span></li>
          <li><span className="k">Medium</span><span className="v">{m}</span></li>
          <li><span className="k">Long</span><span className="v">{l + extra}</span></li>
        </ul>
      </section>
      {x.kinds.length > 0 && (
        <section className="section">
          <h3>Kinds of question</h3>
          <ul className="rows">
            {x.kinds.map((k) => <li key={k.kind}><span className="k">{k.title}<small>{plural(k.asked, 'question')}</small></span><span className="v">{SAYS[k.going]}</span></li>)}
          </ul>
        </section>
      )}
    </Fold>
  )
}
