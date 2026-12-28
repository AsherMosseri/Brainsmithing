import { beforeAll, describe, expect, it } from 'vitest'
import raw from '../../../../data/lessons/sat.json?raw'
import { verdicts } from '../../english/check/rules.ts'
import { verifyEnglish } from '../../english/check/verify.ts'
import { makeEnglish } from '../../english/english.ts'
import { frac, type Frac } from '../../frac.ts'
import { parse, plainText, tex } from '../../math/alg/expr.ts'
import { CHECKERS } from '../../math/check/index.ts'
import { mathById } from '../../math/index.ts'
import { verify } from '../../math/verify.ts'
import { HE, STRAIGHT, VOICE } from '../../plain/check/checks.ts'
import { CHECK_SAT } from '../check.ts'
import { SAT } from '../index.ts'
import { couldBe, mathId, mathProblem } from './borrow.ts'
import { CHECK_SETS, seen, untrue } from './check.ts'
import { loadHalf, shelfOf } from './index.ts'
import { value } from '../check.ts'
import { askItem, HALVES, SHARE, type Item, type Question } from './kit.ts'
import { TEXTS } from './texts.ts'
import { judgeTyped, readTyped, valueText } from './typed.ts'

beforeAll(async () => { await loadHalf('words'); await loadHalf('math') })
/** What's made here gets 200 of each. What's borrowed has its own tests at home, so fewer do. */
const SEEDS = 200, OTHERS = 60
const items = (): Item[] => HALVES.flatMap((h) => shelfOf(h).items)
const from = (start: string): Item[] => items().filter((x) => x.from.startsWith(start))
const each = (x: Item, n = SEEDS): Question[] => Array.from({ length: x.same ? 4 : n }, (_, s) => askItem(x, s * 7919 + 3))
const num = (x: Frac): number => Number(x.p) / Number(x.q)
const near = (a: number, b: number): boolean => Math.abs(a - b) < 1e-6 * Math.max(1, Math.abs(a), Math.abs(b))
const key = (q: Question): string => q.options.find((o) => o.right)!.text

