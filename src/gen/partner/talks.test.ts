// Every way through every talk, walked with the same code the page uses.

import { describe, expect, it } from 'vitest'
import { BIOBUZZ as G } from '../../subjects/ftc/biobuzz.ts'
import { CALLOUTS } from '../../subjects/ftc/calls.ts'
import { CHECKLIST } from '../../subjects/ftc/checklist.ts'
import { TALK_LIST } from '../../subjects/ftc/talks.ts'
import { TALKS } from './bank.ts'
import { begin, ending, isOver, linesAt, noteOf, PLAN, say, spoken, TOPICS, YOURS, type Line, type Part, type Settled, type Talk, type Topic, type Walk } from './kit.ts'

/** Every beat, with the ones that saying the plan back can open. */
const beatsOf = (t: Talk): [string, readonly Line[]][] => [...Object.entries(t.beats), ...Object.entries(t.gaps).map(([k, [, ...x]]): [string, readonly Line[]] => [`gap.${k}`, x as Line[]])]
const linesOf = (t: Talk): Line[] => beatsOf(t).flatMap(([, x]) => x)
/** Everything either one can say, once each. */
const wordsOf = (t: Talk): string[] => [t.start, ...linesOf(t).flatMap((x) => [x.say, x.back, ...(x.known ? [x.known] : [])]), ...Object.values(t.gaps).map((x) => x[0])]
const notesOf = (t: Talk): string[] => linesOf(t).flatMap((x) => Object.values(x.sets ?? {}).flatMap((s) => (typeof s === 'string' ? [s] : [...(s as readonly string[])])))
const NUMBER = /\b(?:\d+|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|fifteen|twenty|thirty|sixty|half|dozen|hundred|first|second|third)\b/gi
/** "First" and "a second" are order and a moment here, not counts. */
const numbersIn = (x: string) => (x.match(NUMBER) ?? []).map((n) => n.toLowerCase()).filter((n) => !['first', 'second'].includes(n))

/** Calls `each` at the end of every way through, and says how many there were. */
function every(t: Talk, each: (w: Walk, picked: readonly Line[]) => void): number {
  let n = 0
  const picked: Line[] = []
  const go = (w: Walk) => {
    if (isOver(w)) { n++; each(w, picked); return }
    if (picked.length > 12) throw new Error(`${t.id} goes on and on: ${picked.map((x) => x.say).join(' / ')}`)
    for (const x of linesAt(t, w)) { picked.push(x); go(say(t, w, x)); picked.pop() }
  }
  go(begin())
  return n
}

