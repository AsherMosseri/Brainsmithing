// What the checker makes of typed answers: the form asked for, the expected
// answer, then every way of typing it, by verdict. Inputs are in the notation
// the pad writes, along with the ASCII a keyboard gives.

import { describe, expect, it } from 'vitest'
import { FIX_NOTES, judge, type Verdict } from './judge.ts'
import type { MathForm } from './types.ts'

type Case = [form: MathForm, expected: string, typed: Partial<Record<Verdict, string[]>>, letters?: string]

const CASES: Case[] = [
  // ---------- multiplied out, like terms together ----------
  ['simplest', '8x + 3', {
    right: ['8x + 3', '8x+3', '3 + 8x', '8·x + 3', '(8x + 3)', '8x + (3)', 'x·8 + 3', '−(−8x) + 3'],
    combine: ['5x + 3x + 3', '8x + 1 + 2', '3 + 8x + 0x'],
    expand: ['8(x + 3/8)', '2(4x + 1) + 1'],
    wrong: ['11x', '8x − 3', '8x', '8x + 3x', '8y + 3', '3x + 8', '8x^2 + 3', '', '8x +', '8x + 3)'],
  }],
  ['simplest', '−5x − 7', { right: ['−5x − 7', '-5x-7', '−7 − 5x'], expand: ['−(5x + 7)'], wrong: ['−5x + 7', '5x − 7', '5x + 7'] }],
  ['simplest', '2x^2 − 3x', {
    right: ['2x^2 − 3x', '2x² − 3x', '−3x + 2x^2'], expand: ['x(2x − 3)'], combine: ['2x·x − 3x', 'x^2 + x^2 − 3x', '2xx − 3x'], wrong: ['2x − 3x', '−x', '−x^3', '2x^2 + 3x', '(2x)^2 − 3x'],
  }],
  ['simplest', '(1/2)x + 3', {
    right: ['(1/2)x + 3', 'x/2 + 3', '0.5x + 3', '3 + x/2', '(x)/(2) + 3'], 'reduce-math': ['(2/4)x + 3', '(1/2)x + 6/2', '(3x)/6 + 3'], expand: ['(x + 6)/2'], wrong: ['x + 3/2', '1/(2x) + 3', '2x + 3'],
  }],
  ['simplest', '0', { right: ['0'], combine: ['x − x'], wrong: ['1', 'x'] }],
  ['simplest', '12', { right: ['12', '(12)'], combine: ['10 + 2'], evaluate: ['3·4'], wrong: ['11', '12x'] }],
  ['simplest', '6xy − 2y', { right: ['6xy − 2y', '6yx − 2y', '−2y + 6xy'], expand: ['2y(3x − 1)'], evaluate: ['2·3xy − 2y'], wrong: ['4xy', '6xy + 2y', '6x − 2y'] }],
  ['simplest', 'x^2 + 6x + 9', { right: ['x^2 + 6x + 9', '9 + x^2 + 6x'], expand: ['(x + 3)^2', '(x + 3)(x + 3)', 'x(x + 6) + 9'], combine: ['x^2 + 3x + 3x + 9'], wrong: ['x^2 + 9', 'x^2 + 3x + 9', 'x + 6x + 9'] }],
  ['simplest', '4x^2 − 25', { right: ['4x^2 − 25', '−25 + 4x²'], expand: ['(2x − 5)(2x + 5)', '(2x)^2 − 25'], evaluate: ['4x^2 − 5^2'], combine: ['4x^2 + 10x − 10x − 25'], wrong: ['2x^2 − 25', '4x^2 + 25', '4x^2 − 20x − 25'] }],

  // ---------- highest power first ----------
  ['standard', '−2x^3 + x + 5', { right: ['−2x^3 + x + 5', '-2x³+x+5'], order: ['5 + x − 2x^3', 'x − 2x^3 + 5', '−2x^3 + 5 + x'], combine: ['−2x^3 + x + 4 + 1'], wrong: ['2x^3 + x + 5', '−2x^3 + 5'] }],

  // ---------- factored ----------
  ['factored', '3(2x + 3)', {
    right: ['3(2x + 3)', '(2x + 3)·3', '3(3 + 2x)', '3·(2x + 3)', '−3(−2x − 3)', '(3)(2x + 3)'], factor: ['6x + 9'], 'whole-factors': ['6(x + 3/2)'], wrong: ['3(2x + 9)', '3(2x − 3)', '3(6x + 9)', '3·2x + 3'],
  }],
  ['factored', '6(2x + 3)', { right: ['6(2x + 3)'], 'factor-more': ['2(6x + 9)', '3(4x + 6)'], factor: ['12x + 18'], evaluate: ['2·3(2x + 3)'], wrong: ['6(2x + 18)', '6(x + 3)'] }],
  ['factored', '3x(2x + 3)', { right: ['3x(2x + 3)', 'x·3(2x + 3)', '3(2x + 3)x'], 'factor-more': ['3(2x^2 + 3x)', 'x(6x + 9)'], factor: ['6x^2 + 9x'], wrong: ['3x(2x + 9)', '3x(2x + 3x)'] }],
  ['factored', '(x + 2)(x + 3)', {
    right: ['(x + 2)(x + 3)', '(x+3)(x+2)', '(3 + x)(2 + x)', '(−x − 2)(−x − 3)', '(x + 2)·(x + 3)'], factor: ['x^2 + 5x + 6', 'x(x + 5) + 6'], 'factor-more': ['1(x^2 + 5x + 6)'], wrong: ['(x − 2)(x − 3)', '(x + 1)(x + 6)', '(x + 2)(x + 4)', '(x + 2) + (x + 3)'],
  }],
  ['factored', '(x − 7)(x + 7)', { right: ['(x − 7)(x + 7)', '(x+7)(x-7)', '−(7 − x)(7 + x)'], factor: ['x^2 − 49', 'x^2 − 7^2'], wrong: ['(x − 7)^2', '(x − 7)(x − 7)', '(x^2 − 7)'] }],
  ['factored', '(x + 5)^2', { right: ['(x + 5)^2', '(x + 5)(x + 5)', '(5 + x)²'], factor: ['x^2 + 10x + 25'], wrong: ['(x − 5)^2', 'x^2 + 25', '(x + 5)'] }],
  ['factored', '2(x − 5)(x + 5)', { right: ['2(x − 5)(x + 5)', '(x − 5)·2(x + 5)'], 'factor-more': ['2(x^2 − 25)', '(2x − 10)(x + 5)', '(x − 5)(2x + 10)'], factor: ['2x^2 − 50'], wrong: ['2(x − 5)^2', '(x − 5)(x + 5)', '2(x − 25)(x + 1)'] }],
  ['factored', '(x − 2)(x + 2)(x^2 + 4)', { right: ['(x − 2)(x + 2)(x^2 + 4)', '(x^2 + 4)(x + 2)(x − 2)'], 'factor-more': ['(x^2 − 4)(x^2 + 4)'], factor: ['x^4 − 16'], wrong: ['(x − 2)^2(x + 2)^2', '(x^2 + 4)(x^2 + 4)'] }],
  ['factored', '(2x − 3y)^2', { right: ['(2x − 3y)^2', '(3y − 2x)^2', '(2x − 3y)(2x − 3y)'], factor: ['4x^2 − 12xy + 9y^2'], wrong: ['(2x + 3y)^2', '(4x − 9y)^2', '(2x − 3y)(2x + 3y)'] }, 'xy'],
  ['gcf', '4x^2(2x + 3)', { right: ['4x^2(2x + 3)', '4x·x(2x + 3)', '4(2x + 3)x^2'], 'factor-more': ['4x(2x^2 + 3x)', '2x^2(4x + 6)', 'x^2(8x + 12)'], factor: ['8x^3 + 12x^2'], wrong: ['4x^2(2x + 12)', '4x^3(2x + 3)'] }],
  ['gcf', '2(x^2 − 9)', { right: ['2(x^2 − 9)', '2(x − 3)(x + 3)'], factor: ['2x^2 − 18'], wrong: ['2(x^2 − 18)', '2(x − 9)'] }],

  // ---------- one term, positive exponents ----------
  ['power', 'x^8', { right: ['x^8', '(x^8)', '1x^8'], combine: ['x^3·x^5', 'x^3x^5', 'x^10/x^2'], expand: ['(x^4)^2'], positive: ['1/x^(−8)'], wrong: ['x^15', '8x', '2x^8', 'x8'] }],
  ['power', '8x^9', { right: ['8x^9', 'x^9·8'], evaluate: ['2^3x^9', '2·4x^9'], expand: ['(2x^3)^3'], wrong: ['6x^9', '2x^9', '8x^6', '8x^27'] }],
  ['power', '3/x^4', { right: ['3/x^4', '(3)/(x^4)', '3·1/x^4', '3(1/x^4)'], positive: ['3x^(−4)', '3x^-4'], wrong: ['1/(3x^4)', '−3x^4', '3x^4', 'x^4/3'] }],
  ['power', 'y^3/(2x^2)', { right: ['y^3/(2x^2)', '(y^3)/(2x^2)', '(1/2)(y^3/x^2)'], 'reduce-math': ['(4y^3)/(8x^2)'], positive: ['(y^3x^(−2))/2', '(1/2)x^(−2)y^3'], combine: ['(y^4)/(2x^2y)'], wrong: ['(2y^3)/x^2', 'x^2/(2y^3)'] }, 'xy'],
  ['power', '9/4', { right: ['9/4', '(9)/(4)', '2.25'], improper: ['2 1/4'], evaluate: ['(3/2)^2', '3^2/2^2'], 'reduce-math': ['18/8'], wrong: ['4/9', '−9/4', '9·4'] }],
  ['power', 'x^(5/6)', { right: ['x^(5/6)'], 'reduce-math': ['x^(10/12)'], combine: ['x^(1/2)x^(1/3)', 'x^(1/2 + 1/3)'], 'as-exponent': ['6th root of (x^5)'], wrong: ['x^(1/6)', 'x^5/6', 'x^(6/5)'] }],

  // ---------- exponents in place of roots ----------
  ['exponent', 'x^(3/4)', { right: ['x^(3/4)', 'x^0.75'], 'as-exponent': ['4th root of (x^3)', '√(x√x)'], 'reduce-math': ['x^(6/8)'], wrong: ['x^(4/3)', 'x^3/4', '3x/4'] }],
  ['exponent', 'x^(−3/2)', { right: ['x^(−3/2)', '1/x^(3/2)', 'x^((−3)/2)'], 'as-exponent': ['1/√(x^3)'], wrong: ['x^(3/2)', '−x^(3/2)', 'x^(−2/3)'] }],
  ['base', '2^7', { right: ['2^7', '(2^7)'], 'as-power': ['128'], 'one-power': ['2^3·2^4', '2^3 × 2^4', '(2^3)·16'], wrong: ['2^12', '4^7', '7^2', '14'] }],

  // ---------- square roots ----------
  ['radical', '6√2', { right: ['6√2', '√2·6', '6√(2)', '(6)√2'], radical: ['√72', '2√18', '3√8', '6·√2·√1'], combine: ['3√2 + 3√2', '√6√3 + 3√2'], evaluate: ['2·3√2', '6√(1·2)'], wrong: ['2√6', '√12', '36√2', '8.485', '6√3', '6 + √2'] }],
  ['radical', '5x√(2x)', { right: ['5x√(2x)', '5√(2x)x', 'x·5√(2x)'], radical: ['√(50x^3)', '5√(2x^3)', 'x√(50x)'], combine: ['5x√2√x'], wrong: ['5√(2x)', '25x√(2x)', '5x√2'] }],
  ['radical', '5√3 + √2', { right: ['5√3 + √2', '√2 + 5√3', '1√2 + 5√3'], combine: ['2√3 + 3√3 + √2'], radical: ['√75 + √2'], wrong: ['5√5', '6√5', '5√3 − √2', '√77'] }],
  ['radical', '2√3', { right: ['2√3', '2(√3)'], combine: ['√3 + √3'], rationalize: ['6/√3', '6·(1/√3)'], 'reduce-math': ['(6√3)/3', '(4√3)/2'], wrong: ['3√2', '√3/2', '6√3'] }],
  ['radical', '√3/2', { right: ['√3/2', '(√3)/(2)', '(1/2)√3'], rationalize: ['√(3/4)', '3/(2√3)'], 'reduce-math': ['(2√3)/4'], wrong: ['√(3/2)', '2√3', '√6/2'] }],
  ['radical', '3 + √5', { right: ['3 + √5', '√5 + 3', '(3 + √5)'], rationalize: ['4/(3 − √5)'], 'reduce-math': ['(6 + 2√5)/2', '(3 + √5)/1'], wrong: ['3 − √5', '3√5', '√8', '8'] }],
  ['radical', '−7 + 2√3', { right: ['−7 + 2√3', '2√3 − 7'], combine: ['−8 + 1 + 2√3'], radical: ['−7 + √12'], wrong: ['7 + 2√3', '−5√3'] }],

  // ---------- scientific notation ----------
  ['scientific', '4.5 × 10^4', { right: ['4.5 × 10^4', '4.5·10^4', '4.5*10^4', '4.50 × 10^4', '4.5 × 10^(4)'], scientific: ['45 × 10^3', '45000', '45,000', '0.45 × 10^5', '10^4 × 4.5', '4.5 × 10000', '(9/2) × 10^4'], wrong: ['4.5 × 10^3', '4.5 × 10^(−4)', '4.5 × 4^10', '4.5^4'] }],
  ['scientific', '3.2 × 10^(−4)', { right: ['3.2 × 10^(−4)', '3.2 × 10^-4'], scientific: ['0.00032', '32 × 10^(−5)', '3.2/10^4'], wrong: ['3.2 × 10^4', '−3.2 × 10^4', '3.2 × 10^(−3)'] }],

  // ---------- vertex form ----------
  ['vertex', '(x + 3)^2 − 7', { right: ['(x + 3)^2 − 7', '−7 + (x + 3)^2', '(3 + x)² − 7', 'y = (x + 3)^2 − 7'], vertex: ['x^2 + 6x + 2', '(x + 3)(x + 3) − 7', '(x + 3)^2 − 9 + 2', '(−x − 3)^2 − 7'], wrong: ['(x − 3)^2 − 7', '(x + 3)^2 + 2', '(x + 3)^2 + 7'] }],
  ['vertex', '2(x − 1)^2 + 5', { right: ['2(x − 1)^2 + 5', '(x − 1)^2·2 + 5'], vertex: ['2x^2 − 4x + 7', '2((x − 1)^2 + 5/2)'], wrong: ['2(x − 1)^2 + 7', '(2x − 2)^2 + 5'] }],

  // ---------- a letter in terms of others ----------
  ['formula', '(P − 2w)/2', { right: ['(P − 2w)/2', 'P/2 − w', '(1/2)P − w', '(P − 2w)·(1/2)', 'h = P/2 − w', '−w + P/2', '(P − 2w) ÷ 2'], wrong: ['P − 2w/2', 'P − w', '(P + 2w)/2', 'P/2 + w', '2P − w'] }, 'Pw'],
  ['formula', '(2A)/h', { right: ['(2A)/h', '2A/h', '2(A/h)', 'A/(h/2)', 'A ÷ ((1/2)h)'], wrong: ['A/(2h)', '2Ah', 'h/(2A)'] }, 'Ah'],

  // ---------- inequalities ----------
  ['inequality', 'x > 3', { right: ['x > 3', '3 < x', 'x>3', '(x) > 3'], isolate: ['2x > 6', 'x − 3 > 0', '−x < −3'], inequality: ['3', 'x', '4'], 'reduce-math': ['x > 6/2'], wrong: ['x < 3', 'x ≥ 3', '3 > x', 'x > −3', 'x = 3', 'y > 3', 'x >'] }],
  ['inequality', 'x ≤ −5/2', { right: ['x ≤ −5/2', 'x <= -5/2', '−5/2 ≥ x', 'x ≤ −2.5', 'x ≤ (−5)/2'], improper: ['x ≤ −2 1/2'], 'reduce-math': ['x ≤ −10/4'], isolate: ['2x ≤ −5'], wrong: ['x ≥ −5/2', 'x < −5/2', 'x ≤ 5/2'] }],

  // ---------- solutions ----------
  ['solutions', '−2, 5', { right: ['−2, 5', '5, −2', 'x = 5, x = −2', 'x = −2 or x = 5', '5, −2, 5', 'x = -2 or 5'], 'reduce-math': ['−4/2, 5'], evaluate: ['−2, 2·2.5'], combine: ['−2, 3 + 2'], wrong: ['−2', '5', '2, 5', '2, −5', '−2, 5, 0', 'no solution', '−2 5', 'x > 5', 'x = −2, y = 5', ''] }],
  ['solutions', '−4', { right: ['−4', 'x = −4', '−4, −4'], wrong: ['4', '−4, 4', 'no solution'] }],
  ['solutions', '−3/2, 1/3', { right: ['−3/2, 1/3', '1/3, −1.5'], improper: ['−1 1/2, 1/3'], 'reduce-math': ['−3/2, 2/6'], wrong: ['3/2, 1/3', '−3/2, 0.33'] }],
  ['solutions', '−2√5, 2√5', { right: ['−2√5, 2√5', '±2√5', '2√5, −2√5', 'x = ±2√5'], radical: ['±√20', '√20, −√20'], wrong: ['2√5', '±√5', '±4.47', '±5√2', '±20'] }],
  ['solutions', '3 − √7, 3 + √7', { right: ['3 ± √7', '3 + √7, 3 − √7', 'x = 3 ± √7'], 'reduce-math': ['(6 ± 2√7)/2'], radical: ['(6 ± √28)/2'], wrong: ['−3 ± √7', '3 + √7', '3 ± 7', '±√7'] }],
  ['solutions', '(−3 − √5)/2, (−3 + √5)/2', { right: ['(−3 ± √5)/2', '−3/2 ± √5/2', '(−3 + √5)/2, (−3 − √5)/2'], 'reduce-math': ['(−6 ± 2√5)/4'], wrong: ['−3 ± √5/2', '(3 ± √5)/2', '(−3 + √5)/2'] }],
  ['solutions', 'no solution', { right: ['no solution'], wrong: ['0', 'all real numbers', '5', '±5'] }],
  ['solution', 'all real numbers', { right: ['all real numbers'], wrong: ['no solution', '0', 'x = x'] }],
  ['solution', '3', { right: ['3', 'x = 3'], 'reduce-math': ['6/2'], wrong: ['no solution', 'all real numbers', '−3', '3, 4', 'x'] }],
]

describe('judging typed algebra', () => {
  const rows = CASES.flatMap(([form, expected, typed, letters]) =>
    Object.entries(typed).flatMap(([verdict, inputs]) => inputs.map((input) => ({ form, expected, verdict, input, letters: letters ?? 'x' }))))
  it('has a corpus worth the name', () => { expect(rows.length).toBeGreaterThanOrEqual(300) })
  for (const [form, expected, , letters] of CASES) {
    it(`${form}: ${expected}`, () => {
      const got = rows.filter((r) => r.form === form && r.expected === expected)
      expect(got.map((r) => [r.input, judge({ kind: 'math', text: expected, form, letters: letters ?? 'x' }, r.input)])).toEqual(got.map((r) => [r.input, r.verdict]))
    })
  }
  it('has a plain sentence for everything it asks to be fixed', () => {
    for (const note of Object.values(FIX_NOTES)) { expect(note).toMatch(/^[A-Z].*\.$/); expect(note).not.toMatch(/!|—|\byou|bracket/i) }
  })
})
