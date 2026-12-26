// What the checker makes of typed answers: the form asked for, the expected
// answer, then every way of typing it, by verdict. Inputs are in the notation
// the pad writes, along with the ASCII a keyboard gives.

import { describe, expect, it } from 'vitest'
import { parse, tex, tryParse, write } from './expr.ts'
import { FIX_NOTES, judge, type Verdict } from './judge.ts'
import { equal } from './norm.ts'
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

  // ---------- one polynomial over another ----------
  ['rational', '(x + 2)/(x − 5)', {
    right: ['(x + 2)/(x − 5)', '(x+2)/(x-5)', '(−x − 2)/(5 − x)', '−(x + 2)/(5 − x)', '(2 + x)/(−5 + x)', '(x + 2)(1/(x − 5))', 'y = (x + 2)/(x − 5)', '(x + 2) ÷ (x − 5)'],
    'reduce-math': ['(x^2 + 5x + 6)/(x^2 − 2x − 15)', '((x + 2)(x + 3))/((x − 5)(x + 3))', '(2x + 4)/(2x − 10)', '(2(x + 2))/(2(x − 5))'],
    'one-fraction': ['1 + 7/(x − 5)', 'x/(x − 5) + 2/(x − 5)', '(0.5x + 1)/(0.5x − 2.5)', '(1/2)((2x + 4)/(x − 5))'], combine: ['(x + 1 + 1)/(x − 5)', '(x + 2)/(x − 2 − 3)'],
    wrong: ['(x − 5)/(x + 2)', '(x + 2)/(x + 5)', '−2/5', 'x + 2/(x − 5)', '(x + 2)(x − 5)', '(2x + 2)/(x − 5)'],
  }],
  ['rational', '3/((x + 1)(x − 2))', {
    right: ['3/((x + 1)(x − 2))', '3/(x^2 − x − 2)', '3/((x − 2)(x + 1))', '−3/((x + 1)(2 − x))', '3(1/(x^2 − x − 2))'],
    'reduce-math': ['(3x)/(x(x + 1)(x − 2))', '6/(2(x + 1)(x − 2))', '(3x + 3)/((x + 1)^2(x − 2))'], 'one-fraction': ['1/(x − 2) − 1/(x + 1)', '(3/(x + 1))/(x − 2)'], combine: ['3/(x^2 + x − 2x − 2)', '(4 − 1)/(x^2 − x − 2)'], evaluate: ['3^1/(x^2 − x − 2)'],
    wrong: ['1/((x + 1)(x − 2))', '3/(x^2 + x − 2)', '3(x + 1)(x − 2)'],
  }],
  ['rational', '(2x)/(3y^2)', { right: ['(2x)/(3y^2)', '2x/(3y^2)'], 'reduce-math': ['(4x)/(6y^2)', '(2x^2)/(3xy^2)', '(2xy)/(3y^3)'], 'one-fraction': ['(2/3)(x/y^2)'], combine: ['(2x)/(3y·y)'], positive: ['(2xy^(−2))/3'], wrong: ['(2x)/(3y)', '(3y^2)/(2x)', '(2y^2)/(3x)'] }, 'xy'],
  ['rational', 'x − 3', { right: ['x − 3', '−3 + x', '(x − 3)'], 'reduce-math': ['(x^2 − 9)/(x + 3)', '(x − 3)/1', '(2x − 6)/2'], combine: ['x − 1 − 2'], wrong: ['x + 3', '3 − x', '1/(x − 3)'] }],
  ['rational', '(x + 4)/2', { right: ['(x + 4)/2', '(4 + x)/2'], 'reduce-math': ['(2x + 8)/4', '(x^2 + 4x)/(2x)'], 'one-fraction': ['x/2 + 2', '(1/2)x + 2'], wrong: ['x + 2', '(x + 2)/2', '2/(x + 4)'] }],

  // ---------- a quotient, and what's left over the divisor ----------
  ['quotient', 'x^2 + 3x − 1 + 5/(x − 2)', {
    right: ['x^2 + 3x − 1 + 5/(x − 2)', 'x^2+3x-1+5/(x-2)', '5/(x − 2) + x^2 + 3x − 1', 'x^2 + 3x − 1 − 5/(2 − x)', '(x^2 + 3x − 1) + 5/(x − 2)', 'x^2 + 3x − 1 + (−5)/(2 − x)'],
    quotient: ['(x^3 + x^2 − 7x + 7)/(x − 2)', 'x^2 + (3x^2 − 7x + 7)/(x − 2)', 'x^2 + 3x − 1 + 2/(x − 2) + 3/(x − 2)'], combine: ['x^2 + 2x + x − 1 + 5/(x − 2)', 'x^2 + 3x − 1 + (4 + 1)/(x − 2)'], expand: ['x(x + 3) − 1 + 5/(x − 2)'],
    wrong: ['x^2 + 3x − 1', 'x^2 + 3x − 1 + 5', 'x^2 + 3x − 1 − 5/(x − 2)', 'x^2 + 3x − 1 + 5/(x + 2)', 'x^2 + 3x + 4/(x − 2)'],
  }],
  ['quotient', '2x − 5', { right: ['2x − 5', '−5 + 2x'], quotient: ['(2x^2 + x − 15)/(x + 3)'], combine: ['x + x − 5'], wrong: ['2x + 5', '2x − 5 + 1/(x + 3)'] }],
  ['quotient', 'x + 2 + (3x − 1)/(x^2 + 1)', { right: ['x + 2 + (3x − 1)/(x^2 + 1)', 'x + 2 − (1 − 3x)/(x^2 + 1)'], quotient: ['x + 2 + (3x)/(x^2 + 1) − 1/(x^2 + 1)'], wrong: ['x + 2 + (3x + 1)/(x^2 + 1)', 'x + 2'] }],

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
  // ---------- an expression for something in words: any way of writing it ----------
  ['any', '2(n + 4)', { right: ['2(n + 4)', '2n + 8', '8 + 2n', 'n + 4 + n + 4', '(n + 4)·2'], wrong: ['2n + 4', '2 + n + 4', '2(x + 4)', 'n + 8', ''] }, 'n'],
  ['any', '15 − 2t', { right: ['15 − 2t', '−2t + 15', '15 − t·2'], wrong: ['2t − 15', '15 + 2t', '13t', '15 − t'] }, 't'],

  // ---------- lists of numbers ----------
  ['set', '−2, 0, 3', { right: ['−2, 0, 3', '3, 0, −2', '0, 3, −2, 3'], evaluate: ['−2, 0, 1.5·2'], wrong: ['−2, 3', '−2, 0, 3, 4', '2, 0, 3', '0', '−2 0 3'] }],

  // ---------- points ----------
  ['pair', '(3, −2)', {
    right: ['(3, −2)', '(3,-2)', '( 3 , −2 )', 'x = 3, y = −2', 'y = −2, x = 3', '((3), −2)'],
    point: ['3', '−2', '3, −2', '(3 −2)', 'x = 3', 'y = 7', '5', '−2, 3'],
    evaluate: ['(1.5·2, −2)'], 'reduce-math': ['(6/2, −2)'], combine: ['(1 + 2, −2)'],
    wrong: ['(−2, 3)', '(3, 2)', '(−3, −2)', '(3, 0)', '(3, −2, 0)', '(x, y)', 'x = −2, y = 3', '(3, −2), (0, 1)', 'no solution', 'x > 3', '', '(3, '],
  }, 'xy'],
  ['pair', '(1/2, −3/4)', { right: ['(1/2, −3/4)', '(0.5, −0.75)', '(1/2, −0.75)'], 'reduce-math': ['(2/4, −3/4)', '(1/2, −6/8)'], wrong: ['(−1/2, 3/4)', '(1/2, 3/4)', '(2, −3/4)'] }, 'xy'],
  ['pair', '(−3/2, 1)', { right: ['(−3/2, 1)', '(−1.5, 1)', '(-1.5, 1)', '(−1.50, 1)', '(-3/2, 1)'], 'reduce-math': ['(−6/4, 1)'], wrong: ['(1.5, 1)', '(−2/3, 1)', '(−1, 1)'] }, 'xy'],
  ['pair', '(2, −1, 4)', { right: ['(2, −1, 4)', 'x = 2, y = −1, z = 4', 'z = 4, x = 2, y = −1'], triple: ['2', '2, −1, 4', 'x = 2'], wrong: ['(2, −1)', '(4, −1, 2)', '(2, 1, 4)', '(2, −1, 4, 0)'] }, 'xyz'],
  ['system', '(0, 5)', { right: ['(0, 5)', 'x = 0, y = 5'], point: ['5', 'y = 5', '0'], wrong: ['(5, 0)', 'no solution', 'every point on the line'] }, 'xy'],
  ['system', 'no solution', { right: ['no solution'], point: ['0', '3'], wrong: ['(0, 0)', 'every point on the line', 'all real numbers'] }, 'xy'],
  ['system', 'every point on the line', { right: ['every point on the line'], wrong: ['no solution', '(0, 1)', 'undefined'] }, 'xy'],
  ['points', '(−1, 1), (2, 4)', { right: ['(−1, 1), (2, 4)', '(2, 4), (−1, 1)', '(2, 4), (−1, 1), (2, 4)'], point: ['−1, 2', '4', 'x = 2'], 'reduce-math': ['(−1, 1), (4/2, 4)'], wrong: ['(−1, 1)', '(2, 4)', '(1, −1), (4, 2)', '(−1, 1), (2, 4), (0, 0)', '(−1, 4), (2, 1)', 'no solution'] }, 'xy'],
  ['points', '(3, 9)', { right: ['(3, 9)', 'x = 3, y = 9'], wrong: ['(9, 3)', '(3, 9), (0, 0)'] }, 'xy'],

  // ---------- slopes ----------
  ['slope', '−2/3', { right: ['−2/3', 'm = −2/3', '(−2)/3', '2/(−3)'], 'reduce-math': ['−4/6'], wrong: ['2/3', '−3/2', '−0.67', 'undefined', '0', '−2'] }, 'm'],
  ['slope', '1/2', { right: ['1/2', '0.5'], wrong: ['2', '−1/2'] }, 'm'],
  ['slope', '0', { right: ['0'], evaluate: ['0·3'], wrong: ['undefined', '1'] }, 'm'],
  ['slope', 'undefined', { right: ['undefined', 'none', 'no slope'], wrong: ['0', '4/0', '4', 'no solution'] }, 'm'],

  // ---------- lines ----------
  ['slope-int', 'y = 2x + 3', {
    right: ['y = 2x + 3', 'y=3+2x', 'y = 2·x + 3', '2x + 3 = y', 'y = 3 + 2x', 'y = −(−2x) + 3'],
    equation: ['2x + 3', '3 + 2x'], combine: ['y = x + x + 3', 'y = 2x + 1 + 2'], 'reduce-math': ['y = (4/2)x + 3', 'y = 2x + 6/2'],
    'slope-int': ['y − 3 = 2x', '2x − y = −3', 'y − 5 = 2(x − 1)', '2y = 4x + 6', 'y = 2(x + 3/2)', '−y = −2x − 3'],
    wrong: ['y = 3x + 2', 'y = 2x − 3', 'y = −2x + 3', 'x = 2y + 3', 'y = 2x', '3x + 2', 'y > 2x + 3', '(2, 3)', 'y = 2x + 3 = 5', 'y = 2m + 3', 'y ='],
  }, 'xy'],
  ['slope-int', 'y = −(2/3)x + 4', { right: ['y = −(2/3)x + 4', 'y = (−2/3)x + 4', 'y = −(2x)/3 + 4', 'y = 4 − (2/3)x', 'y = 4 − (2x)/3'], 'reduce-math': ['y = −(4/6)x + 4'], 'slope-int': ['y = (−2x + 12)/3', '3y = −2x + 12', '2x + 3y = 12'], wrong: ['y = −(3/2)x + 4', 'y = (2/3)x + 4', 'y = −2/(3x) + 4', 'y = −0.67x + 4'] }, 'xy'],
  ['slope-int', 'y = −4', { right: ['y = −4', '−4 = y'], equation: ['−4'], wrong: ['x = −4', 'y = 4', 'y = −4x'] }, 'xy'],
  ['line', 'x = 3', { right: ['x = 3', '3 = x', 'x − 3 = 0', '2x = 6'], wrong: ['y = 3', '3', 'x = −3', 'x = 3y'] }, 'xy'],
  ['line', 'y = 2x + 3', { right: ['y = 2x + 3', 'y − 5 = 2(x − 1)', '2x − y = −3', '4x − 2y = −6'], equation: ['2x + 3'], combine: ['y = 2x + 1 + 2'], wrong: ['y = 2x', 'y = −2x + 3'] }, 'xy'],
  ['point-slope', 'y − 5 = 3(x − 2)', {
    right: ['y − 5 = 3(x − 2)', 'y-5=3(x-2)', '3(x − 2) = y − 5', 'y + 4 = 3(x + 1)', 'y − 2 = 3(x − 1)', 'y = 3(x − 1/3)', 'y − 5 = (x − 2)·3', '−5 + y = 3(−2 + x)'],
    'point-slope': ['y = 3x − 1', 'y − 5 = 3x − 6', '3x − y = 1', 'y + 1 = 3x', 'y − 3(x − 2) = 5'],
    wrong: ['y − 2 = 3(x − 5)', 'y + 5 = 3(x + 2)', 'y − 5 = −3(x − 2)', 'y − 5 = 3(x + 2)', '3(x − 2)', 'y − 5 = 3'],
  }, 'xy'],
  ['point-slope', 'y + 1 = −(2/3)(x − 4)', { right: ['y + 1 = −(2/3)(x − 4)', 'y + 1 = (−2/3)(x − 4)', 'y + 1 = −(2(x − 4))/3', 'y − 1 = −(2/3)(x − 1)'], 'reduce-math': ['y + 1 = −(4/6)(x − 4)'], 'point-slope': ['3(y + 1) = −2(x − 4)'], wrong: ['y − 1 = −(2/3)(x + 4)', 'y + 1 = (2/3)(x − 4)'] }, 'xy'],
  ['point-slope', 'y − 2 = −(x − 3)', { right: ['y − 2 = −(x − 3)', 'y − 2 = −1(x − 3)'], 'point-slope': ['y − 2 = −x + 3', 'y = −x + 5'], wrong: ['y − 2 = x − 3', 'y − 3 = −(x − 3)'] }, 'xy'],
  ['standard-line', '2x − 3y = 6', {
    right: ['2x − 3y = 6', '−2x + 3y = −6', '4x − 6y = 12', '6 = 2x − 3y', '−3y + 2x = 6'],
    'standard-line': ['y = (2/3)x − 2', 'x − (3/2)y = 3', '2x − 3y − 6 = 0', '2x = 3y + 6', '(2/3)x − y = 2'],
    combine: ['x + x − 3y = 6', '2x − 3y = 5 + 1'],
    wrong: ['2x + 3y = 6', '2x − 3y = −6', '3x − 2y = 6', '2x − 3y', '2x − 3y > 6'],
  }, 'xy'],
  // Any multiple, and either sign in front.
  ['standard-line', '3x − 2y = 6', { right: ['3x − 2y = 6', '−3x + 2y = −6', '6x − 4y = 12', '−6x + 4y = −12', '9x − 6y = 18'], wrong: ['−3x + 2y = 6', '3x + 2y = −6', '6x − 4y = 6'] }, 'xy'],

  // ---------- inequalities in x and y ----------
  ['region', 'y > 2x + 1', { right: ['y > 2x + 1', '2x + 1 < y', 'y > 1 + 2x', 'y − 2x > 1', '−2x + y > 1', '2x − y < −1', '2y > 4x + 2'], region: ['y = 2x + 1', '2x + 1', '(1, 2)'], wrong: ['y ≥ 2x + 1', 'y < 2x + 1', 'y > −2x + 1', 'y > x + 2', '2x − y > −1', 'x > 2y + 1'] }, 'xy'],
  ['region-y', 'y ≤ (3/2)x − 3', { right: ['y ≤ (3/2)x − 3', 'y <= −3 + (3x)/2', '(3/2)x − 3 ≥ y'], 'isolate-y': ['2y ≤ 3x − 6', '3x − 2y ≥ 6', 'y + 3 ≤ (3/2)x'], expand: ['y ≤ (3x − 6)/2'], 'reduce-math': ['y ≤ (6/4)x − 3'], region: ['y = (3/2)x − 3'], wrong: ['y ≥ (3/2)x − 3', 'y < (3/2)x − 3', 'y ≤ (3/2)x + 3', 'y ≤ −(3/2)x − 3'] }, 'xy'],
  ['region', 'x ≥ −2', { right: ['x ≥ −2', '−2 ≤ x', '−x ≤ 2'], wrong: ['y ≥ −2', 'x ≤ −2', 'x > −2'] }, 'xy'],

  // ---------- between two ends, or outside them ----------
  ['interval', '−3 < x ≤ 5', {
    right: ['−3 < x ≤ 5', '-3<x<=5', '5 ≥ x > −3'], isolate: ['−6 < 2x ≤ 10', '−2 < x + 1 ≤ 6'], 'reduce-math': ['−3 < x ≤ 10/2'],
    'one-line': ['x > −3, x ≤ 5', 'x > −3 or 5'], 'one-way': ['−3 < x ≥ 5', '−3 > x < 5'], inequality: ['5', '−3, 5', 'x'],
    wrong: ['−3 ≤ x ≤ 5', '−3 < x < 5', '3 < x ≤ 5', 'x ≤ 5', 'x > −3', 'x > −3 or x ≤ 5', '5 < x ≤ −3', '−3 < y ≤ 5', '−3 < 5', '−3 = x ≤ 5', 'x = 5'],
  }],
  ['interval', 'x < −2 or x ≥ 4', { right: ['x < −2 or x ≥ 4', 'x ≥ 4 or x < −2', '4 ≤ x or −2 > x'], isolate: ['2x < −4 or x ≥ 4'], 'one-line': ['x < −2, x ≥ 4', 'x < −2 or 4'], wrong: ['x < −2', 'x ≤ −2 or x > 4', '−2 < x ≤ 4', 'x > −2 or x ≤ 4', '4 ≤ x < −2', 'x < −2 or x ≥ 5'] }],
  ['interval', 'x ≥ −1', { right: ['x ≥ −1', '−1 ≤ x', 'x ≥ −1 or x > 3'], wrong: ['x > −1', 'x ≤ −1', '−1 ≤ x ≤ 5'] }],
  ['interval-any', 'no solution', { right: ['no solution'], wrong: ['all real numbers', '5 < x < 2', 'x > 0'] }],
  ['interval-any', 'all real numbers', { right: ['all real numbers', 'x < 2 or x ≥ 2'], wrong: ['no solution', 'x > 0', 'x < 2 or x > 2'] }],
  ['interval-any', '−2 ≤ y ≤ 3', { right: ['−2 ≤ y ≤ 3', '3 ≥ y ≥ −2'], wrong: ['−2 ≤ x ≤ 3', 'all real numbers', '−2 ≤ y < 3'] }, 'y'],

  // ---------- circles and parabolas ----------
  ['circle', '(x − 3)^2 + (y + 2)^2 = 25', {
    right: ['(x − 3)^2 + (y + 2)^2 = 25', '(x-3)^2+(y+2)^2=25', '25 = (x − 3)^2 + (y + 2)^2', '(y + 2)^2 + (x − 3)^2 = 25', '(3 − x)^2 + (y + 2)^2 = 25', '(x − 3)^2 + (y + 2)^2 = 5^2', '(x − 3)^2 + (y − (−2))^2 = 25'],
    circle: ['x^2 − 6x + 9 + y^2 + 4y + 4 = 25', 'x^2 + y^2 − 6x + 4y = 12', '(x − 3)^2 + (y + 2)^2 − 25 = 0', '2(x − 3)^2 + 2(y + 2)^2 = 50', '(x − 3)^2 = 25 − (y + 2)^2'],
    curve: ['(x − 3)^2 + (y + 2)^2'],
    wrong: ['(x + 3)^2 + (y − 2)^2 = 25', '(x − 3)^2 + (y + 2)^2 = 5', '(x − 3)^2 − (y + 2)^2 = 25', '(x − 2)^2 + (y + 3)^2 = 25', '(3, −2)', '25', '(x − 3) + (y + 2) = 5', '(x − 3)^2 + (y + 2)^2 > 25', ''],
  }, 'xy'],
  ['circle', 'x^2 + (y − 1)^2 = 9', { right: ['x^2 + (y − 1)^2 = 9', '(x − 0)^2 + (y − 1)^2 = 9'], wrong: ['x^2 + y^2 = 9', '(x − 1)^2 + y^2 = 9', 'x^2 + (y − 1)^2 = 3'] }, 'xy'],
  ['curve', 'y = (1/8)(x − 2)^2 + 3', {
    right: ['y = (1/8)(x − 2)^2 + 3', 'y − 3 = (1/8)(x − 2)^2', '8(y − 3) = (x − 2)^2', '(x − 2)^2 = 8(y − 3)', 'y = (x − 2)^2/8 + 3', 'y = 3 + (1/8)(x − 2)^2', 'y = 0.125(x − 2)^2 + 3'],
    curve: ['(1/8)(x − 2)^2 + 3'],
    wrong: ['y = −(1/8)(x − 2)^2 + 3', 'y = (1/2)(x − 2)^2 + 3', 'y = (1/8)(x + 2)^2 + 3', 'y = 8(x − 2)^2 + 3', '3', '(2, 5)', 'y = (1/8)(x − 2) + 3'],
  }, 'xy'],

  // ---------- complex numbers and matrices ----------
  ['complex', '3 + 4i', {
    right: ['3 + 4i', '4i+3', '3 − (−4i)', '(3 + 4i)', 'z = 3 + 4i', '3 + i·4'], combine: ['3 + 2i + 2i', '1 + 2 + 4i'], complex: ['3 + √(−16)', '2 − i^2 + 4i', 'i(4 − 3i)', '(6 + 8i)/2', '3 − 4i^3'],
    wrong: ['3 − 4i', '4 + 3i', '7i', '7', '3 + 4', '(3, 4)', '3 + 4x', '−1'],
  }, 'i'],
  ['complex', '−i', { right: ['−i', '-1i', '0 − i'], complex: ['i^3', '1/i', 'i^27'], wrong: ['i', '−1', '1', '3i'] }, 'i'],
  ['complex', '3/5 − (4/5)i', { right: ['3/5 − (4/5)i', '3/5 − (4i)/5', '0.6 − 0.8i'], complex: ['(3 − 4i)/5'], 'reduce-math': ['6/10 − (4/5)i', '3/5 − (8/10)i'], wrong: ['3 − 4i', '3/5 + (4/5)i', '3/5 − 4/(5i)'] }, 'i'],
  ['complex', '−8 + 8√3i', { right: ['−8 + 8√3i', '−8 + 8i√3'], radical: ['−8 + 4√12i'], wrong: ['−8 + 8√(3i)', '8 + 8√3i'] }, 'i'],
  ['complex', '−4', { right: ['−4', '−4 + 0i'], complex: ['4i^2', '(2i)^2'], wrong: ['4', '−4i'] }, 'i'],
  ['solutions', '−1 − 2i, −1 + 2i', { right: ['−1 ± 2i', '−1 + 2i, −1 − 2i', 'x = −1 ± 2i'], radical: ['−1 ± √(−4)'], 'reduce-math': ['(−2 ± 4i)/2'], wrong: ['−1 + 2i', '1 ± 2i', '−1 ± 2', 'no solution'] }, 'xi'],
  ['one-log', 'log_5(21)', { right: ['log_5(21)', '(log_5(21))'], 'one-log': ['log_5(3) + log_5(7)', 'ln(21)/ln(5)', '2log_5(√21)'], evaluate: ['log_5(3·7)'], wrong: ['log_5(10)', 'log_3(21)', '21', 'ln(21)', 'log(21)'] }],
  ['one-log', 'log_2(x^3/y)', { right: ['log_2(x^3/y)', 'log_2((x^3)/y)', 'log_2(x·x·x/y)'], 'one-log': ['3log_2(x) − log_2(y)', 'log_2(x^3) − log_2(y)', '−log_2(y/x^3)'], wrong: ['log_2(3x/y)', 'log_2(x^3)/log_2(y)', 'log_2(x^3 − y)', 'x^3/y', 'log(x^3/y)'] }, 'xy'],
  ['logs', '3log_2(x) + log_2(y) − log_2(z)', {
    right: ['3log_2(x) + log_2(y) − log_2(z)', 'log_2(y) − log_2(z) + 3log_2(x)', '3(log_2(x)) + log_2(y) − log_2(z)', 'log_2(x) + log_2(x) + log_2(x) + log_2(y) − log_2(z)'], logs: ['log_2(x^3) + log_2(y) − log_2(z)', '3log_2(x) + log_2(y/z)', 'log_2(x^3y/z)'],
    wrong: ['3log_2(x) + log_2(y) + log_2(z)', 'log_2(x)^3 + log_2(y) − log_2(z)', '3log_2(x) + log_2(y)/log_2(z)', '3x + y − z'],
  }, 'xyz'],
  ['logs', '2 + log_3(x)', { right: ['2 + log_3(x)', 'log_3(x) + 2'], 'log-value': ['log_3(9) + log_3(x)', '2log_3(3) + log_3(x)'], logs: ['log_3(9x)'], wrong: ['9 + log_3(x)', '2log_3(x)'] }],
  ['log-base', 'ln(12)/ln(5)', { right: ['ln(12)/ln(5)', '(ln(12))/(ln(5))', '(ln(3) + 2ln(2))/ln(5)'], 'log-base': ['log(12)/log(5)', 'log_5(12)'], wrong: ['ln(5)/ln(12)', 'ln(12) − ln(5)', 'ln(12/5)', '12/5', 'ln(12)'] }],
  ['log-solutions', 'ln(7)/2', {
    right: ['ln(7)/2', 'x = ln(7)/2', '(1/2)ln(7)', '0.5ln(7)', 'ln(√7)', 'log_e(7)/2'], 'exact-log': ['0.97', '0.973', '1.0', '0.9'], wrong: ['ln(7)', 'ln(7/2)', '7/2', '1', '0.8', 'ln(2)/7', 'e^7/2'],
  }, 'xe'],
  ['log-solutions', 'log_5(12)', { right: ['log_5(12)', 'ln(12)/ln(5)', 'log(12)/log(5)', 'log_5(3) + 2log_5(2)'], wrong: ['log_12(5)', '12/5', 'log(12)'] }],
  ['log-solutions', 'ln(2), ln(3)', { right: ['ln(2), ln(3)', 'ln(3), ln(2)', 'x = ln(2), x = ln(3)'], wrong: ['ln(2)', '2, 3', 'ln(6)'] }],
  ['log-solutions', 'e^3', { right: ['e^3', 'x = e^3', 'e·e^2'], 'exact-log': ['20.1', '20.09'], wrong: ['3e', 'ln(3)', '3^e', '20'] }, 'xe'],
  ['log-solutions', '3', { right: ['3', 'x = 3'], 'log-value': ['log_2(8)', 'ln(8)/ln(2) + 0·log_2(8)'] }],
  ['log-eq', 'log_2(32) = 5', { right: ['log_2(32) = 5', '5 = log_2(32)'], 'log-eq': ['2^5 = 32', '32 = 2^5'], wrong: ['log_5(32) = 2', 'log_2(5) = 32', 'log_32(2) = 5', 'log(32) = 5', '5', 'log_2(32)', 'log_2(16) = 4', 'log_4(1024) = 5'] }],
  ['log-eq', 'log_b(M) = p', { right: ['log_b(M) = p'], 'log-eq': ['b^p = M'], wrong: ['log_b(p) = M', 'log_p(M) = b'] }, 'bMp'],
  ['power-eq', '3^4 = 81', { right: ['3^4 = 81', '81 = 3^4', '3^(4) = 81'], 'power-eq': ['log_3(81) = 4'], wrong: ['4^3 = 81', '9^2 = 81', '3^4', '3·4 = 12', '3^3 = 27'] }],
  ['power-eq', 'e^y = 5', { right: ['e^y = 5'], 'power-eq': ['ln(5) = y'], wrong: ['e^5 = y', '10^y = 5'] }, 'ye'],
  ['span', '[2, 5) or (7, ∞)', {
    right: ['[2, 5) or (7, ∞)', '(7, ∞) or [2, 5)', '[2,5) or (7, infinity)'], span: ['2 ≤ x < 5 or x > 7'], 'open-end': ['[2, 5) or (7, ∞]'], wrong: ['(2, 5) or (7, ∞)', '[2, 5] or (7, ∞)', '[2, 5)', '[2, ∞)', '(5, 2] or (7, ∞)', '2, 5, 7', '[2, 5) or [7, ∞)'],
  }],
  ['span', '(−∞, 3]', { right: ['(−∞, 3]', '(-∞, 3]', '(−∞, 6/2]'], 'open-end': ['[−∞, 3]'], span: ['x ≤ 3'], wrong: ['(3, −∞]', '(−∞, 3)', '[3, ∞)', '(∞, 3]', '3'] }],
  ['span', '[−2, 4)', { right: ['[−2, 4)'], wrong: ['[−2, 4]', '(−2, 4]', '[4, −2)'] }],
  ['between', '−2 < x < 3', { right: ['−2 < x < 3', '−2 ≤ x ≤ 3', '3 > x > −2', '(−2, 3)', '[−2, 3]'], 'one-line': ['3', '−2, 3'], wrong: ['−3 < x < 2', 'x > −2', 'x < 3', '−2 < x < 4'] }],
  ['any', '3·2^x', { right: ['3·2^x', '3×2^x', '3(2)^x', '2^x·3', '3(2^x)', 'y = 3(2)^x', '6·2^(x − 1)'], wrong: ['6^x', '2·3^x', '3·2x', '3x^2', '3 + 2^x', '(3·2)^x'] }],
  ['any', '√(x − 3) + 1', { right: ['√(x − 3) + 1', '1 + √(x − 3)', '(x − 3)^(1/2) + 1'], wrong: ['√(x − 2)', '√(x + 3) + 1', '√x − 3 + 1', '√(x − 3 + 1)'] }],
  ['any', '5(−2)^(n − 1)', { right: ['5(−2)^(n − 1)', '5·(−2)^(n-1)', '(−5/2)(−2)^n', 'a = 5(−2)^(n − 1)'], wrong: ['5(2)^(n − 1)', '−5(2)^(n − 1)', '(−10)^(n − 1)', '5(−2)^n', '−10n + 15'] }, 'n'],
  ['matrix', '[1, −2; 3/2, 0]', {
    right: ['[1, −2; 3/2, 0]', 'A = [1, -2; 1.5, 0]'], 'reduce-math': ['[1, −2; 6/4, 0]'], combine: ['[1, −3 + 1; 3/2, 0]'], wrong: ['[1, 3/2; −2, 0]', '[1, −2, 3/2, 0]', '[1, −2]', '[1, 2; 3/2, 0]', '1', '[1, −2; 3/2, ]'],
  }],
  // ---------- trigonometry ----------
  ['exact-value', '−√3/2', { right: ['−√3/2', '-√3/2', '(−√3)/2', '−(1/2)√3', '−3/(2√3)'], evaluate: ['sin(4π/3)', '−sin 60°'], 'reduce-math': ['−(2√3)/4'], wrong: ['√3/2', '−1/2', '−√(3/2)', '−√2/2', 'undefined', '−0.87'] }],
  ['exact-value', '√2/2', { right: ['√2/2', '1/√2', '(1/2)√2'], evaluate: ['cos 45°'], wrong: ['√2', '2/√2', '1/2'] }],
  ['exact-value', '√3/3', { right: ['√3/3', '1/√3', 'x = 1/√3'], wrong: ['√3', '3/√3', '1/3'] }],
  ['exact-value', '(√6 + √2)/4', { right: ['(√6 + √2)/4', '√6/4 + √2/4', '(√3 + 1)/(2√2)', '√(2 + √3)/2', '(1/2)√(√3 + 2)', '√((2 + √3)/4)', '√(1/2 + √3/4)', '1/(2√(2 − √3))'], evaluate: ['sin 75°', '√((1 + √3/2)/2)', '√((1 + cos 30°)/2)'], radical: ['√(8 + 4√3)/4'], 'reduce-math': ['(2√(2 + √3))/4'], wrong: ['(√6 − √2)/4', '√8/4', '(√3 + √2)/2', '√(2 − √3)/2', '−√(2 + √3)/2', '√(2 + √3)', '√(2 + √3)/4', '√(3 + √2)/2'] }],
  ['exact-value', '(√2 − √6)/4', { right: ['(√2 − √6)/4', '−√(2 − √3)/2', '−(√(2 − √3))/2', '−(1/2)√(2 − √3)'], wrong: ['√(2 − √3)/2', '−√(2 + √3)/2', '√(√3 − 2)/2', '−√(2 − 3)/2'] }],
  ['exact-value', '1/2', { right: ['1/2'], radical: ['√(2 + √4)/4'], wrong: ['√(2 + √3)/4', '√(1 − √3/2)'] }],
  ['exact-value', '5e^2 − 5', { right: ['5e^2 − 5', '−5 + 5e^2', '5(e^2 − 1)', '5(e − 1)(e + 1)'], wrong: ['5(e^2 − 5)', '5e^2 − 1', '5e^2'] }, 'xe'],
  ['exact-value', '6', { right: ['6'], expand: ['2(1 + 2)'], wrong: ['2(1 + 1)'] }],
  ['exact-value', 'undefined', { right: ['undefined'], wrong: ['0', '1', 'tan 90°'] }],
  ['trig', 'sin x', { right: ['sin x', 'sin(x)', 'cos(π/2 − x)', '−sin(−x)'], trig: ['tan x cos x', '(1 − cos^2 x)/(sin x)', '1/(csc x)'], wrong: ['cos x', '−sin x', 'sin^2 x', '√(sin^2 x)', '1', 'sin 2x'] }],
  ['trig', 'sec^2 x', { right: ['sec^2 x', '(sec x)^2', 'sec(x)^2'], trig: ['1 + tan^2 x', '1/(cos^2 x)', 'sec x sec x', '1/(1 − sin^2 x)'], wrong: ['sec x', 'csc^2 x', 'tan^2 x'] }],
  ['trig', '1', { right: ['1'], trig: ['sin^2 x + cos^2 x', '(sin x)/(sin x)'], wrong: ['0', '−1', 'sin x'] }],
  ['trig', 'sin(2x)', { right: ['sin(2x)', 'sin 2x', 'cos(2x − π/2)'], trig: ['2 sin x cos x'], wrong: ['2 sin x', 'sin x', 'sin^2 x'] }],
  ['wave', 'y = 3 sin(2x) + 1', { right: ['y = 3 sin(2x) + 1', '3 sin 2x + 1', 'y = 1 + 3 sin(2x)', 'y = 3 cos(2x − π/2) + 1', 'y = 3 sin(2(x − π)) + 1', 'y = −3 sin(−2x) + 1', 'y = 3 sin(2x + 2π) + 1'], wrong: ['y = 3 sin(x) + 1', 'y = 3 cos(2x) + 1', 'y = 3 sin(2x + 1)', 'y = 3 sin(x/2) + 1', 'y = 2 sin(3x) + 1'] }, 'xy'],
  ['wave', 'y = 4 cos((π/6)x)', { right: ['y = 4 cos((π/6)x)', 'y = 4 cos((πx)/6)', '4 cos(πx/6)', 'y = 4 sin((π/6)(x + 3))'], wrong: ['y = 4 cos(6x)', 'y = 4 sin((π/6)x)', 'y = 4 cos((π/12)x)'] }, 'xy'],
  ['vector', '⟨3, −4⟩', { right: ['⟨3, −4⟩', '⟨3,-4⟩', 'v = ⟨3, −4⟩'], 'reduce-math': ['⟨6/2, −4⟩'], vector: ['(3, −4)'], wrong: ['⟨−4, 3⟩', '⟨3, 4⟩', '3', '⟨3, −4, 0⟩', '5'] }],
  ['polar', '(2, π/3)', { right: ['(2, π/3)', '(2, (1/3)π)'], polar: ['(2, −(5π)/3)', '(−2, (4π)/3)', '(2, (7π)/3)'], point: ['2'], 'reduce-math': ['(2, (2π)/6)'], wrong: ['(2, π/6)', '(−2, π/3)', '(2, 60)', '(π/3, 2)', '(1, √3)'] }],
  ['polar', '(3√2, (7π)/4)', { right: ['(3√2, (7π)/4)', '(3√2, 7π/4)'], polar: ['(3√2, −π/4)', '(−3√2, (3π)/4)'], radical: ['(√18, (7π)/4)'], wrong: ['(3√2, π/4)', '(3, (7π)/4)'] }],
  // ---------- calculus ----------
  ['limit', '3/4', { right: ['3/4', '0.75', '(3)/4', '3(1/4)'], 'reduce-math': ['6/8'], wrong: ['4/3', '∞', '−3/4', 'does not exist', ''] }],
  ['limit', '√3/6', { right: ['√3/6'], rationalize: ['1/(2√3)'], wrong: ['√3', '√3/3', '0.29'] }],
  ['limit', '∞', { right: ['∞', 'infinity', '+∞'], wrong: ['−∞', '0', '1000000'], 'which-way': ['does not exist'] }],
  ['limit', '−∞', { right: ['−∞', '-∞'], wrong: ['∞', '0'], 'which-way': ['does not exist'] }],
  ['limit', 'does not exist', { right: ['does not exist'], wrong: ['∞', '−∞', '0', 'x'] }],
  ['rule', '6x^2 − 4', {
    right: ['6x^2 − 4', '6x^2-4', '−4 + 6x^2', '2(3x^2 − 2)', "f'(x) = 6x^2 − 4", 'y = 6x^2 − 4'], evaluate: ['3·2x^2 − 4', '6x^(3 − 1) − 4'], combine: ['6x^2 − 3 − 1', '5x^2 + x^2 − 4'], wrong: ['6x^2', '6x − 4', '2x^3 − 4x', '6x^2 + 4', '6x^2 − 4 + C', 'f'],
  }],
  ['rule', '−3/x^2', { right: ['−3/x^2', '−3x^(−2)', '(−3)/x^2'], wrong: ['3/x^2', '−3/x', '−3x^2', '−6/x^3'] }],
  ['rule', '6(2x + 1)^2', { right: ['6(2x + 1)^2', '24x^2 + 24x + 6', '(2x + 1)(12x + 6)'], evaluate: ['3·2(2x + 1)^2', '3(2x + 1)^2·2'], wrong: ['3(2x + 1)^2', '6(2x + 1)', '6(2x)^2 + 1'] }],
  ['rule', 'e^x(x + 1)', { right: ['e^x(x + 1)', 'xe^x + e^x', 'e^x + x·e^x'], wrong: ['e^x', 'xe^x', 'e^x(x − 1)', 'xe^(x − 1)'] }, 'xe'],
  ['rule', '2 cos(2x)', { right: ['2 cos(2x)', '2 cos 2x', '2 sin(2x + π/2)', '2 − 4 sin^2 x'], wrong: ['cos(2x)', '−2 cos(2x)', '2 cos x', '2 sin(2x)'] }],
  ['antiderivative', 'x^3 − 2x^2 + 5x + C', {
    right: ['x^3 − 2x^2 + 5x + C', 'C + 5x − 2x^2 + x^3', 'x^3 − 2x^2 + 5x + 7 + C', 'x^3 − 2x^2 + 5x − C', 'x(x^2 − 2x + 5) + C', 'y = x^3 − 2x^2 + 5x + C'],
    'plus-c': ['x^3 − 2x^2 + 5x', 'x^3 − 2x^2 + 5x + 7'], combine: ['x^3 − 2x^2 + 4x + x + C'], evaluate: ['(1/3)3x^3 − 2x^2 + 5x + C'],
    wrong: ['3x^2 − 4x + 5 + C', '3x^2 − 4x + 5', 'x^3 − 2x^2 + C', 'x^3 − 2x^2 + 5x + Cx', 'x^3 − 2x^2 + 5 + C', 'C', ''],
  }, 'xC'],
  ['antiderivative', '5ln(x) + C', { right: ['5ln(x) + C', '5 ln|x| + C', 'ln(x^5) + C', '5ln(2x) + C'], 'plus-c': ['5ln(x)'], wrong: ['ln(x) + C', '−5/x^2 + C', '5/x + C', '5log(x) + C', 'ln(5x) + C'] }, 'xC'],
  ['antiderivative', 'sin^2 x + C', { right: ['sin^2 x + C', '−cos^2 x + C', '−(1/2)cos(2x) + C'], 'plus-c': ['−cos^2 x'], wrong: ['cos^2 x + C', '2 sin x + C'] }, 'xC'],
]

