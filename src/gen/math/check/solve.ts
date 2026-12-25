// Answers a math question from its words and its picture's, as someone would type it: the
// browser tests play sessions with it. It finds the checker that reads the
// prompt, and takes the form (fraction, mixed number, decimal) from the prompt.
// Test code only.

import { plainFrac, plainMixed, type Frac } from '../../frac.ts'
import { CHECKERS } from './index.ts'
import { isPoint } from './read.ts'

/** The value as a decimal, or as a fraction when it doesn't end. */
function decimal(v: Frac): string {
  for (let s = 0; s <= 8; s++) {
    const n = v.p * 10n ** BigInt(s)
    if (n % v.q !== 0n) continue
    const x = n / v.q, digits = (x < 0n ? -x : x).toString().padStart(s + 1, '0')
    return `${x < 0n ? '-' : ''}${s ? `${digits.slice(0, -s)}.${digits.slice(-s)}` : digits}`
  }
  return plainFrac(v)
}

/** "yes", "-3/4", "2 3/4", "0.75", "12" or, for a point to mark, "(3, -2)"; null for a prompt no math checker reads. `picture` is the diagram's label, and `choices` are what's on the buttons. */
export function solveMath(prompt: string, picture = '', choices?: readonly string[]): string | null {
  // With a picture, the checkers that look at one go first.
  const inTurn = Object.values(CHECKERS).sort((a, b) => (picture ? b.length - a.length : 0))
  for (const read of inTurn) {
    let v: ReturnType<typeof read>
    try { v = read(prompt, picture, choices) } catch { continue }
    // An algebra answer can be tested from the prompt, but not written out from it.
    if (typeof v === 'function') continue
    if (typeof v === 'string') return v
    if (typeof v === 'boolean') return v ? 'yes' : 'no'
    if (isPoint(v)) return `(${plainFrac(v.value)}, ${plainFrac(v.up)})`
    if (/^Mark /.test(prompt)) return plainFrac(v)
    // Two strands ask for decimals, and only one of them cuts a repeating one off.
    const cut = /cut off after (\d) places/.exec(prompt)
    if (cut) return decimal({ p: (v.p * 10n ** BigInt(cut[1])) / v.q, q: 10n ** BigInt(cut[1]) })
    return /mixed number/i.test(prompt) ? plainMixed(v) : /fraction|lowest terms|^Which is bigger, \d+\/\d+ or \d+\/\d+\?/i.test(prompt) ? plainFrac(v) : decimal(v)
  }
  return null
}
