// Lines a lesson shows as they are: a tree of living things, letters of DNA, an
// equation, a map of districts. What a screen reader is told in place of what's drawn, and
// what may not be split when a line is too long for a phone.

/** A tree drawn in lines (src/gen/biology/kit.ts), told fork by fork from the oldest. It says what the drawing does, and no more. */
export function treeSaid(lines: readonly string[]): string {
  const at = (r: number, c: number) => lines[r]?.[c] ?? ' ', told: string[] = []
  const end = (r: number, c: number): string => { while (at(r, c) === '─') c++; return at(r, c) === '┤' ? fork(r, c) : lines[r].slice(c).trim() }
  const fork = (r: number, c: number): string => {
    const n = told.push(''), side = (step: number) => { let i = r + step; while (at(i, c) === '│') i += step; return end(i, c + 1) }
    told[n - 1] = `Fork ${n} leads to ${side(-1)} and to ${side(1)}.`
    return `fork ${n}`
  }
  fork(lines.findIndex((l) => l.startsWith('┤')), 0)
  return `A tree, from its oldest fork on. ${told.join(' ')}`
}

const plain = (s: string) => s.replace(/[₀-₉]/g, (x) => String('₀₁₂₃₄₅₆₇₈₉'.indexOf(x)))
/** One line in words: letters of DNA or RNA one at a time, an equation with its arrow as a word. Any other line is as it stands. */
export function lineSaid(line: string): string {
  const [, name, letters] = /^(?:([a-z]+) +)?([ACGTU]{2,}(?: [ACGTU]{2,})*)$/.exec(line) ?? []
  if (letters) return `${name ? `${name}: ` : ''}${letters.split(' ').map((x) => [...x].join(' ')).join(', ')}`
  return line.includes(' → ') ? plain(line).replaceAll(' → ', ' gives ') : line
}

/** A map of districts, a letter for each voter: which row it is, then its letters, so a column can be found by counting. */
export const mapSaid = (lines: readonly string[]): string[] => lines.map((l, i) => `Row ${i + 1}: ${l.split(' ').join(', ')}.`)

/** A count stays on the line with its formula: "6 CO₂" never ends one line and starts the next. */
export const held = (s: string): string => (/[₀-₉⁺⁻]/.test(s) ? s.replace(/(\d) (?=[A-Z(](?!\w*[a-z]{2}))/g, '$1\u00a0') : s)
/** Lines whose places matter, like a tree or a piece of the periodic table: they're never wrapped. */
export const linedUp = (lines: readonly string[]): boolean => lines.some((l) => /\S {2,}\S/.test(l) || l.includes('┤'))
