import { describe, expect, it } from 'vitest'
import { checkBank, spoken } from '../plain/check/checks.ts'
import { kindsOf } from '../plain/problem.ts'
import { CHECK_COMPUTERS } from './check.ts'
import { runCpu } from './cpu.ts'
import { COMPUTERS } from './index.ts'

checkBank(COMPUTERS, 'cs.how.', CHECK_COMPUTERS, { choose: 8 })

describe('the toy computer', () => {
  it('does each instruction, and stops one that never would', () => {
    expect(runCpu(['SET A 3', 'SET B 0', 'ADD B A', 'SUB A 1', 'JUMPIF A 3', 'SHOW B', 'STOP'])).toEqual({ shown: [6], steps: 13, regs: { A: 0, B: 6 }, endless: false })
    expect(runCpu(['SET A 2', 'COPY B A', 'ADD B B', 'SHOW B'])).toMatchObject({ shown: [4], steps: 4, endless: false })
    expect(runCpu(['JUMP 3', 'SHOW A', 'STOP'])).toMatchObject({ shown: [], steps: 2 })
    expect(runCpu(['JUMP 1'])).toMatchObject({ endless: true })
    expect(() => runCpu(['MUL A 2'])).toThrow()
  })
})

/** A few dozen of every question. */
const some = COMPUTERS.skills.flatMap((s) => kindsOf(s).flatMap((k) => Array.from({ length: s.bank[k]!.length * 40 }, (_, i) => COMPUTERS.problem(s.id, k, i))))

describe('what’s said about an answer', () => {
  // Choices are shuffled, and steps lie mixed: "the last one" points at nothing.
  const PLACE = /\b(first|second|third|fourth|fifth|last|top|bottom|other|next|previous) (?:(?:one|two|three|four)(?! (?:letter|digit|byte|bit|core|program|person|people)s?\b)|choices?|options?|answers?|steps?|lines?|rows?)\b|\b(?:above|below|for the rest|the (?:former|latter))\b/i
  it('never leans on where a choice is', () => {
    const off = new Set<string>()
    for (const p of some) if (p.options.length) for (const t of [p.why, p.then ?? '', ...p.options.map((o) => o.why ?? '')]) if (PLACE.test(t)) off.add(`${p.skill}/${p.maker}: ${t}`)
    expect([...off]).toEqual([])
  })
  it('never calls the right answer a slip', () => {
    for (const p of some) for (const [x] of p.slips) expect(x, `${p.skill}/${p.maker} ${p.seed}`).not.toBe(p.num ? p.num.value : p.words[0])
  })
  it('never says “1 minutes”', () => {
    const off = new Set<string>()
    for (const { where, text } of spoken(COMPUTERS)) { const m = /(?<![\d.,] ?|[×+−÷=–-] )\b1 (?!is\b|as\b|goes\b|gives\b|moves\b)[a-z]+s\b/.exec(text); if (m) off.add(`${where}: ${text}`) }
    for (const p of some) if (p.num?.value === 1 && /s$/.test(p.num.unit)) off.add(`${p.skill}/${p.maker}: 1 ${p.num.unit}`)
    expect([...off]).toEqual([])
  })
  it('asks for no word that reads as hex, since that’s read as a code', () => {
    for (const p of some) if (p.maker === 'decode') expect(p.words[0]).toMatch(/[^A-F]/)
  })
})
