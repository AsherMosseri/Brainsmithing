// Writing on the Stats screen: plain counts, and the way to the pieces themselves.

import type { WritingStats } from '../subjects/writing/stats.ts'
import { useApp } from './ctx.tsx'
import { Fold } from './Fold.tsx'

export function WritingSection({ x }: { x: WritingStats }) {
  const { router } = useApp()
  return (
    <Fold id="st-writing" title="Writing" line={!x.pieces ? `${x.kinds} of ${x.of} kinds tried` : x.pieces === 1 ? '1 piece kept' : `${x.pieces} pieces kept`}>
      <section className="section">
        <h3>What you’ve written</h3>
        <ul className="rows">
          <li><span className="k">Pieces kept</span><span className="v">{x.pieces}</span></li>
          <li><span className="k">Words in them</span><span className="v">{x.words.toLocaleString('en-US')}</span></li>
          <li><span className="k">Kinds of writing tried</span><span className="v">{x.kinds} of {x.of}</span></li>
        </ul>
        <button type="button" className="linkish" onClick={() => router.go('mine')}>My writing</button>
      </section>
    </Fold>
  )
}
