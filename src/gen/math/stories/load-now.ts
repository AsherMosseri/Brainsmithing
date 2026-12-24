// Loads the story frames before the importing file goes on. For tests: the app
// loads them when a session opens.

import { loadStories } from '../story.ts'

await loadStories()