describe('the eight talks', () => {
  it('there are eight, each with its own person, and the list on the Coach page is the same', () => {
    expect(TALKS).toHaveLength(8)
    for (const k of ['id', 'name', 'who', 'scene', 'start'] as const) expect(new Set(TALKS.map((t) => t[k])).size, k).toBe(8)
    expect(TALK_LIST).toEqual(TALKS.map(({ id, name, who }) => ({ id: `talk.${id}`, name, who })))
  })

  for (const t of TALKS) describe(t.name, () => {
    it('ends, whichever lines are picked, after six to ten of them, with no line said twice', () => {
      const lengths = new Set<number>(), used = new Set<string>()
      const ways = every(t, (w) => {
        lengths.add(w.turns.length)
        const said = [t.start, ...w.turns.flatMap((x) => [x.you, x.they])]
        for (const x of said) used.add(x)
        if (new Set(said).size !== said.length) throw new Error(`said twice: ${said.filter((x, i) => said.indexOf(x) !== i).join(' / ')}`)
      })
      expect(ways).toBeGreaterThan(500)
      expect(Math.min(...lengths)).toBeGreaterThanOrEqual(6); expect(Math.max(...lengths)).toBeLessThanOrEqual(10)
      // Every beat can be come to, and every answer is heard on some way through.
      for (const x of linesOf(t)) for (const y of [x.back, ...(x.known ? [x.known] : [])]) expect(used, y).toContain(y)
    })

    it('has three or four lines to pick from wherever it stands, and each leads on to a beat that’s there', () => {
      const seen = new Set<number>()
      const go = (w: Walk, deep: number) => {
        if (isOver(w)) return
        const now = linesAt(t, w)
        seen.add(now.length)
        for (const x of now) if (deep < 11) go(say(t, w, x), deep + 1)
      }
      go(begin(), 0)
      expect([...seen].filter((n) => n < 3 || n > 4)).toEqual([])
      for (const x of linesOf(t)) expect(x.to === 'bye' || x.to in t.beats, x.say).toBe(true)
    })

    it('says nothing in two places, whether you say it or they do', () => {
      const all = [...wordsOf(t), ...Object.values(t.open).map((x) => x[1]), t.more].map((x) => x.toLowerCase())
      expect(all.filter((x, i) => all.indexOf(x) !== i)).toEqual([])
    })

    it('what’s settled at the end is what was picked and agreed on the way, and all the rest is named as open', () => {
      every(t, (w, picked) => {
        const got = new Map<Topic, string>()
        for (const x of picked) for (const [k, s] of Object.entries(x.sets ?? {}) as [Topic, Settled][]) got.set(k, noteOf(s))
        const e = ending(t, w), recap = picked.find((x) => x.recap)
        const want = [...TOPICS.flatMap((k) => got.get(k) ?? [])]
        if (JSON.stringify(e.settled.slice(0, want.length)) !== JSON.stringify(want) || e.settled.length !== want.length + (recap ? 1 : 0)) throw new Error(`${picked.map((x) => x.say).join(' / ')}: ${e.settled.join(' | ')}`)
        const left = [...TOPICS, 'back' as const].filter((k) => t.open[k] && !(k === 'back' ? recap : got.has(k)))
        if (JSON.stringify(e.left) !== JSON.stringify(left.map((k) => t.open[k]![0]))) throw new Error(`${picked.map((x) => x.say).join(' / ')}: ${e.left.join(' | ')}`)
        // The line to try is for something that's missing, or a new one when nothing is.
        if (left.length ? !left.some((k) => t.open[k]![1] === e.next) : e.next !== t.more) throw new Error(e.next)
      })
    })

    it('saying the plan back says the parts that were settled, in match order, and no others', () => {
      every(t, (w, picked) => {
        const i = picked.findIndex((x) => x.recap)
        if (i < 0) return
        const got: Partial<Record<Part, string>> = {}
        for (const x of picked.slice(0, i)) for (const p of PLAN) { const s = x.sets?.[p]; if (s) got[p] = s[1] }
        const want = [picked[i].say, ...PLAN.flatMap((p) => got[p] ?? [])].join(' ')
        if (w.turns[i].you !== want || !PLAN.some((p) => got[p])) throw new Error(`${w.turns[i].you} is not ${want}`)
        // They ask about the first of the three that's missing.
        const gap = (['auto', 'end', 'broke'] as const).find((p) => !got[p])
        if (w.turns[i].they !== (gap ? t.gaps[gap][0] : picked[i].back)) throw new Error(w.turns[i].they)
      })
    })

    it('a line that settles something says so there and then: the same part of the match, and the same numbers', () => {
      const about: Partial<Record<Topic, RegExp>> = { auto: /\bauto\b/i, end: /\b(?:end|whistle|parked?|half a minute)\b/i, broke: /\b(?:stops?|stuck|dies|breaks?|quits?|jams?(?:med)?|chain|bad match|wrong|weird|goes bad|fixed|if it does|if it’s (?:you|us)|other one|go around)\b/i }
      const heads: Record<string, Topic> = { where: 'auto', off: 'auto', clash: 'auto', fit: 'auto', path: 'auto', order: 'auto', slow: 'end', late: 'end' }
      for (const [at, lines] of beatsOf(t)) for (const x of lines) for (const [k, s] of Object.entries(x.sets ?? {}) as [Topic, Settled][]) {
        const here = `${x.say} ${x.back}`, where = `${t.id}, ${at}: ${x.say}`
        if (about[k]) {
          // In a beat that's all about one part, the part was named on the way in.
          expect(about[k]!.test(here) || heads[at] === k || at === `gap.${k}` || at === k, where).toBe(true)
          for (const y of typeof s === 'string' ? [s] : (s as readonly string[])) expect(y, where).toMatch(about[k]!)
        }
        const before = [here, t.start, ...Object.values(t.beats).flat().filter((y) => y.to === at).map((y) => `${y.say} ${y.back}`)].join(' ')
        // Eight and four are what they said they get, before; everything else is in the same breath.
        for (const n of (typeof s === 'string' ? [s] : [...(s as readonly string[])]).flatMap(numbersIn)) expect(numbersIn(before), `${where}: ${n}`).toContain(n)
      }
      // A part of the plan can be said back, and nothing else can. What's settled after that has no need to be.
      for (const x of Object.values(t.beats).flat()) for (const [k, s] of Object.entries(x.sets ?? {})) expect(Array.isArray(s), `${x.say}: ${k}`).toBe((PLAN as readonly string[]).includes(k))
    })

    it('has more than one good way through', () => {
      // Different lines, everything settled, and the plan said back.
      const whole = new Set<string>()
      every(t, (w, picked) => { if (!ending(t, w).left.length) whole.add(picked.map((x) => x.say).join('|')) })
      expect(whole.size).toBeGreaterThan(5)
      for (const k of Object.keys(t.open).filter((x) => x !== 'back') as Topic[]) expect(linesOf(t).filter((x) => x.sets?.[k]).length, k).toBeGreaterThan(1)
      expect(Object.keys(t.open)).toEqual(expect.arrayContaining(['can', 'own', 'auto', 'end', 'broke', 'back']))
      // And in no beat is there one line that does something and only polite ones that don't.
      expect(linesOf(t).filter((x) => x.sets).length / linesOf(t).length).toBeGreaterThan(0.35)
    })

    it('the lines to pick from are about as long as each other, and length doesn’t say which one settles things', () => {
      for (const [at, lines] of beatsOf(t)) {
        const n = lines.map((x) => x.say.length)
        expect(Math.max(...n) / Math.min(...n), `${at}: ${n.join(', ')}`).toBeLessThan(at === 'close' ? 2 : 1.6)
        expect(Math.max(...n), at).toBeLessThanOrEqual(64)
      }
      const mixed = beatsOf(t).map(([, x]) => x).filter((x) => x.some((y) => y.sets) && x.some((y) => !y.sets))
      const longest = mixed.filter((x) => [...x].sort((a, b) => b.say.length - a.say.length)[0].sets).length
      expect(longest / mixed.length).toBeLessThanOrEqual(0.75)
    })

    it('every number is the made-up team’s own, or the dated config’s', () => {
      const game = [G.timing.endgameWhistle, G.timing.auto].map(String)
      for (const x of [...wordsOf(t), ...notesOf(t), ...Object.values(t.open).flat(), t.more, t.scene]) for (const n of numbersIn(x)) expect(/^\d+$/.test(n) ? game : t.own, `${n}: ${x}`).toContain(n)
      for (const n of t.own) expect(wordsOf(t).flatMap(numbersIn), `${n} is never said`).toContain(n)
    })

    it('sounds like people, and names nobody real', () => {
      for (const x of [...wordsOf(t), ...notesOf(t), ...Object.values(t.open).flat(), t.more, t.scene, t.who]) {
        expect(x, x).not.toMatch(/['"]|—|\b(?:he|she|him|her|his|hers|himself|herself)\b|your age|\bteens?\b|\bkids?\b|\b(?:literally|lowkey|bruh|bro|dude|slay|vibes?)\b.*[.!]$/i)
        expect(x, x).not.toMatch(/\bteam \d|#\d|\bT?U\d|\b[A-Z]\d{3}\b/)
        // The manual's own capitals are for reading, not for saying.
        expect(x, x).not.toMatch(/\b(?!OK\b)[A-Z]{2,}\b/)
        expect(x.split(/\s+/).length, x).toBeLessThanOrEqual(32)
      }
    })

    it('says nothing about marks, and tells nobody off', () => {
      for (const x of [...notesOf(t), ...Object.values(t.open).flat(), t.more]) expect(x, x).not.toMatch(/\bscore\b|\bpoints\b|\bshould have\b|should’ve|\brude\b|\bwrong line\b|mistake|\bbad\b(?! (?:day|match|one))|well done|great job/i)
    })
  })
})

describe('what a fresh reader caught', () => {
  const ends = (id: string) => linesOf(TALKS.find((t) => t.id === id)!).flatMap((x) => (x.sets?.end ? [noteOf(x.sets.end)] : []))
  const breaks = (id: string) => linesOf(TALKS.find((t) => t.id === id)!).flatMap((x) => (x.sets?.broke ? [noteOf(x.sets.broke)] : []))
  it('whoever’s second to the hive in auto adds what a robot may hold, and isn’t promised a tip', () => {
    expect(G.controlLimit).toBe(4)
    const waits = TALKS.flatMap(notesOf).filter((x) => /\bauto\b/i.test(x) && /\b(?:tips?|goes) (?:first|twice)\b|\bgo first\b/.test(x))
    expect(waits.length).toBeGreaterThan(8)
    for (const x of waits) expect(x).not.toMatch(/(?:then|after|seconds).*\b(?:tips?|tipping)\b/)
    for (const x of TALKS.flatMap((t) => [...wordsOf(t), ...notesOf(t)])) expect(x).not.toMatch(/then tip ours/)
    expect(TALKS.flatMap(notesOf).filter((x) => /\badds? (?:its|our|your) four\b/.test(x)).length).toBeGreaterThan(8)
  })
  it('two robots that both park have a side each, where the talk is about room', () => {
    for (const id of ['wren', 'blair', 'theo']) {
      expect(ends(id).some((x) => /\b(?:left|right|off to one side)\b/.test(x)), id).toBe(true)
      for (const x of ends(id)) if (/\bcomes in after\b|\bparks first\b/.test(x)) expect(x).toMatch(/\b(?:left|right|off to one side)\b/)
    }
  })
  it('a robot that’s broken down doesn’t go park, and one that can’t launch still has a job the config pays for', () => {
    for (const t of TALKS) for (const x of breaks(t.id)) expect(x).not.toMatch(/both robots/)
    expect(G.points.garden).toBeGreaterThan(0)
    expect(linesOf(TALKS.find((t) => t.id === 'theo')!).some((x) => x.sets?.mid && /garden/.test(noteOf(x.sets.mid)))).toBe(true)
  })
  it('the tips Jett’s partner is counting on are the config’s', () => {
    expect(G.rp.pollinator1).toBe(4)
    expect(TALKS.find((t) => t.id === 'jett')!.beats.open.some((x) => /four between us for the ranking point/.test(x.say))).toBe(true)
  })
  it('asking isn’t always the good pick, nor saying the weak one, and “fine”, “sure” and “I guess” don’t mark it', () => {
    for (const t of TALKS) {
      const lines = beatsOf(t).filter(([at]) => at !== 'close').flatMap(([, x]) => x), asks = (x: Line) => x.say.endsWith('?')
      expect(lines.filter((x) => !x.sets && asks(x)).length, `${t.id}, clumsy questions`).toBeGreaterThan(2)
      expect(lines.filter((x) => x.sets && !asks(x)).length, `${t.id}, good statements`).toBeGreaterThan(2)
      expect(lines.filter((x) => !x.sets && /\b(?:fine|sure|I guess)\b/i.test(x.say)).length, t.id).toBeLessThanOrEqual(1)
    }
  })
  it('nobody asks about your auto as if they’d heard it, and saying it back ends on what was agreed', () => {
    for (const t of TALKS) expect(t.gaps.auto[0], t.id).not.toMatch(/\b(?:we|you) both\b/)
    for (const x of TALKS.flatMap(notesOf)) expect(x).not.toMatch(/and so do we|and we park, too/)
  })
})

describe('the game in them', () => {
  it('what they lean on is what the config and the checklist say', () => {
    // "At the whistle", "auto", "park", and pressing stop in auto.
    expect(G.timing.endgameWhistle).toBeLessThan(30); expect(G.timing.auto).toBe(30)
    expect(CALLOUTS.map((c) => c.id)).toEqual(expect.arrayContaining(['park-now', 'twenty', 'partner-down', 'plan-b']))
    expect(CHECKLIST.flatMap((x) => x.checks).find((x) => x.id === 'auto')!.text).toContain('hands off everything but stop')
    // Every wait and time in auto that a talk names fits inside it.
    expect(15).toBeLessThan(G.timing.auto)
    expect(G.points.tip).toBeGreaterThan(G.points.park); expect(G.points.park).toBeGreaterThan(0); expect(G.points.autoPark).toBeGreaterThan(0)
  })
  it('where a talk gives the whistle’s time, it’s the config’s', () => {
    const said = TALKS.flatMap(wordsOf).filter((x) => /\d/.test(x))
    expect(said.length).toBeGreaterThan(0)
    for (const x of said) expect(x).toContain(String(G.timing.endgameWhistle))
  })
  it('your own robot is the same in every talk', () => {
    expect(numbersIn(YOURS)).toEqual(['three'])
    for (const t of TALKS) for (const x of linesOf(t)) if (/\bwe (?:usually |tip it |tip |get about |usually get |’re good for )+/i.test(x.say)) for (const n of numbersIn(x.say)) expect(['three', 'six'], x.say).toContain(n)
  })
  it('a line is said in full the way it’s shown afterward', () => {
    const [t] = TALKS, x = t.beats.open[0]
    expect(spoken(x, begin())).toBe(x.say)
  })
})
