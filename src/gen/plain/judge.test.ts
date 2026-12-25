// What's right, what's a miss, and what's only asked for again: a sensible
// answer in another form is never counted.

import { describe, expect, it } from 'vitest'
import { judge, sameAs } from './judge.ts'
import { count, dollars, type Num } from './kit.ts'
import { numText, promptText, respText, type Problem } from './problem.ts'

const base: Problem = { skill: 'mo.x', kind: 'number', seed: 1, maker: 'x', scene: {}, ask: 'How many?', options: [], places: [], words: [], num: null, slips: [], why: 'So.' }
const n = (num: Num, more: Partial<Problem> = {}): Problem => ({ ...base, num, ...more })
const w = (words: string[], ask: string, slips: Problem['slips'] = []): Problem => ({ ...base, kind: 'word', words, ask, slips })
const say = (p: Problem, typed: string) => { const v = judge(p, { typed, picks: [] }); return v.v === 'right' ? 'right' : `${v.v}${v.say.length ? `: ${v.say.join(' ')}` : ''}` }
const every = (p: Problem, typed: string[], v: string) => { for (const t of typed) expect(say(p, t).split(':')[0], t).toBe(v) }

describe('a number', () => {
  it('is right with its sign, its commas, its own unit, or a k', () => {
    every(n(dollars(1200)), ['1200', '$1,200', '1200.00', '$ 1200', '1.2k', '$1.2k', '1.2 K', '1.2 thousand', '1200 dollars', '1200$', '1200.'], 'right')
    every(n(dollars(3_000_000)), ['3m', '3 million', '3,000k', '$3 million dollars'], 'right')
    every(n(dollars(-32)), ['-32', '−$32', '$-32', '–32'], 'right')
    every(n(count(60, 'KB')), ['60', '60 KB', '60kb', '60 kilobytes'], 'right')
    every(n(count(5, 'minutes')), ['5', '5 min', '5m', '5 minutes'], 'right')
    every(n(count(28, 'sales')), ['28', '28 sales', '28.0'], 'right')
    every(n(count(7.65, '%', 2)), ['7.65', '7.65%', '7.65 percent'], 'right')
  })
  it('in any other unit is asked for again', () => {
    every(n(count(60, 'KB')), ['60 MB', '60k', '60 bytes', '$60', '60%', '60 KB each'], 'form')
    every(n(count(200, 'seconds')), ['200 ms', '200 minutes', '200m'], 'form')
    every(n(count(2, 'hours')), ['2m', '2 hours 30 minutes', '2 days'], 'form')
    every(n(dollars(5)), ['5%', '5 hours', '5 cents', 'about 5', 'five', '5 or 6', '~5', '1/2'], 'form')
    expect(say(n(count(60, 'KB')), '60 MB')).toBe('form: Type just the number, in KB.'); expect(say(n(count(6, 'sales')), '6 shirts')).toBe('form: Type just the number.')
  })
  it('that’s whole has to be hit, unless the question leaves room', () => {
    const p = n(count(28, 'sales'), { slips: [[27, 'One short.']] })
    expect(say(p, '27.54')).toBe('form: This one comes out as a whole number.'); expect(say(p, '27')).toBe('miss: One short.'); every(p, ['28.4', '27.9'], 'form'); every(p, ['29', '26.2'], 'miss')
    for (const ask of ['About how many?', 'Roughly how many?', 'Go to the nearest dollar.']) expect(say(n(count(28, 'sales'), { ask }), '27.54')).toBe('right')
    expect(say(n(dollars(454)), '454.40').split(':')[0]).toBe('miss')
  })
  it('that’s rounded, a cent off, or a share of one, is asked for again; a slip and a wrong one count', () => {
    const p = n(dollars(195.04, 2), { slips: [[190, 'Compound it.']] })
    expect(say(p, '195')).toBe('form: That’s rounded. Go to the cent.'); expect(say(p, '195.05')).toBe('form: That’s off by a cent. Round once, at the end.'); expect(say(p, '190')).toBe('miss: Compound it.'); expect(say(p, '215')).toBe('miss')
    expect(say(n(dollars(1234)), '1.2k')).toBe('form: That’s rounded. Type all of it.'); expect(say(n(dollars(1234)), '1.4k')).toBe('miss')
    expect(say(n(count(12, '%')), '0.12')).toMatch(/^form: .*as a percent/); expect(say(n(count(20.4, 'cents', 1)), '0.204')).toMatch(/^form: .*in cents/)
  })
  it('of one says one', () => { expect(numText(count(1, 'hours'))).toBe('1 hour'); expect(numText(count(1, 'ms'))).toBe('1 ms'); expect(numText(count(1, 'KB'))).toBe('1 KB'); expect(numText(count(2, 'hours'))).toBe('2 hours') })
})

