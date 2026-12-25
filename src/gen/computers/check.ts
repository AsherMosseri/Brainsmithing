// Every made question of How computers work, worked out again from what's
// printed. The toy computer's programs run here in a second reader, written
// apart from cpu.ts. Test code.

import { type Checkers, type Printed } from '../plain/check/read.ts'

const one = (q: Printed, has: RegExp): string => { const all = q.options.filter((o) => has.test(o)); if (all.length !== 1) throw new Error(`${all.length} options for ${has}`); return all[0] }
const tick = (q: Printed): string => /`([^`]+)`/.exec(q.all)![1]
/** Counts up from 0 in a base until the text matches: slow, and nothing like parseInt. */
function fromBase(text: string, base: number): number { let n = 0; for (const ch of text) { let d = 0; while ('0123456789ABCDEF'[d] !== ch) { d++; if (d >= base) throw new Error(ch) } n = Array.from({ length: base }).reduce((s: number) => s + n, 0) + d } return n }
function toBase(n: number, base: number): string { let s = ''; do { let q = 0, rest = n; while (rest >= base) { rest -= base; q++ } s = '0123456789ABCDEF'[rest] + s; n = q } while (n > 0); return s }
const steps = (ok: (n: number) => boolean): number => { let n = 0; while (!ok(n)) n++; return n }
const utf8 = (s: string): number => new TextEncoder().encode(s).length
const quoted = (q: Printed): string => /“([^”]+)”/.exec(q.all)![1]

/** A logic sentence, read by turning it into sums: AND is ×, NOT is 1 −. */
function logic(text: string, v: Record<string, number>): number {
  const words = text.replace(/[()]/g, (x) => ` ${x} `).split(' ').filter(Boolean)
  const atom = (): number => { const w = words.shift()!; if (w === 'NOT') return 1 - atom(); if (w === '(') { const x = expr(); words.shift(); return x } return v[w] }
  const expr = (): number => { let x = atom(); while (words.length && words[0] !== ')') { const g = words.shift()!, y = atom(); x = g === 'AND' ? x * y : g === 'OR' ? Math.min(1, x + y) : (x + y) % 2 } return x }
  return expr()
}
const FOUR = [[0, 0], [0, 1], [1, 0], [1, 1]] as const

/** The toy computer again: each line is a function of the state, and it stops by returning null. */
function toy(code: readonly string[]): { shown: number[]; steps: number; endless: boolean } {
  const lines = code.map((l) => l.replace(/^\d+\s+/, '').split(' ')), box = new Map<string, number>([['A', 0], ['B', 0]]), shown: number[] = []
  const val = (x: string) => box.get(x) ?? Number(x)
  const act: Record<string, (x: string, y: string, at: number) => number | null> = {
    SET: (x, y, at) => { box.set(x, val(y)); return at + 1 }, COPY: (x, y, at) => { box.set(x, val(y)); return at + 1 }, ADD: (x, y, at) => { box.set(x, val(x) + val(y)); return at + 1 }, SUB: (x, y, at) => { box.set(x, val(x) - val(y)); return at + 1 },
    SHOW: (x, _, at) => { shown.push(val(x)); return at + 1 }, JUMPIF: (x, y, at) => (val(x) === 0 ? at + 1 : Number(y)), JUMP: (x) => Number(x), STOP: () => null,
  }
  let at: number | null = 1, n = 0
  while (at !== null && at <= lines.length && n < 2000) { const line: string[] = lines[at - 1]; n++; at = act[line[0]](line[1], line[2], at) }
  return { shown, steps: n, endless: n >= 2000 }
}
/** Two binary numbers added on paper, right to left, with how often a 1 is carried. */
function onPaper(code: readonly string[]): { sum: string; carries: number } {
  const [a, b] = code.map((l) => [...l.replace(/[^01]/g, '')].reverse().map(Number))
  let carry = 0, carries = 0, sum = ''
  for (let i = 0; i < Math.max(a.length, b.length) || carry; i++) { const t = (a[i] ?? 0) + (b[i] ?? 0) + carry; sum = (t % 2) + sum; carry = t >= 2 ? 1 : 0; carries += carry }
  return { sum: sum.replace(/^0+(?=.)/, ''), carries }
}

export const CHECK_COMPUTERS: Checkers = {
  'cs.how.binary/read': (q) => fromBase(tick(q), 2),
  'cs.how.binary/many': ({ nums: [b] }) => { let n = 1; for (let i = 0; i < b; i++) n += n; return n },
  'cs.how.binary/need': ({ nums: [n] }) => toBase(n - 1, 2).length,
  'cs.how.binary/write': ({ nums: [n] }) => toBase(n, 2),
  'cs.how.binary/next': (q) => toBase(fromBase(tick(q), 2) + 1, 2),
  'cs.how.binary/double': (q) => { const b = tick(q), n = fromBase(b, 2); return one(q, fromBase(`${b}0`, 2) === 2 * n ? /doubles/ : /ten/) },
  'cs.how.hex/read': (q) => fromBase(tick(q), 16),
  'cs.how.hex/color': (q) => { const c = tick(q).slice(1), at = /How much (red|green|blue)/.exec(q.all)![1]; return fromBase(c.slice({ red: 0, green: 2, blue: 4 }[at as 'red'], { red: 2, green: 4, blue: 6 }[at as 'red']), 16) },
  'cs.how.hex/bits': (q) => tick(q).split(' ').map((x) => toBase(fromBase(x, 2), 16)).join(''),
  'cs.how.hex/write': ({ nums: [n] }) => toBase(n, 16).padStart(2, '0'),
  'cs.how.text/bytes': (q) => utf8(quoted(q)),
  'cs.how.text/letter': (q) => /What number is \w+ (\w)/.exec(q.all)![1].codePointAt(0)!,
  'cs.how.text/page': ({ nums: [chars, pages] }) => chars * pages / 1000,
  'cs.how.text/decode': (q) => q.code[0].split(' ').map((x) => String.fromCodePoint(Number(x))).join(''),
  'cs.how.pictures/size': ({ nums: [w, h, b] }) => w * h * b / 1_000_000,
  'cs.how.pictures/bigger': ({ nums: [w, h] }) => w * h,
  'cs.how.pictures/colors': ({ nums: [, all] }) => { let n = 1; for (let i = 0; i < all; i++) n *= 2; return n },
  'cs.how.sound/second': (q) => q.row('Measurements')[0] * q.row('Bits')[0] * q.row('Channels')[0] / 8,
  'cs.how.sound/song': ({ nums: [per, s] }) => Math.round(per * s / 100_000) / 10,
  'cs.how.sound/long': ({ nums: [mb, per] }) => mb * (1_000_000 / per),
  'cs.how.squeeze/pack': (q) => { const s = q.code[0]; let out = ''; for (let i = 0; i < s.length;) { let n = 0; while (s[i + n] === s[i]) n++; out += n + s[i]; i += n } return out },
  'cs.how.squeeze/unpack': (q) => { let out = ''; for (let i = 0; i < q.code[0].length; i += 2) out += q.code[0][i + 1].repeat(Number(q.code[0][i])); return out },
  'cs.how.squeeze/saved': ({ nums: [a, b] }) => 100 - b * 100 / a,
  'cs.how.squeeze/length': (q) => 2 * [...q.code[0]].filter((ch, i, all) => ch !== all[i - 1]).length,
  'cs.how.squeeze/worse': (q) => { const s = q.code[0], after = 2 * [...s].filter((ch, i, all) => ch !== all[i - 1]).length; return one(q, after === 2 * s.length ? /doubles/ : after < s.length ? /halves/ : /same/) },
  'cs.how.gates/table': (q) => FOUR.map(([A, B]) => logic(q.code[0], { A, B })).join(''),
  'cs.how.gates/three': (q) => { const [A, B, C] = q.rows.map((r) => r[1].split(' ').map(Number)); return A.map((a, i) => logic(tick(q), { A: a, B: B[i], C: C[i] })).join('') },
  'cs.how.gates/ones': (q) => { const n = q.nums[0], and = /An AND/.test(q.all); let ones = 0; for (let m = 0; m < 2 ** n; m++) { let v = and ? 1 : 0; for (let i = 0; i < n; i++) { const b = Math.floor(m / 2 ** i) % 2; v = and ? v * b : Math.min(1, v + b) } ones += v } return ones },
  'cs.how.gates/row': (q) => { const off = q.options.filter((o) => { const [, a, b, v] = /A = (\d), B = (\d) gives (\d)/.exec(o)!.map(Number); return logic(q.code[0], { A: a, B: b }) !== v }); if (off.length !== 1) throw new Error(`${off.length} off`); return off[0] },
  'cs.how.adder/add': (q) => onPaper(q.code).sum,
  'cs.how.adder/wrap': (q) => onPaper(q.code).sum.slice(-4).padStart(4, '0'),
  'cs.how.adder/carries': (q) => onPaper(q.code).carries,
  'cs.how.adder/most': ({ nums: [b] }) => fromBase('1'.repeat(b), 2),
  'cs.how.adder/odometer': (q) => { const [top, had, more] = q.nums; let n = had; for (let i = 0; i < more; i++) n = n === top ? 0 : n + 1; return String(n) },
  'cs.how.cpu/run': (q) => toy(q.code).shown[0],
  'cs.how.cpu/loop': (q) => toy(q.code).shown[0],
  'cs.how.cpu/steps': (q) => toy(q.code).steps,
  'cs.how.cpu/forever': (q) => { const t = toy(q.code); return one(q, t.endless ? /on and on/ : new RegExp(`shows ${t.shown[0]}$`)) },
  'cs.how.memory/fit': (q) => { const total = q.row('RAM')[0], tab = q.row('Each')[0]; let used = q.row('The system')[0], n = 0; while (used + tab <= total) { used += tab; n++ } return n },
  'cs.how.memory/ratio': (q) => q.row('One read from a drive')[0] * 1000 / q.row('One read from RAM')[0],
  'cs.how.memory/blocks': ({ nums: [gb, used, photo] }) => { const free = gb * 1000 - gb * 10 * used; return (free - free % photo) / photo },
  'cs.how.processes/done': (q) => {
    const who = /When is (\w+) done/.exec(q.all)![1], line = q.rows.map((r) => ({ n: r[0], left: Number(/\d+/.exec(r[1])![0]) }))
    let t = 0
    for (;;) { const p = line.shift()!, use = Math.min(10, p.left); t += use; p.left -= use; if (p.left > 0) line.push(p); else if (p.n === who) return t }
  },
  'cs.how.processes/share': ({ nums: [n, slice] }) => n * slice - slice,
  'cs.how.processes/all': ({ nums: [jobs, each, cores] }) => { let t = 0, left = jobs; while (left > 0) { left -= cores; t += each } return t },
  'cs.how.files/blocks': ({ nums: [b, size] }) => steps((n) => n * b >= size),
  'cs.how.files/copy': ({ nums: [mb, speed] }) => mb / speed,
  'cs.how.files/wasted': ({ nums: [b, n, size] }) => n * steps((k) => k * b >= size) * b,
  'cs.how.files/move': (q) => one(q, /on the same drive/.test(q.all) ? /Less than a second/ : /As long/),
  'cs.how.packets/cut': ({ nums: [size, per] }) => steps((n) => n * per >= size),
  'cs.how.packets/again': ({ nums: [n, lost] }) => n + n / 100 * lost,
  'cs.how.packets/hops': ({ nums: [n, each] }) => n * each * 2,
  'cs.how.dns/stale': ({ nums: [ttl, ago] }) => ttl - ago,
  'cs.how.dns/asks': ({ nums: [, hours, ttl] }) => { let n = 0; for (let m = 0; m < hours * 60; m += ttl) n++; return n },
  'cs.how.dns/end': (q) => q.code[0].split('.').at(-1)!,
  'cs.how.speed/download': ({ nums: [mb, rate] }) => mb * 8 / rate,
  'cs.how.speed/light': ({ nums: [km, per] }) => 2 * km * 1000 / per,
  'cs.how.speed/trips': ({ nums: [n, trip] }) => { let t = 0; for (let i = 0; i < n; i++) t += trip; return t },
  'cs.how.speed/which': (q) => { const [n, trip] = q.nums; return one(q, n * trip > 1000 ? /Hardly/ : /Ten/) },
  'cs.how.page-load/first': (q) => { let t = q.row('DNS')[0] + q.row('The server')[0]; for (let i = 0; i < q.row('Trips')[0]; i++) t += q.row('One round')[0]; return t },
  'cs.how.page-load/kept': ({ nums: [n, kb, kept] }) => n * kb - kept * kb,
  'cs.how.http/code': (q) => { const s = q.all; const has = ([re]: readonly [RegExp, string]) => re.test(s), hit = ([[/never there/, '404'], [/comes up as it should/, '200'], [/code crashes/, '500'], [/moved for good, and the answer/, '301'], [/you haven’t/, '401'], [/isn’t for you/, '403'], [/minutes of repairs/, '503'], [/kept copy is still good/, '304']] as const).filter(has); if (hit.length !== 1) throw new Error(s); return hit[0][1] },
  'cs.how.http/method': (q) => { const w = /you ([^.]+)\./.exec(q.all)![1]; return /look/.test(w) ? 'GET' : /add/.test(w) ? 'POST' : /remove/.test(w) ? 'DELETE' : 'PUT' },
  'cs.how.http/failed': (q) => q.rows.filter((r) => r[0].startsWith('5')).reduce((s, r) => s + Number(r[1]), 0),
  'cs.how.passwords/pins': (q) => { const n = q.nums[0], each = /digits/.test(q.all) ? 10 : /capital/.test(q.all) ? 52 : 26; let all = 1; for (let i = 0; i < n; i++) all *= each; return all },
  'cs.how.passwords/guess': ({ nums: [n, rate] }) => Number(`1${'0'.repeat(n)}`) / rate,
  'cs.how.passwords/longer': ({ nums: [, more] }) => { let k = 1; for (let i = 0; i < more; i++) k *= 26; return k },
  'cs.how.data/rows': (q) => { const [, club, y] = /club is (\w+), AND year is (\d+)/.exec(q.all)!; return q.rows.slice(1).filter((r) => r[1] === club).filter((r) => Number(r[2]) >= Number(y)).length },
  'cs.how.data/halve': ({ nums: [n] }) => { let k = 0; while (n > 1) { n /= 2; k++ } return k },
  'cs.how.data/join': ({ nums: [per, all] }) => steps((n) => n * per >= all),
  'cs.how.git/count': ({ nums: [m, b, n] }) => [m, b, n, 1].reduce((a, x) => a + x),
  'cs.how.git/find': ({ nums: [n] }) => { let k = 0; while (n > 1) { n /= 2; k++ } return k },
  'cs.how.ai-next/chance': (q) => { const w = /give “(\w+)”/.exec(q.all)![1]; return q.row(w)[0] / q.rows.reduce((s, r) => s + Number(/\d+/.exec(r[1])![0]), 0) * 100 },
  'cs.how.ai-next/tokens': ({ nums: [t, w, words] }) => words * t / w,
  'cs.how.ai-next/two': ({ nums: [a, n] }) => { let p = 1; for (let i = 0; i < n; i++) p *= a / 100; return Math.round(p * 100) },
}
