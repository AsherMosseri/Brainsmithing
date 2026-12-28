// The checks every page made of plain lessons has to pass, for its own test to
// run: shapes, ways of writing that give an answer away, and every made question
// worked out twice. Test code.

import { describe, expect, it } from 'vitest'
import { climb } from '../../../subjects/plain/course.ts'
import { judge } from '../judge.ts'
import { KINDS, type Kind, type Option } from '../kit.ts'
import { keyAnswer, keyText, kindsOf, ready, rightPicks, type Bank, type Problem } from '../problem.ts'
import { printed, type Checkers } from './read.ts'

const SEEDS = 400
/** Not counting the mark that a line of a list starts with. */
const words = (s: string): number => s.split(/\s+/).filter((w) => w && w !== '-').length
const face = (p: Problem): string => JSON.stringify([p.kind, p.scene, p.ask, p.options.map((o) => o.text).sort()])
/** Words that make a claim too big to be true, and ones that make it safe. */
const ABSOLUTE = /\b(always|never|only|all|none|every|nobody|no one|everyone|anything|nothing|impossible|must)\b/i, CAREFUL = /\b(?:(?:usually|often|may|might|could|likely|probably|sometimes|generally|tends?)\b|about (?:\d|as |half|the same))/i
const BANNED = /\ball of the above|none of the above|both a and b|\bneither of\b/i
/** The voice of a brochure, a textbook or a machine; and pronouns nobody gave. */
export const VOICE = /—|\b(delve|leverage|utilize|crucial|pivotal|robust|seamless|empower|unlock|navigate the|landscape|journey|it is important to note|in today’s (?:world|age|fast)|game.changer|dive in|furthermore|moreover|whilst|colour|favour|organise|realise|behaviour|centre|cheque)\b|great job|well done/i
/** Zheng He is a name. */
export const HE = /\b(?<!Zheng )(he|she|him|her|his|hers|himself|herself)\b/i
/** "The first two need air. The third doesn’t." */
const LEANS = /\b(?:the|these|those) (?:first|last|other) (?:two|three|four)\b|\bthe (?:second|third|fourth|fifth|last) (?:one )?(?:is|isn’t|does|doesn’t|needs|can|can’t)\b|\bthe (?:former|latter)\b|\b(?:first|second|third|fourth|last) (?:choice|option|answer)s?\b/i
export const STRAIGHT = /['"]/

interface Spot { where: string; text: string }
/** Everything a page says, and where. */
export function spoken(bank: Bank): Spot[] {
  const out: Spot[] = []
  for (const u of bank.units) out.push({ where: u.title, text: u.title })
  for (const s of bank.skills) {
    out.push(...[s.title, s.idea, s.hint, ...s.example.notes, ...(s.example.scene.text ?? []), ...(s.example.scene.rows ?? []).flat()].map((text) => ({ where: s.id, text })))
    for (const kind of kindsOf(s)) for (let i = 0; i < s.bank[kind]!.length * 6; i++) {
      const p = bank.problem(s.id, kind, i), where = `${s.id}/${p.maker}`
      out.push(...[p.ask, p.why, p.then ?? '', p.look ?? '', ...(p.scene.text ?? []), ...(p.scene.rows ?? []).flat(), ...p.options.flatMap((o) => [o.text, o.why ?? '']), ...p.slips.map(([, w]) => w)].filter(Boolean).map((text) => ({ where, text })))
    }
  }
  return out
}
/** The written questions, once each. */
export function written(bank: Bank): Problem[] {
  return bank.skills.flatMap((s) => kindsOf(s).flatMap((kind) => s.bank[kind]!.flatMap(([name], i) => (name in s.cites ? [bank.problem(s.id, kind, i)] : []))))
}

export function checkBank(bank: Bank, prefix: string, checkers: Checkers, few: { choose: number }) {
  describe('its skills', () => {
    it('are 20 to 24 in 5 or 6 units, with ids that hold and a short idea', () => {
      expect(bank.skills.length).toBeGreaterThanOrEqual(20); expect(bank.skills.length).toBeLessThanOrEqual(24)
      expect(bank.units.length).toBeGreaterThanOrEqual(5); expect(bank.units.length).toBeLessThanOrEqual(6)
      expect(new Set(bank.skills.map((s) => s.id)).size).toBe(bank.skills.length)
      for (const s of bank.skills) {
        expect(s.id).toMatch(new RegExp(`^${prefix.replace(/\./g, '\\.')}[a-z0-9-]+$`))
        expect(words(s.idea), s.id).toBeLessThanOrEqual(80); expect(words(s.idea), s.id).toBeGreaterThan(30); expect(words(s.hint), s.id).toBeLessThanOrEqual(30)
        expect(s.example.notes.length, s.id).toBeGreaterThan(0); expect(s.facts.length, s.id).toBeGreaterThan(0)
      }
    })
    it('each ask in three ways or more, with twelve questions or more that are different', () => {
      for (const s of bank.skills) {
        const kinds = kindsOf(s), faces = new Set<string>(), per: Partial<Record<Kind, Set<string>>> = {}
        for (const k of kinds) { const got = per[k] = new Set<string>(); for (let i = 0; i < 200; i++) { const f = face(bank.problem(s.id, k, i)); got.add(f); faces.add(f) } }
        expect(kinds.length, s.id).toBeGreaterThanOrEqual(3); expect(faces.size, s.id).toBeGreaterThanOrEqual(12)
        // A lesson never has to ask one thing twice.
        const asked = climb(kinds)
        for (const k of kinds) expect(per[k]!.size, `${s.id} ${k}`).toBeGreaterThanOrEqual(asked.filter((x) => x === k).length)
        expect(asked.length, s.id).toBeGreaterThanOrEqual(5); expect(new Set(kinds.flatMap((k) => s.bank[k]!.map(([n]) => n))).size, s.id).toBe(kinds.reduce((n, k) => n + s.bank[k]!.length, 0))
      }
    })
  })

  describe('its questions', () => {
    it('are the same for the same seed, and their key is right and nothing else is', () => {
      for (const s of bank.skills) for (const kind of kindsOf(s)) for (let i = 0; i < 60; i++) {
        const p = bank.problem(s.id, kind, i), where = `${s.id}/${p.maker} ${i}`, key = keyAnswer(p)
        expect(bank.problem(s.id, kind, i)).toEqual(p)
        expect(ready(p, key), where).toBe(true); expect(judge(p, key).v, where).toBe('right'); expect(p.why, where).toBeTruthy()
        if (kind === 'choose' || kind === 'predict' || kind === 'wrong' || kind === 'sure') p.options.forEach((o, n) => expect(judge(p, { typed: '', picks: [n], sure: 70 }).v, `${where} ${n}`).toBe(o.right ? 'right' : 'miss'))
        if (kind === 'all') { const n = p.options.length, right = rightPicks(p).join(); for (let m = 1; m < 2 ** n; m++) { const picks = Array.from({ length: n }, (_, x) => x).filter((x) => m & (1 << x)); expect(judge(p, { typed: '', picks }).v === 'right', where).toBe(picks.join() === right) } }
        if (kind === 'order') expect(judge(p, { typed: '', picks: p.options.map((_, n) => n) }).v, where).toBe('miss')
        for (const [x] of p.slips) if (p.num && judge(p, { typed: String(x), picks: [] }).v === 'right') expect(Number(x), where).toBeCloseTo(p.num!.value, 1)
      }
    })
    it('have wrong answers someone could type, each listed once, and a unit that says nothing of the number', () => {
      const off = new Set<string>()
      for (const s of bank.skills) for (const kind of ['number', 'word'] as const) s.bank[kind]?.forEach(([maker], i, makers) => {
        const units = new Set<string>()
        for (let n = 0; n < 200; n++) {
          const p = bank.problem(s.id, kind, i + n * makers.length), where = `${s.id}/${maker}`, step = 10 ** -(p.num?.places ?? 0)
          p.slips.forEach(([x], at) => {
            if (typeof x === 'number' && String(x).replace(/^[^.]*\.?/, '').length > Math.max(2, p.num!.places)) off.add(`${where}: nobody types ${x}`)
            if (p.slips.slice(0, at).some(([y]) => (p.num ? Math.abs(Number(x) - Number(y)) < step / 2 : x === y))) off.add(`${where}: ${x} is listed twice`)
          })
          if (p.num) units.add(p.num.unit)
        }
        for (const u of units) if (units.has(`${u}s`) || units.has(`${u}es`)) off.add(`${s.id}/${maker}: “${u}” beside the box gives the 1 away`)
      })
      expect([...off]).toEqual([])
    })
    it('never lean on the places of choices that are shuffled', () => {
      const off = new Set<string>()
      for (const p of all(bank)) if (p.kind === 'choose' || p.kind === 'predict' || p.kind === 'all') for (const t of [p.why, p.then ?? '', p.look ?? '', ...p.options.map((o) => o.why ?? '')]) if (LEANS.test(t)) off.add(`${p.skill}/${p.maker}: ${t}`)
      expect([...off]).toEqual([])
    })
    it('say something of its own about each wrong choice, not the reason that’s shown to everyone', () => {
      const off = new Set<string>()
      for (const p of all(bank)) for (const o of p.options) if (!o.right && o.why === p.why) off.add(`${p.skill}/${p.maker}: ${o.why}`)
      expect([...off]).toEqual([])
    })
    it('have choices of the right shape, with a reason for each wrong one', () => {
      for (const p of all(bank)) {
        const where = `${p.skill}/${p.maker}`, right = p.options.filter((o) => o.right).length, n = p.options.length
        if (p.kind === 'choose') expect([right, n], where).toEqual([1, 4])
        if (p.kind === 'predict') { expect(right, where).toBe(1); expect(n >= 2 && n <= 4, where).toBe(true); expect(p.then, where).toBeTruthy() }
        if (p.kind === 'wrong') { expect(right, where).toBe(1); expect(n >= 3 && n <= 6, where).toBe(true) }
        if (p.kind === 'all') { expect(right >= 1 && right < n, where).toBe(true); expect(n >= 4 && n <= 6, where).toBe(true) }
        if (p.kind === 'order') expect(n >= 3 && n <= 6, where).toBe(true)
        if (p.kind === 'number') expect(p.num, where).not.toBeNull()
        if (p.kind === 'word') expect(p.words.length, where).toBeGreaterThan(0)
        expect(new Set(p.options.map((o) => o.text.toLowerCase().replace(/[^\p{L}\p{N}$%.¢−-]/gu, ''))).size, where).toBe(n)
        if (p.kind !== 'order' && p.kind !== 'sure') for (const o of p.options) if (!o.right) expect(o.why, `${where}: ${o.text}`).toBeTruthy()
      }
    })
    it('fit a phone: a short question, a short scene, one or two lines of why', () => {
      const long: string[] = []
      for (const p of all(bank)) {
        const where = `${p.skill}/${p.maker}`
        if (words(p.ask) > 32) long.push(`${where}: asks in ${words(p.ask)}`)
        if (words((p.scene.text ?? []).join(' ')) > 62) long.push(`${where}: scene of ${words((p.scene.text ?? []).join(' '))}`)
        if (words(p.why) > 46) long.push(`${where}: why of ${words(p.why)}`)
        for (const o of p.options) { if (words(o.text) > 26) long.push(`${where}: a choice of ${words(o.text)}`); if (words(o.why ?? '') > 32) long.push(`${where}: a reason of ${words(o.why!)}`) }
      }
      expect([...new Set(long)]).toEqual([])
    })
  })

  describe('its choices', () => {
    const list = written(bank).filter((p) => p.kind !== 'order' && p.kind !== 'sure' && p.options.length > 0), picks = list.filter((p) => p.kind === 'choose' || p.kind === 'predict')
    it('are few where one of four would do', () => { expect(bank.skills.reduce((n, s) => n + (s.bank.choose?.length ?? 0), 0)).toBeLessThanOrEqual(few.choose) })
    it('never say “all of the above”, and don’t give the right one away by its length', () => {
      const off: string[] = [], size = (o: Option) => o.text.length
      let longest = 0, shortest = 0
      for (const p of list) for (const o of p.options) if (BANNED.test(o.text)) off.push(`${p.skill}/${p.maker}: ${o.text}`)
      for (const p of picks) {
        const right = p.options.find((o) => o.right)!, rest = p.options.filter((o) => !o.right).map(size).sort((a, b) => a - b), middle = rest[rest.length >> 1]
        if (size(right) > rest.at(-1)!) longest++
        if (size(right) < rest[0]) shortest++
        if (size(right) > rest.at(-1)! && size(right) > middle * 1.4 && size(right) > 24) off.push(`${p.skill}/${p.maker}: the right one is ${size(right)} long, the others about ${middle}`)
      }
      expect(off).toEqual([]); expect(longest / picks.length).toBeLessThan(0.45); expect(shortest / picks.length).toBeLessThan(0.5)
    })
    it('don’t give it away by a word: “always” only in wrong ones, “usually” only in the right one, or a word of the question only in the right one', () => {
      const off: string[] = []
      for (const p of list) {
        const where = `${p.skill}/${p.maker}`, right = p.options.filter((o) => o.right).map((o) => o.text), wrong = p.options.filter((o) => !o.right).map((o) => o.text)
        if (wrong.filter((t) => ABSOLUTE.test(t)).length > 1 && !right.some((t) => ABSOLUTE.test(t))) off.push(`${where}: big words only in wrong ones`)
        if (p.kind !== 'wrong' && right.some((t) => CAREFUL.test(t)) && !wrong.some((t) => CAREFUL.test(t)) && right.every((t) => CAREFUL.test(t))) off.push(`${where}: careful words only in right ones`)
        if (p.kind === 'choose') {
          const of = (t: string) => new Set(t.toLowerCase().match(/[a-z]{5,}/g) ?? []), asked = of(p.ask)
          const told = [...of(right[0])].filter((w) => asked.has(w) && !wrong.some((t) => of(t).has(w)))
          if (told.length) off.push(`${where}: “${told.join(', ')}” is in the question and only in the right one`)
        }
      }
      expect(off).toEqual([])
    })
    it('have the right line anywhere, and as many right ones as there happen to be', () => {
      const lines = written(bank).filter((p) => p.kind === 'wrong'), at = [0, 0, 0, 0, 0, 0]
      for (const p of lines) at[rightPicks(p)[0]]++
      if (lines.length >= 8) for (const n of at) expect(n / lines.length, at.join()).toBeLessThanOrEqual(0.5)
      if (lines.length >= 8) expect(at.filter((n) => n > 0).length, at.join()).toBeGreaterThanOrEqual(3)
      const several = written(bank).filter((p) => p.kind === 'all').map((p) => rightPicks(p).length)
      expect(new Set(several).size).toBeGreaterThanOrEqual(3); for (const n of new Set(several)) expect(several.filter((x) => x === n).length / several.length, `${n} right`).toBeLessThan(0.8)
    })
  })

  describe('its made questions', () => {
    const made = bank.skills.flatMap((s) => kindsOf(s).flatMap((kind) => s.bank[kind]!.flatMap(([name], i) => (name in s.cites ? [] : [{ s, kind, name, i }]))))
    it('each have a checker, and no checker is left over', () => {
      expect(Object.keys(checkers).sort()).toEqual(made.map((m) => `${m.s.id}/${m.name}`).sort())
    })
    it('come out the same when they’re worked out again from what’s printed', () => {
      for (const { s, kind, name, i } of made) for (let n = 0; n < SEEDS; n++) {
        const p = bank.problem(s.id, kind, i + n * s.bank[kind]!.length), where = `${s.id}/${name} seed ${p.seed}: ${JSON.stringify(p.scene)} ${p.ask}`
        const got = checkers[`${s.id}/${name}`](printed(p))
        if (p.num) { expect(typeof got, where).toBe('number'); expect(got as number, where).toBeCloseTo(p.num.value, Math.min(p.num.places + 2, 6)) }
        else expect(typeof got === 'string' ? got : JSON.stringify([...(got as readonly string[])].sort()), where).toBe(typeof got === 'string' ? keyText(p) : JSON.stringify(rightPicks(p).map((x) => p.options[x].text).sort()))
        if (p.num) for (const [x, why] of p.slips) { expect(Number.isFinite(x as number), where).toBe(true); expect(why, where).toBeTruthy() }
      }
    }, 120_000)
  })

  describe('its words', () => {
    it('are plain, American, and call nobody he or she', () => {
      const off = new Set<string>()
      for (const { where, text } of spoken(bank)) {
        for (const [name, re] of [['voice', VOICE], ['pronoun', HE], ['straight quote', STRAIGHT]] as const) { const m = re.exec(text.replace(/`[^`]*`/g, '')); if (m) off.add(`${where}: ${name} “${m[0]}” in “${text.slice(0, 70)}”`) }
        for (const x of text.split(/(?<=[.?!]”?) |\n/)) if (words(x) > 34) off.add(`${where}: a sentence of ${words(x)} words: “${x.slice(0, 60)}…”`)
        if (/NaN|undefined|Infinity|\[object/.test(text)) off.add(`${where}: ${text}`)
      }
      expect([...off]).toEqual([])
    })
    it('are never the same question twice', () => {
      const seen = new Map<string, string>()
      for (const p of written(bank)) { const k = JSON.stringify([p.scene.text, p.scene.rows, p.ask, p.options.map((o) => o.text).sort()]).toLowerCase(); expect(seen.get(k), `${p.skill}/${p.maker}`).toBeUndefined(); seen.set(k, p.maker) }
    })
  })
}
/** Every question a page has, a few seeds of the made ones. */
const all = (bank: Bank): Problem[] => bank.skills.flatMap((s) => KINDS.filter((k) => s.bank[k]).flatMap((k) => Array.from({ length: s.bank[k]!.length * 12 }, (_, i) => bank.problem(s.id, k, i))))
