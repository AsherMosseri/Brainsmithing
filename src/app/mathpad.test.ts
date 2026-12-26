import katex from 'katex'
import { describe, expect, it } from 'vitest'
import { rng } from '../engine/rng.ts'
import { parse, write } from '../gen/math/alg/expr.ts'
import { equal } from '../gen/math/alg/norm.ts'
import { keysFor } from '../gen/math/check/typing.ts'
import { complete, EMPTY, mathKey, MAX_NODES, PAD_EXTRAS, padKeys, placeOf, press, spoken, startFor, texOf, textOf, wordsFor, type Entry, type MathKey } from './mathpad.ts'

/** Hardware keys, one per character; names like ArrowLeft go in as a list. */
const type = (keys: string | readonly string[], letters = 'xy', from: Entry = EMPTY): Entry =>
  [...keys].reduce((e, k) => { const m = mathKey(k, letters); return m === null ? e : press(e, m, letters) }, from)
const tap = (keys: readonly MathKey[], letters = 'xy') => keys.reduce((e, k) => press(e, k, letters), EMPTY)
const text = (keys: string | readonly string[], letters?: string) => textOf(type(keys, letters))
const render = (e: Entry) => katex.renderToString(texOf(e), { throwOnError: true, trust: true, strict: false })

/** The same with an item that has trig functions among its keys. */
describe('typing trig functions', () => {
  it.each([
    ['sin(x)', 'sin x'], ['sinx', 'sin x'], ['sin2x', 'sin(2x)'], ['3cos(2x)-1', '3 cos(2x) − 1'], ['sin^2(x)+cos^2(x)', 'sin^2 x + cos^2 x'],
    ['sin^2 x)', 'sin^2 x'], ['sin(x)^2', 'sin^2 x'], ['tan(x)/2', '(tan x)/2'], ['1/cos(x)', '1/(cos x)'], ['csc(x)', 'csc x'], ['sec(x)cot(x)', 'sec x cot x'],
    ['s3 /2', '√3/2'], ['ssin(x) ', '√(sin x)'], ['sqrt3 ', '√3'], ['sin(p/6 )', 'sin(π/6)'], ['x^2sin(x)', 'x^2 sin x'], ['(1+cos(x))/2', '(1 + cos x)/2'], ['cx', 'x'],
  ])('%s is %s', (keys, want) => { expect(text(keys, 'xƒ')).toBe(want) })

  it('keeps a letter of the item’s own that starts a name too', () => {
    expect(text('tan(t)+t', 'tƒ')).toBe('tan t + t')
    expect(text('ta+c', 'tacƒ')).toBe('ta + c')
    expect(text('4sin(t)', 'rθƒ')).toBe('4 sin θ')
  })

  it('has one key for each on the pad, with its parenthesis', () => {
    expect(textOf(tap(['2', 'sin', 'x', ')', 'cos', '(', 'x'], 'xƒ'))).toBe('2 sin x cos x')
    expect(textOf(tap(['sin', 'power', '2', 'right', 'x', ')', '+', '1'], 'xƒ'))).toBe('sin^2 x + 1')
    // Deleting takes the name and its parenthesis together.
    expect(textOf(tap(['3', 'sin', 'del'], 'xƒ'))).toBe('3')
    expect(textOf(tap(['3', 'sin', '(', 'del'], 'xƒ'))).toBe('3')
    expect(textOf(tap(['3', 'sin', 'x', 'del', 'del'], 'xƒ'))).toBe('3')
    for (const keys of [['sin'], ['sin', 'power'], ['sin', 'power', '2', 'right', 'x', ')']]) expect(render(tap(keys, 'xƒ'))).toContain('katex')
    expect(render(type('si', 'xƒ'))).toContain('si')
    expect(spoken(tap(['sin', 'x', ')'], 'xƒ'))).toBe('sin x')
  })
})

describe('typing calculus', () => {
  it('has a key for ∞, C and ln where the answer’s form or letters ask for them', () => {
    expect(textOf(tap(['−', '∞'], 'x'))).toBe('−infinity')
    expect(textOf(tap(['ln', 'x', ')', '+', 'C'], 'xCℓ'))).toBe('ln(x) + C')
    expect(text('2x^3+C', 'xC')).toBe('2x^3 + C')
    expect(render(tap(['3', 'ln', 'x', ')', '+', 'C'], 'xCℓ'))).toContain('katex')
    expect(wordsFor({ kind: 'math', text: '3', form: 'limit', letters: 'x' })).toEqual(['does not exist'])
    const on = (letters: string, extras: readonly MathKey[]) => { const { more, keys } = padKeys(letters, extras); return [...more, ...keys].map((k) => k.key) }
    expect(on('x', PAD_EXTRAS.limit!)).toContain('∞')
    expect(on('xCℓ', [])).toEqual(expect.arrayContaining(['x', 'C', 'ln']))
    expect(on('xCℓ', [])).not.toContain('ℓ')
  })
})

