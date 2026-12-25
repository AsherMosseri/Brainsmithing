// What's new in the app, for the widget: the newest first, by the day it went
// live (US Eastern time). Add a line on top when something new ships.
// `about` names the subjects it brings, as they're called in subjects.ts; a test
// fails while a subject has no line here.

import type { Screen } from '../app/router.ts'

export interface NewsLine { date: string; text: string; screen: Screen; about: readonly string[] }

export const NEWS_LINES: readonly NewsLine[] = [
  { date: '2026-12-25', text: 'Money: paychecks, taxes, saving, borrowing and scams', screen: 'money', about: ['Money'] },
  { date: '2026-12-25', text: 'Clear thinking: weighing claims, numbers and sources', screen: 'thinking', about: ['Clear thinking'] },
  { date: '2026-12-25', text: 'How computers work, from ones and zeros to AI', screen: 'computers', about: ['How computers work'] },
  { date: '2026-12-25', text: 'Spanish: grammar in whole sentences you type', screen: 'spanish', about: ['Spanish'] },
  { date: '2026-12-25', text: 'Java, from the first line to robot code', screen: 'java', about: ['Java'] },
  { date: '2026-12-25', text: 'Math: statistics and probability', screen: 'home', about: ['Math'] },
  { date: '2026-12-25', text: 'Math: geometry and the trigonometry of triangles', screen: 'home', about: ['Math'] },
  { date: '2026-12-25', text: 'Math: lines, functions and systems of equations', screen: 'home', about: ['Math'] },
  { date: '2026-12-24', text: 'Writing: short pieces, and longer ones by choice', screen: 'write', about: ['Writing'] },
  { date: '2026-12-24', text: 'Reading: passages with questions, and longer reads', screen: 'read', about: ['Reading'] },
  { date: '2026-12-24', text: 'Trivia, riddles, and spelling by ear', screen: 'games', about: ['Trivia', 'Riddles', 'Spelling'] },
  { date: '2026-12-24', text: 'A word of the day, and reviews that bring it back', screen: 'words', about: ['Words'] },
  { date: '2026-12-24', text: 'English: grammar, punctuation and joining sentences', screen: 'home', about: ['English'] },
  { date: '2026-12-24', text: 'Brain games and logic puzzles', screen: 'games', about: ['Brain games', 'Logic puzzles'] },
  { date: '2026-12-24', text: 'Math: arithmetic, fractions, ratios and algebra', screen: 'home', about: ['Math'] },
  { date: '2026-12-24', text: 'Mental math: division, fractions and percents', screen: 'home', about: ['Mental math'] },
  { date: '2026-12-23', text: 'FTC drive coaching: match cards, drills and judging', screen: 'coach', about: ['FTC drive coaching'] },
]
