import { beforeAll, describe, expect, it } from 'vitest'
import { sigmoid } from '../engine/elo.ts'
import { checkList, empty, fold, foldInto, type Derived } from '../engine/fold.ts'
import { createSchedulers, type Schedulers } from '../engine/fsrs.ts'
import { rng } from '../engine/rng.ts'
import { DEFAULTS } from '../engine/settings.ts'
import { GRAPH } from '../subjects/graph.ts'
import { gapDays } from '../subjects/mental/plan.ts'
import { sessionKey } from '../subjects/mental/runner.ts'
import { studyDay } from '../engine/day.ts'
import type { AttemptEv, Stored } from '../sync/events.ts'
import { eventId } from '../sync/ids.ts'
import { howItWent, roundEvent, ROUNDS, stepNow } from './brain/index.ts'
import { GAMES, gamesOffered, played, PUZZLES, puzzleSkill, stepFor, type Track } from './catalog.ts'

let sch: Schedulers
beforeAll(async () => { sch = await createSchedulers() })

const T0 = new Date(2027, 0, 4, 17).getTime(), DAY = 86_400_000
let seq = 0
const event = (ev: object, t: number): Stored => ({ ...ev, t, id: eventId('wgames', seq++) }) as Stored

/**
 * A made-up player. `level` is the step they get right half the time (above
 * lucky guesses), `slope` how fast it falls off, `luck` the chance of a right
 * guess, and a careless slip now and then. They play one sitting a day.
 */
function player(t: Track, o: { level: number; slope: number; luck: number; rounds: number; sittings: number; seed: string; grows?: number }) {
  const r = rng(o.seed), d: Derived = empty(), oks: boolean[][] = [], at: number[] = []
  let time = T0
  for (let k = 0; k < o.sittings; k++) {
    const recent: boolean[] = [], sitting: boolean[] = []
    for (let i = 0; i < o.rounds; i++) {
      const step = stepNow(d, t, recent), level = o.level + (o.grows ?? 0) * k
      const ok = r.bool(0.98 * (o.luck + (1 - o.luck) * sigmoid((level - step) * o.slope)))
      foldInto(d, sch, [event(roundEvent({ track: t, step, ok, prompt: '', ans: '', resp: '', ms: 9000, vis: true }, 1), (time += 10_000))], GRAPH)
      recent.push(ok)
      sitting.push(ok)
      at.push(step)
    }
    oks.push(sitting)
    time = T0 + (k + 1) * DAY
  }
  return { d, oks, at }
}
const share = (xs: boolean[][]) => { const f = xs.flat(); return f.filter(Boolean).length / f.length }
const LUCK: Record<string, number> = { 'bg-missing.s': 0.25, 'bg-turned.t': 0.25, 'bg-line.p': 0.15 }