describe('typing a vector', () => {
  const start = startFor({ kind: 'math', text: '⟨3, −4⟩', form: 'vector', letters: 'x' })
  it('fills its places in turn', () => {
    expect(textOf(type('3,-4', 'x', start))).toBe('⟨3, −4⟩')
    expect(textOf(type('1/2  s3', 'x', start))).toBe('⟨1/2, √3⟩')
    expect(spoken(start)).toBe('vector blank, blank')
    expect(spoken(type('3', 'x', start))).toBe('vector 3, blank')
    expect(placeOf(start)).toBe('part 1 of the vector')
    expect(textOf(type(['3', 'Delete'], 'x', start))).toBe(textOf(start))
    expect(render(type('3', 'x', start))).toContain('katex')
  })
})

describe('typing algebra on a keyboard', () => {
  it.each([
    ['3x^2-5x+1', '3x^2 − 5x + 1'],
    ['x^2y^3+5', 'x^2y^3 + 5'],
    ['x^-2', 'x^(−2)'],
    ['x^(-2)y', 'x^(−2)y'],
    ['x^1/2 y', 'x^(1/2)y'],
    ['x^1/2  y', 'x^(1/2)y'],
    ['(x+1)/(x-2)+3', '(x + 1)/(x − 2) + 3'],
    ['3x/4', '(3x)/4'],
    ['5+3x/4', '5 + (3x)/4'],
    ['1/2 x', '(1/2)x'],
    ['2(x+3)(x-3)', '2(x + 3)(x − 3)'],
    ['s50 x', '√50x'],
    ['5xsqrt2x', '5x√(2x)'],
    ['-3+-s5', '−3 − √5'],
    ['x>=-3', 'x ≥ −3'],
    ['x<=5/2', 'x ≤ 5/2'],
    ['-2,5', '−2, 5'],
    ['x=-2,x=5', 'x = −2, x = 5'],
    ['4.5*10^-4', '4.5 × 10^(−4)'],
    ['3--4', '3 − 4'],
    ['3+*4', '3 × 4'],
    ['007', '7'],
    ['.5', '0.5'],
    ['1.2.3', '1.23'],
    ['(x+3', '(x + 3)'],
    ['x)', 'x'],
    ['+x', 'x'],
    ['q7w', '7'],
    ['3*2^x', '3 × 2^x'],
    ['2^(x+1)-5', '2^(x + 1) − 5'],
    ['2^x+1', '2^x + 1'],
    ['x^(1/2)y', 'x^(1/2)y'],
    ['2^(x/3 )+1', '2^(x/3) + 1'],
    ['log2 8)=3', 'log_2(8) = 3'],
    ['log2(8)', 'log_2(8)'],
    ['log(100)', 'log(100)'],
    ['ln(5)/2', 'ln(5)/2'],
    ['ln5)/2', 'ln(5)/2'],
    ['3log2(x)-log2(y)', '3log_2(x) − log_2(y)'],
    ['l1/2  8)', 'log_(1/2)(8)'],
    ['[2,5)u(7,i)', '[2, 5) or (7, infinity)'],
    ['(-i,3]', '(−infinity, 3]'],
  ])('%s is %s', (keys, want) => { expect(text(keys)).toBe(want) })

  it('reads a number in front of a fraction as a mixed number', () => {
    expect(textOf(tap(['fraction', '1', 'right', '2', 'left', 'left', 'left', 'left', '3']))).toBe('3 1/2')
  })
  it('leaves an interval open at the end nobody closed, since the bracket says something', () => {
    expect(complete(type('[2,5'))).toBe(false)
    expect(complete(type('[2,5)'))).toBe(true)
  })
  it('says a log’s base, and where the cursor is in it', () => {
    expect(placeOf(type('l'))).toBe('in the base of the log')
    expect(spoken(type('log2 8)'))).toBe('log base 2 of (8)')
    for (const k of ['l', 'l2', 'l2 ', 'l2 8', 'ln', 'ln5)', '2^(', '2^(x', '[2,', '(-i,3]u(5,i)']) expect(() => render(type(k)), k).not.toThrow()
  })
  it('takes a log apart with the delete key, and never gets stuck', () => {
    let e = type('5+log2 8)')
    for (let i = 0; i < 12; i++) e = press(e, 'del', 'x')
    expect(e.row).toEqual([])
  })
  it('types logs and exponents in the notation back to themselves', () => {
    for (const s of ['log_2(32) = 5', '(ln(7))/2', 'ln(2), ln(3)', '3·2^x', '5e^(0.3t)', '2^(x + 1)', '√(x − 3) + 1', '[2, 5) or (7, ∞)', '(−∞, 3]', '3log_2(x) + log_2(y)', 'e^(−2x)', 'x^(−2)', 'e^(x/2)']) {
      const got = textOf(type(keysFor(s)!, 'xyet'))
      expect(equal(parse(got), parse(s)) ?? write(parse(got)) === write(parse(s)), `${s}: ${got}`).toBe(true)
    }
  })
  it('takes the letters an item uses, whichever case they are typed in', () => {
    expect(text('p-2W', 'Pw')).toBe('P − 2w')
    expect(text('hH', 'hH')).toBe('hH')
    expect(text('2pr', 'Cr')).toBe('2πr')
  })
  it('types any answer in the notation back to itself', () => {
    for (const s of ['3x^2 − 5x + 1', '−(x − 7)(x + 7)', '(1/2)x + 3', '(P − 2w)/2', 'y^3/(2x^2)', 'x^(5/6)', 'x^(−3/2)', '2^7', '5x√(2x)', '(−3 − √5)/2, (−3 + √5)/2', '4.5 × 10^4', '3.2 × 10^(−4)', '2(x − 1)^2 + 5', 'x ≥ −5/2', '3 ± √7', '√3/2', '(2/3)√5', '(x − 2)(x^2 + 2x + 4)', '3(1/2)x', '2 1/2']) {
      const got = textOf(type(keysFor(s)!, 'xyPw'))
      expect(got, s).toBe(write(parse(s)))
      expect(equal(parse(got), parse(s)) ?? true, s).toBe(true)
    }
  })
})

