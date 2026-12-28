import { describe, expect, it } from 'vitest'
import { pathOf, screenOf } from '../app/router.ts'
import { SKILLS as JAVA } from '../gen/java/index.ts'
import { SKILLS as SPANISH } from '../gen/spanish/index.ts'
import { allFacts, findFact } from '../gen/trivia/trivia.ts'
import { allWords, findWord } from '../gen/words/words.ts'
import { FACT_COUNT } from '../subjects/trivia/catalog.ts'
import { WORD_COUNT } from '../subjects/words/catalog.ts'
import { SPELLING_COUNT } from '../subjects/spelling/catalog.ts'
import { SUBJECTS } from '../ui/lessons/subjects.ts'
import { banks, widgetJson } from './index.ts'
import { fits, wordFits, makeWidget, toJson, type Banks } from './make.ts'
import { NEWS_LINES } from './news.ts'
import { APP_URL, dayNumber, dayOf, DAYS, faultsIn, LINE, MOST_BYTES, NEWS, type Widget } from './shape.ts'

const BUILT = new Date('2026-12-25T23:30:00Z')
const read = (at: Date) => JSON.parse(widgetJson(at)) as Widget
const w = read(BUILT)
const later = (days: number) => new Date(BUILT.getTime() + days * 86_400_000)

