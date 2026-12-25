import { loadSpellings } from './spelling.ts'

// Loads the spelling bank before the importing file goes on. For tests: the app loads it when a session opens.
await loadSpellings()