describe('a code', () => {
  it('is read letter by letter, however it’s spaced or marked, and never as a number', () => {
    const hex = w(['5F'], 'Write `0101 1111` in hex.', [['F5', 'Left to right.']])
    every(hex, ['5F', '5f', '0x5F', '#5f', '05F', '5 F'], 'right'); every(hex, ['5E', '5', 'F5', '95'], 'miss'); every(hex, ['5Fh', '5F hex'], 'form')
    const bits = w(['1101'], 'Write 13 in binary.')
    every(bits, ['1101', '0b1101', '1 1 0 1', '1-1-0-1', '1101.', '0000 1101'], 'right'); every(bits, ['1011', '13'], 'miss')
    every(w(['B1'], 'Write 177 in hex.'), ['B1', '0B1'], 'right')
  })
  it('of so many digits needs them all', () => {
    const four = w(['0011'], 'What does it give? Type four digits.')
    expect(say(four, '11')).toBe('form: Type all four of them, zeros in front too.'); every(four, ['0011', '00 11'], 'right'); every(four, ['0110', '1'], 'miss')
    every(w(['0011'], 'Write 3 in binary.'), ['11'], 'right')
  })
  it('of runs forgives spaces and commas, not another count', () => {
    const p = w(['5W5B6W'], 'Shorten it, like 3A2B.'), out = w(['HHOOOOZZ'], 'Type what it was before.')
    every(p, ['5W5B6W', '5w 5b 6w', '5W, 5B, 6W'], 'right'); every(p, ['6W5B6W', '5W5B6B'], 'miss'); expect(say(p, 'W5B5W6')).toBe('form: Put each count before its letter.')
    expect(say(w(['3A1B'], 'Shorten it.'), '3AB')).toMatch(/^form/)
    every(out, ['HH OOOO ZZ', 'hhoooozz'], 'right'); every(out, ['HHOOOOZ', 'HHOOOZZ'], 'miss')
    every(w(['CAB'], 'What word do these bytes spell?'), ['CAT', 'CAR'], 'miss')
  })
  it('is apart from a word, which gets one look at its spelling', () => {
    const p = w(['circular'], 'What shape is that?')
    every(p, ['circular', 'Circular.', 'a circular'], 'right'); expect(say(p, 'circulr')).toBe('slip: Check the spelling.'); every(p, ['line'], 'miss')
    expect(say(w(['2021'], 'Which year?'), 'in 2021')).toBe('form: Type just the number.')
  })
})

it('the same answer is known however it’s typed, and another one never is', () => {
  const p = n(dollars(1200)), kb = n(count(60, 'KB')), hex = w(['5F'], 'In hex?'), four = w(['0011'], 'Type four digits.')
  for (const [q, a, b] of [[p, '1200', '$1,200.00'], [p, '1.2k', '1.2K'], [kb, '60', '60 kb'], [hex, '5e', '0x5E'], [four, '0011', '00 11']] as const) expect(sameAs(q, a), `${a} ${b}`).toBe(sameAs(q, b))
  for (const [q, a, b] of [[hex, '5E', '5F'], [kb, '60 MB', '60'], [four, '11', '0011'], [p, '1.2k', '1234'], [p, '12', '1.2']] as const) expect(sameAs(q, a), `${a} ${b}`).not.toBe(sameAs(q, b))
})

it('the log has the whole question, and how sure only when it was checked', () => {
  const p = n(dollars(5), { ask: 'What’s the net pay?', scene: { text: ['One check.'], rows: [['Gross', '$9.00'], ['Off', '$4.00']], code: ['LOAD 5'] } })
  expect(promptText(p)).toBe('One check. / Gross: $9.00 / Off: $4.00 / LOAD 5 / What’s the net pay?')
  const long = promptText({ ...p, scene: { text: ['word '.repeat(200)] } }); expect(long.length).toBeLessThanOrEqual(400); expect(long).toMatch(/… \/ What’s the net pay\?$/)
  const sure: Problem = { ...base, kind: 'sure', options: [{ text: 'True', right: true }, { text: 'False', right: false }] }
  expect(respText(sure, { typed: '', picks: [0], sure: 70 }, true)).toBe('True, 70%'); expect(respText(sure, { typed: '', picks: [0], sure: 70 }, false)).toBe('True'); expect(respText(sure, { typed: '', picks: [] }, false)).toBe('')
})