describe('what’s made for the mixed sets', () => {
  it('is worked out again by a checker of its own, 200 seeds each', () => {
    const off: string[] = [], names = new Set(from('new.').filter((x) => !x.same).map((x) => x.from.slice(4)))
    expect([...names].sort()).toEqual(Object.keys(CHECK_SETS).sort())
    for (const x of from('new.')) if (!x.same) for (const q of each(x)) {
      try {
        const s = seen(q), got = CHECK_SETS[x.from.slice(4)](s)
        if (q.typed ? !near(got as number, num(q.typed.value)) : got !== key(q)) off.push(`${x.from} ${q.seed}: ${got}, not ${q.typed ? valueText(q.typed.value) : key(q)}`)
        if (x.lesson === 'sat.notes') off.push(...untrue(s))
      } catch (e) { off.push(`${x.from} ${q.seed}: ${(e as Error).message}`) }
    }
    expect(off.slice(0, 20)).toEqual([])
  }, 90_000)
  it('comes out in many ways', () => {
    for (const x of from('new.')) if (!x.same && x.lesson !== 'sat.notes') expect(new Set(each(x).map((q) => JSON.stringify([q.text, q.rows, q.ask, q.chart]))).size, x.from).toBeGreaterThan(x.from.includes('stretched') ? 8 : 60)
  }, 90_000)
  it('gives no right answer away by its length', () => {
    for (const x of from('new.')) if (!x.same && !x.types) {
      const all = each(x), L = (t: string) => t.replace(/`/g, '').length
      const most = all.filter((q) => q.options.every((o) => o.right || L(o.text) < L(key(q)))).length, least = all.filter((q) => q.options.every((o) => o.right || L(o.text) > L(key(q)))).length
      expect(most / all.length, `${x.from}, longest`).toBeLessThan(0.55); expect(least / all.length, `${x.from}, shortest`).toBeLessThan(0.7)
    }
    const longest = TEXTS.filter((t) => t.options.every((o) => o.right || o.text.length < t.options.find((r) => r.right)!.text.length)).length
    expect(longest / TEXTS.length).toBeLessThan(0.4)
    for (const t of TEXTS) { const n = t.options.map((o) => o.text.length); if (Math.max(...n) > 16) expect(Math.max(...n) / Math.min(...n), t.name).toBeLessThan(1.6) }
  }, 90_000)
  it('has 8 to 12 texts of 60 to 120 words, each standing on a fact or plainly made up', () => {
    const facts = Object.keys((JSON.parse(raw) as { facts: object }).facts)
    expect(TEXTS.length).toBeGreaterThanOrEqual(8); expect(TEXTS.length).toBeLessThanOrEqual(12)
    for (const t of TEXTS) {
      const n = [...t.text, ...t.after].join(' ').split(/\s+/).length; expect(n, t.name).toBeGreaterThanOrEqual(60); expect(n, t.name).toBeLessThanOrEqual(120)
      expect(t.facts.length, t.name).toBeGreaterThan(0); for (const f of t.facts) if (f !== 'own') expect(facts, t.name).toContain(f)
    }
  })
})

describe('what’s borrowed', () => {
  it('keeps the SAT lessons’ keys', () => {
    const off: string[] = []
    for (const x of from('les.')) {
      const id = `${x.lesson}/${x.from.split('.')[3]}`, check = CHECK_SAT[id]
      if (!check) { expect(x.same, x.from).toBe(true); continue }
      for (const q of each(x, OTHERS)) {
        const s = seen(q), all = [...q.text, ...(q.rows ?? []).map((r) => r.join(' ')), ...(q.code ?? []), ...(s.picture ? [s.picture] : []), q.ask].join('\n')
        const got = check({ all, rows: s.rows, code: q.code ?? [], options: s.options, nums: numbers(all), row: (starts) => numbers(s.rows.find((r) => r[0].startsWith(starts))!.slice(1).join(' ')) })
        if (q.typed ? !near(got as number, num(q.typed.value)) : typeof got === 'number' ? !near(got, Number(key(q).replace(/[^\d.−]/g, '').replace('−', '-'))) : got !== key(q)) off.push(`${x.from} ${q.seed}: ${got}`)
      }
    }
    expect(off.slice(0, 20)).toEqual([])
  })
  it('keeps grammar’s keys', () => {
    const off: string[] = []
    for (const x of from('gr.')) { const [, skill, tier] = x.from.split('.'); for (const q of each(x, OTHERS)) { const p = makeEnglish(`en.g.${skill}`, q.seed, Number(tier) as 1); off.push(...verifyEnglish(p)); if (p.answer.text !== key(q)) off.push(`${x.from} ${q.seed}`) } }
    expect(off.slice(0, 20)).toEqual([])
  })
  it('has only whole verbs to match with a subject, three of them wrong by the grammar checker’s own rules', () => {
    const off: string[] = []
    for (const x of from('gr.')) { const [, skill, tier] = x.from.split('.'); if (/^d0[12379]$/.test(skill)) for (const q of each(x, OTHERS)) {
      const p = makeEnglish(`en.g.${skill}`, q.seed, Number(tier) as 1), texts = q.options.map((o) => o.text), found = verdicts(p.tech, p.prompt, texts)
      if (texts.some((t) => /^(\S+ )?ha(s|ve) \S+ing\b/.test(t))) off.push(`${x.from}: ${texts.join(' / ')}`)
      q.options.forEach((o, i) => { if (!!o.right !== !found[i].length) off.push(`${x.from} ${q.text[0]}: ${o.text}, ${found[i].join()}`) })
    } }
    expect([...new Set(off)].slice(0, 20)).toEqual([])
    const d = each(items().find((x) => x.from === 'gr.d07.3')!, 200).find((q) => q.text[0].startsWith('Beyond the last houses'))!; expect(d.options.map((o) => o.text).sort()).toEqual(['are beginning', 'begin', 'begins', 'have begun'])
  })
  // Two halves, so no one test runs long.
  for (const half of [0, 1]) it(`keeps math’s keys, and rules every wrong choice out with math’s own checker (${half + 1} of 2)`, () => {
    const off: string[] = []
    for (const [i, x] of from('ma.').entries()) if (i % 2 === half) {
      const id = mathId(x.from), tier = Number(x.from.split('.')[3]) as 2 | 3, g = mathById.get(id)!
      for (const q of each(x, OTHERS)) {
        const { p } = mathProblem(id, tier, !x.types, q.seed), a = p.answer
        off.push(...verify(g, p, CHECKERS[id], { steps: false }))
        const truth = CHECKERS[id](p.prompt, seen(q).picture, a.kind === 'choice' ? a.options.map((o) => o.text) : undefined)
        if (q.typed) { if (typeof truth === 'function' ? !truth(valueText(q.typed.value).split(',')[0]) : !near(num(truth as Frac), num(q.typed.value))) off.push(`${x.from} ${q.seed}: typed`) }
        else for (const o of q.options) { const t = o.text.replace(/`/g, ''), ok = typeof truth === 'function' ? truth(t) : typeof truth === 'string' ? truth === o.text : near(num(truth as Frac), numberOf(t)); if (ok !== !!o.right) off.push(`${x.from} ${q.seed}: ${t} is ${ok}`) }
      }
    }
    expect(off.slice(0, 20)).toEqual([])
  }, 90_000)
})
const numbers = (s: string): number[] => [...s.matchAll(/(−)?\$?(\d{1,3}(?:,\d{3})+(?:\.\d+)?|\d+(?:\.\d+)?)/g)].map((m) => Number(m[2].replace(/,/g, '')) * (m[1] ? -1 : 1))
const numberOf = (s: string): number => { const [a, b = '1'] = s.replace('−', '-').replace(/,/g, '').split('/'); return Number(a) / Number(b) }

