import { loadFacts } from './trivia.ts'

// Loads the facts before the importing file goes on. For tests: the app loads them when a session opens.
await loadFacts()
