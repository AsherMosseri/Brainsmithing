// Every page of words the app has, as the paragraphs a person meets: screens
// drawn to markup, and lessons, reasons and hints read from their banks.
// walls.ts measures them. What isn't here is listed in docs/walls.md.

import { createElement, type ComponentType, type ReactNode } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import type { Scene } from '../src/gen/plain/kit.ts'
import type { Bank, Problem } from '../src/gen/plain/problem.ts'
import { words, type Page } from './walls-measure.ts'

/** Opens a file of the app by its path from the top, "/src/ui/Home.tsx". */
export type Load = (path: string) => Promise<Record<string, any>> // eslint-disable-line @typescript-eslint/no-explicit-any

const total = (xs: readonly string[]) => xs.reduce((n, x) => n + words(x), 0)

// ---------- a drawn screen ----------

const VOID = new Set(['br', 'hr', 'img', 'input', 'source'])
const OWN = new Set(['p', 'li', 'h1', 'h2', 'h3', 'h4', 'small', 'summary', 'button', 'label', 'legend', 'dt', 'dd', 'td', 'th', 'option', 'span.k', 'span.v'])
const HTML: Readonly<Record<string, string>> = { '&#x27;': '’', '&quot;': '"', '&amp;': '&', '&lt;': '<', '&gt;': '>', '&nbsp;': ' ' }
const PRESS = new Set(['button', 'a', 'input', 'textarea', 'select', 'summary'])

