// What /widget.json holds, and what has to be true of it before it's written. A
// phone's widget reads the file (docs/widget.md), so the names stay as they are.

/** "2026-12-25". */
export type Day = string
export interface WidgetSubject { name: string; count: number; unit: string; line: string; url: string }
export interface WidgetNews { date: Day; title: string; detail: string; url: string }
export interface WidgetWord { word: string; pos: string; say?: string; meaning: string; example: string; url: string }
export interface WidgetQuestion { subject: string; prompt: string; choices: string[]; answer: number; why: string; url: string }
export interface WidgetDay { date: Day; word: WidgetWord; question: WidgetQuestion }
export interface Widget { v: 1; app: string; url: string; built: string; note: string; subjects: WidgetSubject[]; news: WidgetNews[]; days: WidgetDay[] }

export const APP_URL = 'https://brainsmithing.vercel.app'
export const DAYS = 60
export const NEWS = 8
/** The longest a subject's line and a news item's detail can be, in characters, and a news item's title. */
export const LINE = 60, TITLE = 24
/**
 * The longest a question's parts can be, in characters. A widget is about 40
 * across, so this is a question of two lines and choices of half a line. The
 * facts over it still come up in the app, and never here.
 */
export const ROOM = { prompt: 66, choice: 22, why: 130, meaning: 60 } as const
/** Under 48 KB, counted in bytes: a widget is given little memory and little time. */
export const MOST_BYTES = 48_000

export const dayNumber = (at: Date): number => Math.floor(at.getTime() / 86_400_000)
export const dayOf = (n: number): Day => new Date(n * 86_400_000).toISOString().slice(0, 10)

/** What's wrong with a file, in words; nothing when it's fit to write. */
export function faultsIn(w: Widget): string[] {
  const out: string[] = []
  const text = (where: string, s: unknown, most = Infinity) => {
    if (typeof s !== 'string' || !s.trim()) out.push(`${where} is missing`)
    else if (s.length > most) out.push(`${where} is ${s.length} characters, over ${most}: ${s}`)
  }
  const url = (where: string, s: unknown) => { if (typeof s !== 'string' || !s.startsWith(`${APP_URL}/`)) out.push(`${where} has no address in the app`) }
  const twice = (what: string, xs: readonly string[]) => { for (const x of new Set(xs.filter((y, i) => xs.indexOf(y) !== i))) out.push(`${what} comes twice: ${x}`) }

  text('note', w.note)
  if (!w.subjects.length) out.push('there are no subjects')
  twice('a subject', w.subjects.map((s) => s.name))
  for (const s of w.subjects) {
    text('a subject’s name', s.name)
    text(`${s.name}: its unit`, s.unit)
    text(`${s.name}: its line`, s.line, LINE)
    url(s.name, s.url)
    if (!Number.isInteger(s.count) || s.count < 1) out.push(`${s.name} has nothing in it (count ${s.count})`)
  }

  if (!w.news.length || w.news.length > NEWS) out.push(`${w.news.length} news items, not 1 to ${NEWS}`)
  w.news.forEach((n, i) => {
    text('a news item’s title', n.title, TITLE)
    text('a news item’s detail', n.detail, LINE)
    url(`news “${n.title}”`, n.url)
    const at = new Date(`${n.date}T00:00:00Z`)
    if (Number.isNaN(at.getTime()) || dayOf(dayNumber(at)) !== n.date) out.push(`news “${n.title}” has no real date: ${n.date}`)
    if (i > 0 && n.date > w.news[i - 1].date) out.push(`news “${n.title}” is newer than the one before it`)
  })

  const first = dayNumber(new Date(w.built)) - 1
  if (w.days.length !== DAYS) out.push(`${w.days.length} days, not ${DAYS}`)
  twice('a word', w.days.map((d) => d.word.word))
  twice('a question', w.days.map((d) => d.question.prompt))
  w.days.forEach(({ date, word, question: q }, i) => {
    if (date !== dayOf(first + i)) out.push(`day ${i} is ${date}, not ${dayOf(first + i)}`)
    for (const k of ['word', 'pos', 'meaning', 'example'] as const) text(`${date}: the word’s ${k}`, word[k], k === 'meaning' ? ROOM.meaning : undefined)
    if (word.say !== undefined) text(`${date}: how the word’s said`, word.say)
    url(`${date}: the word`, word.url)
    text(`${date}: the question’s subject`, q.subject)
    text(`${date}: the question`, q.prompt, ROOM.prompt)
    text(`${date}: the reason`, q.why, ROOM.why)
    for (const c of q.choices) text(`${date}: a choice`, c, ROOM.choice)
    if (q.choices.length < 2 || new Set(q.choices).size !== q.choices.length) out.push(`${date}: not two or more different choices`)
    if (!Number.isInteger(q.answer) || q.choices[q.answer] === undefined) out.push(`${date}: no choice is the answer`)
    url(`${date}: the question`, q.url)
  })
  return out
}
