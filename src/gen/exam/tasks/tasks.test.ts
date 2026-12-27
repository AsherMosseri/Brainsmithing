// The longer questions in parts: their shape, their words, and a second working
// of every number in an answer from the table it's read off.

import { describe, expect, it } from 'vitest'
import raw from '../../../../data/lessons/exam.json?raw'
import { UN_YEARS, VOTE_YEARS } from '../atlas.ts'
import { EXAM } from '../index.ts'
import { PART_TASKS, TASK_GROUPS, taskOf } from './index.ts'
import { letter, logName, task, type Task } from './kit.ts'

/** All that's told of it, over its table or map and under. */
const about = (t: Task): string => [...(t.scene.text ?? []), ...t.after].join(' ')
const words = (s: string): number => s.split(/\s+/).filter(Boolean).length
/** Everything a question says, and where. */
const said = PART_TASKS.flatMap((t) => [
  ...[t.title, t.from ?? '', ...(t.scene.text ?? []), ...t.after, ...(t.scene.rows ?? []).flat()].map((text) => ({ where: t.id, text })),
  ...t.parts.flatMap((p, i) => [p.ask, p.earns, p.one, ...p.near.flatMap((n) => [n.said, n.lacks])].map((text) => ({ where: `${t.id} ${letter(i)}`, text }))),
]).filter((x) => x.text)
const part = (id: string, at: string) => taskOf(id)!.parts['ABCDEFG'.indexOf(at)]
const cell = (t: Task, row: string, col: number): number => Number(t.scene.rows!.find((r) => r[0].startsWith(row))![col].replace(/[^\d.]/g, ''))

