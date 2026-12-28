// The app shell: boot the data side, then show the screen the path names.
// Theme follows the setting, except light review (after bedtime) is dark.

import { useEffect, useMemo, useRef, useState } from 'react'
import { boot, type Booted } from '../app/boot.ts'
import { registerServiceWorker } from '../app/register-sw.ts'
import { createRouter, type Screen } from '../app/router.ts'
import { applyTheme, cacheTheme, lightWindows, themeFor } from '../app/theme.ts'
import { isLight } from '../engine/settings.ts'
import { About } from './About.tsx'
import { CoachScreen } from './Coach.tsx'
import { Ctx, useNow, useScreen, useSettings, type AppCtx } from './ctx.tsx'
import { arrive } from './focus.ts'
import { Game24Screen } from './Game24.tsx'
import { GamesScreen } from './GamesScreen.tsx'
import { Home } from './Home.tsx'
import { AloudScreen, BiologyScreen, BusinessScreen, ChemistryScreen, ComputersScreen, EarthScreen, EngineeringScreen, GeographyScreen, GuessesScreen, HandScreen, HistoryScreen, ItalianEarScreen, ItalianScreen, JavaScreen, LessonsScreen, MapsScreen, MoneyScreen, OverScreen, PhysicsScreen, ProgramsScreen, SatScreen, SatSetsScreen, SayItalianScreen, SaySpanishScreen, SourcesScreen, SkillsScreen, SpanishEarScreen, SpanishReadingScreen, SpanishReadsScreen, SpanishScreen, SpeakingScreen, ThinkingScreen, WriteBackScreen } from './lessons/Door.tsx'
import { SessionScreen } from './Session.tsx'
import { SettingsScreen } from './Settings.tsx'
import { SprintScreen } from './Sprint.tsx'
import { Stats } from './Stats.tsx'
import { LongerScreen } from './Longer.tsx'
import { MyWritingScreen } from './MyWriting.tsx'
import { WordsScreen } from './Words.tsx'
import { WriteScreen } from './WriteSomething.tsx'

let booting: Promise<Booted> | null = null
const router = createRouter()

export default function App() {
  const [booted, setBooted] = useState<Booted | null>(null)
  const [failed, setFailed] = useState<string | null>(null)
  const [updateReady, setUpdateReady] = useState<(() => void) | null>(null)
  const wantNewRef = useRef(false)
  useEffect(() => {
    booting ??= boot()
    booting.then(setBooted, (e: unknown) => setFailed(e instanceof Error ? e.message : String(e)))
    registerServiceWorker((apply) => setUpdateReady(() => apply))
  }, [])
  const ctx = useMemo<AppCtx | null>(() => (booted ? { booted, router, wantNewRef, updateReady } : null), [booted, updateReady])
  if (failed) {
    return (
      <main className="screen">
        <h1 className="page-title">This device couldn't open its saved answers</h1>
        <p className="prose">{failed}</p>
        <p className="prose">Private browsing, or a browser setting that blocks site storage, can cause this. Your answers on other devices are safe.</p>
      </main>
    )
  }
  if (!ctx) return <main className="screen" aria-busy="true" />
  return (
    <Ctx.Provider value={ctx}>
      <Theme />
      <main><Screens /></main>
    </Ctx.Provider>
  )
}

