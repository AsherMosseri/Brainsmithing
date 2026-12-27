// The door to a lesson page, and to the list of them. Its lessons and what judges the answers are a file
// of their own, fetched the first time it opens and kept on the device with the
// rest of the app.

import { useEffect, useState, type ComponentType } from 'react'
import { gamesOffered } from '../../games/catalog.ts'
import { useApp, useDerived, useNow, useSettings } from '../ctx.tsx'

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
  if (!failed) return <div className="screen session" aria-busy="true" />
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

const java = () => import('../java/Java.tsx'), programs = () => import('../programs/Programs.tsx'), spanish = () => import('../spanish/Spanish.tsx'), lessons = () => import('./List.tsx')
const money = () => import('../money/Money.tsx'), thinking = () => import('../thinking/Thinking.tsx'), computers = () => import('../computers/Computers.tsx')
const biology = () => import('../biology/Biology.tsx'), chemistry = () => import('../chemistry/Chemistry.tsx'), physics = () => import('../physics/Physics.tsx')
const business = () => import('../business/Business.tsx'), skills = () => import('../skills/Skills.tsx'), speaking = () => import('../speaking/Speaking.tsx'), aloud = () => import('../aloud/Aloud.tsx'), hand = () => import('../hand/Hand.tsx')
const geography = () => import('../geography/Geography.tsx'), history = () => import('../history/History.tsx'), engineering = () => import('../engineering/Engineering.tsx')
const sat = () => import('../sat/Sat.tsx'), sources = () => import('../exam/Sources.tsx'), italian = () => import('../italian/Italian.tsx'), lectura = () => import('../lectura/Lectura.tsx')
const spanishEar = () => import('../listening/SpanishEar.tsx'), italianEar = () => import('../listening/ItalianEar.tsx')
const maps = () => import('../maps/Maps.tsx'), earth = () => import('../earth/Earth.tsx'), guesses = () => import('../Guesses.tsx')
export const JavaScreen = () => <Door name="Java" load={java} />
/** Not a lesson: whole programs to write, beside Java. */
export const ProgramsScreen = () => <Door name="Small programs" load={programs} />
export const SpanishScreen = () => <Door name="Spanish" load={spanish} />
export const LessonsScreen = () => <Door name="Lessons" load={lessons} />
export const MoneyScreen = () => <Door name="Money" load={money} />
export const ThinkingScreen = () => <Door name="Clear thinking" load={thinking} />
export const ComputersScreen = () => <Door name="How computers work" load={computers} />
export const BiologyScreen = () => <Door name="Biology" load={biology} />
export const ChemistryScreen = () => <Door name="Chemistry" load={chemistry} />
export const PhysicsScreen = () => <Door name="Physics" load={physics} />
export const BusinessScreen = () => <Door name="Business" load={business} />
export const SkillsScreen = () => <Door name="Everyday skills" load={skills} />
export const SpeakingScreen = () => <Door name="Speaking and people" load={speaking} />
/** Not a lesson: tasks to say, beside Speaking and people. */
export const AloudScreen = () => <Door name="Out loud" load={aloud} />
/** Not a lesson either: letters to write. */
export const HandScreen = () => <Door name="Handwriting" load={hand} />
export const GeographyScreen = () => <Door name="Geography" load={geography} />
export const HistoryScreen = () => <Door name="History" load={history} />
export const EarthScreen = () => <Door name="Earth and space" load={earth} />
export const EngineeringScreen = () => <Door name="Engineering" load={engineering} />
export const SatScreen = () => <Door name="SAT" load={sat} />
export const SourcesScreen = () => <Door name="Sources and short answers" load={sources} />
export const ItalianScreen = () => <Door name="Italian" load={italian} />
export const SpanishReadingScreen = () => <Door name="Spanish reading" load={lectura} />
export const SpanishEarScreen = () => <Door name="Spanish by ear" load={spanishEar} />
export const ItalianEarScreen = () => <Door name="Italian by ear" load={italianEar} />
export const MapsScreen = () => <Door name="Maps and flags" load={maps} />
/** Not a lesson: a page of its own under Games and puzzles, open when they are. */
export const GuessesScreen = () => <Door name="Rough guesses" load={guesses} />
