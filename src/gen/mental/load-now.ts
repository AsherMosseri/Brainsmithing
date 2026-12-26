import { loadTricks } from './tricks.ts'

// Loads strands D and E before the importing file goes on. For tests: the app loads them when a session opens.
await loadTricks()
