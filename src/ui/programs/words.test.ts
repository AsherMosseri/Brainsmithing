import { describe, expect, it } from 'vitest'
import type { Checked, Ended, Trouble } from '../../gen/java/whole.ts'
import { freshName, isOwn, nameOf } from './own.ts'
import { announce, badLine, failSays, HALTED, heading, LOST, passed, SILENT, troubleSays } from './words.ts'

const T: Trouble = { line: 6, say: 'There’s no semicolon at the end.' }
const ran = (out: string, ended: Ended = { k: 'done' }) => ({ k: 'ran', outcome: { out, ended } }) as const
const ok: Checked = { ok: true, went: 'f(1)', came: '1', wanted: '1' }, off: Checked = { ok: false, went: 'f(2)', came: '3', wanted: '4' }

describe('what’s read out, once', () => {
  it('is all a run printed, in one piece', () => {
    expect(announce(null)).toBe(''); expect(announce(ran('hi\n'))).toBe('It printed 1 line: hi.'); expect(announce(ran('a\nb\n'))).toBe('It printed 2 lines: a. b.'); expect(announce(ran(''))).toBe(SILENT)
    expect(announce({ k: 'lost' })).toBe(LOST); expect(announce({ k: 'halted', out: 'x' })).toBe(HALTED)
  })
  it('is cut short where it would go on and on', () => { const s = announce(ran('word\n'.repeat(400))); expect(s).toMatch(/^It printed 400 lines: word\. .*, and more\.$/); expect(s.length).toBeLessThan(450) })
  it('has the line of an error, after what came before it', () => {
    expect(announce(ran('', { k: 'unread', t: T }))).toBe('Line 6: There’s no semicolon at the end.')
    expect(announce(ran('a\n', { k: 'error', name: 'X', msg: null, t: { line: 2, say: 'It stopped here with X.' } }))).toBe('It printed 1 line: a. Line 2: It stopped here with X.')
  })
  it('says how many checks pass, and all there is to say about the first that doesn’t', () => {
    expect(announce({ k: 'checked', checks: { checks: [ok, ok] } })).toBe('Every check passes.')
    expect(announce({ k: 'checked', checks: { checks: [ok, off, off] } })).toBe('1 of 3 checks passed. f(2). Came out: 3. Expected: 4.')
    expect(announce({ k: 'checked', checks: { unread: T, checks: [] } })).toBe(troubleSays(T))
  })
})
describe('the words', () => {
  it('count checks as a person would', () => {
    expect(passed([ok, ok, off])).toBe('2 of 3 checks passed.'); expect(passed([ok, off])).toBe('1 of 2 checks passed.'); expect(passed([off])).toBe('The check doesn’t pass yet.'); expect(passed([off, off])).toBe('The checks don’t pass yet.')
  })
  it('say what a check tried in words where it has them, and “nothing” for nothing', () => {
    expect(failSays({ ...off, about: 'Twice two', came: '', note: { line: 3, say: 'It stopped.' } })).toBe('Twice two. Came out: nothing. Expected: 4. Line 3: It stopped.')
    expect(failSays({ ...off, went: null })).toMatch(/^The whole program\./)
    expect(failSays({ ...off, went: null, about: 'The whole program, when last is 25', stray: '2:00 over' })).toBe('The whole program, when last is 25. It printed 2:00 over, which has no place there.')
  })
  it('keep what this app can’t do apart from what doesn’t run yet', () => { expect(heading(T)).toBe('It doesn’t run yet'); expect(heading({ ...T, beyond: true })).toBe('This app can’t run that') })
  it('mark the line that was named, and none when it ran', () => {
    expect(badLine(null)).toBeNull(); expect(badLine(ran('a'))).toBeNull(); expect(badLine(ran('', { k: 'unread', t: T }))).toBe(6)
    expect(badLine({ k: 'checked', checks: { unread: T, checks: [] } })).toBe(6); expect(badLine({ k: 'checked', checks: { checks: [ok, off] } })).toBeNull()
    expect(badLine({ k: 'checked', checks: { checks: [ok, { ...off, note: { line: 4, say: '' } }] } })).toBe(4)
  })
})
it('a program of someone’s own gets a name that isn’t taken', () => {
  const x = (id: string, name?: string) => ({ id, name, text: '', step: 0, far: 0, at: 1 })
  expect(freshName([])).toBe('My program'); expect(freshName([x('own.1', 'My program'), x('own.2', 'My program 3')])).toBe('My program 2')
  expect(nameOf(x('own.1', '  '))).toBe('No name'); expect(nameOf(x('own.1', ' Dice '))).toBe('Dice'); expect(isOwn(x('own.1'))).toBe(true); expect(isOwn(x('the.tip'))).toBe(false)
})
