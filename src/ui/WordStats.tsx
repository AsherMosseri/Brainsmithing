// Words on the Stats screen: how many are being learned and known, how reviews
// go, and the way to the list of them all.

import type { WordStats } from '../subjects/words/stats.ts'
import { useApp } from './ctx.tsx'

export function WordSection({ w }: { w: WordStats }) {
  const { router } = useApp()
  return (
    <>
      <h2 className="subject-name">Words</h2>
      <section className="section">
        <ul className="rows">
          <li><span className="k">Learning</span><span className="v">{w.learning}</span></li>
          <li><span className="k">Known<small>Right on the last three days it came up.{w.said > 0 && ` You said you knew ${w.said} of them.`}</small></span><span className="v">{w.known}</span></li>
          <li><span className="k">Reviews right the first time, last 30 days</span><span className="v">{w.reviews.n ? `${w.reviews.right} of ${w.reviews.n}` : 'None yet'}</span></li>
          <li><span className="k">Words you’d likely remember today</span><span className="v">{w.remembered ? `${w.remembered.n} of ${w.remembered.of}` : 'None reviewed yet'}</span></li>
        </ul>
        <button type="button" className="linkish" onClick={() => router.go('words')}>See your words</button>
      </section>
    </>
  )
}
