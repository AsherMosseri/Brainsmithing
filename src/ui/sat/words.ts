// The names of the two halves, and what's said of them.

import type { Half } from '../../gen/sat/sets/kit.ts'

export const NAMES: Readonly<Record<Half, string>> = { words: 'Reading and writing', math: 'Math' }
export const WHAT: Readonly<Record<Half, string>> = { words: 'Short texts, grammar and punctuation, and how ideas connect.', math: 'Some with four choices, some to type. There’s a scratch pad.' }
export const NOTE = 'SAT is a trademark of the College Board, which isn’t connected with this page.'
