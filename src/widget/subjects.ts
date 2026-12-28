// Every subject a learner can meet, for the widget. Each count is the length of
// that subject's own list, so it moves when the subject does. The Lessons page's
// subjects come from its own list (ui/lessons/subjects.ts): a new one there is
// here too. Import this only once the banks are loaded (index.ts).

import type { Screen } from '../app/router.ts'
import { GAMES, PUZZLES } from '../games/catalog.ts'
import { SAY_TASKS } from '../gen/aloud/bank.ts'
import { LETTERS as CARTAS } from '../gen/cartas/letters.ts'
import { READS } from '../gen/cartas/reads/index.ts'
import { ENGLISH_SKILLS } from '../gen/english/map.ts'
import { LETTERS } from '../gen/hand/bank.ts'
import { MATH_SKILLS } from '../gen/math/map.ts'
import { TECHNIQUES } from '../gen/mental/index.ts'
import { PROGRAMS } from '../gen/programs/bank.ts'
import { allPassages } from '../gen/reading/reading.ts'
import { allRiddles } from '../gen/riddles/riddles.ts'
import { DILO } from '../gen/sayit/es.ts'
import { DICO } from '../gen/sayit/it.ts'
import { allFamilies } from '../gen/spelling/spelling.ts'
import { allFacts } from '../gen/trivia/trivia.ts'
import { allWords } from '../gen/words/words.ts'
import { allTasks } from '../gen/writing/writing.ts'
import { CARDS } from '../subjects/ftc/cards.ts'
import { SUBJECTS } from '../ui/lessons/subjects.ts'
import { TITLES } from '../ui/lessons/titles.ts'

export interface SubjectLine { name: string; count: number; unit: string; line: string; screen: Screen }

/** A shorter line for a lesson subject whose own is over LINE. */
const SHORTER: Partial<Record<Screen, string>> = { java: 'Writing Java, from one line to methods and robot code.' }

/** Those the daily session brings open Today; the rest open their own page. */
export const subjectLines = (): SubjectLine[] => [
  { name: 'Mental math', count: TECHNIQUES.length, unit: 'skills', line: 'Tricks for working it out in your head.', screen: 'home' },
  { name: 'Math', count: MATH_SKILLS.length, unit: 'skills', line: 'From arithmetic to trig, calculus and contest problems.', screen: 'home' },
  { name: 'English', count: ENGLISH_SKILLS.length, unit: 'skills', line: 'Grammar, punctuation, word choice and longer sentences.', screen: 'home' },
  { name: 'Words', count: allWords().length, unit: 'words', line: 'One new word a day, and reviews that bring it back.', screen: 'home' },
  { name: 'Reading', count: allPassages().length, unit: 'passages', line: 'Short passages, longer reads, and questions on them.', screen: 'home' },
  { name: 'Writing', count: allTasks().length, unit: 'tasks', line: 'From one good sentence to about a page.', screen: 'home' },
  { name: 'Out loud', count: SAY_TASKS.length, unit: 'tasks', line: 'Something to say, and to hear back if you like.', screen: 'aloud' },
  { name: 'Say it in Spanish', count: DILO.items.length, unit: 'things', line: 'Lines, questions and errands to say out loud.', screen: 'say-spanish' },
  { name: 'Say it in Italian', count: DICO.items.length, unit: 'things', line: 'Lines, questions and errands to say out loud.', screen: 'say-italian' },
  { name: 'Longer reads in Spanish', count: READS.length, unit: 'texts', line: 'Signs, messages and stories, with four questions each.', screen: 'spanish-reads' },
  { name: 'Write back in Spanish', count: CARTAS.length, unit: 'letters', line: 'Emails and messages to answer in your own words.', screen: 'write-back' },
  { name: 'Handwriting', count: LETTERS.length, unit: 'letters', line: 'Print and cursive, to watch, trace and write.', screen: 'hand' },
  { name: 'Small programs', count: PROGRAMS.length, unit: 'programs', line: 'Whole Java programs to write, run and make yours.', screen: 'programs' },
  { name: 'Spelling', count: allFamilies().reduce((n, f) => n + f.words.length, 0), unit: 'words', line: 'Patterns that trip people up, spelled by ear.', screen: 'home' },
  { name: 'Trivia', count: allFacts().length, unit: 'facts', line: 'A fact to guess at, and why it’s so.', screen: 'home' },
  { name: 'Riddles', count: allRiddles().length, unit: 'riddles', line: 'Five at a sitting, with a hint if you want one.', screen: 'games' },
  { name: 'Brain games', count: GAMES.length, unit: 'games', line: 'Memory, patterns, focus and numbers.', screen: 'games' },
  { name: 'Logic puzzles', count: PUZZLES.length, unit: 'kinds', line: 'Sudoku, logic grids and more, from gentle to tough.', screen: 'games' },
  { name: 'FTC drive coaching', count: CARDS.length, unit: 'cards', line: 'Match-day cards, drills and judging for a robotics team.', screen: 'coach' },
  ...SUBJECTS.map(({ screen, name, line }) => ({ name, count: TITLES[screen].length, unit: 'skills', line: SHORTER[screen] ?? line, screen })),
]
