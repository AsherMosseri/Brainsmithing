import { describe, expect, it } from 'vitest'
import { AWARDS, asText, cleanEntry, evidenceOf, gaps, newId, PREFIX } from './evidence.ts'
import { chimesDue, clock, leftText, runText } from './presentation.ts'

const entry = (day: string, text: string, awards: string[], proof: string | null = null) => ({ day, text, awards, proof })

describe('evidence entries', () => {
  it('keeps only well-formed entries, trimmed, with awards in the guide’s order and each once', () => {
    expect(cleanEntry(entry('2030-01-05', '  Built a new intake  ', ['design', 'think', 'design', 'bogus'], '  notebook p. 12 '))).toEqual({
      day: '2030-01-05', text: 'Built a new intake', awards: ['think', 'design'], proof: 'notebook p. 12',
    })
    expect(cleanEntry(entry('2030-01-05', '   ', ['think']))).toBeNull()
    expect(cleanEntry(entry('2030-02-30', 'x', ['think']))).toBeNull()
    expect(cleanEntry(entry('2030-01-05', 'x'.repeat(601), []))).toBeNull()
    expect(cleanEntry(entry('2030-01-05', 'x', [], 'p'.repeat(201)))).toBeNull()
    expect(cleanEntry(null)).toBeNull()
    expect(cleanEntry({ day: '2030-01-05', text: 'x' })).toBeNull()
  })

  it('reads entries from settings, newest day first, skipping deleted ones and other keys', () => {
    const settings = {
      [`${PREFIX}a`]: { val: entry('2030-01-02', 'old', ['think']), t: 5 },
      [`${PREFIX}b`]: { val: entry('2030-01-09', 'newer', ['reach']), t: 1 },
      [`${PREFIX}c`]: { val: entry('2030-01-09', 'newest save', []), t: 9 },
      [`${PREFIX}d`]: { val: null, t: 12 },
      'ftc.team': { val: '900001', t: 3 },
    }
    expect(evidenceOf(settings).map((e) => e.id)).toEqual(['c', 'b', 'a'])
  })

  it('lists the awards with nothing logged yet', () => {
    expect(gaps([])).toEqual([...AWARDS])
    expect(gaps([entry('2030-01-05', 'x', ['think', 'connect']) as never])).toEqual(['innovate', 'control', 'design', 'reach', 'sustain'])
  })

  it('copies as text grouped by award, oldest first, with untagged entries last', () => {
    const list = [
      cleanEntry(entry('2030-01-09', 'Taught a robot class', ['connect', 'reach'], 'photos folder'))!,
      cleanEntry(entry('2030-01-02', 'Tested two intakes', ['think'], null))!,
      cleanEntry(entry('2030-01-03', 'Cleaned the pit', [], null))!,
    ]
    expect(asText(list)).toBe([
      'Think\n- Jan 2, 2030: Tested two intakes',
      'Connect\n- Jan 9, 2030: Taught a robot class (proof: photos folder)',
      'Reach\n- Jan 9, 2030: Taught a robot class (proof: photos folder)',
      'Not tagged\n- Jan 3, 2030: Cleaned the pit',
    ].join('\n\n'))
  })

  it('makes ids that fit a settings key', () => {
    for (let i = 0; i < 50; i++) expect(newId()).toMatch(/^[a-z0-9]{8}$/)
  })
})

describe('the presentation timer', () => {
  it('shows m:ss and what’s left, then what’s over', () => {
    expect(clock(0)).toBe('0:00')
    expect(clock(59_999)).toBe('0:59')
    expect(clock(61_000)).toBe('1:01')
    expect(leftText(48_000)).toBe('4:12 left')
    expect(leftText(300_000)).toBe('Over by 0:00')
    expect(leftText(308_500)).toBe('Over by 0:08')
  })

  it('says how a run went', () => {
    expect(runText(292_000)).toBe('4:52, inside the 5 minutes.')
    expect(runText(300_900)).toBe('5:00, inside the 5 minutes.')
    expect(runText(301_000)).toBe('5:01: 1 second over the 5 minutes.')
    expect(runText(314_000)).toBe('5:14: 14 seconds over the 5 minutes.')
    expect(runText(372_000)).toBe('6:12: 1:12 over the 5 minutes.')
  })

  it('chimes at 4:00, 4:30 and 5:00, each once, even after a long gap between checks', () => {
    expect(chimesDue(239_999, 0)).toBe(0)
    expect(chimesDue(240_000, 0)).toBe(1)
    expect(chimesDue(250_000, 1)).toBe(1)
    expect(chimesDue(301_000, 1)).toBe(3)
    expect(chimesDue(400_000, 3)).toBe(3)
  })
})
