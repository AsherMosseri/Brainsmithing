// Loads the English frames before the importing file goes on. For tests: the
// app loads them when a session opens.

import { loadEnglish } from './english.ts'

await loadEnglish()
