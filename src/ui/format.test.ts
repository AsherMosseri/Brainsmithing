import { describe, expect, it } from 'vitest'
import { makeEnglish } from '../gen/english/english.ts'
import '../gen/english/load-now.ts'
import { ENGLISH_SKILLS } from '../gen/english/map.ts'
import { backupText, blockLabel, marksAloud, missText, yoursText } from './format.ts'

const DAY = 86_400_000

describe('words on screen', () => {
  it('words a miss with the answer in sentence case', () => {
    expect(missText('-1234.5')).toBe('Not quite. It’s −1,234.5.')
    expect(yoursText('−17')).toBe('You wrote −17.')
    expect(missText('3/4')).toBe('Not quite. It’s 3/4.')
    expect(yoursText('1234/5')).toBe('You wrote 1,234/5.')
    expect(missText('yes')).toBe('Not quite. The answer is yes.')
    expect(yoursText('no')).toBe('You chose no.')
    expect(missText('(3, -2)')).toBe('Not quite. It’s (3, −2).')
    expect(yoursText('(-3, -2)', true)).toBe('You marked (−3, −2).')
    expect(yoursText('7/4', true)).toBe('You marked 7/4.')
  })

  it('says how long since the last backup, or that there has never been one', () => {
    const now = 100 * DAY
    expect(backupText(null, now)).toBe('This device hasn’t saved a backup yet.')
    expect(backupText(now - 14 * DAY, now)).toBe('It’s been 2 weeks since this device saved a backup.')
    expect(backupText(now - 36 * DAY, now)).toBe('It’s been 5 weeks since this device saved a backup.')
  })
})

describe('choices that differ only in their marks', () => {
  it('say the marks as words, and a capital where that’s the difference', () => {
    expect(marksAloud(['lights, and the', 'lights and the', 'lights and, the', 'lights. And the'])).toEqual(['lights comma and the', 'lights and the', 'lights and comma the', 'lights period And the'])
    expect(marksAloud(['north Of', 'North of'])).toEqual(['north capital Of', 'capital North of'])
    expect(marksAloud(['teacher’s', 'teachers’', 'teachers'])).toEqual(['teacher apostrophe s', 'teachers apostrophe', 'teachers'])
    expect(marksAloud(['couldn’t', 'could’nt', 'couldnt'])).toEqual(['couldn apostrophe t', 'could apostrophe nt', 'couldnt'])
    expect(marksAloud(['cat—a pug—ran', 'cat, a pug, ran', 'cat (a pug) ran'])).toEqual(['cat dash a pug dash ran', 'cat comma a pug comma ran', 'cat open parenthesis a pug close parenthesis ran'])
    expect(marksAloud(['ten-mile trail', 'ten mile trail'])).toEqual(['ten hyphen mile trail', 'ten mile trail'])
  })
  it('need no help when the words differ', () => { expect(marksAloud(['are', 'is', 'was being', 'be'])).toBeNull() })
  it('come out different for every English question where they’re needed', () => {
    for (const { id } of ENGLISH_SKILLS) for (let seed = 0; seed < 60; seed++) {
      const o = makeEnglish(id, seed, (seed % 3 + 1) as 1).answer.options.map((x) => x.text), aloud = marksAloud(o)
      if (aloud) expect(new Set(aloud).size, `${id} ${aloud.join(' / ')}`).toBe(o.length)
    }
  })
})

describe('what a block is called', () => {
  it('names English like math, without its long titles', () => {
    expect((['lesson', 'practice', 'rebuild', 'check'] as const).map((k) => blockLabel(k, 'en.g.b06', 'en'))).toEqual(['English lesson', 'English practice', 'Refresher', 'English check'])
    expect(blockLabel('check', undefined, 'ma')).toBe('Math check')
    expect((['close', 'dive'] as const).map((k) => blockLabel(k, undefined, 'vo'))).toEqual(['Word of the day', 'Word parts'])
  })
})
