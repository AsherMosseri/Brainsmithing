// The Clear thinking page, with how often answers given with some sureness were
// right, once there are enough of them. This file and everything only it needs
// is fetched when the page first opens.

import { THINKING } from '../../gen/thinking/index.ts'
import { plainPage } from '../../subjects/plain/course.ts'
import { sureLines } from '../../subjects/plain/sure.ts'
import { useDerived } from '../ctx.tsx'
import { plainScreen } from '../plain/screen.tsx'

function Sure() {
  const lines = sureLines(useDerived())
  return lines.length > 0 && <div className="pn-tally">{lines.map((x) => <p key={x}>{x}</p>)}</div>
}
const Thinking = plainScreen('thinking', 'How to weigh what you’re told, and what you tell yourself. The people, studies and pages in it are made up, unless it says otherwise.', plainPage('thinking', THINKING), { Extra: Sure })
export default Thinking
