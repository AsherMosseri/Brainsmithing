// What there is besides the plan, under it on Today: the lesson subject used
// last, a few questions to go over once some are due, all the lessons, the games,
// and two quiet links. Never part of a plan.
// The rows are there from the first day and while a session is paused. All of it
// is gone in wind-down and after bedtime, as each one's own rule says.

import { useMemo } from 'react'
import type { Screen } from '../app/router.ts'
import { studyDay } from '../engine/day.ts'
import type { Derived } from '../engine/fold.ts'
import type { Settings } from '../engine/settings.ts'
import { gamesOffered } from '../games/catalog.ts'
import { longerOffered } from '../subjects/reading/stats.ts'
import { writeOffered } from '../subjects/writing/stats.ts'
import { useAskable } from './lessons/askable.ts'
import { fewReady, goOn, LESSONS_LINE, type GoOn } from './lessons/next.ts'
import { useTitles } from './useWords.ts'

const LINKS: { screen: Screen; label: string; offered: (d: Derived, now: Date, s: Settings) => boolean }[] = [
  { screen: 'read', label: 'A longer read', offered: longerOffered },
  { screen: 'write', label: 'Write something', offered: writeOffered },
]

/** The look of the Lessons page's rows: the button is the name, and takes a press anywhere in its row (base.css). */
function Row({ id, name, line, onPress }: { id: string; name: string; line: string; onPress: () => void }) {
  return <li><button type="button" className="jv-subject" aria-describedby={`more-${id}`} onClick={onPress}>{name}</button><p id={`more-${id}`}>{line}</p></li>
}

export function More({ d, now, s, paused = false, go, onGoOn }: { d: Derived; now: Date; s: Settings; paused?: boolean; go: (screen: Screen) => void; onGoOn: (x: GoOn) => void }) {
  const today = studyDay(now), any = useMemo(() => goOn(d, today) !== null, [d, today])
  // The next lesson's name comes a moment after the row, in a line that's already there for it.
  const titles = useTitles(any)
  // oxlint-disable-next-line react/exhaustive-deps
  const on = useMemo(() => goOn(d, today), [d, today, titles])
  // With practice on offer in a subject, a row for that subject's questions alone would be the same thing twice.
  const askable = useAskable(), own = on?.to === 'practice' ? on.screen : null
  // oxlint-disable-next-line react/exhaustive-deps
  const few = useMemo(() => fewReady(d, today, askable.filter((p) => p.screen !== own)), [d, today, askable, own, titles])
  if (!gamesOffered(d, now, s)) return null
  const links = paused ? [] : LINKS.filter((x) => x.offered(d, now, s))
  return (
    <section className="more" aria-labelledby="more-label">
      <h2 id="more-label" className="more-label">Whenever you like</h2>
      <ul className="jv-list jv-subjects">
        {on && <Row id="on" name={on.label} line={on.line ?? (titles === 'failed' ? 'The next lesson' : '\u00a0')} onPress={() => onGoOn(on)} />}
        {few && <Row id="over" name="Go over a few" line="A short mix from lessons you’ve finished" onPress={() => go('over')} />}
        <Row id="lessons" name="Lessons" line={LESSONS_LINE} onPress={() => go('lessons')} />
        <Row id="games" name="Games and puzzles" line="Sudoku, memory games, trivia and riddles" onPress={() => go('games')} />
      </ul>
      {links.length > 0 && <div className="more-links">{links.map((x) => <button key={x.screen} type="button" className="linkish" onClick={() => go(x.screen)}>{x.label}</button>)}</div>}
    </section>
  )
}
