// The lines this page draws, in words for a screen reader: a cliff's layers a row
// at a time, with how wide each is, and a map of air pressure row by row. It says
// what's drawn and nothing about what it means.

const NUMBER = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine']
function cliffRow(cells: readonly string[]): string {
  const runs: [string, number][] = []
  for (const c of cells) if (runs.at(-1)?.[0] === c) runs.at(-1)![1]++; else runs.push([c, 1])
  if (runs.length === 1) return `${runs[0][0]} all the way across`
  return runs.map(([c, n]) => (c === '|' ? 'the break' : `${c}, ${NUMBER[n] ?? n} wide`)).join('; ')
}
/** What's said in place of each line, in their order. */
export const earthSaid = (lines: readonly string[]): string[] => lines.map((l, i) => {
  const cells = l.split(/ +/).filter(Boolean), where = lines.length > 1 && i === 0 ? `Row 1, at the top: ` : `Row ${i + 1}: `
  return where + (cells.every((c) => /^\d+$/.test(c)) ? cells.join(', ') : cliffRow(cells)) + '.'
})
