import { loadAllWriting } from './writing.ts'

// Loads every task before the importing file goes on. For tests: the app loads them when a session or "Write something" opens.
await loadAllWriting()
