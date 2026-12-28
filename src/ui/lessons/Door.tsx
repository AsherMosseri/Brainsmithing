// The door to a lesson page, and to the list of them. Its lessons and what judges the answers are a file
// of their own, fetched the first time it opens and kept on the device with the
// rest of the app.

import { useEffect, useState, type ComponentType } from 'react'
import { gamesOffered } from '../../games/catalog.ts'
import { useApp, useDerived, useNow, useSettings } from '../ctx.tsx'
import { LOAD } from './load.ts'

export function Door({ name, load }: { name: string; load: () => Promise<{ default: ComponentType }> }) {
  const { router } = useApp()
  const d = useDerived(), s = useSettings(), now = useNow()
  // Asked once, as it opens: whatever is on screen by then can be finished into the evening.
  const [open] = useState(() => gamesOffered(d, now, s))
  const [Page, setPage] = useState<ComponentType | null>(null)
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    if (!open) { router.go('home', { replace: true }); return }
    let live = true
    load().then((m) => { if (live) setPage(() => m.default) }, () => { if (live) setFailed(true) })
    return () => { live = false }
  }, [open, router, load])
  if (Page) return <Page />
  return failed ? <Failed name={name} /> : <div className="screen session" aria-busy="true" />
}

/** The file didn't come. */
export function Failed({ name }: { name: string }) {
  const { router } = useApp()
  return (
    <div className="screen session">
      <div className="item">
        <h1 className="page-title">{name} didn’t load</h1>
        <p className="lead">Check the connection, then try again. After the first time, it works without one.</p>
      </div>
      <div className="actionbar">
        <button type="button" className="primary" onClick={() => location.reload()}>Try again</button>
        <button type="button" className="quiet" onClick={() => router.go('home')}>Back to today</button>
      </div>
    </div>
  )
}

const programs = () => import('../programs/Programs.tsx'), lessons = () => import('./List.tsx'), over = () => import('./Over.tsx')
const aloud = () => import('../aloud/Aloud.tsx'), hand = () => import('../hand/Hand.tsx'), guesses = () => import('../Guesses.tsx')
const satSets = () => import('../sat/Sets.tsx')
const reads = () => import('../cartas/Reads.tsx'), letters = () => import('../cartas/Letters.tsx')
const saySpanish = () => import('../sayit/Spanish.tsx'), sayItalian = () => import('../sayit/Italian.tsx')
export const JavaScreen = () => <Door name="Java" load={LOAD.java} />
/** Not a lesson: whole programs to write, beside Java. */
export const ProgramsScreen = () => <Door name="Small programs" load={programs} />
export const SpanishScreen = () => <Door name="Spanish" load={LOAD.spanish} />
export const LessonsScreen = () => <Door name="Lessons" load={lessons} />
/** A few due questions from any of the subjects. */
export const OverScreen = () => <Door name="The questions" load={over} />
export const MoneyScreen = () => <Door name="Money" load={LOAD.money} />
export const ThinkingScreen = () => <Door name="Clear thinking" load={LOAD.thinking} />
export const ComputersScreen = () => <Door name="How computers work" load={LOAD.computers} />
export const BiologyScreen = () => <Door name="Biology" load={LOAD.biology} />
export const ChemistryScreen = () => <Door name="Chemistry" load={LOAD.chemistry} />
export const PhysicsScreen = () => <Door name="Physics" load={LOAD.physics} />
export const BusinessScreen = () => <Door name="Business" load={LOAD.business} />
export const SkillsScreen = () => <Door name="Everyday skills" load={LOAD.skills} />
export const SpeakingScreen = () => <Door name="Speaking and people" load={LOAD.speaking} />
/** Not a lesson: tasks to say, beside Speaking and people. */
export const AloudScreen = () => <Door name="Out loud" load={aloud} />
/** Not a lesson either: letters to write. */
export const HandScreen = () => <Door name="Handwriting" load={hand} />
export const GeographyScreen = () => <Door name="Geography" load={LOAD.geography} />
export const HistoryScreen = () => <Door name="History" load={LOAD.history} />
export const EarthScreen = () => <Door name="Earth and space" load={LOAD.earth} />
export const EngineeringScreen = () => <Door name="Engineering" load={LOAD.engineering} />
/** Not a lesson: ten questions at a time from all of them, opened from the SAT page. */
export const SatSetsScreen = () => <Door name="The mixed sets" load={satSets} />
export const SatScreen = () => <Door name="SAT" load={LOAD.sat} />
export const SourcesScreen = () => <Door name="Sources and short answers" load={LOAD.sources} />
export const ItalianScreen = () => <Door name="Italian" load={LOAD.italian} />
export const SpanishReadingScreen = () => <Door name="Spanish reading" load={LOAD['spanish-reading']} />
export const SpanishEarScreen = () => <Door name="Spanish by ear" load={LOAD['spanish-by-ear']} />
export const ItalianEarScreen = () => <Door name="Italian by ear" load={LOAD['italian-by-ear']} />
/** Not lessons: lines to say, opened from the Spanish and the Italian page. */
export const SaySpanishScreen = () => <Door name="Say it in Spanish" load={saySpanish} />
export const SayItalianScreen = () => <Door name="Say it in Italian" load={sayItalian} />
/** Nor these: texts to read and letters to answer, both opened from the Spanish page. */
export const SpanishReadsScreen = () => <Door name="Longer reads" load={reads} />
export const WriteBackScreen = () => <Door name="Write back" load={letters} />
export const MapsScreen = () => <Door name="Maps and flags" load={LOAD.maps} />
/** Not a lesson: a page of its own under Games and puzzles, open when they are. */
export const GuessesScreen = () => <Door name="Rough guesses" load={guesses} />
