import { loadLonger } from './reading.ts'

// Loads every passage before the importing file goes on. For tests: the app loads them when a session or the longer reads open.
await loadLonger()
