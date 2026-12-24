// Loads the word bank before the importing file goes on. For tests: the app
// loads it when a session opens.

import { loadWords } from './words.ts'

await loadWords()
