// What the new kinds of answer look like, drawn without a browser.

import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { GUESSES } from '../gen/mental/guesses.ts'
import { OneGuess } from './Guess.tsx'
import { MathText } from './MathText.tsx'
import { Keypad } from './Session.tsx'

const no = () => {}
const plainOf = (html: string) => html.replace(/<[^>]+>/g, ' ').replace(/ +/g, ' ')

describe('the keypad for a length of time', () => {
  it('has a colon, no point or minus, and a name on every key', () => {
    const html = renderToStaticMarkup(<Keypad kind="span" disabled={false} onKey={no} />)
    expect(html).toContain('aria-label="Colon, between hours and minutes"')
    expect(html).not.toMatch(/Point|Minus/)
    expect(html.match(/<button/g)).toHaveLength(12)
    expect(renderToStaticMarkup(<Keypad disabled={false} onKey={no} />).match(/<button/g)).toHaveLength(13)
  })
})

describe('a power in a line of text', () => {
  it('is drawn raised and said in words, and a line of squares stays as it is', () => {
    const html = renderToStaticMarkup(<MathText>{'3 × 10⁴, 10⁻³ or 10ⁿ'}</MathText>)
    expect(html).toBe('3 × 10<sup aria-hidden="true">4</sup><span class="visually-hidden"> to the 4</span>, 10<sup aria-hidden="true">−3</sup><span class="visually-hidden"> to the minus 3</span> or 10<sup aria-hidden="true">n</sup><span class="visually-hidden"> to the n</span>')
    expect(renderToStaticMarkup(<MathText>40² + 2³ = 1,608</MathText>)).toBe('40² + 2³ = 1,608')
    expect(renderToStaticMarkup(<MathText>9.8 m/s²</MathText>)).toBe('9.8 m/s²')
  })
})

describe('the rough guesses screen', () => {
  const g = GUESSES.find((x) => x.id === 'windows')!
  it('says what counts before the guess, and gives nothing away', () => {
    const html = renderToStaticMarkup(<OneGuess guess={g} single onNext={no} onStop={no} />)
    expect(plainOf(html)).toContain('Within 3 times is a good guess. Within 10 times is the right size.')
    expect(html).not.toMatch(/6,514|6514|Empire State Building, facts/)
    expect(html).toContain('disabled')
    // Nothing here is below 0.
    expect(html).not.toContain('aria-label="Minus"')
    expect(html).toContain('aria-label="Point"')
    expect(html.match(/<button[^>]*tabindex="-1"/g)).toHaveLength(12)
  })
  it('then says how near it was, one way there, and where the figure is from', () => {
    const text = (x: string) => plainOf(renderToStaticMarkup(<OneGuess guess={g} single onNext={no} onStop={no} answered={x} />))
    expect(text('10000')).toMatch(/A good guess\..*The figure is 6,514\. Yours was about 1\.5 times too big\..*100 × 60 = 6,000/)
    expect(text('1000')).toMatch(/The right size\..*about 6\.5 times too small/)
    expect(text('5')).toMatch(/Not near this time\..*about 1,300 times too small/)
  })
})