const TITLES: Record<Screen, string> = { home: 'Brainsmithing', session: 'Session – Brainsmithing', stats: 'Stats – Brainsmithing', settings: 'Settings – Brainsmithing', about: 'About – Brainsmithing', coach: 'Coach – Brainsmithing', sprint: 'Sprint – Brainsmithing', game24: '24 game – Brainsmithing', games: 'Games and puzzles – Brainsmithing', lessons: 'Lessons – Brainsmithing', over: 'Go over a few – Brainsmithing', java: 'Java – Brainsmithing', programs: 'Small programs – Brainsmithing', spanish: 'Spanish – Brainsmithing', money: 'Money – Brainsmithing', thinking: 'Clear thinking – Brainsmithing', computers: 'How computers work – Brainsmithing', biology: 'Biology – Brainsmithing', chemistry: 'Chemistry – Brainsmithing', physics: 'Physics – Brainsmithing', business: 'Business – Brainsmithing', skills: 'Everyday skills – Brainsmithing', speaking: 'Speaking and people – Brainsmithing', aloud: 'Out loud – Brainsmithing', hand: 'Handwriting – Brainsmithing', geography: 'Geography – Brainsmithing', history: 'History – Brainsmithing', earth: 'Earth and space – Brainsmithing', engineering: 'Engineering – Brainsmithing', sat: 'SAT – Brainsmithing', 'sat-sets': 'Mixed sets – Brainsmithing', sources: 'Sources and short answers – Brainsmithing', italian: 'Italian – Brainsmithing', 'spanish-reading': 'Spanish reading – Brainsmithing', 'spanish-by-ear': 'Spanish by ear – Brainsmithing', 'italian-by-ear': 'Italian by ear – Brainsmithing', 'say-spanish': 'Say it in Spanish – Brainsmithing', 'say-italian': 'Say it in Italian – Brainsmithing', 'spanish-reads': 'Longer reads in Spanish – Brainsmithing', 'write-back': 'Write back in Spanish – Brainsmithing', maps: 'Maps and flags – Brainsmithing', guesses: 'Rough guesses – Brainsmithing', words: 'Your words – Brainsmithing', read: 'A longer read – Brainsmithing', write: 'Write something – Brainsmithing', mine: 'My writing – Brainsmithing' }

function Screens() {
  const screen = useScreen(router)
  useEffect(() => {
    window.scrollTo(0, 0)
    document.title = TITLES[screen]
    // A session moves focus itself, item by item (Session.tsx).
    if (screen !== 'session') arrive(document.querySelector<HTMLElement>('main h1'))
  }, [screen])
  switch (screen) {
    case 'session': return <SessionScreen />
    case 'stats': return <Stats />
    case 'settings': return <SettingsScreen />
    case 'about': return <About />
    case 'coach': return <CoachScreen />
    case 'sprint': return <SprintScreen />
    case 'game24': return <Game24Screen />
    case 'games': return <GamesScreen />
    case 'java': return <JavaScreen />
    case 'programs': return <ProgramsScreen />
    case 'spanish': return <SpanishScreen />
    case 'lessons': return <LessonsScreen />
    case 'over': return <OverScreen />
    case 'money': return <MoneyScreen />
    case 'thinking': return <ThinkingScreen />
    case 'computers': return <ComputersScreen />
    case 'biology': return <BiologyScreen />
    case 'chemistry': return <ChemistryScreen />
    case 'physics': return <PhysicsScreen />
    case 'business': return <BusinessScreen />
    case 'skills': return <SkillsScreen />
    case 'speaking': return <SpeakingScreen />
    case 'aloud': return <AloudScreen />
    case 'hand': return <HandScreen />
    case 'geography': return <GeographyScreen />
    case 'history': return <HistoryScreen />
    case 'earth': return <EarthScreen />
    case 'engineering': return <EngineeringScreen />
    case 'sat': return <SatScreen />
    case 'sat-sets': return <SatSetsScreen />
    case 'sources': return <SourcesScreen />
    case 'italian': return <ItalianScreen />
    case 'spanish-reading': return <SpanishReadingScreen />
    case 'spanish-by-ear': return <SpanishEarScreen />
    case 'italian-by-ear': return <ItalianEarScreen />
    case 'say-spanish': return <SaySpanishScreen />
    case 'spanish-reads': return <SpanishReadsScreen />
    case 'write-back': return <WriteBackScreen />
    case 'say-italian': return <SayItalianScreen />
    case 'maps': return <MapsScreen />
    case 'guesses': return <GuessesScreen />
    case 'words': return <WordsScreen />
    case 'read': return <LongerScreen />
    case 'write': return <WriteScreen />
    case 'mine': return <MyWritingScreen />
    default: return <Home />
  }
}

/** Keeps the theme in step with the setting and the clock (bedtime starts light review, which is dark). */
function Theme() {
  const s = useSettings()
  const now = useNow()
  const shown = themeFor(s.theme, isLight(now, s))
  useEffect(() => { applyTheme(shown) }, [shown])
  // What index.html's head script needs at the next launch: refreshed daily and when the setting or the times change.
  const day = now.toDateString()
  const times = JSON.stringify({ bedtime: s.bedtime, wake: s.wake })
  useEffect(() => { cacheTheme(s.theme, lightWindows(new Date(), JSON.parse(times))) }, [s.theme, times, day])
  return null
}