describe('how hard a game is', () => {
  const tracks = GAMES.flatMap((g) => g.tracks.map((t) => ({ t, rounds: Math.round(ROUNDS[g.id] / g.tracks.length) })))

  it.each(tracks.map((x) => [x.t.skill, x] as const))('%s settles near the target of 80% for players of every strength it has room for', (_, { t, rounds }) => {
    const top = t.steps.length - 1, got: number[] = []
    // From a player who finds the second step hard to one who finds the last but one easy.
    for (let level = 2.5; level <= top; level += 1) for (const slope of [0.8, 1.3, 2]) {
      const a = player(t, { level, slope, luck: LUCK[t.skill] ?? 0.02, rounds, sittings: 60, seed: `${t.skill}:${level}:${slope}` })
      // After the first ten sittings.
      const s = share(a.oks.slice(10))
      got.push(s)
      expect(s, `level ${level}, slope ${slope}`).toBeGreaterThan(0.72)
      expect(s, `level ${level}, slope ${slope}`).toBeLessThan(0.88)
    }
    const mean = got.reduce((a, b) => a + b, 0) / got.length
    expect(mean).toBeGreaterThan(0.77)
    expect(mean).toBeLessThan(0.84)
  })

  it('starts in the middle of easy, and never leaves its steps', () => {
    const d = empty()
    for (const { t } of tracks) expect(stepFor(d, t)).toBe(t.start)
    const { t } = tracks[0]
    const best = player(t, { level: 99, slope: 1, luck: 0, rounds: 6, sittings: 80, seed: 'best' }), worst = player(t, { level: -99, slope: 1, luck: 0, rounds: 6, sittings: 30, seed: 'worst' })
    expect(best.at.at(-1)).toBe(t.steps.length - 1)
    expect(worst.at.at(-1)).toBe(0)
    expect(Math.min(...worst.at)).toBe(0)
  })

  it('keeps in order and backward apart, for someone far better at one than the other', () => {
    const [f, b] = GAMES[0].tracks, r = rng('two tracks'), d: Derived = empty(), ok: Record<string, boolean[]> = { [f.skill]: [], [b.skill]: [] }
    let time = T0
    for (let k = 0; k < 60; k++) for (const [t, level] of [[f, 7], [b, 2.5]] as const) for (let i = 0; i < 3; i++) {
      const step = stepNow(d, t, []), right = r.bool(sigmoid((level - step) * 1.3))
      foldInto(d, sch, [event(roundEvent({ track: t, step, ok: right, prompt: '', ans: '', resp: '', ms: 1, vis: true }, 1), (time += 10_000))], GRAPH)
      if (k >= 15) ok[t.skill].push(right)
    }
    for (const t of [f, b]) { expect(share([ok[t.skill]]), t.skill).toBeGreaterThan(0.68); expect(share([ok[t.skill]]), t.skill).toBeLessThan(0.92) }
    expect(stepFor(d, f)).toBeGreaterThan(stepFor(d, b) + 2)
  })

  it('climbs with a player who gets better, and eases off after three misses in a row', () => {
    const t = tracks.find((x) => x.t.skill === 'bg-recall.f')!.t
    const a = player(t, { level: 3, slope: 1.5, luck: 0, rounds: 6, sittings: 100, seed: 'better', grows: 0.04 })
    const mean = (xs: number[]) => xs.reduce((x, y) => x + y, 0) / xs.length
    expect(mean(a.at.slice(-60))).toBeGreaterThan(mean(a.at.slice(30, 90)) + 1.5)
    expect(stepNow(a.d, t, [false, false, false])).toBeLessThan(stepNow(a.d, t, [true, true, true]))
  })
})

describe('games and everything else', () => {
  const math = (k: number, extra: Partial<AttemptEv> = {}) => event({
    k: 'at', skill: 'mm.a1', gen: 'mm.a1@1', seed: k, tier: 1, prompt: '8 + 5', ans: '13', resp: '13', ok: k % 4 !== 0, ms: 2000, b: -1.5, g: k % 5 === 0 ? 3 : null, vis: true, blk: 'practice', ...extra,
  }, T0 + k * DAY / 6)
  const game = (k: number) => event(roundEvent({ track: GAMES[k % 8].tracks[0], step: 1, ok: false, prompt: 'x', ans: 'y', resp: 'z', ms: 50_000, vis: true }, k), T0 + k * DAY / 6 + 1000)

  it('move nothing in any other subject, day, review or plan', () => {
    seq = 0
    const without = Array.from({ length: 60 }, (_, k) => math(k)), games = Array.from({ length: 60 }, (_, k) => game(k))
    const a = fold(sch, without, empty(), GRAPH), b = fold(sch, [...without, ...games], empty(), GRAPH)
    const rest = ({ last: _l, n: _n, subjects, skills, ...x }: Derived) => ({
      ...x, subjects: Object.fromEntries(Object.entries(subjects).filter(([k]) => !k.startsWith('bg-'))), skills: Object.fromEntries(Object.entries(skills).filter(([k]) => !k.startsWith('bg-'))),
    })
    expect(rest(b)).toEqual(rest(a))
    // A paused session carries on after a game, and a missed round is never a question to check.
    expect(sessionKey(b)).toBe(sessionKey(a))
    expect(checkList(b)).toEqual(checkList(a))
    // Playing doesn't count as a day studied, so a break is still a break.
    const later = studyDay(new Date(T0 + 20 * DAY)), c = fold(sch, [event({ ...game(0), k: 'at' }, T0 + 19 * DAY)], b, GRAPH)
    expect(gapDays(c, later)).toBe(gapDays(a, later))
  })
  it('never touch each other', () => {
    const d = fold(sch, [event(roundEvent({ track: GAMES[0].tracks[0], step: 2, ok: true, prompt: '', ans: '', resp: '', ms: 1, vis: true }, 1), T0)], empty(), GRAPH)
    expect(Object.keys(d.subjects)).toEqual(['bg-recall'])
    for (const g of GAMES.slice(1)) for (const t of g.tracks) expect(stepFor(d, t)).toBe(t.start)
    expect(Object.keys(d.cards)).toEqual([])
  })
})

