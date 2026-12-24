// A sentence with algebra in it, split into runs of text and TeX.

import { parse, pieces, tex } from '../gen/math/alg/expr.ts'

/** A mark right after the math is drawn with it, so a line never starts with a full stop. */
const MARK = /^[.,;:?]/
const markTex: Record<string, string> = { '.': '\\text{.}', ',': '\\text{,}', ';': '\\text{;}', ':': '\\text{:}', '?': '\\text{?}' }

export interface Drawn { text: string; tex?: string }
/** A sentence as runs of text and TeX. */
export function drawn(s: string): Drawn[] {
  const ps = pieces(s)
  return ps.map((p, i): Drawn => {
    const before = ps[i - 1], after = ps[i + 1]
    if ('text' in p) return { text: before && 'math' in before ? p.text.replace(MARK, '') : p.text }
    const mark = after && 'text' in after ? MARK.exec(after.text)?.[0] : undefined
    return { text: p.math, tex: tex(parse(p.math)) + (mark ? markTex[mark] : '') }
  })
}

export const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
