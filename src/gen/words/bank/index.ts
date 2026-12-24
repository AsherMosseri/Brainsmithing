// The whole bank as one file the app fetches when a session or the word list
// opens (../words.ts), so it doesn't weigh on starting the app. Words are
// taught in this order. Never take one out or rename it: its id is in the log.

import { readParts, readWords, type Part, type Word } from '../kit.ts'
import parts from './parts.ts'
import w01 from './w01.ts'
import w02 from './w02.ts'
import w03 from './w03.ts'
import w04 from './w04.ts'
import w05 from './w05.ts'
import w06 from './w06.ts'
import w07 from './w07.ts'
import w08 from './w08.ts'
import w09 from './w09.ts'
import w10 from './w10.ts'

export const WORDS: readonly Word[] = [w01, w02, w03, w04, w05, w06, w07, w08, w09, w10].flatMap(readWords)
export const PARTS: readonly Part[] = readParts(parts)
export { EXTRA } from './extra.ts'
export { TYPOS } from './typos.ts'
