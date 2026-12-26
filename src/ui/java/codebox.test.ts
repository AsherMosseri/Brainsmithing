// What Enter and } do in the box for several lines, without a page.

import { describe, expect, it } from 'vitest'
import { closing } from '../lessons/field.ts'
import { lineBreak } from './typing.ts'

describe('Enter in the box for several lines', () => {
  it('starts the next line where this one starts, and two further in after a {', () => {
    expect(lineBreak('int n = 0;', 10)).toBe('\n')
    expect(lineBreak('for (int x : xs) {', 18)).toBe('\n  ')
    expect(lineBreak('for (int x : xs) {\n  n++;', 25)).toBe('\n  ')
    expect(lineBreak('a {\n  if (b) { ', 15)).toBe('\n    ')
    // In the middle of a line, only what's before the cursor counts.
    expect(lineBreak('  a();  b();', 6)).toBe('\n  ')
    expect(lineBreak('if (b) { a(); }', 15)).toBe('\n')
    expect(lineBreak('', 0)).toBe('\n')
  })
})
describe('a } typed there', () => {
  it('steps back out at the start of a line, and only there', () => {
    expect(closing('for {\n  a();\n  ', 15)).toEqual([13, 15])
    expect(closing('    ', 4)).toEqual([2, 4])
    expect(closing('  a(); ', 7)).toBeNull()
    expect(closing('', 0)).toBeNull(); expect(closing('x\n', 2)).toBeNull(); expect(closing(' ', 1)).toBeNull()
  })
})