describe('typing on the pad', () => {
  it('fills a fraction from an empty box, or takes what is already there for its top', () => {
    expect(textOf(tap(['fraction', '3', 'right', '4']))).toBe('3/4')
    expect(textOf(tap(['3', 'x', 'fraction', '4']))).toBe('(3x)/4')
    expect(textOf(tap(['(', 'x', '+', '1', ')', 'fraction', '2', 'right', '+', '5']))).toBe('(x + 1)/2 + 5')
    expect(placeOf(tap(['fraction']))).toBe('top of the fraction')
    expect(placeOf(tap(['3', 'fraction']))).toBe('bottom of the fraction')
    expect(placeOf(tap(['x', 'power']))).toBe('in the power')
    expect(placeOf(tap(['root', '2', 'right']))).toBe('main line')
  })
  it('keeps a plus inside a fraction or a root it was typed in, and takes it out of a power', () => {
    expect(textOf(tap(['1', 'fraction', 'x', '+', '2']))).toBe('1/(x + 2)')
    expect(textOf(tap(['root', 'x', '+', '2']))).toBe('√(x + 2)')
    expect(textOf(tap(['x', 'power', '2', '+', '2']))).toBe('x^2 + 2')
  })
  it('puts brackets round a fraction raised to a power, and opens a power that is already there', () => {
    expect(textOf(tap(['2', 'fraction', '3', 'right', 'power', '2']))).toBe('(2/3)^2')
    expect(textOf(tap(['x', 'power', '2', 'right', 'power', '3']))).toBe('x^23')
  })
  it('needs something to raise', () => { for (const k of [[], ['+'], ['('], ['x', '−']]) expect(tap([...k, 'power'])).toEqual(tap(k)) })
  it('deletes a character at a time, and steps into a template before taking it apart', () => {
    let e = tap(['5', 'x', 'power', '2'])
    e = press(e, 'del', 'x')
    expect([textOf(e), complete(e)]).toEqual(['5x^()', false])
    e = press(e, 'del', 'x')
    expect(textOf(e)).toBe('5x')
    let f = tap(['3', 'fraction', '4', 'right'])
    f = press(f, 'del', 'x')
    expect(placeOf(f)).toBe('bottom of the fraction')
    expect(textOf(press(press(press(f, 'del', 'x'), 'del', 'x'), '4', 'x'))).toBe('34')
    expect(press(tap(['3', 'x', 'fraction', '4']), 'clear', 'x')).toEqual(EMPTY)
  })
  it('moves left and right through every part, and between top and bottom', () => {
    const e = tap(['3', 'fraction', '4', 'right', 'x', 'power', '2', 'right'])
    let n = 0
    for (let l = e; JSON.stringify([l.path, l.at]) !== '[[],0]'; l = press(l, 'left', 'x')) if (++n > 20) throw new Error('left never got to the start')
    let r: Entry = { ...e, path: [], at: 0 }, m = 0
    for (; r.path.length || r.at !== r.row.length; r = press(r, 'right', 'x')) if (++m > 20) throw new Error('right never got to the end')
    expect([n, m]).toEqual([9, 9])
    expect(placeOf(press(tap(['3', 'fraction', '4']), 'up', 'x'))).toBe('top of the fraction')
    expect(placeOf(press(tap(['3', 'fraction', '4', 'up']), 'down', 'x'))).toBe('bottom of the fraction')
  })
  it('types a point, an equation of a line, and two parts with “or” between them', () => {
    expect(textOf(tap(['(', '3', ',', '−', '2', ')']))).toBe('(3, −2)')
    expect(textOf(tap(['(', '1', 'fraction', '2', 'right', ',', '4', ')']))).toBe('(1/2, 4)')
    expect(textOf(tap(['x', '<', '−', '2', 'or', 'x', '≥', '4']))).toBe('x < −2 or x ≥ 4')
    expect(textOf(tap(['−', '3', '<', 'x', '≤', '5']))).toBe('−3 < x ≤ 5')
    for (const k of [[], ['x', '<'], ['x', '<', '3', 'or']]) expect(tap([...k, 'or'])).toEqual(tap(k))
    expect(mathKey('o', 'x')).toBe('or')
  })
  it('says what is typed, with blanks for what is missing', () => {
    expect(spoken(tap(['x', 'power', '2']))).toBe('x²')
    expect(spoken(tap(['3', 'fraction']))).toBe('(3)/(blank)')
    expect(spoken(EMPTY)).toBe('')
  })
})