describe('judging typed algebra', () => {
  const rows = CASES.flatMap(([form, expected, typed, letters]) =>
    Object.entries(typed).flatMap(([verdict, inputs]) => inputs.map((input) => ({ form, expected, verdict, input, letters: letters ?? 'x' }))))
  it('has a corpus worth the name', () => { expect(rows.length).toBeGreaterThanOrEqual(600) })
  for (const [form, expected, , letters] of CASES) {
    it(`${form}: ${expected}`, () => {
      const got = rows.filter((r) => r.form === form && r.expected === expected)
      expect(got.map((r) => [r.input, judge({ kind: 'math', text: expected, form, letters: letters ?? 'x' }, r.input)])).toEqual(got.map((r) => [r.input, r.verdict]))
    })
  }
  it('asks for the exact answer when a decimal close to it is typed, only where the question wants a root or π left in', () => {
    const at = (text: string, form: 'radical' | 'simplest', resp: string, exact = true) => judge({ kind: 'math', text, form, letters: 'π', ...(exact ? { exact: true as const } : {}) }, resp)
    for (const x of ['8.66', '8.7', '8.660']) expect(at('5√3', 'radical', x), x).toBe('exact')
    for (const x of ['8', '9', '8.4', '15', '5√2', '√15', '−8.66']) expect(at('5√3', 'radical', x), x).toBe('wrong')
    expect(at('5√3', 'radical', '√75')).toBe('radical')
    expect(at('5√3', 'radical', '15/√3')).toBe('rationalize')
    expect(at('5√3', 'radical', '8.66', false)).toBe('wrong')
    for (const x of ['37.7', '37.70', '37.699']) expect(at('12π', 'simplest', x), x).toBe('exact')
    for (const x of ['12', '6π', '144π', '40']) expect(at('12π', 'simplest', x), x).toBe('wrong')
    expect(at('(5π)/6', 'simplest', '(150π)/180')).toBe('reduce-math')
    for (const x of ['5π/6', '(5/6)π', '(5π)/6']) expect(at('(5π)/6', 'simplest', x), x).toBe('right')
  })
  it('knows what sums, sizes, sines and powers of i come to', () => {
    const same = (a: string, b: string) => equal(parse(a), parse(b))
    for (const [a, b] of [['sum from k = 1 to 5 of (3k + 2)', '55'], ['sum from k = 0 to 3 of 2^k', '15'], ['|3 − 4i|', '5'], ['|1 + i|', '√2'], ['4(cos 60° + i sin 60°)', '2 + 2i√3'], ['cos 225°', '−√2/2'], ['sin 270°', '−1'], ['√(−9)', '3i'], ['i^23', '−i'], ['(1 + i)^8', '16'], ['1/(1 + i)', '(1 − i)/2'], ['(−1)^n(−1)^n', '1'], ['(−1)^(n + 2)', '(−1)^n']]) expect(same(a, b), a).toBe(true)
    for (const [a, b] of [['i^2', '1'], ['(−2)^n', '2^n'], ['(−1)^n', '1'], ['cos 30°', 'sin 30°']]) expect(same(a, b), a).toBe(false)
  })
  it('knows trig functions by what they’re worth, whatever the angle’s letters', () => {
    const same = (a: string, b: string) => equal(parse(a), parse(b))
    for (const [a, b] of [
      ['sin^2 x + cos^2 x', '1'], ['sin 2x', '2 sin x cos x'], ['cos 2x', '1 − 2 sin^2 x'], ['tan x', '(sin x)/(cos x)'], ['sin(x + y)', 'sin x cos y + cos x sin y'], ['sin^2(x/2)', '(1 − cos x)/2'], ['cos 3x', '4 cos^3 x − 3 cos x'],
      ['sin(x + π/2)', 'cos x'], ['3 sin(2x − π/3)', '3 sin(2(x − π/6))'], ['sin((π/6)t)', 'cos((π/6)(t − 3))'], ['1/(1 − sin x) + 1/(1 + sin x)', '2 sec^2 x'], ['sin 15°', '(√6 − √2)/4'], ['tan(π/12)', '2 − √3'], ['sin 40°', 'cos 50°'], ['cos 200°', '−cos 20°'],
      ['arcsin(1/2)', 'π/6'], ['arccos(−√2/2)', '(3π)/4'], ['arctan(−1)', '−π/4'], ['sin(arccos(3/5))', '4/5'], ['tan(arcsin(5/13))', '5/12'], ['sin(arctan 2)', '2/√5'], ['cos(2arcsin(1/3))', '7/9'], ['arcsin(3/5) + arccos(3/5)', 'π/2'], ['tan θ cos θ', 'sin θ'],
    ]) expect(same(a, b), `${a} = ${b}`).toBe(true)
    for (const [a, b] of [['sin x', 'cos x'], ['sin 2x', '2 sin x'], ['sin(x + y)', 'sin x + sin y'], ['sin(−x)', 'sin x'], ['sec x', '1/(sin x)'], ['sin x^2', 'sin^2 x'], ['cos(π/7)', 'cos(π/5)'], ['sin(x/2)', '(sin x)/2']]) expect(same(a, b), `${a} = ${b}`).toBe(false)
    // Nothing is the same as something without a value, and √(sin² x) is only sometimes sin x.
    for (const [a, b] of [['tan 90°', '0'], ['csc 0', '1'], ['arcsin 2', '0'], ['√(sin^2 x)', 'sin x']]) expect(same(a, b), a).toBeNull()
  })
  it('reads trig functions the ways they’re written, and writes them one way', () => {
    for (const [a, b] of [['sin 2x', 'sin(2x)'], ['sin 2πx', 'sin(2πx)'], ['sin(x)^2', 'sin^2 x'], ['(sin x)^(−1)', '(sin x)^(−1)'], ['sin^(−1)(1/2)', 'arcsin(1/2)'], ['2sin x cos x', '2 sin x cos x'], ['sin x cos y', 'sin x cos y'], ['sin(x)/cos(x)', '(sin x)/(cos x)'], ['sin 30° + 1', 'sin 30° + 1'], ['2⟨3, −4⟩', '2⟨3, −4⟩'], ['sin(2)x', 'sin(2) x']]) { expect(write(parse(a)), a).toBe(b); expect(write(parse(b)), b).toBe(b) }
    expect(tex(parse('sin^2 x + cos(2x)'))).toBe('\\sin^{2} x+\\cos (2x)')
    expect(tex(parse('⟨3, −4⟩'))).toContain('\\langle')
    for (const s of ['sin', 'sin ^2', '⟨3', 'sin(', '⟨3, 4)']) expect(tryParse(s), s).toBeNull()
  })
  it('writes sums, sines and matrices back as they were', () => {
    for (const s of ['sum from k = 1 to infinity of 3(1/2)^k', 'sum from j = 1 to n of (2j − 1)', 'r(cos t + i sin t)', 'cos 60° + i sin 60°', '[1, −2; 3/2, x]', 'A = [1, 2; 3, 4]', '2[1; 2]']) expect(write(parse(s)), s).toBe(s)
    expect(tex(parse('[1, 2; 3, 4]'))).toBe('\\begin{bmatrix}1&2\\\\3&4\\end{bmatrix}')
    for (const s of ['[1, 2; 3]', '[1, 2', '[; 1]']) expect(tryParse(s), s).toBeNull()
  })
  it('writes sets and equal remainders back as they were, and draws them with their signs', () => {
    for (const s of ['A and B', 'A or (not B)', 'not (A or B)', '(A and B) or C', 'A = {2, 4, 6}', '47 ≡ 5 mod 6', 'x ≡ 3 mod 7']) expect(write(parse(s)), s).toBe(s)
    expect(tex(parse('A and (not B)'))).toContain('\\cap')
    expect(tex(parse('A or B'))).toContain('\\cup')
    expect(tex(parse('47 ≡ 5 mod 6'))).toBe('47\\equiv 5\\pmod{6}')
    for (const s of ['A and', 'not', '{2, 4', '47 ≡ 5', 'mod 6']) expect(tryParse(s), s).toBeNull()
    // Between answers, "or" still parts one from the next.
    expect(judge({ kind: 'math', text: 'x = 2 or x = 3', form: 'solutions', letters: 'x' } as Parameters<typeof judge>[0], 'x = 3 or x = 2')).toBe('right')
  })
  it('writes limits, derivatives and integrals back as they were, and draws them with their signs', () => {
    for (const s of ['limit as x goes to 3 of (x^2 − 1)', 'limit from the left as x goes to −2 of (1/(x + 2))', 'limit as x goes to infinity of (3/x)', 'integral from 0 to 3 of (x^2) dx', 'integral of (2x + 1) dx', 'integral from −1 to t of (2u) du', 'd/dx (x^3 − x)', "f'(x) = 2x", "g'(3)"]) expect(write(parse(s)), s).toBe(s)
    expect(tex(parse('limit as x goes to 3 of (x^2)'))).toContain('\\lim')
    expect(tex(parse('limit from the left as x goes to 3 of (x^2)'))).toContain('3^{-}')
    expect(tex(parse('integral from 0 to 3 of (x^2) dx'))).toContain('\\int')
    for (const s of ['integral from 0 to 3 of (x)', 'integral of (x)', 'd/dx', "'"]) expect(tryParse(s), s).toBeNull()
  })
  it('has a plain sentence for everything it asks to be fixed', () => {
    for (const note of Object.values(FIX_NOTES)) { expect(note).toMatch(/^[A-Z].*\.$/); expect(note).not.toMatch(/!|—|\byou|bracket/i) }
  })
})
