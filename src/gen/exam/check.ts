// Every made question of Sources and short answers, worked out again from what's
// printed: by counting, by adding up a step at a time, or by a second key to the
// written banks, typed from their words and not from where they stand. Test code.

import type { Checkers, Printed } from '../plain/check/read.ts'

const N = (s: string): number => Number(s.replace(/[$,%]/g, ''))
function pick(q: Printed, ok: (o: string) => boolean): string { const all = q.options.filter(ok); if (all.length !== 1) throw new Error(`${all.length} choices fit: ${all.join(' / ')} in ${q.all}`); return all[0] }
const said = (q: Printed, re: RegExp): RegExpExecArray => { const m = re.exec(q.all); if (!m) throw new Error(`no ${re} in ${q.all}`); return m }
/** a × b by adding, so nothing here multiplies as the maker did. */
const add = (a: number, times: number): number => { let t = 0; for (let i = 0; i < times; i++) t += a; return t }
const cell = (q: Printed, row: string, head: string): number => { const r = q.rows.find((x) => x[0] === row), c = q.rows[0].indexOf(head); if (!r || c < 1) throw new Error(`no ${row}, ${head}`); return N(r[c]) }

/** What an answer does, told by its own words: two sides, a reason, a bare name, or what it's like. */
function verbOf(answer: string): 'compare' | 'explain' | 'identify' | 'describe' {
  if (/, while |\bwhile\b/.test(answer)) return 'compare'
  if (/\bbecause\b/.test(answer)) return 'explain'
  return answer.split(' ').length <= 3 ? 'identify' : 'describe'
}
const answerIn = (q: Printed): string => said(q, /An answer: “([^”]+)”/)[1]

const MEANS: Readonly<Record<string, RegExp>> = { drought: /less rain/, tariff: /tax on goods/, census: /count of everyone/, peninsula: /water on most/, monopoly: /one seller/, habitat: /naturally lives/, boycott: /Refusing to buy/, refugee: /fled their country/ }

/** The heights of a line graph in the words that stand in for it, in spaces of ten. */
const COUNT = ['no', 'one', 'two', 'three', 'four', 'five', 'six']
function heights(q: Printed): Map<string, number> {
  const from = said(q, /points are up: ([^.]+)\./)[1]
  return new Map(from.split('; ').map((x) => { const [year, t] = x.split(', '), first = t.split(' ')[0], n = /^\d/.test(first) ? Number(first) : Math.max(0, COUNT.indexOf(first)); return [year, 10 * n + (/half/.test(t) ? 5 : 0)] }))
}

const MAP_FOR: readonly (readonly [RegExp, RegExp])[] = [[/percent of each|average pay|how crowded/i, /color for each area/], [/bunch|one mark for every/i, /^A dot/], [/tons each of|people live in each of/i, /^A circle/], [/each other one|left a town went/i, /^Arrows/]]
const SOURCE: readonly (readonly [RegExp, RegExp])[] = [[/who made it/, /^(?:Written by|Printed by|By|Given by) /], [/when it was made/, /^(?:Dated|From the year|Handed in|First sung|On the day) /], [/who it was for/, /^(?:Addressed to|Hung where|For|To) /], [/why it was made/, /^(?:Meant|Made) to /]]
const BEST: readonly (readonly [RegExp, RegExp])[] = [[/ad for soap/, /sellers think/], [/farmer’s diary/, /on that farm/], [/tax list/, /owned land/], [/general’s report/, /want the king to believe/], [/rule book/, /in charge want/], [/shop’s list/, /buying that week/], [/new settler/, /settler want the friend/], [/map of a harbor/, /get in safely/]]
const CLAIM: readonly (readonly [RegExp, RegExp])[] = [[/canal help/, /only its center/], [/strike fail/, /kept running/], [/queen a strong/, /weak abroad/], [/river be dammed/, /cost more than it brings/], [/railroad change/, /one crop to sell/], [/moving the capital/, /too far from the ports/], [/flood change the village/, /into a village of fishers/], [/newspaper close/, /readers moved away/]]
/** Claim, evidence and reasoning, by a word that each of the three has. */
const JOINS: readonly (readonly [claim: RegExp, evidence: RegExp, reasoning: RegExp])[] = [[/Mill Street/, /5 of the 9/, /takes drivers around/], [/village moved/, /1931/, /can’t live long/], [/museum should/, /900 to 300/, /there to be seen/], [/protect children/, /set 9 as/, /with an age in it/], [/wolves’ return/, /3 times as many/, /eat the deer/], [/night bus/, /more than 40 people/, /after the last train/], [/lake towns rich/, /twice as much in wages/, /paid all year round/], [/new lunch hour/, /with a headache/, /hungry for six hours/]]
const LACK: readonly (readonly [RegExp, RegExp])[] = [
  [/harder for some|quite a lot|got nicer/, /too vague/], [/it was shut down|didn’t succeed|so many people in it/, /the question again/],
  [/3 docks to 20|left in 1934|nine votes to four/, /not why/], [/cut by a fifth|power for 40,000|six families shared/, /turned around/],
]
const by = (list: readonly (readonly [RegExp, RegExp])[], text: string): RegExp => { const all = list.filter(([when]) => when.test(text)); if (all.length !== 1) throw new Error(`${all.length} keys fit ${text}`); return all[0][1] }