describe('when, and what Stats says', () => {
  it('is there from the first day, and stops for wind-down and bedtime, then too', () => {
    const s = { ...DEFAULTS, bedtime: { school: '22:00', weekend: '23:00' }, wake: { school: '06:30', weekend: '08:00' }, windDown: 60 }
    const d = { ...empty(), lastEnd: { day: 1, left: 0 } }, at = (h: number, m = 0) => new Date(2027, 0, 4, h, m)
    expect(gamesOffered(empty(), at(17), s)).toBe(true)
    expect(gamesOffered(empty(), at(21, 5), s)).toBe(false)
    expect(gamesOffered(empty(), at(22, 30), s)).toBe(false)
    expect(gamesOffered(d, at(17), s)).toBe(true)
    expect(gamesOffered(d, at(21, 5), s)).toBe(false)
    expect(gamesOffered(d, at(22, 30), s)).toBe(false)
  })
  it('lists only what’s been played, in plain words', () => {
    expect(played(empty())).toEqual([])
    const ev = (skill: string) => event({ k: 'at', skill, gen: `${skill}@1`, seed: 1, tier: 1, prompt: '', ans: '', resp: '', ok: true, ms: 60_000, b: -1.386, g: null }, T0 + seq)
    const d = fold(sch, [ev('bg-recall.f'), ev('bg-recall.b'), ev('bg-line.p'), ev(puzzleSkill('sudoku', 9, 2)), ev(puzzleSkill('sudoku', 4, 1)), ev(puzzleSkill('knights', 3, 1))], empty(), GRAPH)
    expect(played(d)).toEqual([
      { title: 'Number recall', detail: 'In order: 6 digits. Backward: 4 digits.', count: '2 rounds' },
      { title: 'Spot on the line', detail: '0 to 100.', count: '1 round' },
      { title: 'Sudoku', detail: 'Hardest finished: 9 by 9, steady.', count: '2 finished' },
      { title: 'Knights and knaves', detail: 'Hardest finished: 3 people, gentle.', count: '1 finished' },
    ])
  })
  it('says how a sitting went in one line', () => {
    const of = (...xs: boolean[]) => howItWent(xs.map((ok) => ({ ok })))
    expect(of()).toBe('Nothing finished, and that’s fine.')
    expect(of(true, true)).toBe('All 2 rounds went right. The next ones may be a bit harder.')
    expect(of(true, true, true, false)).toBe('3 of 4 rounds went right, which is about where it’s meant to be.')
    expect(of(false, false)).toMatch(/easier/)
  })
  it('claims nothing about being smarter', () => {
    const words = JSON.stringify([GAMES, PUZZLES])
    expect(words).not.toMatch(/smart|\bIQ\b|brain|genius|level|score/i)
  })
})