/** What can be read on it, a block at a time, folds apart. The bar at the top that every screen has isn't counted, nor is the way out beside it. */
export function readScreen(kind: string, name: string, html: string): Page {
  const paras: string[] = [], folded: string[] = [], open: { tag: string; hide: boolean; fold: boolean; own: boolean; top: boolean }[] = []
  const text: string[][] = [[]]
  let before = 0, met = false
  const flush = (to: string[], fold: boolean) => {
    const t = to.join('').replace(/\s+/g, ' ').trim()
    if (!t) return
    ;(fold ? folded : paras).push(t)
    if (!met && !fold) before += words(t)
  }
  for (const [, close, tag, attrs, plain] of html.matchAll(/<(\/?)([a-z][a-z0-9]*)([^>]*)>|([^<]+)/gi)) {
    const now = open.at(-1)
    if (plain !== undefined) { if (!now?.hide && !now?.top) text.at(-1)!.push(plain.replace(/&[#\w]+;/g, (x) => HTML[x] ?? x)); continue }
    if (close) {
      const was = open.pop()!
      if (was.own) flush(text.pop()!, was.fold)
      continue
    }
    const cls = / class="([^"]*)"/.exec(attrs)?.[1] ?? '', top = now?.top || tag === 'header' || tag === 'nav' || cls.includes('sess-head')
    const hide = now?.hide || / hidden(=|\s|$)|aria-hidden="true"/.test(attrs) || cls.includes('visually-hidden') || tag === 'svg'
    const inFold = open.findLast((x) => x.tag === 'details' && x.fold), fold = (tag === 'details' && !/ open(=|\s|$)/.test(attrs)) || (now?.fold ?? false) && !(tag === 'summary' && inFold === now)
    if (!met && !hide && !top && !fold && PRESS.has(tag)) { for (const t of text) { before += words(t.join('')); } met = true }
    const own = OWN.has(tag) || OWN.has(`${tag}.${cls.split(' ')[0]}`)
    if (VOID.has(tag) || attrs.endsWith('/')) continue
    // Loose words before a block inside this one are a block of their own.
    if (own) { const loose = text.at(-1)!; if (loose.join('').trim() && !['small', 'button', 'span'].includes(tag)) flush(loose.splice(0), now?.fold ?? false); text.push([]) }
    open.push({ tag, hide, fold, own, top })
  }
  return { kind, name, paras, before, ...(folded.length ? { folded } : {}) }
}

// ---------- the banks ----------

const SUBJECTS: readonly (readonly [name: string, path: string, bank: string])[] = [
  ['Money', 'money', 'MONEY'], ['Clear thinking', 'thinking', 'THINKING'], ['How computers work', 'computers', 'COMPUTERS'], ['Biology', 'biology', 'BIOLOGY'], ['Chemistry', 'chemistry', 'CHEMISTRY'], ['Physics', 'physics', 'PHYSICS'],
  ['Business', 'business', 'BUSINESS'], ['Everyday skills', 'skills', 'SKILLS'], ['Speaking and people', 'speaking', 'SPEAKING'], ['Geography', 'geography', 'GEOGRAPHY'], ['Maps and flags', 'maps', 'MAPS'], ['History', 'history', 'HISTORY'],
  ['Earth and space', 'earth', 'EARTH_SPACE'], ['Engineering', 'engineering', 'ENGINEERING'], ['SAT', 'sat', 'SAT'], ['Italian', 'italian', 'ITALIAN'], ['Spanish reading', 'lectura', 'LECTURA'],
]
const cells = (s: Scene): string[] => [...(s.rows ?? []).map((r) => r.join(' ')), ...(s.code ?? [])]

export async function bankPages(load: Load): Promise<Page[]> {
  const out: Page[] = []
  const add = (kind: string, name: string, paras: readonly (string | undefined | null)[], before = false, source: readonly string[] = []) => {
    const xs = paras.filter((x): x is string => !!x?.trim())
    if (xs.length) out.push({ kind, name, paras: xs, ...(source.length ? { source: [...source] } : {}), ...(before ? { before: total([...xs, ...source]) } : {}) })
  }
  const { paragraphs, sentences, FAMILY_NOTE } = await load('/src/ui/format.ts') as { paragraphs: (s: string) => string[]; sentences: (s: string) => string[]; FAMILY_NOTE: string }

  // The lessons of the plain subjects.
  for (const [subject, path, key] of SUBJECTS) {
    const bank = (await load(`/src/gen/${path}/index.ts`))[key] as Bank
    for (const s of bank.skills) {
      add('Lesson, first page', `${subject}: ${s.title} (${s.id})`, [s.title, ...paragraphs(s.idea), ...(/^(?:sat|es\.r)\./.test(s.id) ? [] : (s.example.scene.text ?? []).flatMap(paragraphs)), ...cells(s.example.scene), ...s.example.notes], true)
      add('Lesson, the idea', `${s.id}`, paragraphs(s.idea))
      add('Hint', s.id, [s.hint])
      for (const [kind, makers] of Object.entries(s.bank)) makers!.forEach(([maker], i) => {
        const p: Problem = bank.problem(s.id, kind as Problem['kind'], i), at = `${s.id}/${maker}`
        add('Question', at, [...(/^(?:sat|es\.r)\./.test(s.id) ? [] : (p.scene.text ?? []).flatMap(paragraphs)), p.ask])
        add('Reason, after an answer', at, [p.then, p.why])
        for (const o of p.options) if (o.why) add('Note on a choice', at, [o.why])
        for (const [, why] of p.slips) add('Note on a choice', at, [why])
        add('Hint', at, [p.look])
      })
    }
  }
  const java = await load('/src/gen/java/index.ts')
  for (const s of java.SKILLS) {
    add('Lesson, first page', `Java: ${s.title} (${s.id})`, [s.title, ...paragraphs(s.idea), ...s.example.code.split('\n'), ...s.example.notes], true)
    add('Lesson, the idea', s.id, paragraphs(s.idea)); add('Hint', s.id, [s.hint])
    for (const kind of Object.keys(s.make)) s.make[kind].forEach((_: unknown, i: number) => {
      const { draft: d, asks } = java.problem(s.id, kind, i), at = `${s.id}/${kind} ${i + 1}`
      add('Question', at, paragraphs(asks)); add('Reason, after an answer', at, [d.why]); add('Hint', at, [d.look])
    })
  }
  const spanish = await load('/src/gen/spanish/index.ts')
  for (const s of spanish.SKILLS) {
    add('Lesson, first page', `Spanish: ${s.title} (${s.id})`, [s.title, ...paragraphs(s.idea), ...s.examples], true)
    add('Lesson, the idea', s.id, paragraphs(s.idea)); add('Hint', s.id, [s.hint])
    for (const l of [...s.lines, ...(s.change ?? []), ...(s.means ?? [])] as string[]) { const i = l.lastIndexOf(' # '); if (i > 0) add('Reason, after an answer', `${s.id}: ${l.slice(0, 40)}`, [l.slice(i + 3)]) }
  }
  for (const [name, path, key] of [['Spanish by ear', 'es', 'SPANISH_EAR'], ['Italian by ear', 'it', 'ITALIAN_EAR']] as const) {
    const m = await load(`/src/gen/listening/${path}/index.ts`), bank = m[key] ?? Object.values(m).find((x) => (x as { skills?: unknown }).skills)
    for (const s of bank.skills) {
      add('Lesson, first page', `${name}: ${s.title} (${s.id})`, [s.title, ...paragraphs(s.idea), ...s.examples.map((x: string[]) => x.join(' '))], true)
      add('Lesson, the idea', s.id, paragraphs(s.idea)); add('Hint', s.id, [s.hint])
      for (const l of s.lines) add('Reason, after an answer', s.id, [l.why])
      for (const t of s.talks) for (const a of t.asks) add('Reason, after an answer', s.id, [a.why])
    }
  }

  // The session: tricks, math, English, spelling, word parts, words.
  const { EXPLANATIONS } = await load('/src/gen/mental/content.ts'), tricks = await load('/src/gen/mental/index.ts'), { exampleOf } = await load('/src/gen/mental/examples.ts')
  await (await load('/src/gen/mental/tricks.ts')).loadTricks()
  for (const [id, e] of EXPLANATIONS) {
    const t = tricks.byId.get(id)
    if (!t) continue
    const worked = (x: unknown): string[] => { const p = exampleOf(t, x); return [p.prompt, ...t.steps(p).map((y: { text: string }) => y.text)] }, later: { title: string; lines: string[]; example?: unknown }[] = e.later ?? []
    add('Trick, first page', `${t.title} (${id})`, [t.title, t.when, ...e.steps, ...e.examples.flatMap(worked), ...later.map((x) => x.title), ...e.notes, e.origin], true)
    if (later.length) out.at(-1)!.folded = later.flatMap((x) => [...x.lines, ...(x.example ? worked(x.example) : [])])
  }
  await (await load('/src/gen/math/story.ts')).loadStories()
  const math = await load('/src/gen/math/index.ts'), { storyParts, NUMBERED } = await load('/src/gen/math/story.ts')
  /** A problem as the page sets it: a story apart from its question, and a numbered list a line each. */
  const asSet = (p: { prompt: string }): string[] => { const s = storyParts(p); return s ? [...s.story.split(NUMBERED), s.ask] : [p.prompt] }
  for (const g of math.GENERATORS) {
    const title = math.skillById.get(g.id).title, p = math.makeMath(g, 1, 1)
    add('Math lesson, first page', `${title} (${g.id})`, [title, g.when, ...sentences(g.idea), ...asSet(p), ...g.steps(p).map((x: { text: string }) => x.text)], true)
    add('Math lesson, the idea', g.id, [g.when, ...sentences(g.idea)])
    for (const tier of [1, 2, 3]) for (let seed = 1; seed <= 3; seed++) {
      const q = math.makeMath(g, seed, tier)
      for (const x of [...(g.slips?.(q) ?? []), ...(g.mistakes?.(q) ?? [])]) add('Note on a choice', `${g.id} ${x.text ?? ''}`, [x.note])
      if (q.answer.kind === 'choice') for (const o of q.answer.options) add('Note on a choice', g.id, [o.why])
    }
  }
  const english = await load('/src/gen/english/english.ts'), { ENGLISH_SKILLS } = await load('/src/gen/english/map.ts')
  await english.loadEnglish()
  for (const s of ENGLISH_SKILLS) {
    const l = english.englishLesson(s.id)
    add('English lesson, first page', `${s.title} (${s.id})`, [s.title, ...paragraphs(l.idea), ...l.pair.flat()], true)
    for (const tier of [1, 2, 3]) for (let seed = 1; seed <= 4; seed++) { const p = english.makeEnglish(s.id, seed, tier); for (const o of p.answer.options) add('Note on a choice', s.id, [o.why]); add('Reason, after an answer', s.id, [p.why]) }
  }
  const spelling = await load('/src/gen/spelling/spelling.ts')
  await spelling.loadSpellings()
  for (const f of spelling.allFamilies()) add('Spelling pattern', `${f.title} (${f.id})`, [f.title, ...paragraphs(f.idea), FAMILY_NOTE], true)
  const vocab = await load('/src/gen/words/words.ts')
  await vocab.loadWords()
  for (const p of vocab.allParts()) add('Word part', p.shown, [p.shown, `It means “${p.means}”.`, ...p.family.map((f: { word: string; means: string }) => `${f.word} ${f.means}`), p.note], true)
  for (const w of vocab.allWords()) add('Word', w.word, [w.word, w.means, ...w.examples.slice(0, 1).map((e: { before: string; form: string; after: string }) => e.before + e.form + e.after), ...w.parts.map((p: { piece: string; means: string }) => `${p.piece} ${p.means}`), w.partners.join(', '), w.note, w.origin], true)

  // Reading, writing, facts, riddles, guesses, cards.
  const reading = await load('/src/gen/reading/reading.ts')
  await reading.loadLonger()
  for (const p of reading.allPassages()) for (const q of p.questions) { add('Reason, after an answer', p.id, [q.why]); for (const w of q.wrong ?? q.wrongs ?? []) add('Note on a choice', p.id, [w.why]) }
  const writing = await load('/src/gen/writing/writing.ts')
  await writing.loadAllWriting()
  for (const t of writing.allTasks()) {
    add('Writing task', t.id, [t.title, ...t.ask.flatMap(paragraphs), ...t.include], true, t.sources.flatMap((s: { title: string; paras: string[] }) => [s.title, ...s.paras]))
    add('Writing task, the idea', t.id, [t.teach.idea]); add('Writing task, the questions after', t.id, t.checks)
    for (const e of t.examples) add('Writing, notes on an example', t.id, [e.way, ...e.notes.map((n: { why: string }) => n.why)])
  }
  const trivia = await load('/src/gen/trivia/trivia.ts')
  await trivia.loadFacts()
  for (const f of trivia.allFacts()) add('Trivia, why', f.id, [f.why])
  const riddles = await load('/src/gen/riddles/riddles.ts')
  await riddles.loadRiddles()
  for (const r of riddles.allRiddles()) { add('Riddle', r.id, [r.ask]); add('Riddle, the answer', r.id, [r.answer, r.more]) }
  for (const g of (await load('/src/gen/mental/guesses.ts')).GUESSES) add('Rough guess', g.id, [g.ask, ...g.steps])
  for (const c of (await load('/src/subjects/ftc/cards.ts')).CARDS) add('FTC card', c.id, [c.q, ...(c.a.text ? paragraphs(c.a.text) : []), c.why])

  // What there is to say, write by hand and program.
  for (const t of (await load('/src/gen/aloud/bank.ts')).SAY_TASKS) add('Out loud task', t.id, [t.title, ...t.ask.flatMap(paragraphs), t.tip], true, t.show?.of)
  for (const half of ['words', 'math']) for (const x of (await (await load('/src/gen/sat/sets/index.ts')).loadHalf(half)).items) if (/^new\./.test(x.from)) { const q = x.make(1); add('Mixed sets', x.from, [q.ask], true, q.text); add('Mixed sets, why', x.from, q.why) }
  for (const r of (await load('/src/gen/cartas/reads/index.ts')).READS) { add('Longer reads in Spanish', r.id, [r.title, r.from], true, r.parts.map((p: { ink: { text: string }[] }) => p.ink.map((x) => x.text).join(''))); for (const q of r.questions) add('Longer reads in Spanish, a question', r.id, [q.ask, ...q.choices.flatMap((c: { text: string; why: string }) => [c.text, c.why])]) }
  for (const l of (await load('/src/gen/cartas/letters.ts')).LETTERS) add('Write back in Spanish', l.id, [l.title, l.scene, l.why, ...l.todo, ...l.checks, ...l.phrases.flatMap((p: { es: string; why: string }) => [p.es, p.why])], true, [...l.parts, ...l.model].map((p: { ink: { text: string }[] }) => p.ink.map((x) => x.text).join('')))
  for (const bank of [(await load('/src/gen/sayit/es.ts')).DILO, (await load('/src/gen/sayit/it.ts')).DICO]) for (const x of bank.items) for (const t of x.turns) add('Say it', x.id, [x.title, x.scene, t.ask, ...t.models.flatMap((m: { say: string; en: string; note?: { text: string } }) => [m.say, m.en, m.note?.text ?? ''])].filter(Boolean))
  const hand = await load('/src/gen/hand/bank.ts')
  for (const l of hand.LETTERS) add('Letter to write', l.id, sentences(l.steps))
  for (const s of hand.SHEETS) add('Letter to write', s.id, [s.tip])
  for (const p of (await load('/src/gen/programs/bank.ts')).PROGRAMS) {
    add('Program, first page', p.id, [p.title, p.does], true)
    for (const s of p.steps) { add('Program, a step', `${p.id}: ${s.title}`, [s.title, ...paragraphs(s.add)]); add('Hint', `${p.id}: ${s.title}`, [s.idea, ...s.trace]) }
    add('Program, make it yours', p.id, p.yours)
  }
  return out
}

// ---------- the screens ----------

const NIGHT = { 'asked.bedtime': true, bedtime: { school: '22:00', weekend: '23:00' }, wake: { school: '06:30', weekend: '08:30' }, windDown: 30 }
/** A browser that says yes to nothing, for screens that ask it something as they're drawn. `useSyncExternalStore` has to read at once: see walls.ts. */
export function standIn(): void {
  const on = globalThis as unknown as Record<string, unknown>
  const set = (k: string, v: unknown) => Object.defineProperty(on, k, { value: v, configurable: true, writable: true })
  const kept = new Map<string, string>()
  set('matchMedia', () => ({ matches: false, addEventListener: () => undefined, removeEventListener: () => undefined })); set('location', { host: 'brainsmithing.vercel.app', href: 'https://brainsmithing.vercel.app/', search: '', pathname: '/' })
  set('localStorage', { getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => void kept.set(k, v), removeItem: (k: string) => void kept.delete(k) })
  set('navigator', { userAgent: '', vendor: '', platform: '', maxTouchPoints: 0, onLine: true })
}

export async function screenPages(load: Load): Promise<Page[]> {
  const out: Page[] = [], nothing = () => undefined
  const { fold, empty } = await load('/src/engine/fold.ts'), { createSchedulers } = await load('/src/engine/fsrs.ts'), { GRAPH } = await load('/src/subjects/graph.ts'), { masteredLog } = await load('/src/subjects/mental/sprint-fixture.ts')
  const { ORDER } = await load('/src/subjects/mental/catalog.ts'), { Ctx } = await load('/src/ui/ctx.tsx'), { settingsOf } = await load('/src/engine/settings.ts')
  await (await load('/src/gen/mental/tricks.ts')).loadTricks()
  await Promise.all([(await load('/src/gen/english/english.ts')).loadEnglish(), (await load('/src/gen/words/words.ts')).loadWords(), (await load('/src/gen/spelling/spelling.ts')).loadSpellings(), (await load('/src/gen/trivia/trivia.ts')).loadFacts(), (await load('/src/gen/reading/reading.ts')).loadLonger(), (await load('/src/gen/writing/writing.ts')).loadAllWriting(), (await load('/src/gen/riddles/riddles.ts')).loadRiddles()])
  const sch = await createSchedulers(), now = Date.now()
  const set = (x: Record<string, unknown>, t: number) => Object.entries(x).map(([key, val], i) => ({ k: 'st', t: t + i, key, val }))
  const fresh = empty(), log = (more: object[], of: readonly string[] = [...new Set(['mm.b1', ...ORDER.slice(0, 12)])]) => fold(sch, masteredLog(of, now, more), empty(), GRAPH)
  const used = log([{ k: 'ss', t: now - 86_400_000, phase: 'end', left: 0 }, ...set({ 'asked.bedtime': true }, now - 86_000_000)])
  const done = log([{ k: 'ss', t: now - 1000, phase: 'end', left: 0 }, ...set({ 'asked.bedtime': true }, now - 86_000_000)])
  const slept = log([{ k: 'ss', t: now - 86_400_000, phase: 'end', left: 0 }, ...set(NIGHT, now - 86_000_000)])
  const draw = (what: ReactNode, d: unknown, screen: string): string => {
    const store = { derived: d, writer: 'waaaaa', pieces: { drafts: new Map(), pieces: new Map(), subscribe: () => nothing, version: () => 0 }, subscribe: () => nothing, sync: { unsyncedSince: null, pending: 0 }, record: async () => ({ id: 'x' }), lastBackup: async () => null }
    const booted = { store, sch, clockSkew: () => null, onUser: () => nothing, signedIn: () => null, authKnown: () => true, refused: () => null, signInError: () => null }
    return renderToStaticMarkup(createElement(Ctx.Provider, { value: { booted, router: { current: () => screen, go: nothing, subscribe: () => nothing, stop: nothing }, wantNewRef: { current: false }, updateReady: null } }, what))
  }
  const page = (kind: string, name: string, C: ComponentType<any>, props: object = {}, d: unknown = used) => { out.push(readScreen(kind, name, draw(createElement(C, props), d, name.toLowerCase()))) } // eslint-disable-line @typescript-eslint/no-explicit-any
  const ui = async (path: string) => load(`/src/ui/${path}`)

  const { Home } = await ui('Home.tsx')
  page('Today', 'the first day', Home, {}, fresh); page('Today', 'a usual day', Home); page('Today', 'after a session', Home, {}, done)
  page('Bedtime', 'asked on Today', (await ui('Bedtime.tsx')).BedtimeForm, { first: true }, fresh); page('Bedtime', 'in Settings', (await ui('Bedtime.tsx')).BedtimeForm, {}, slept)
  page('Settings', 'with sign-in', (await ui('Settings.tsx')).SettingsScreen)
  const { Stats } = await ui('Stats.tsx')
  page('Stats', 'before a first session', Stats, {}, fresh); page('Stats', 'in use', Stats)
  page('About', 'About', (await ui('About.tsx')).About)
  page('Words', 'the list', (await ui('Words.tsx')).WordsScreen); page('My writing', 'the list', (await ui('MyWriting.tsx')).MyWritingScreen)
  page('Coach', 'the page', (await ui('Coach.tsx')).CoachScreen)
  const cfg = (await load('/src/subjects/ftc/team.ts')).coachSettings(settingsOf(used) ? {} : {})
  page('Coach', 'Presentation', (await ui('CoachJudging.tsx')).Presentation); page('Coach', 'Evidence log', (await ui('CoachJudging.tsx')).EvidenceLog)
  page('Coach', 'Real matches', (await ui('CoachMatches.tsx')).RealMatches, { cfg }); page('Coach', 'Mock selection', (await ui('CoachSelection.tsx')).MockSelection, { cfg })
  const partner = await ui('partner/Partner.tsx'), { TALKS } = await load('/src/gen/partner/bank.ts'), talks = await load('/src/gen/partner/kit.ts'), { MATCHES } = await load('/src/gen/partner/matches.ts')
  page('Coach', 'After the match', (await ui('CoachAfter.tsx')).AfterMatch, { onPractice: nothing, onCopy: nothing })
  for (const talk of TALKS) {
    // The first line each time, as far as it goes.
    let walk = talks.begin()
    page('Coach', `a talk with ${talk.name}`, partner.Meet, { talk, onStart: nothing, onOut: nothing })
    page('Coach', `${talk.name}, the first line`, partner.TalkView, { talk, walk, lines: talks.linesAt(talk, walk), onPick: nothing, onShow: nothing, onOut: nothing })
    while (!talks.isOver(walk)) walk = talks.say(talk, walk, talks.linesAt(talk, walk)[0])
    page('Coach', `${talk.name}, how it stands`, partner.End, { talk, walk, onAgain: nothing, onOut: nothing })
  }
  for (const m of MATCHES) { page('Coach', m.title, partner.Story, { m, onStart: nothing, onOut: nothing }); page('Coach', `${m.title}, a question`, partner.QuestionView, { m, at: 1, order: ['plain', 'blame', 'vague'], picked: null, onPick: nothing, onNext: nothing, onOut: nothing }) }
  page('Reading', 'A longer read', (await ui('Longer.tsx')).LongerScreen); page('Writing', 'Write something', (await ui('WriteSomething.tsx')).WriteScreen)

  const games = await ui('play/Games.tsx'), { GAMES, PUZZLES, WORDY } = await load('/src/games/catalog.ts')
  page('Games', 'the list', games.default)
  const { Sitting } = await ui('play/Sitting.tsx'), { PuzzleScreen } = await ui('play/Puzzle.tsx'), { WordySitting } = await ui('play/Wordy.tsx'), { KITS } = await ui('play/Clued.tsx')
  for (const g of GAMES) page('Games', `${g.title}, the rules`, Sitting, { id: g.id, onList: nothing })
  for (const g of PUZZLES) page('Games', `${g.title}, the rules`, PuzzleScreen, { id: g.id, kit: KITS[g.id], onList: nothing })
  for (const g of WORDY) page('Games', `${g.title}, the rules`, WordySitting, { id: g.id, onList: nothing })
  page('Games', '24 game', (await ui('Game24.tsx')).Game24Screen); page('Games', '60-second sprint', (await ui('Sprint.tsx')).SprintScreen); page('Games', 'Rough guesses', (await ui('Guesses.tsx')).default)

  page('Lessons', 'the list', (await ui('lessons/List.tsx')).default)
  for (const [name, path] of [['Java', 'java/Java'], ['Spanish', 'spanish/Spanish'], ['Money', 'money/Money'], ['Clear thinking', 'thinking/Thinking'], ['How computers work', 'computers/Computers'], ['Biology', 'biology/Biology'], ['Chemistry', 'chemistry/Chemistry'], ['Physics', 'physics/Physics'],
    ['Business', 'business/Business'], ['Everyday skills', 'skills/Skills'], ['Speaking and people', 'speaking/Speaking'], ['Geography', 'geography/Geography'], ['History', 'history/History'], ['Earth and space', 'earth/Earth'], ['Engineering', 'engineering/Engineering'], ['SAT', 'sat/Sat'], ['Italian', 'italian/Italian'],
    ['Spanish reading', 'lectura/Lectura'], ['Spanish by ear', 'listening/SpanishEar'], ['Italian by ear', 'listening/ItalianEar'], ['Maps and flags', 'maps/Maps']] as const) page('Lessons', `${name}, the page`, (await ui(`${path}.tsx`)).default)

  const over = await ui('lessons/Over.tsx'), money = (await ui('money/Money.tsx')).default.on, first = (await load('/src/gen/money/index.ts')).MONEY.skills[0]
  page('Go over a few', 'a lesson to look at', over.Look, { x: money, skill: first, onBack: nothing }); page('Go over a few', 'the end', over.End, { missed: [{ screen: 'money', from: 'Money', id: first.id, title: first.title }], unkept: false, onLesson: nothing, onHome: nothing })

  const aloud = await ui('aloud/Aloud.tsx'), say = await ui('aloud/Say.tsx'), tasks = (await load('/src/gen/aloud/bank.ts')).SAY_TASKS, take = { bytes: new ArrayBuffer(0), type: 'audio/mp4', ms: 62_000, why: 'pressed', silent: false, levels: [], rate: 1 }
  page('Out loud', 'the page', aloud.Page, { takes: null, onOpen: nothing })
  page('Out loud', 'a task', say.SayView, { task: tasks[0], turn: 0, state: { at: 'idle' }, able: true, ms: 0, dealt: null, homeScreen: false, onDeal: nothing, onPress: nothing, onSaid: nothing, onOut: nothing })
  page('Out loud', 'after a take', say.Check, { task: tasks[0], look: { stage: 'look', turn: 0, tries: 1, deleted: false, taped: true, first: null, last: null, busy: false, ...{ take } }, onDelete: nothing, onAgain: nothing, onNext: nothing, onDone: nothing, onOut: nothing })
  page('Out loud', 'the end', aloud.End, { task: tasks[0], recorded: true, told: true, onPage: nothing })

  const sets = await ui('sat/Sets.tsx'), setOne = await ui('sat/One.tsx'), setEnd = await ui('sat/End.tsx'), ten = await load('/src/subjects/sat/sets.ts'), { loadHalf } = await load('/src/gen/sat/sets/index.ts')
  page('Mixed sets', 'the page', sets.Page, { late: false, said: '', busy: false, unkept: false, onStart: nothing, onBack: nothing, onOut: nothing })
  for (const half of ['words', 'math']) {
    const questions = ten.pickSet(await loadHalf(half), half, 1, 'walls', { items: {}, cards: {} }), s = ten.begin(half, 1, 'walls', questions, false)
    page('Mixed sets', `${half}, all ten`, setOne.All, { s, questions, unkept: false, clock: null, onDo: nothing, onStop: nothing, onSee: nothing })
    page('Mixed sets', `${half}, how it went`, setEnd.End, { s, questions, late: false, unkept: false, onLesson: nothing, onReport: nothing, onMore: nothing, onPage: nothing })
  }

  const sayit = await ui('sayit/Page.tsx'), sayView = await ui('sayit/Say.tsx'), { DILO } = await load('/src/gen/sayit/es.ts'), LOOK = { at: 0, turn: 0, stage: 'say', tries: 0, heard: false, words: false, hint: false, take: null, taped: false, missed: 0, over: false }
  page('Say it', 'the page', sayit.Page, { lang: 'es', there: true, onOpen: nothing, onTalk: nothing, onOut: nothing }); page('Say it', 'the end', sayit.End, { lang: 'es', missed: 1, taped: true, onMore: nothing, onPage: nothing, onHome: nothing })
  for (const [kind, item] of [['a line', DILO.of.back[0]], ['a question', DILO.of.answer[0]], ['an errand', DILO.of.goal[0]]] as const) {
    const shared = { lang: 'es', item, now: item.turns[0], look: LOOK, of: 6, voice: { there: true, failed: false, play: nothing }, onOut: nothing }
    page('Say it', kind, sayView.SayView, { ...shared, state: { at: 'idle' }, able: true, ms: 0, homeScreen: false, onHeard: nothing, onShow: nothing, onTalk: nothing, onPress: nothing, onSaid: nothing })
    page('Say it', `${kind}, after`, sayView.LookView, { ...shared, look: { ...LOOK, stage: 'look', take }, last: item.turns.length === 1, onHush: nothing, onAgain: nothing, onNext: nothing, onRate: nothing })
  }

  const reads = await ui('cartas/Reads.tsx'), { One } = await ui('cartas/One.tsx'), letters = await ui('cartas/Letters.tsx'), answer = await ui('cartas/Answer.tsx'), { READS } = await load('/src/gen/cartas/reads/index.ts'), { LETTERS: CARTAS } = await load('/src/gen/cartas/letters.ts'), carta = { letter: CARTAS[2], text: 'Hola', unkept: false, onOut: nothing }
  page('Longer reads in Spanish', 'the page', reads.Page, { unkept: false, onOpen: nothing, onOut: nothing }); page('Longer reads in Spanish', 'the end', reads.End, { read: READS[0], right: 3, unkept: false, onMore: nothing, onPage: nothing, onHome: nothing })
  page('Longer reads in Spanish', 'a text', One, { read: READS[1], seed: 1, unkept: false, onAnswer: nothing, onFix: nothing, onOut: nothing, onRead: nothing })
  page('Write back in Spanish', 'the page', letters.Page, { all: new Map(), failing: false, onOpen: nothing, onOut: nothing }); page('Write back in Spanish', 'a letter', answer.LetterView, { ...carta, kept: undefined, onWrite: nothing, onClear: nothing })
  page('Write back in Spanish', 'looking it over', answer.LookView, { ...carta, ticks: [], onTick: nothing, onBack: nothing, onNext: nothing }); page('Write back in Spanish', 'one answer', answer.ModelView, { ...carta, onBack: nothing, onRate: nothing })

  const hand = await ui('hand/Hand.tsx'), practice = await ui('hand/Practice.tsx'), { letterById, nextLetter } = { ...await load('/src/gen/hand/bank.ts'), ...await load('/src/subjects/hand/catalog.ts') }, { InkPad } = await load('/src/app/ink.ts'), { loadPrefs } = await ui('hand/paper.ts')
  const prefs = loadPrefs(null, true), letter = letterById('hand.c.a'), pad = new InkPad({ pen: true, finger: false })
  page('Handwriting', 'the page', hand.Page, { prefs, ink: null, up: nextLetter(used, 'print'), onSet: nothing, onLetter: nothing, onSheet: nothing, onFast: nothing })
  for (const stage of ['watch', 'trace', 'copy', 'alone']) page('Handwriting', stage, practice.PracticeView, { letter, stage, looked: null, wide: null, pad, prefs: { ...prefs, onFinger: nothing, onPen: nothing }, last: null, after: letter, plenty: false, onWide: nothing, onStage: nothing, onLook: nothing, onNext: nothing, onOut: nothing, onForget: nothing })

  const programs = await ui('programs/Programs.tsx'), { PROGRAMS } = await load('/src/gen/programs/bank.ts')
  page('Small programs', 'the page', programs.Page, { all: new Map(), failing: false, onOpen: nothing, onGo: nothing, onOwn: nothing, onBlank: nothing }); page('Small programs', 'one of them', programs.About, { p: PROGRAMS[0], kept: undefined, onStart: nothing, onOut: nothing })
  return out
}