export const CHECK_EXAM: Checkers = {
  'src.verbs/which-asks': (q) => { const v = verbOf(answerIn(q)); return pick(q, (o) => o.toLowerCase().startsWith(v)) },
  'src.verbs/its-verb': (q) => verbOf(answerIn(q)),
  'src.short/means': (q) => { const word = said(q, /what “(\w+)” means/)[1]; return pick(q, (o) => MEANS[word].test(o)) },
  'src.describe/says-why': (q) => (verbOf(answerIn(q)) === 'explain' ? 'True' : 'False'),
  'src.sides/compares': (q) => {
    const [, a, b] = q.rows[0], rows = q.rows.slice(1).map((r) => r.slice(1))
    // Both towns, both numbers of one row, and the word for more or less that those numbers bear out.
    return q.options.filter((o) => o.includes(a) && o.includes(b) && (/people/.test(o) ? 1 : 0) + (/inches|rain/.test(o) ? 1 : 0) + (/schools/.test(o) ? 1 : 0) === 1 && rows.some((r) => r.every((x) => [...o.matchAll(/\d+(?:,\d{3})?/g)].some(([n]) => n === x))))
  },

  'src.heads/in-thousands': (q) => { const [, town, year] = said(q, /people did (\w+) have in (\d+)/); return add(1000, cell(q, town, year)) },
  'src.change/steepest': (q) => {
    const h = [...heights(q)], rise = h.slice(1).map(([y, v], i) => ({ from: h[i][0], to: y, by: v - h[i][1] })), most = Math.max(...rise.map((x) => x.by)), top = rise.filter((x) => x.by === most)
    if (top.length !== 1) throw new Error('two are as steep'); return `Between ${top[0].from} and ${top[0].to}`
  },
  'src.change/how-much': (q) => { const h = heights(q), [, i, j] = said(q, /rise from (\d+) to (\d+)/); let n = 0; while (h.get(i)! + n < h.get(j)!) n++; return n },
  'src.share/percent': (q) => { const town = said(q, /students in (\w+) walk/)[1], all = cell(q, town, 'All'), some = cell(q, town, 'Walk'); let p = 0; while (p * all < some * 100) p++; if (p * all !== some * 100) throw new Error('not a whole percent'); return p },
  'src.share/fair': (q) => { const [a, b] = q.rows.slice(1), x = N(a[2]) * N(b[1]), y = N(b[2]) * N(a[1]); if (x === y) throw new Error('alike'); return x > y ? a[0] : b[0] },
  'src.cant/can-say': (q) => {
    const v = new Map(q.rows.map((r) => [r[0], N(r[1])]))
    return q.options.filter((o) => {
      if (/because|far away/.test(o)) return false
      const years: string[] = o.match(/\b20\d\d\b/g) ?? []; if (years.some((y) => !v.has(y))) return false
      const m = /More people came in (\d+) than in (\d+)/.exec(o); if (m) return v.get(m[1])! > v.get(m[2])!
      const top = /, (\d+) had the most/.exec(o); if (top) return [...v.values()].every((x) => x <= v.get(top[1])!)
      const low = /, (\d+) had the fewest/.exec(o); if (low) return [...v.values()].every((x) => x >= v.get(low[1])!)
      const by = /(rose|fell) by (\d+)/.exec(o)!; return (v.get('2020')! - v.get('2000')!) * (by[1] === 'rose' ? 1 : -1) === Number(by[2])
    })
  },

  'src.map-kinds/fits': (q) => { const re = by(MAP_FOR, said(q, /show this: (.+)/)[1]); return pick(q, (o) => re.test(o)) },
  'src.map-scale/bar': (q) => add(Number(said(q, /stands for (\d+) miles/)[1]), Number(said(q, /are (\d+) inches/)[1])),
  'src.map-scale/closer': (q) => { const ground = q.options.map((o) => N(o.replace('1 to ', ''))); return q.options[ground.indexOf(/single streets/.test(q.all) ? Math.min(...ground) : Math.max(...ground))] },
  'src.pattern/un-count': (q) => {
    const tags = q.atlas?.t === 'map' ? q.atlas.tags! : [], y = tags.map(([, t]) => Number(t)), ask = said(q, /joined (in 1960|before 1960|after 1960|from 1957 through 1961|in the 1960s|in the 1950s|before 1962|after 1961)\?/)[1]
    const at = Number(ask.slice(-2)), ten = /(\d)0s$/.exec(ask)?.[1]
    return y.filter((n) => (ten ? String(n).startsWith(ten) : ask.startsWith('in') ? n === at : ask.startsWith('before') ? n < at : ask.startsWith('after') ? n > at : n > 56 && n < 62)).length
  },
  'src.pattern/vote-pattern': (q) => {
    // What a sentence claims, held against the words told in place of the map.
    const years = new Map([...q.atlas!.said.matchAll(/([A-Z][a-z]+(?: [A-Z][a-z]+)?), (\d{4})/g)].map((m) => [m[1], Number(m[2])])), all = [...years.values()], between = (a: number, b: number) => (y: number) => y >= a && y <= b
    const pattern = (o: string) => (o.startsWith('California and the three states next to it') && ['California', 'Oregon', 'Nevada', 'Arizona'].every((s) => between(1911, 1914)(years.get(s)!))) || (o.startsWith('The three states on the Pacific') && ['Washington', 'Oregon', 'California'].every((s) => between(1910, 1912)(years.get(s)!)))
    const list = (o: string) => { const says = o.match(/\d{4}/g) ?? []; return says.length > 2 && !/\bfrom\b/.test(o) && says.every((y) => all.includes(Number(y))) }
    return pick(q, /a pattern that’s on/.test(q.all) ? pattern : /only a list/.test(q.all) ? list : (o) => o.includes('because'))
  },
  'src.map-cant/pale-dark': (q) => { const [a, b] = q.rows.slice(1); return add(N(a[1]), N(a[2])) > add(N(b[1]), N(b[2])) ? a[0] : b[0] },
  'src.map-cant/inside': (q) => add(Number(said(q, /for (\d+) people per/)[1]), Number(said(q, /county is (\d+) square/)[1])),

  'src.who/tells-you': (q) => { const re = by(SOURCE, said(q, /tells you (.+)\?/)[1]); return pick(q, (o) => re.test(o)) },
  'src.good-for/answers': (q) => { const re = by(BEST, said(q, /source is (.+)\./)[1]); return pick(q, (o) => re.test(o)) },
  'src.disagree/would-fit': (q) => { const [, a, b] = said(q, /is (\d+) meters by (\d+)/); return add(add(Number(a), Number(b)), Number(said(q, /about (\d+) people stand/)[1])) },
  'src.disagree/which-can': (q) => {
    const room = add(Number(said(q, /with (\d+) seats/)[1]), Number(said(q, /for (\d+) nights/)[1])), theater = N(said(q, /theater says that ([\d,]+)/)[1]), paper = N(said(q, /newspaper says ([\d,]+)/)[1])
    if ((theater <= room) === (paper <= room)) throw new Error('both or neither'); return theater <= room ? 'The theater’s' : 'The newspaper’s'
  },

  'src.claim/answers': (q) => { const re = by(CLAIM, said(q, /question: “(.+)”/)[1]); return pick(q, (o) => re.test(o)) },
  'src.evidence/numbers-back': (q) => pick(q, (o) => {
    const [, from, to] = /went from (\d+) to (\d+)\.$/.exec(o)!.map(Number), gone = from - to
    if (/^Most of the shops/.test(o)) return gone <= to
    if (/more than twice/.test(o)) return to <= from + from
    // "Hardly": a tenth or so, and no more than a fifth.
    return add(Math.abs(gone), 5) > from
  }),
  'src.three/put': (q) => { const set = JOINS.find((j) => q.options.some((o) => j[0].test(o)))!; return set.map((re) => pick(q, (o) => re.test(o))).join(' → ') },
  'src.three/which-is': (q) => { const claim = said(q, /claim: “(.+)”/)[1], set = JOINS.find((j) => j[0].test(claim))!; return pick(q, (o) => set[/is evidence/.test(q.all) ? 1 : 2].test(o)) },

  'src.time/a-part': (q) => {
    const [, all] = said(q, /have (\d+) minutes/), [, qs, parts] = said(q, /are (\d+) questions, with (\d+) parts/), [, read] = said(q, /keep (\d+) minutes/)
    let left = Number(all) - Number(read), each = 0; const round = add(Number(parts), Number(qs)); while (left > 0) { left -= round; each++ } if (left !== 0) throw new Error('it doesn’t come out even'); return each
  },
  'src.time/start-by': (q) => { let t = Number(said(q, /read for (\d+)/)[1]); const each = Number(said(q, /each part (\d+)/)[1]), parts = Number(said(q, /has (\d+) parts/)[1]), at = Number(said(q, /begin question (\d)/)[1]); for (let i = 1; i < at; i++) for (let p = 0; p < parts; p++) t += each; return t },
  'src.near/what-lacks': (q) => { const re = by(LACK, said(q, /The answer: “(.+)”/)[1]); return pick(q, (o) => re.test(o)) },
}