describe('a matrix, which starts as its empty boxes', () => {
  const start = startFor({ kind: 'math', form: 'matrix', text: '[1, 2, 3; 4, 5, 6]', letters: 'x' }), go = (keys: readonly MathKey[], from = start) => keys.reduce((e, k) => press(e, k, 'x'), from)
  it('goes from box to box, and stays in the last', () => {
    expect([placeOf(start), complete(start), spoken(start)]).toEqual(['row 1, column 1', false, '[blank, blank, blank; blank, blank, blank]'])
    const full = go(['1', 'right', '−', '2', 'right', '3', 'fraction', '4', 'right', 'right', '5', 'right', '6', 'right', '7', 'right', 'right', 'right'])
    expect([textOf(full), complete(full), placeOf(full)]).toEqual(['[1, −2, 3/4; 5, 6, 7]', true, 'row 2, column 3'])
    expect(render(full)).toContain('mtable')
    expect(placeOf(go(['up'], full))).toBe('row 1, column 3')
    expect(placeOf(go(['home', 'left', 'del'], full))).toBe('row 1, column 1')
    expect(textOf(go([',', '1'], full))).toBe('[1, −2, 3/4; 5, 6, 71]')
  })
  it('keeps its boxes when it’s cleared, and deletes back through them', () => {
    const e = go(['1', 'right', '2', 'right', '3'])
    expect(go(['clear'], e)).toEqual(start)
    expect(go(Array.from({ length: 9 }, () => 'del'), e)).toEqual(start)
  })
  it('is what only a matrix starts as', () => { expect(startFor({ kind: 'math', form: 'complex', text: '3 + i', letters: 'i' })).toBe(EMPTY); expect(startFor(null)).toBe(EMPTY) })
})

describe('any keys at all', () => {
  const KEYS: MathKey[] = ['0', '1', '7', '.', '+', '−', '±', '×', '=', '<', '>', '≤', '(', ')', ',', 'or', 'π', 'x', 'y', 'power', 'fraction', 'root', 'left', 'right', 'up', 'down', 'out', 'del', 'home', 'end']
  it('never break the entry: it always draws, reads the same once finished, and deletes to nothing', { timeout: 60_000 }, () => {
    let finished = 0
    for (let s = 0; s < 3000; s++) {
      const r = rng(`keys${s}`)
      let e = EMPTY
      for (let i = r.int(1, 40); i > 0; i--) e = press(e, r.pick(KEYS), 'xy')
      if (s % 5 === 0) render(e)
      const t = textOf(e)
      if (complete(e)) { finished++; expect(textOf({ ...e, path: [], at: 0 })).toBe(t); expect(write(parse(t)), t).toBe(t) }
      let n = 0
      for (e = press(e, 'end', 'xy'); e.row.length; e = press(e, 'del', 'xy')) if (++n > 400) throw new Error(`can't be cleared: ${t}`)
    }
    expect(finished).toBeGreaterThan(300)
  })
  it('stop growing at a length no answer needs', () => {
    let e = EMPTY
    for (let i = 0; i < 500; i++) e = press(e, i % 2 ? '+' : 'x', 'x')
    expect(e.row.length).toBeLessThanOrEqual(MAX_NODES)
  })
})
