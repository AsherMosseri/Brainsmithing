import { describe, expect, it } from 'vitest'
import { backspace, bare, brace, enter, History, lineAt, pasted, stepIn, stepOut, type Edit, type Held } from './edit.ts'

/** A text with its cursor drawn in it as |, or what's selected between two of them. */
const at = (s: string): Held => { const from = s.indexOf('|'), to = s.lastIndexOf('|'); return { value: s.replaceAll('|', ''), from, to: to > from ? to - 1 : from } }
const drawn = ({ value, from, to }: Held) => (from === to ? `${value.slice(0, from)}|${value.slice(from)}` : `${value.slice(0, from)}|${value.slice(from, to)}|${value.slice(to)}`)
const done = (x: Held, e: Edit | null) => (e ? drawn({ value: x.value.slice(0, e.at[0]) + e.text + x.value.slice(e.at[1]), from: e.sel[0], to: e.sel[1] }) : null)
const by = (f: (x: Held) => Edit | null) => (s: string) => { const x = at(s); return done(x, f(x)) }

describe('Enter', () => {
  const press = by(enter)
  it('keeps the new line as far in as the one before', () => {
    expect(press('  int x = 1;|')).toBe('  int x = 1;\n  |'); expect(press('int x;|\nint y;')).toBe('int x;\n|\nint y;'); expect(press('  a|b')).toBe('  a\n  |b')
    expect(press('  a|bc|d')).toBe('  a\n  |d')
  })
  it('goes two further in after a {, and puts the } it needs below', () => {
    expect(press('if (x) {|')).toBe('if (x) {\n  |\n}'); expect(press('{\n  if (x) {|\n}')).toBe('{\n  if (x) {\n    |\n  }\n}')
    // Between a pair, the } goes to a line of its own.
    expect(press('if (x) {|}')).toBe('if (x) {\n  |\n}')
  })
  it('adds no } where the braces are even already, or where the line goes on', () => {
    expect(press('if (x) {|\n}')).toBe('if (x) {\n  |\n}'); expect(press('if (x) {| y();')).toBe('if (x) {\n  | y();')
  })
  it('doesn’t count a brace in quotes or in a comment', () => {
    expect(press('String s = "}";\nif (x) {|')).toBe('String s = "}";\nif (x) {\n  |\n}'); expect(press('// {\nif (x) {|\n}')).toBe('// {\nif (x) {\n  |\n}')
    expect(press("char c = '{';\nif (x) {|\n}")).toBe("char c = '{';\nif (x) {\n  |\n}")
  })
})
describe('the keys that move a line in and out', () => {
  it('} at the start of a line steps back out, and is only a } anywhere else', () => {
    const press = by(brace)
    expect(press('if (x) {\n  y();\n  |')).toBe('if (x) {\n  y();\n}|'); expect(press('int[] a = {1|')).toBeNull(); expect(press('  |a|')).toBeNull()
  })
  it('} goes past the one that’s there for it already, and never makes one too many', () => {
    const press = by(brace)
    expect(press('if (x) {\n  y();\n  |\n}')).toBe('if (x) {\n  y();\n}|'); expect(press('{\n  if (x) {\n    |\n  }\n}')).toBe('{\n  if (x) {\n  }|\n}')
    // One is missing still, so this is it.
    expect(press('{\n  if (x) {\n    y();\n    |\n}')).toBe('{\n  if (x) {\n    y();\n  }|\n}')
  })
  it('Backspace takes a whole step in front of a line, and one sign anywhere else', () => {
    const press = by(backspace)
    expect(press('    |x')).toBe('  |x'); expect(press('a\n  |')).toBe('a\n|'); expect(press('   |x')).toBeNull(); expect(press('a  |')).toBeNull(); expect(press('|x')).toBeNull(); expect(press('  |x|')).toBeNull()
  })
  it('Tab puts two spaces where the cursor is, or moves every selected line', () => {
    const press = by(stepIn)
    expect(press('a|b')).toBe('a  |b'); expect(press('a\n|b\n\nc|\nd')).toBe('a\n|  b\n\n  c|\nd')
    // A line that's only touched at its very start isn't part of it.
    expect(press('|a\n|b')).toBe('|  a|\nb')
  })
  it('Shift and Tab moves them back out, as far as there is', () => {
    const press = by(stepOut)
    expect(press('    a|b')).toBe('  a|b'); expect(press(' a|')).toBe('a|'); expect(press('a|')).toBeNull(); expect(press('  |  a')).toBe('|  a'); expect(press('|  a')).toBe('|a')
    expect(press('|  a\n b\nc|')).toBe('|a\nb\nc|')
  })
  it('in and out again is where it was', () => {
    const x = at('  a|\nbc\n    d|'), once = by(stepIn)('  a|\nbc\n    d|')!
    expect(by(stepOut)(once)!.replaceAll('|', '')).toBe(x.value)
  })
})
describe('small things', () => {
  it('a paste comes in with this box’s line ends and spaces', () => { expect(pasted('a\r\n\tb\rc\u00a0d')).toBe('a\n  b\nc d') })
  it('a line is found by its number, from its first sign to its last', () => {
    const s = 'a\n  bcd\n'
    expect(s.slice(...lineAt(s, 1))).toBe('a'); expect(s.slice(...lineAt(s, 2))).toBe('bcd'); expect(lineAt(s, 3)).toEqual([8, 8]); expect(lineAt(s, 99)).toEqual([8, 8]); expect(lineAt(s, 0)).toEqual([0, 1])
  })
  it('what’s in quotes or a comment is blanked out, line for line', () => {
    expect(bare('a "{\\"" b')).toBe('a       b'); expect(bare('x /* {\n{ */ y').split('\n')).toHaveLength(2); expect(bare('"{\n}')).toBe('  \n}')
  })
})
describe('undo', () => {
  const type = (h: History, s: string, t: number, from = '') => { let v = from; for (const c of s) { v += c; h.take({ value: v, from: v.length, to: v.length }, t); t += 100 } return v }
  it('takes back what was typed in one go, together', () => {
    const h = new History('')
    expect(h.can).toEqual({ undo: false, redo: false }); expect(h.undo()).toBeNull()
    type(h, 'int', 1000); type(h, ' x', 9000, 'int')
    expect(h.undo()?.value).toBe('int'); expect(h.undo()?.value).toBe(''); expect(h.undo()).toBeNull()
    expect(h.redo()?.value).toBe('int'); expect(h.redo()?.value).toBe('int x'); expect(h.redo()).toBeNull()
  })
  it('takes a new line, a paste and a deletion each by itself', () => {
    const h = new History('')
    type(h, 'a\nb', 1000); h.take({ value: 'a\nb pasted', from: 10, to: 10 }, 1400); h.take({ value: 'a', from: 1, to: 1 }, 1500)
    expect([h.undo(), h.undo(), h.undo(), h.undo(), h.undo()].map((x) => x?.value)).toEqual(['a\nb pasted', 'a\nb', 'a\n', 'a', ''])
  })
  it('puts the cursor back where it was, and forgets what was undone once there’s something new', () => {
    const h = new History('ab')
    h.take({ value: 'ab', from: 1, to: 1 }, 5); h.take({ value: 'aXb', from: 2, to: 2 }, 10)
    expect(h.undo()).toEqual({ value: 'ab', from: 1, to: 1 })
    h.take({ value: 'aYb', from: 2, to: 2 }, 20); expect(h.redo()).toBeNull(); expect(h.undo()?.value).toBe('ab')
  })
  it('goes a long way back, and not for ever', () => {
    const h = new History('')
    for (let i = 1; i <= 400; i++) h.take({ value: '\n'.repeat(i), from: i, to: i }, i * 5000)
    let n = 0
    while (h.undo()) n++
    expect(n).toBe(299)
  })
})
