// What Enter means in the box for several lines (CodeBox.tsx).

const apple = (): boolean => { try { return /Mac|iP(hone|ad|od)/.test(navigator.platform) } catch { return false } }
/** What the Check button says its key is. */
export const CHECK_KEY = apple() ? '⌘ Enter' : 'Ctrl Enter'

/** What Enter types with the cursor at `at`: a line break, and the spaces the next line starts with. */
export function lineBreak(value: string, at: number): string {
  const line = value.slice(value.lastIndexOf('\n', at - 1) + 1, at), into = /^ */.exec(line)![0]
  return `\n${into}${/\{\s*$/.test(line) ? '  ' : ''}`
}
