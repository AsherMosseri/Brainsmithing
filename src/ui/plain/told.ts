// What a screen reader is told as steps are put in order: the one that went in
// and its place, or, when one comes back out, the order that's left, since the
// ones after it have moved up.

export const ORDINAL = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth']
export function toldOf(steps: readonly string[], was: readonly number[], now: readonly number[]): string {
  const said = (i: number) => steps[i].replace(/`/g, '').replace(/\.$/, '')
  if (now.length > was.length) return `${said(now[now.length - 1])}: ${ORDINAL[now.length - 1]}.`
  if (!was.some((i) => !now.includes(i))) return ''
  return now.length ? `Taken back. The order now: ${now.map((i, at) => `${ORDINAL[at]}, ${said(i)}`).join('; ')}.` : 'Taken back. No step is in order yet.'
}
