// The math display, in a chunk of its own: only MathText.tsx loads it, and
// only once a screen has algebra on it.

import katex from 'katex'
import 'katex/dist/katex.min.css'

/** The page's hooks for the cursor and empty boxes (mathpad.ts); no other TeX command that could reach outside the math is allowed. */
const trust = (c: { command: string }) => c.command === '\\htmlClass'

/** TeX as markup: drawn for the eye, and as MathML for a screen reader unless the words are given some other way. A line it can't read is shown as it is, never thrown. */
export const render = (tex: string, silent = false): string =>
  katex.renderToString(tex, { throwOnError: false, strict: false, trust, errorColor: 'currentColor', output: silent ? 'html' : 'htmlAndMathml' })