describe('/widget.json', () => {
  it('has the names its reader knows, and no others', () => {
    expect(Object.keys(w)).toEqual(['v', 'app', 'url', 'built', 'note', 'subjects', 'news', 'days'])
    expect(w).toMatchObject({ v: 1, app: 'Brainsmithing', url: APP_URL, built: BUILT.toISOString() })
    expect(w.note).toMatch(/mod days\.length/)
    for (const s of w.subjects) expect(Object.keys(s)).toEqual(['name', 'count', 'unit', 'line', 'url'])
    for (const n of w.news) expect(Object.keys(n)).toEqual(['date', 'title', 'detail', 'url'])
    for (const d of w.days) {
      expect(Object.keys(d)).toEqual(['date', 'word', 'question'])
      expect(Object.keys(d.word)).toEqual(['word', 'pos', 'say', 'meaning', 'example', 'url'])
      expect(Object.keys(d.question)).toEqual(['subject', 'prompt', 'choices', 'answer', 'why', 'url'])
    }
  })
  it('fits: its lines, and the whole file at any time of the year', () => {
    for (const x of [...w.subjects.map((s) => s.line), ...w.news.map((n) => n.detail)]) expect(x.length, x).toBeLessThanOrEqual(LINE)
    // widgetJson throws when the file is too big; this says how near it comes.
    for (let i = 0; i < 400; i += 5) expect(new TextEncoder().encode(widgetJson(later(i))).length).toBeLessThan(MOST_BYTES)
  })
  it('starts the day before the build in UTC, a day at a time', () => {
    expect(w.days).toHaveLength(DAYS)
    expect(w.days[0].date).toBe('2026-12-24')
    expect(w.days.slice(1, 9).map((d) => d.date)).toEqual(['2026-12-25', '2026-12-26', '2026-12-27', '2026-12-28', '2026-12-29', '2026-12-30', '2026-12-31', '2027-01-01'])
    expect(read(new Date('2026-12-26T00:00:00Z')).days[0].date).toBe('2026-12-25')
    expect(read(new Date('2027-03-01T12:00:00Z')).days[0].date).toBe('2027-02-28')
  })
  it('says the same of a date in every build', () => {
    for (const gap of [1, 17, 45]) {
      const next = read(later(gap)), dates = new Set(next.days.map((d) => d.date)), both = w.days.filter((d) => dates.has(d.date))
      expect(both).toHaveLength(DAYS - gap)
      expect(next.days.slice(0, both.length)).toEqual(both)
    }
  })
  it('repeats no word or question until the whole bank has come up, across the turn too', () => {
    const b = banks(), facts = b.facts.filter(fits), kept = b.words.filter(wordFits)
    const words: string[] = [], asks: string[] = []
    for (let i = 0; i < b.words.length * 2; i += DAYS) for (const d of read(later(i)).days) { words.push(d.word.word); asks.push(d.question.prompt) }
    const gap = (xs: string[], n: number) => { for (let i = 0; i + n < xs.length; i++) expect(xs[i + n]).toBe(xs[i]); expect(new Set(xs.slice(0, n)).size).toBe(n) }
    gap(words, kept.length)
    gap(asks, facts.length)
  })
  it('keeps the words of the days given out before the bank grew, and has new ones after', () => {
    // As the 393 words gave them: the first day, the day before the change, and the last two days a phone was told.
    const at = (date: string) => read(new Date(`${date}T12:00:00Z`)).days[1].word.word, old = new Set(allWords().slice(0, 393).map((x) => x.word))
    expect(['2026-12-26', '2026-12-27', '2026-12-28', '2027-02-23', '2027-02-24'].map(at)).toEqual(['embody', 'dormant', 'feign', 'innocuous', 'volatile'])
    expect(read(new Date('2027-02-25T12:00:00Z')).days.slice(1).filter((d) => !old.has(d.word.word)).length).toBeGreaterThan(DAYS / 2)
  })
  it('isn’t in the order the app teaches words', () => {
    const at = new Map(allWords().map((x, i) => [x.word, i])), order = w.days.map((d) => at.get(d.word.word)!)
    expect(order.slice(1).filter((x, i) => x === order[i] + 1).length).toBeLessThanOrEqual(2)
    // The first two months of the app's words aren't the first two months of the widget's.
    expect(order.filter((i) => i < DAYS).length).toBeLessThan(DAYS / 3)
  })
  it('has each word as it’s met, and each question with its own answer', () => {
    for (const { word, question: q } of w.days) {
      const x = findWord(`vo.${word.word}`)!, e = x.examples[0]
      expect(word).toMatchObject({ say: x.say, meaning: x.means, example: `${e.before}${e.form}${e.after}` })
      expect(word.example).not.toMatch(/[{}[\]|]/)
      const f = allFacts().find((y) => y.ask === q.prompt)!
      expect(findFact(f.id)!.right).toBe(q.choices[q.answer])
      expect([...q.choices].sort()).toEqual([f.right, ...f.wrong].sort())
      expect(q.why).toBe(f.why)
    }
    // The answer isn't always in one place.
    expect(new Set(w.days.map((d) => d.question.answer)).size).toBeGreaterThan(2)
  })
  it('has half a year of facts and over a year of words short enough to show', () => {
    expect(allFacts().filter(fits).length).toBeGreaterThan(183)
    expect(allWords().filter(wordFits).length).toBeGreaterThan(550)
  })
  it('opens real pages', () => {
    const urls = [...w.subjects.map((s) => s.url), ...w.news.map((n) => n.url), ...w.days.flatMap((d) => [d.word.url, d.question.url]), ...NEWS_LINES.map((n) => APP_URL + pathOf(n.screen))]
    for (const u of new Set(urls)) {
      const { origin, pathname, href } = new URL(u)
      expect(href).toBe(u)
      expect(origin).toBe(APP_URL)
      expect(pathOf(screenOf(pathname)), u).toBe(pathname)
    }
  })
  it('holds nothing about anyone', () => {
    const json = widgetJson(BUILT)
    expect(json).not.toMatch(/[\w.+-]+@[\w-]+\.\w/)
    expect(json).not.toMatch(/\buid\b|AIza|firebaseapp|\btoken\b/i)
    expect(new Set([...json.matchAll(/https?:\/\/[^/"]+/g)].map((m) => m[0]))).toEqual(new Set([APP_URL]))
  })
})

describe('the subjects', () => {
  it('are all here: each folder of src/subjects has its own, and each lesson page', () => {
    const IS: Readonly<Record<string, readonly string[]>> = {
      mental: ['Mental math'], math: ['Math'], english: ['English'], words: ['Words'], reading: ['Reading'], writing: ['Writing'],
      spelling: ['Spelling'], trivia: ['Trivia'], riddles: ['Riddles'], ftc: ['FTC drive coaching'], java: ['Java'], spanish: ['Spanish'], listening: ['Spanish by ear', 'Italian by ear'], aloud: ['Out loud'], sayit: ['Say it in Spanish', 'Say it in Italian'], cartas: ['Longer reads in Spanish', 'Write back in Spanish'], hand: ['Handwriting'], programs: ['Small programs'], exam: ['Sources and short answers'],
      // What the lesson pages share, and what the plain ones do.
      lessons: [], plain: ['Money', 'Clear thinking', 'How computers work', 'Biology', 'Chemistry', 'Physics', 'Business', 'Everyday skills', 'Speaking and people', 'Geography', 'History', 'Engineering', 'SAT', 'Italian', 'Spanish reading', 'Maps and flags', 'Earth and space'],
    }
    const folders = new Set(Object.keys(import.meta.glob('../subjects/*/{catalog,course}.ts')).map((p) => p.split('/')[2]))
    expect([...folders].sort(), 'a new subject needs a line in src/widget/subjects.ts, and its folder here').toEqual(Object.keys(IS).sort())
    expect(w.subjects.map((s) => s.name).sort()).toEqual([...Object.values(IS).flat(), 'Brain games', 'Logic puzzles'].sort())
    for (const s of SUBJECTS) expect(w.subjects.find((x) => x.name === s.name)?.url).toBe(APP_URL + pathOf(s.screen))
  })
  it('have the counts the rest of the app has', () => {
    const count = (name: string) => w.subjects.find((s) => s.name === name)!.count
    expect([count('Words'), count('Trivia'), count('Spelling')]).toEqual([WORD_COUNT, FACT_COUNT, SPELLING_COUNT])
    expect([count('Java'), count('Spanish')]).toEqual([JAVA.length, SPANISH.length])
  })
})

describe('the news', () => {
  it('has a line on every subject, and names only real ones', () => {
    const about = new Set(NEWS_LINES.flatMap((n) => n.about)), names = w.subjects.map((s) => s.name)
    expect(names.filter((n) => !about.has(n)), 'add a line to src/widget/news.ts').toEqual([])
    expect([...about].filter((n) => !names.includes(n))).toEqual([])
  })
  it('is the newest few, newest first, and every line kept would do', () => {
    expect(w.news).toHaveLength(NEWS)
    expect(w.news.map((n) => n.title)).toEqual(NEWS_LINES.slice(0, NEWS).map((n) => n.title))
    for (let i = 0; i < NEWS_LINES.length; i += NEWS) expect(faultsIn(makeWidget({ ...banks(), news: NEWS_LINES.slice(i) }, BUILT))).toEqual([])
    expect(NEWS_LINES.map((n) => n.date)).toEqual(NEWS_LINES.map((n) => n.date).sort().reverse())
    expect(new Set(NEWS_LINES.map((n) => n.title + n.detail)).size).toBe(NEWS_LINES.length)
  })
})

describe('a file that isn’t right', () => {
  const file = (change: Partial<Banks>) => () => toJson(makeWidget({ ...banks(), ...change }, BUILT))
  const without = (k: string) => allWords().map((x) => ({ ...x, [k]: k === 'examples' ? [] : '' }))
  it('is never written from an empty or a short bank', () => {
    expect(file({})).not.toThrow()
    expect(file({ words: [] })).toThrow(/0 words/)
    expect(file({ words: allWords().filter(wordFits).slice(0, DAYS - 1) })).toThrow(/59 words/)
    expect(file({ facts: [] })).toThrow(/0 questions/)
    expect(file({ subjects: [] })).toThrow(/no subjects/)
    expect(file({ news: [] })).toThrow(/0 news/)
    expect(file({ subjects: banks().subjects.map((s) => (s.name === 'Riddles' ? { ...s, count: 0 } : s)) })).toThrow(/Riddles has nothing in it/)
  })
  it('is never written with a part missing or too long', () => {
    expect(file({ words: without('means') })).toThrow(/the word’s meaning is missing/)
    expect(file({ words: without('examples') })).toThrow(/the word’s example is missing/)
    expect(file({ facts: allFacts().map((f) => ({ ...f, why: '' })) })).toThrow(/the reason is missing/)
    expect(file({ news: [{ ...NEWS_LINES[0], detail: 'x'.repeat(LINE + 1) }] })).toThrow(/over 60/)
    expect(file({ news: [{ ...NEWS_LINES[0], date: '2026-13-01' }] })).toThrow(/no real date/)
    expect(file({ news: [NEWS_LINES.at(-1)!, NEWS_LINES[0]] })).toThrow(/newer than the one before/)
    expect(file({ words: allWords().map((x) => ({ ...x, examples: x.examples.map((e) => ({ ...e, after: 'x'.repeat(900) })) })) })).toThrow(/bytes, over/)
  })
  it('has its days checked, one by one', () => {
    const bad = (change: (x: Widget) => void) => { const x = structuredClone(w); change(x); return faultsIn(x).join('; ') }
    expect(faultsIn(w)).toEqual([])
    expect(bad((x) => { x.days[3].question.answer = 4 })).toMatch(/no choice is the answer/)
    expect(bad((x) => { x.days[3].question.answer = -1 })).toMatch(/no choice is the answer/)
    expect(bad((x) => { x.days[3].question.choices[1] = x.days[3].question.choices[0] })).toMatch(/different choices/)
    expect(bad((x) => { x.days[3] = x.days[2] })).toMatch(/comes twice.*day 3 is/)
    expect(bad((x) => { x.days.pop() })).toMatch(/59 days/)
    expect(bad((x) => { x.days[0].word.url = 'https://example.com/' })).toMatch(/no address in the app/)
    expect(dayOf(dayNumber(BUILT))).toBe('2026-12-25')
  })
})
