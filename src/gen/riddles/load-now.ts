import { loadRiddles } from './riddles.ts'

// Loads the riddles before the importing file goes on. For tests: the app loads them when they open.
await loadRiddles()
