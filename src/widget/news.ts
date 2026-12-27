// What's new in the app, for the widget: the newest first, by the day it went
// live (US Eastern time). Add a line on top when something new ships.
// `about` names the subjects it brings, as they're called in subjects.ts; a test
// fails while a subject has no line here.

import type { Screen } from '../app/router.ts'

export interface NewsLine { date: string; title: string; detail: string; screen: Screen; about: readonly string[] }

export const NEWS_LINES: readonly NewsLine[] = [
  { date: '2026-12-27', title: 'Go over a few', detail: 'A short mix from lessons you’ve finished, when some are due', screen: 'home', about: [] },
  { date: '2026-12-27', title: 'Shorter pages', detail: 'Fewer words in lessons, Stats, Coach and About', screen: 'home', about: [] },
  { date: '2026-12-27', title: 'Sources, short answers', detail: 'Tables, maps and old texts, and answers part by part', screen: 'sources', about: ['Sources and short answers'] },
  { date: '2026-12-27', title: 'Small programs', detail: 'Write a whole one in Java, run it, and make it yours', screen: 'programs', about: ['Small programs'] },
  { date: '2026-12-27', title: 'Handwriting', detail: 'Print and cursive, a letter at a time, then joined and fast', screen: 'hand', about: ['Handwriting'] },
  { date: '2026-12-27', title: 'A calmer Today', detail: 'Lessons and games are right there, and the plan is shorter', screen: 'home', about: [] },
  { date: '2026-12-27', title: 'Out loud', detail: 'Explain it, tell it, pitch it, and hear yourself back', screen: 'aloud', about: ['Out loud'] },
  { date: '2026-12-27', title: 'Java: grids to lambdas', detail: '29 more skills: maps, sorting, recursion, errors, testing', screen: 'java', about: ['Java'] },
  { date: '2026-12-27', title: 'Clear thinking, part two', detail: 'What follows, what a study can say, late plans, feeds and AI', screen: 'thinking', about: ['Clear thinking'] },
  { date: '2026-12-27', title: '300 more words', detail: 'And 40 more word parts, after the ones there were', screen: 'words', about: ['Words'] },
  { date: '2026-12-26', title: 'Earth and space', detail: 'Rocks, quakes, weather, climate, seasons and stars', screen: 'earth', about: ['Earth and space'] },
  { date: '2026-12-26', title: 'Nets, proofs, compasses', detail: 'The last 8 of 342 math skills: fold it, slice it, prove it', screen: 'home', about: ['Math'] },
  { date: '2026-12-26', title: 'Trig, calculus, contests', detail: '71 more math skills: waves, limits, logic and networks', screen: 'home', about: ['Math'] },
  { date: '2026-12-26', title: '94 more English skills', detail: 'Verbs, pronouns, word choice, tone and longer sentences', screen: 'home', about: ['English'] },
  { date: '2026-12-26', title: 'Whole methods in Java', detail: '30 more skills: methods, finding bugs, robots that steer', screen: 'java', about: ['Java'] },
  { date: '2026-12-26', title: 'Listening practice', detail: 'Spanish and Italian by ear, said by your device', screen: 'spanish-by-ear', about: ['Spanish by ear', 'Italian by ear'] },
  { date: '2026-12-26', title: 'Functions to matrices', detail: '60 more math skills: logs, sequences, complex numbers', screen: 'home', about: ['Math'] },
  { date: '2026-12-26', title: 'Maps and flags', detail: 'Who’s next to whom, on 21 maps, and 63 flags', screen: 'maps', about: ['Maps and flags'] },
  { date: '2026-12-26', title: '34 more mental tricks', detail: 'Squares, roots, close guesses, and the weekday of any date', screen: 'home', about: ['Mental math'] },
  { date: '2026-12-26', title: 'Italian', detail: 'From hello to a menu, by way of Spanish', screen: 'italian', about: ['Italian'] },
  { date: '2026-12-26', title: 'Spanish reading', detail: 'Short texts, and 300 everyday words to read them with', screen: 'spanish-reading', about: ['Spanish reading'] },
  { date: '2026-12-26', title: 'SAT', detail: 'Reading, writing and math, a skill at a time', screen: 'sat', about: ['SAT'] },
  { date: '2026-12-26', title: 'Geography', detail: 'Maps, people, borders, cities, trade and climate', screen: 'geography', about: ['Geography'] },
  { date: '2026-12-26', title: 'History', detail: 'How one thing led to another, from farms to the web', screen: 'history', about: ['History'] },
  { date: '2026-12-26', title: 'Engineering', detail: 'Choosing, measuring and building, and why things break', screen: 'engineering', about: ['Engineering'] },
  { date: '2026-12-25', title: 'Business', detail: 'Problems worth solving, prices, pitches and fair deals', screen: 'business', about: ['Business'] },
  { date: '2026-12-25', title: 'Everyday skills', detail: 'Cooking, repairs, first aid, getting around and work', screen: 'skills', about: ['Everyday skills'] },
  { date: '2026-12-25', title: 'Speaking and people', detail: 'Talks, asking, listening, saying no and apologizing', screen: 'speaking', about: ['Speaking and people'] },
  { date: '2026-12-25', title: 'Biology', detail: 'Cells, genes, evolution and how a body works', screen: 'biology', about: ['Biology'] },
  { date: '2026-12-25', title: 'Chemistry', detail: 'What things are made of, and why they react', screen: 'chemistry', about: ['Chemistry'] },
  { date: '2026-12-25', title: 'Physics', detail: 'Motion, machines, heat, waves and circuits', screen: 'physics', about: ['Physics'] },
  { date: '2026-12-25', title: 'Money', detail: 'Paychecks, taxes, saving, borrowing and scams', screen: 'money', about: ['Money'] },
  { date: '2026-12-25', title: 'Clear thinking', detail: 'Weighing claims, numbers and sources', screen: 'thinking', about: ['Clear thinking'] },
  { date: '2026-12-25', title: 'How computers work', detail: 'From ones and zeros to AI', screen: 'computers', about: ['How computers work'] },
  { date: '2026-12-25', title: 'Spanish', detail: 'Grammar in whole sentences you type', screen: 'spanish', about: ['Spanish'] },
  { date: '2026-12-25', title: 'Java', detail: 'From the first line to robot code', screen: 'java', about: ['Java'] },
  { date: '2026-12-25', title: 'Statistics and chance', detail: '21 more math skills, with charts to read', screen: 'home', about: ['Math'] },
  { date: '2026-12-25', title: 'Geometry', detail: 'Triangles, circles and first trigonometry', screen: 'home', about: ['Math'] },
  { date: '2026-12-25', title: 'Lines and systems', detail: 'Lines, functions and systems of equations', screen: 'home', about: ['Math'] },
  { date: '2026-12-24', title: 'Writing', detail: 'Short pieces, and longer ones by choice', screen: 'write', about: ['Writing'] },
  { date: '2026-12-24', title: 'Reading', detail: 'Passages with questions, and longer reads', screen: 'read', about: ['Reading'] },
  { date: '2026-12-24', title: 'Trivia and riddles', detail: 'And spelling by ear', screen: 'games', about: ['Trivia', 'Riddles', 'Spelling'] },
  { date: '2026-12-24', title: 'Words', detail: 'A new word a day, and reviews that bring it back', screen: 'words', about: ['Words'] },
  { date: '2026-12-24', title: 'English', detail: 'Grammar, punctuation and joining sentences', screen: 'home', about: ['English'] },
  { date: '2026-12-24', title: 'Games and puzzles', detail: 'Brain games and logic puzzles', screen: 'games', about: ['Brain games', 'Logic puzzles'] },
  { date: '2026-12-24', title: 'Math', detail: 'Arithmetic, fractions, ratios and algebra', screen: 'home', about: ['Math'] },
  { date: '2026-12-24', title: 'Mental math', detail: 'Division, fractions and percents', screen: 'home', about: ['Mental math'] },
  { date: '2026-12-23', title: 'FTC drive coaching', detail: 'Match cards, drills and judging', screen: 'coach', about: ['FTC drive coaching'] },
]