describe('every question a set can ask', () => {
  it('has one right choice of four and a reason against each of the others, or a number and slips that aren’t it', () => {
    const off: string[] = []
    for (const x of items()) for (const q of each(x, 60)) {
      const where = `${x.from} ${q.seed}`, right = q.options.filter((o) => o.right)
      if (!!q.typed === q.options.length > 0 || !!q.typed !== x.types) off.push(`${where}: neither or both`)
      if (q.typed) { if (q.typed.slips.some(([s]) => near(num(s), num(q.typed!.value)))) off.push(`${where}: a slip is right`); if (!judgeTyped(q.typed, valueText(q.typed.value).split(', or ')[0]).right) off.push(`${where}: ${valueText(q.typed.value)} isn’t read as right`) }
      else {
        if (q.options.length !== 4 || right.length !== 1) off.push(`${where}: ${right.length} right of ${q.options.length}`)
        if (new Set(q.options.map((o) => o.text)).size !== 4) off.push(`${where}: two alike`)
        for (const o of q.options) if (!o.right && !o.why) off.push(`${where}: no reason against ${o.text}`)
      }
      if (!q.why.length || !q.ask) off.push(`${where}: no reason, or nothing asked`)
      if (!SAT.skillOf(q.lesson)) off.push(`${where}: no lesson ${q.lesson}`)
    }
    expect(off.slice(0, 20)).toEqual([])
  }, 90_000)
  it('can be asked the same again from its name and its seed', () => {
    for (const h of HALVES) { const { items, byFrom } = shelfOf(h); expect(byFrom.size).toBe(items.length); for (const x of items) expect(askItem(byFrom.get(x.from)!, 12), x.from).toEqual(askItem(x, 12)) }
  })
  it('has whole degrees to choose from, so the one fraction isn’t plainly wrong', () => {
    for (const q of each(items().find((x) => x.from === 'new.the-angle-pick')!)) for (const o of q.options) expect(o.text).toMatch(/^\d+°$/)
  })
  it('asks which one, where there are four, and never says to write it', () => {
    for (const x of from('ma.')) if (!x.types) for (const q of each(x, 60)) expect(q.ask, x.from).not.toMatch(/\bWrite\b|^Solve|Answer as|the edges of/)
  })
  it('has no choice that can’t be, going by the story: more ferns than plants, half a van, a taco for more than the order', () => {
    expect([14, 45, 12.5].map(couldBe('Kofi buys 44 plants for $238. Ferns cost $7 each and herbs cost $2 each.', 'How many of the plants are herbs?'))).toEqual([true, false, false])
    expect([5, 24, 16, 15].map(couldBe('Four tacos and 2 drinks cost $24. Two tacos and 3 drinks cost $16.', 'How much is one taco, in dollars?'))).toEqual([true, false, false, true])
    for (const x of from('ma.9.05')) if (!x.types) for (const q of each(x, 300)) { const could = couldBe(q.text[0], q.ask); for (const o of q.options) expect(could(Number(o.text.replace(/,/g, ''))), `${q.text[0]} ${o.text}`).toBe(true) }
  })
  it('has six kinds or more that turn on an idea, both typed and with choices, in every part of math', () => {
    const deep = shelfOf('math').items.filter((x) => x.deep); expect(deep.length).toBeGreaterThanOrEqual(12)
    for (const [area] of SHARE.math) for (const types of [true, false]) expect(deep.filter((x) => x.area === area && x.types === types).length, area).toBeGreaterThanOrEqual(3)
    for (const x of deep) expect(x.level).toBe(3)
  })
  it('has ten kinds and more past those, some with an answer in letters, in every part of math', () => {
    const top = shelfOf('math').items.filter((x) => x.top), kinds = new Set(top.map((x) => x.from.replace(/-pick$/, ''))); expect(kinds.size).toBeGreaterThanOrEqual(29)
    for (const [area] of SHARE.math) for (const types of [true, false]) expect(new Set(top.filter((x) => x.area === area && x.types === types)).size, area).toBeGreaterThanOrEqual(types ? 2 : 4)
    for (const x of top) expect(x.deep && x.level === 3, x.from).toBe(true)
    // A letter in every choice, or in the question, or a story that has to be set up.
    const letters = top.filter((x) => each(x, 20).every((q) => q.options.length > 0 && q.options.filter((o) => /[a-z]/.test(o.text)).length >= 3)); expect(letters.length).toBeGreaterThanOrEqual(10)
    for (const name of ['same-road', 'refill', 'after-that', 'give-or-take', 'back-to-all', 'round-slice']) for (const q of each(items().find((x) => x.from === `new.${name}`)!)) { const n = [...q.text, q.ask].join(' ').split(/\s+/).length; expect(n, name).toBeGreaterThanOrEqual(40); expect(n, name).toBeLessThanOrEqual(72) }
  })
  it('goes to the hardest answers a step at a time, one short line each', () => {
    const off = new Set<string>()
    for (const x of items().filter((x) => x.top)) for (const q of each(x, 60)) {
      if (q.why.length !== 1 || !q.steps || q.steps.length < 3 || q.steps.length > 6) off.add(`${x.from}: ${q.steps?.length} steps`)
      for (const t of q.steps ?? []) {
        const plain = plainText(t); if (plain.length > 130) off.add(`${x.from}: ${plain.length} letters, ${plain}`)
        for (const re of [VOICE, HE, STRAIGHT, /NaN|undefined|Infinity|\+ −|\d\.\d{5}|\.\.|\b1[a-z]\b(?! )/]) { const m = re.exec(plain); if (m) off.add(`${x.from}: “${m[0]}” in “${plain}”`) }
      }
    }
    expect([...off]).toEqual([])
  })
  it('comes from every part of the test, and typed only in math', () => {
    for (const h of HALVES) { for (const [area, n] of SHARE[h]) { expect(n).toBeGreaterThan(0); for (const level of [2, 3]) expect(shelfOf(h).items.filter((x) => x.area === area && x.level === level).length, `${area} ${level}`).toBeGreaterThanOrEqual(3) } expect(SHARE[h].reduce((t, [, n]) => t + n, 0)).toBe(100) }
    expect(shelfOf('words').items.some((x) => x.types)).toBe(false)
  })
  it('speaks plainly, in short sentences, and is no wall of text', () => {
    const off = new Set<string>()
    for (const x of items().filter((x) => x.from.startsWith('new.'))) for (const q of each(x, 40)) {
      for (const t of [...q.text, q.ask, ...q.why, ...q.options.flatMap((o) => [o.text, o.why ?? '']), ...(q.typed?.slips ?? []).map(([, w]) => w)]) {
        for (const [name, re] of [['voice', VOICE], ['pronoun', HE], ['straight quote', STRAIGHT], ['broken', /NaN|undefined|Infinity|\+ −|\d\.\d{5}|\.\./]] as const) { const m = re.exec(t.replace(/`/g, '')); if (m) off.add(`${x.from}: ${name} “${m[0]}” in “${t.slice(0, 70)}”`) }
      }
      for (const o of q.options) if ((o.why ?? '').length > 130) off.add(`${x.from}: a long reason, ${o.why}`)
      if (q.why.length > 3 || q.why.some((w) => w.length > 175)) off.add(`${x.from}: a long why`)
    }
    expect([...off]).toEqual([])
  })
})

describe('choices that don’t rule themselves out, for every seed', () => {
  const the = (name: string): Item => items().find((x) => x.from === name)!, plain = (s: string) => s.replace(/`/g, ''), worth = (s: string) => numberOf(plain(s).replace(/°$/, ''))
  it('have the letter in all four, where it’s asked for in terms of one', () => {
    let n = 0
    for (const x of items().filter((x) => x.area && !x.types && SHARE.math.some(([a]) => a === x.area))) for (const q of each(x, 100)) {
      const m = /in terms of ([a-z])(?: and ([a-z]))?\?/.exec(plain(q.ask)); if (!m) continue
      n++; for (const letter of m.slice(1).filter(Boolean)) for (const o of q.options) expect(plain(o.text).replace(/[a-z\d]+ root of/g, ''), `${x.from} ${q.seed}`).toContain(letter)
    }
    expect(n).toBeGreaterThan(700)
  })
  it('never put a sine or a cosine over 1', () => {
    let n = 0
    for (const x of items().filter((x) => !x.types && x.area === 'figures')) for (const q of each(x)) if (/(?:What is (?:sin|cos) [A-Z]\b|What’s the (?:sine|cosine) of)/.test(q.ask)) { n++; for (const o of q.options) { expect(worth(o.text), `${x.from} ${q.seed}: ${o.text}`).toBeLessThan(1); expect(worth(o.text)).toBeGreaterThan(0) } }
    expect(n).toBeGreaterThan(200)
  })
  it('come in two pairs that add up to 90, for a sine that’s a cosine, with the right one at an end about half of the time', () => {
    let end = 0
    for (const q of each(the('new.to-ninety-pick'))) { const v = q.options.map((o) => worth(o.text)); expect(v[0] + v[3], String(q.seed)).toBe(90); expect(v[1] + v[2], String(q.seed)).toBe(90); if (q.options[0].right || q.options[3].right) end++ }
    expect(end).toBeGreaterThan(SEEDS * 0.35); expect(end).toBeLessThan(SEEDS * 0.65)
  })
  it('stay under the top of a parabola, two or more of them over a straight line to it', () => {
    for (const q of each(the('new.arch-pick'))) {
      const [w, h, t] = [...`${q.text[0]} ${q.ask}`.matchAll(/\d+/g)].map((m) => Number(m[0])), v = q.options.map((o) => worth(o.text))
      expect(Math.max(...v), `${q.seed}`).toBeLessThan(h); expect(Math.min(...v)).toBeGreaterThan(0); expect(v.filter((y) => y > h * t / (w / 2)).length, `${q.seed}`).toBeGreaterThanOrEqual(2)
    }
  })
  it('have one line of fit that comes from counting squares', () => {
    let n = 0
    for (const name of ['new.best-line', 'ma.22.10.3.picks']) for (const q of each(the(name))) {
      if (!/Which line fits/.test(q.ask)) continue
      n++; const [wx, wy] = numbers(/Each square is .+? up/.exec(seen(q).picture)![0]), slope = (s: string) => value(plain(s).replace('y = ', ''), { x: 1 }) - value(plain(s).replace('y = ', ''), { x: 0 }), right = slope(key(q))
      expect(wx === wy, `${name} ${q.seed}`).toBe(false); expect(q.options.filter((o) => near(slope(o.text), right * wx / wy)).length, `${name} ${q.seed}`).toBe(1)
    }
    expect(n).toBeGreaterThan(220)
  })
  it('come on the right side of the end that a survey gives', () => {
    for (const q of each(the('new.give-or-take-pick'))) { const m = /between (what number and )?([\d,]+)/.exec(q.ask)!, given = worth(m[2]); for (const o of q.options) expect(worth(o.text) < given, `${q.seed}`).toBe(!!m[1]) }
  })
})

describe('what a question has to say', () => {
  const the = (name: string): Item => items().find((x) => x.from === name)!, all = (q: Question) => [...q.text, q.ask].join('\n').replace(/`/g, '')
  it('names every letter that stands for one number as a constant', () => {
    const LETTERS: Readonly<Record<string, string>> = { 'same-line': 'k', touches: 'k', 'two-rows': 'a b', swapped: 'a b', 'closed-in': 'm', 'twice-k': 'k', misses: 'k', 'a-factor': 'k', 'every-x': 'a b', leaning: 'c', 'turn-about': 'a', 'three-of': 'a h k', 'end-in-a': 'a c', 'two-roots': 'k', 'two-clues': 'a b', 'left-over': 'a b k', 'root-powers': 'a b', 'twice-over': 'a b', threaded: 'k', 'one-touch': 'k', matched: 'a b c', 'axis-touch': 'c' }
    for (const [name, letters] of Object.entries(LETTERS)) for (const q of each(the(`new.${name}`), 40)) { const said = all(q).split(/(?<=\.)\s/).filter((s) => /constant/.test(s)).join(' '); for (const x of letters.split(' ')) expect(said, `new.${name}: ${x}`).toMatch(new RegExp(`(?<![a-z])${x}(?![a-z])`)) }
    for (const q of each(the('new.far-apart'))) expect(all(q)).toMatch(/\n[bc] is a (?:positive )?constant\./)
  })
  it('says that both mixtures are well mixed, before anything is taken out', () => {
    for (const q of each(the('new.refill'))) { expect(q.text[0].match(/well-mixed/g), q.text[0]).toHaveLength(2); expect(q.text[0].split('. ')[0]).toContain('well-mixed') }
  })
  it('puts a plus or a minus first only where it’s needed: (15 − k), and not (−k + 15)', () => { for (const q of [...each(the('new.twice-k')), ...each(the('new.twice-k-pick'))]) expect(all(q)).not.toMatch(/\(−/) })
  it('draws a cube root as one', () => {
    let n = 0
    for (const q of each(the('new.root-powers'))) for (const m of q.text[0].matchAll(/`([^`]+)`/g)) { const drawn = tex(parse(m[1])), cube = /cube root/.test(m[1]); expect(drawn.includes('\\sqrt[3]'), m[1]).toBe(cube); if (cube) n++; expect(drawn).not.toMatch(/root/) }
    expect(n).toBeGreaterThan(50)
  })
  it('asks what the counts would be at one share in both rows, of a table whose totals all differ', () => {
    let n = 0
    for (const q of each(the('ma.22.08.3.types'), 400)) {
      const s = all(q); if (!/Suppose/.test(s)) continue
      n++; expect(s).toMatch(/^The table shows [^.]+\. Suppose the share of .+ (?:were|had been) the same .+, and every total in the table stayed the same\.\nHow many of the .+ would .+\?$/)
      const rows = [...seen(q).picture.matchAll(/: (\d+), (\d+), (\d+)\./g)].map((m) => m.slice(1).map(Number)); expect(rows).toHaveLength(3); expect(rows[0][2], s).not.toBe(rows[1][2]); expect(rows[2][0], s).not.toBe(rows[2][1])
    }
    expect(n).toBeGreaterThan(80)
  })
})

describe('a number that’s typed', () => {
  const T = (v: Frac) => ({ value: v, unit: '', slips: [[frac(2, 7), 'upside down']] as const })
  it('can be whole, a decimal or a fraction, in any terms', () => {
    for (const s of ['3.5', '7/2', '14/4', ' 3.50 ', '$3.5', '7 / 2', '3,500/1000']) expect(judgeTyped(T(frac(7, 2)), s).right, s).toBe(true)
    for (const s of ['−1/2', '-1/2', '-.5', '−0.5', '– 0.5']) expect(judgeTyped(T(frac(-1, 2)), s).right, s).toBe(true)
    expect(judgeTyped(T(frac(1200)), '1,200').right).toBe(true); expect(judgeTyped(T(frac(1200)), '12,00').right).toBe(false)
  })
  it('that never ends needs three decimals, cut off or rounded', () => {
    for (const s of ['.666', '0.667', '0.6667', '2/3']) expect(judgeTyped(T(frac(2, 3)), s).right, s).toBe(true)
    for (const s of ['0.67', '.66']) expect(judgeTyped(T(frac(2, 3)), s), s).toEqual({ right: false, note: 'That’s cut too short. Give at least three decimals, or the fraction.' })
    expect(judgeTyped(T(frac(40, 3)), '13.33').right).toBe(true); expect(judgeTyped(T(frac(2, 3)), '0.665').right).toBe(false)
  })
  it('fills the box with four digits, wherever the point is', () => {
    expect(judgeTyped(T(frac(400, 3)), '133.3').right).toBe(true); expect(judgeTyped(T(frac(400, 3)), '133').right).toBe(false)
    expect(judgeTyped(T(frac(-40, 3)), '−13.33').right).toBe(true); expect(judgeTyped(T(frac(40, 3)), '13.3').note).toContain('too short')
  })
  it('isn’t guessed at', () => {
    for (const s of ['', 'x', '1 1/2', '3/0', '1/2/3', '..5', '5-', '1e3']) expect(readTyped(s), s).toBeNull()
    expect(judgeTyped(T(frac(7, 2)), '4/14').note).toBe('upside down')
    expect(valueText(frac(7, 2))).toBe('7/2, or 3.5'); expect(valueText(frac(2, 3))).toBe('2/3'); expect(valueText(frac(-4))).toBe('−4')
  })
})
