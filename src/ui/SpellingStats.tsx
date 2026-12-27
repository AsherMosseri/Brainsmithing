// Spelling on the Stats screen.

import type { SpellingStats } from '../subjects/spelling/stats.ts'
import { Fold } from './Fold.tsx'

export function SpellingSection({ x }: { x: SpellingStats }) {
  return (
    <Fold id="st-spelling" title="Spelling" line={`${x.knew + x.learned} right, ${x.learning} learning`}>
      <section className="section">
        <ul className="rows">
          <li><span className="k">Spelled right the first time</span><span className="v">{x.knew}</span></li>
          <li><span className="k">Missed, and learning</span><span className="v">{x.learning}</span></li>
          <li><span className="k">Missed, then learned<small>Right on the last three days it came up.</small></span><span className="v">{x.learned}</span></li>
          <li><span className="k">Reviews right the first time, last 30 days</span><span className="v">{x.reviews.n ? `${x.reviews.right} of ${x.reviews.n}` : 'None yet'}</span></li>
        </ul>
      </section>
    </Fold>
  )
}