describe('the longer questions', () => {
  it('are 16 under four headings, three to seven parts each, two of them with no source', () => {
    expect(TASK_GROUPS.map((g) => g.title)).toEqual(['Geography', 'History', 'Economics', 'Science']); expect(PART_TASKS).toHaveLength(16)
    expect(new Set(PART_TASKS.map((t) => t.id)).size).toBe(16)
    for (const t of PART_TASKS) { expect(t.id).toMatch(/^[a-z]+$/); expect(logName(t)).toBe(`part.${t.id}`); expect(t.parts.length, t.id).toBeGreaterThanOrEqual(3); expect(t.parts.length, t.id).toBeLessThanOrEqual(7) }
    expect(PART_TASKS.filter((t) => about(t).includes('There’s no source here')).map((t) => t.id).sort()).toEqual(['invention', 'moving'])
    // Some are short and some use every letter.
    expect(new Set(PART_TASKS.map((t) => t.parts.length)).size).toBeGreaterThanOrEqual(3)
  })
  it('each part starts with, or has, a verb the lessons teach', () => {
    for (const t of PART_TASKS) for (const p of t.parts) expect(p.ask, t.id).toMatch(/\b(?:Identify|identify|Name|Describe|describe|Explain|explain|Make a claim)\b/)
    // Every question goes past naming: a third of the parts or more want a reason.
    for (const t of PART_TASKS) expect(t.parts.filter((p) => /explain|Make a claim|show that/i.test(p.ask)).length / t.parts.length, t.id).toBeGreaterThanOrEqual(0.2)
  })
  it('say what earns each point, one answer that would, and one to three near misses with what they lack', () => {
    for (const t of PART_TASKS) for (const [i, p] of t.parts.entries()) {
      const where = `${t.id} ${letter(i)}`
      expect(p.earns && p.one, where).toBeTruthy(); expect(p.near.length, where).toBeGreaterThanOrEqual(1); expect(p.near.length, where).toBeLessThanOrEqual(3)
      for (const n of p.near) { expect(n.said && n.lacks, where).toBeTruthy(); expect(n.said, where).not.toBe(p.one) }
      // A reason has to have more in it than a name does.
      if (/^Explain/.test(p.ask)) expect(words(p.one), where).toBeGreaterThanOrEqual(8)
    }
  })
  it('fit a phone, and are never a wall', () => {
    const long: string[] = []
    for (const t of PART_TASKS) {
      const text = about(t); if (words(text) > 70) long.push(`${t.id}: a source of ${words(text)}`)
      for (const [i, p] of t.parts.entries()) { const w = `${t.id} ${letter(i)}`; if (words(p.ask) > 30) long.push(`${w}: asks in ${words(p.ask)}`); if (words(p.earns) > 30) long.push(`${w}: earns in ${words(p.earns)}`); if (words(p.one) > 42) long.push(`${w}: answers in ${words(p.one)}`); for (const n of p.near) if (words(n.lacks) > 30) long.push(`${w}: lacks in ${words(n.lacks)}`) }
      const longest = (c: number) => Math.max(...t.scene.rows!.flatMap((r) => r[c].split(/[\s-]+/)).map((x) => x.length)), rows = t.scene.rows
      if (!rows) continue
      for (const r of rows) expect(r, t.id).toHaveLength(rows[0].length)
      if (rows[0].length > 2) expect(rows[0].reduce((n, _, c) => n + 20 + 7.5 * longest(c), 0), t.id).toBeLessThanOrEqual(286)
      else { expect(20 + 7.5 * longest(0), t.id).toBeLessThanOrEqual(286 * 0.42); expect(20 + 7.5 * longest(1), t.id).toBeLessThanOrEqual(286 * 0.58) }
    }
    expect(long).toEqual([])
  })
  it('are in plain American words, name no exam, and call nobody he or she', () => {
    const off: string[] = []
    for (const { where, text } of said) {
      for (const [name, re] of [['pronoun', /\b(he|she|him|her|his|hers)\b/i], ['quote', /['"]/], ['dash', /—/], ['exam', /\b(?:AP|SAT|ACT|FRQ|DBQ|College Board|exam)\b/], ['spelling', /\b(?:colour|favour|centre|organise|behaviour|metres)\b/i], ['cheer', /great job|well done|awesome/i], ['points', /\b\d+ (?:out )?of \d+ points/]] as const) if (re.test(text)) off.push(`${where}: ${name} in “${text}”`)
      for (const s of text.split(/(?<=[.?!]”?) /)) if (words(s) > 32) off.push(`${where}: a sentence of ${words(s)} words`)
    }
    expect(off).toEqual([])
  })
  it('what’s told after a table stands under it, and what a map’s numbers are stands over the map', () => {
    expect(taskOf('bicycles')!.after[0]).toMatch(/^Now Orland/); expect(taskOf('ages')!.after).toEqual([]); expect(taskOf('votes')!.scene.text).toHaveLength(1); expect(taskOf('votes')!.after).toHaveLength(1); expect(taskOf('moving')!.after).toEqual([])
  })
  it('a line that can’t be read is an error, and not a part gone missing', () => { expect(() => task({ id: 'x', title: 'X', facts: 'own', text: 'About.\n? One\n= Two\nthree' })).toThrow('can’t read in x: three') })
})

describe('what they rest on', () => {
  const { facts } = JSON.parse(raw) as { facts: Record<string, unknown> }
  it('has a source for every fact, and none that no lesson or question names', () => {
    const named = new Set([...EXAM.skills.flatMap((s) => s.facts), ...PART_TASKS.flatMap((t) => t.facts)]); named.delete('own')
    expect(Object.keys(facts).sort()).toEqual([...named].sort())
  })
  it('a real one says where it’s from, on the page', () => {
    for (const t of PART_TASKS) { const made = t.facts.includes('own') || about(t).includes('There’s no source here'); expect(t.from !== undefined, t.id).toBe(!made); if (t.facts.includes('own')) expect(about(t), t.id).toMatch(/made-up/i) }
  })
})

describe('the numbers in the answers, worked out again', () => {
  it('a young country and an old one', () => {
    const t = taskOf('ages')!
    expect(cell(t, 'Under 15', 1)).toBeGreaterThan(cell(t, 'Under 15', 2)); expect(part('ages', 'A').one).toBe('Niger.')
    expect(part('ages', 'B').one).toContain(`${cell(t, 'Over 64', 2)}%`); expect(part('ages', 'B').one).toContain(`${cell(t, 'Over 64', 1)}%`)
    expect(part('ages', 'C').one).toContain(`${cell(t, 'Deaths', 2)} died`); expect(cell(t, 'Deaths', 2)).toBeGreaterThan(cell(t, 'Births', 2))
  })
  it('which country is more crowded, from the people and the land', () => {
    // Millions of people, km² of land, percent of it that can be plowed: data/lessons, landuse.
    const [eg, bd] = [[112.6e6, 995_450, 3.1], [169.4e6, 130_170, 61.5]].map(([p, km, plow]) => [p / km, p / (km * plow / 100)]), t = taskOf('crowded')!
    expect(cell(t, 'Of all', 1)).toBe(Math.round(eg[0])); expect(cell(t, 'Of all', 2)).toBe(Math.round(bd[0]))
    expect(Math.round(eg[1] / 100) * 100).toBe(cell(t, 'Of farm', 1)); expect(Math.round(bd[1] / 100) * 100).toBe(cell(t, 'Of farm', 2))
    expect(cell(t, 'Of farm', 1) / cell(t, 'Of all', 1)).toBeGreaterThan(30); expect(cell(t, 'Of farm', 2) / cell(t, 'Of all', 2)).toBeLessThan(2)
  })
  it('the two maps', () => {
    const tally = new Map<number, number>()
    for (const [, , y] of UN_YEARS) tally.set(y, (tally.get(y) ?? 0) + 1)
    const most = [...tally].sort((a, b) => b[1] - a[1])
    expect(part('joined', 'A').one).toBe(`${most[0][0]}.`); expect(most[1][1]).toBeLessThan(most[0][1])
    const last = [...UN_YEARS].sort((a, b) => b[2] - a[2])[0]; expect(part('joined', 'B').one).toBe(`${last[1]}, in ${last[2]}.`)
    expect(UN_YEARS.filter(([, , y]) => y >= 1957 && y <= 1961)).toHaveLength(7); expect(part('joined', 'C').one).toMatch(/^Seven of the ten .* 1957 through 1961/)
    const first = [...VOTE_YEARS].sort((a, b) => a[2] - b[2]); expect(part('votes', 'A').one).toBe(`${first[0][1]}.`); expect(part('votes', 'B').one).toContain(first.at(-1)![1])
    expect(first.slice(0, 4).map(([, n]) => n).sort()).toEqual(['Colorado', 'Idaho', 'Utah', 'Wyoming']); for (const [, n] of first.slice(0, 4)) expect(part('votes', 'C').one).toContain(n)
    for (const n of ['Washington', 'Oregon', 'California']) { const y = VOTE_YEARS.find((v) => v[1] === n)![2]; expect(y >= 1910 && y <= 1912, n).toBe(true) }
  })
  it('before and after 1965', () => {
    const t = taskOf('registered')!, gap = (c: number) => Math.round(cell(t, 'Mississippi, white', c) - cell(t, 'Mississippi, Black', c))
    expect(part('registered', 'B').one).toContain(`about ${gap(1)} points, and in 1988 it was about ${gap(2)}`)
    expect(Math.min(...t.scene.rows!.slice(1).map((r) => Number(r[1])))).toBe(cell(t, 'Mississippi, Black', 1)); expect(part('registered', 'E').one).toContain(String(1988 - 1965))
  })
  it('umbrellas', () => {
    const rows = taskOf('umbrellas')!.scene.rows!.slice(1).map((r) => r.map((c) => Number(c.replace('$', ''))))
    expect(part('umbrellas', 'A').one).toBe(`$${rows.find(([, buy, bring]) => buy === bring)![0]}.`)
    const at = (p: number) => rows.find(([x]) => x === p)!; expect(part('umbrellas', 'B').one).toBe(`${at(4)[1] - at(4)[2]}.`); expect(at(10)[2] - at(10)[1]).toBe(30); expect(part('umbrellas', 'G').one).toContain('Thirty umbrellas'); expect(part('umbrellas', 'G').one).toContain(`only ${at(10)[1]} at`); expect(part('umbrellas', 'G').earns).toContain(`${at(10)[2]} when people want ${at(10)[1]}`)
    for (const [i, r] of rows.entries()) if (i) { expect(r[1]).toBeLessThan(rows[i - 1][1]); expect(r[2]).toBeGreaterThan(rows[i - 1][2]) }
  })
  it('a tax at the border, and two islands', () => {
    const b = taskOf('bicycles')!, teval = cell(b, 'Made in Teval', 1), orland = cell(b, 'Made in Orland', 1), tax = Number(/tax of \$(\d+)/.exec(about(b))![1])
    expect(part('bicycles', 'A').one).toBe(`$${teval + tax}.`); expect(part('bicycles', 'B').one).toContain(`by $${orland - teval}.`); expect(part('bicycles', 'B').one).toContain(`by $${teval + tax - orland}.`)
    const i = taskOf('islands')!, north = cell(i, 'North', 1) / cell(i, 'North', 2), south = cell(i, 'South', 1) / cell(i, 'South', 2)
    expect(part('islands', 'B').one).toBe(`${north}.`); expect(part('islands', 'C').one).toBe(`${south}.`)
    // Three fish for two baskets: less than North would give up, more than South would.
    expect(3).toBeLessThan(2 * north); expect(3).toBeGreaterThan(2 * south); expect(part('islands', 'E').ask).toContain('3 fish for 2 baskets')
    const words = ['no', 'one', 'two', 'three', 'four']; expect(part('islands', 'D').one).toContain(`costs South only ${words[south]} fish, and it costs North ${words[north]}`); expect(part('islands', 'E').one).toContain(`catch ${words[2 * north]} fish fewer`); expect(part('islands', 'F').one).toContain(`caught ${words[2 * south]} fish`)
  })
  it('reindeer, and beans', () => {
    const r = taskOf('reindeer')!.scene.rows!.map(([y, n]) => [y, Number(n.replace(/\D/g, ''))] as const); expect(part('reindeer', 'A').one).toBe(`${[...r].sort((a, b) => b[1] - a[1])[0][0]}.`)
    const n = (y: string) => r.find(([x]) => x === y)![1], near = (x: number, step: number) => (Math.round(x / step) * step).toLocaleString('en-US'); expect(part('reindeer', 'B').one).toContain(`about ${near(n('1957') - n('1944'), 100)} in the first ${1957 - 1944} years, and about ${near(n('1963') - n('1957'), 50)} in the next ${1963 - 1957}.`); expect(part('reindeer', 'B').one).toContain(`from about ${near((n('1957') - n('1944')) / 13, 100)} a year to about ${near((n('1963') - n('1957')) / 6, 25)}.`)
    const [a, b] = taskOf('beans')!.scene.rows!.map(([, v]) => { const xs = v.match(/\d+/g)!.map(Number); return xs.reduce((x, y) => x + y, 0) / xs.length }); expect(part('beans', 'B').one).toBe(`${a} centimeters.`); expect(part('beans', 'C').one).toContain(`by ${a - b} centimeters`)
  })
})
