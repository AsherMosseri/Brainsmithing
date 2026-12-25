// What's said about an answer. An answer is right when it's one of the ways the
// sentence can be said, whatever its capitals, end marks and spaces, by any name
// the page knows for a thing. A missing accent is right with a note, unless it
// makes another word. What's wrong is named in a line, beside what's right.
// What the page has never seen is said to be just that.

import type { Verdict, Diff } from '../../subjects/lessons/catalog.ts'
import { type Answer, type Problem, typedOf } from './make.ts'
import { pretty } from './pattern.ts'
import { canon, cells, fold, isWord, named, normal, otherWord, tokens, unjoin, type Cell } from './words.ts'

/** `` `x` `` in what's said is Spanish. */
const q = (s: string): string => `\`${s}\``
const miss = (say: string[], diff?: Diff, near = false): Verdict => ({ v: 'miss', say, ...(diff ? { diff } : {}), ...(near ? { near } : {}) })

// ---------- two sentences side by side ----------

/** One step of turning what was typed into what's right. */
type Step = { t: string | null; r: string | null }
function align(t: readonly string[], r: readonly string[], sub: (a: string, b: string) => number): { cost: number; steps: Step[] } {
  const w = r.length + 1, d = new Float64Array((t.length + 1) * w)
  for (let i = 1; i <= t.length; i++) d[i * w] = i
  for (let j = 1; j <= r.length; j++) d[j] = j
  for (let i = 1; i <= t.length; i++) for (let j = 1; j <= r.length; j++) d[i * w + j] = Math.min(d[(i - 1) * w + j] + 1, d[i * w + j - 1] + 1, d[(i - 1) * w + j - 1] + sub(t[i - 1], r[j - 1]))
  const steps: Step[] = []
  let i = t.length, j = r.length
  while (i || j) {
    if (i && j && d[i * w + j] === d[(i - 1) * w + j - 1] + sub(t[i - 1], r[j - 1])) { steps.push({ t: t[--i], r: r[--j] }); continue }
    if (i && d[i * w + j] === d[(i - 1) * w + j] + 1) { steps.push({ t: t[--i], r: null }); continue }
    steps.push({ t: null, r: r[--j] })
  }
  return { cost: d[t.length * w + r.length], steps: steps.reverse() }
}
/** Letters to change, up to three. */
function letters(a: string, b: string): number { return Math.abs(a.length - b.length) > 2 ? 3 : align([...a], [...b], (x, y) => (x === y ? 0 : 1)).cost }
/** How far apart two words are, from 0 to 1 and a bit: two forms of a verb, or a typing slip, are closer than two words. */
const apart = (a: string, b: string): number => (a === b ? 0 : fold(a) === fold(b) ? 0.1 : kin(a, b) ? 0.5 : letters(a, b) <= 1 && a.length > 3 ? 0.5 : pairOf(a, b) ? 0.6 : 1.1)

/** The verbs a word could be a form of, with or without pronouns joined on. */
const verbsOf = (w: string): Set<string> => { const own = cells(w), j = own.length ? null : unjoin(w); return new Set((j ? cells(j.base) : own).map((c) => c.verb)) }
const kin = (a: string, b: string): boolean => { const x = verbsOf(a); return [...verbsOf(b)].some((v) => x.has(v)) }

// ---------- known slips ----------

/** Small words and pairs that learners trade, with what each is for. Verbs by their infinitive. */
const TRADED: readonly (readonly [string, string])[] = [
  ['el un', ''], ['la una', ''], ['el la', ''], ['un una', ''], ['los las', ''], ['lo le', '`lo` and `la` are the thing itself; `le` is who it’s to or for'], ['la le', '`lo` and `la` are the thing itself; `le` is who it’s to or for'], ['los les', '`los` and `las` are the things themselves; `les` is who they’re to or for'], ['las les', '`los` and `las` are the things themselves; `les` is who they’re to or for'],
  ['le se', '`le` and `les` turn into `se` before `lo`, `la`, `los` and `las`'], ['les se', '`le` and `les` turn into `se` before `lo`, `la`, `los` and `las`'], ['por para', '`para` looks ahead to a goal, a person or a deadline; `por` looks at the cause, the way or the swap'],
  ['lo la', ''], ['los lo', ''], ['las la', ''], ['le les', ''], ['me se', ''], ['te se', ''], ['me mi', ''], ['te tu', ''], ['yo me', ''], ['muy mucho', '`muy` goes with a description, `mucho` with a thing or a verb'], ['muy mucha', '`muy` goes with a description, `mucha` with a thing'], ['muy más', ''],
  ['pero sino', '`sino` is “but instead”, after a no'], ['que de', ''], ['en los', ''], ['en las', ''], ['en la', ''], ['de la', ''], ['de el', ''], ['a en', ''], ['en el', ''], ['a el', ''], ['a de', ''], ['en de', ''], ['al el', ''], ['del de', ''], ['al a', ''], ['que como', ''], ['o u', ''], ['y e', ''], ['tan tanto', '`tan` goes with a description, `tanto` with a verb'], ['tan más', ''], ['nada algo', ''], ['nadie alguien', ''], ['ningún ninguno', ''], ['algún alguno', ''], ['buen bueno', ''], ['mal malo', ''], ['bien bueno', '`bien` is how; `bueno` is what something is like'], ['bien buen', ''], ['bien buena', ''], ['gran grande', ''], ['primer primero', ''], ['cuando cuándo', ''], ['mi mis', ''], ['tu tus', ''], ['su sus', ''], ['cuál qué', ''], ['este esta', ''], ['esto este', ''], ['esto esta', ''], ['ese esa', ''], ['hace desde', ''], ['para a', ''], ['con a', ''], ['mí yo', ''], ['ti tú', ''], ['tú te', ''], ['quien que', ''], ['quién qué', ''],
]
const VERB_TRADES: readonly (readonly [string, string, string])[] = [
  ['ser', 'estar', '`ser` is what something is; `estar` is where it is and how it is right now'], ['haber', 'estar', '`hay` brings something up; `estar` says where a known thing is'], ['haber', 'ser', '`hay` is “there is”; `es` is “it is”'], ['haber', 'tener', ''], ['saber', 'conocer', '`saber` is facts and how to do things; `conocer` is people and places'],
  ['pedir', 'preguntar', '`pedir` asks for something; `preguntar` asks a question'], ['llevar', 'traer', '`traer` is toward where you are; `llevar` is away from it'], ['ir', 'venir', '`venir` is toward where you are; `ir` is away from it'], ['ser', 'tener', ''], ['estar', 'tener', '`tener` is what has hunger, heat, sleep and years in Spanish'], ['ser', 'ir', ''], ['hacer', 'ser', ''], ['hacer', 'estar', ''], ['decir', 'hablar', ''], ['jugar', 'tocar', '`jugar` is games; `tocar` is instruments'], ['poder', 'saber', ''], ['salir', 'dejar', ''], ['buscar', 'mirar', ''], ['ver', 'mirar', ''], ['oír', 'escuchar', ''],
]
const same2 = (x: string, a: string, b: string): boolean => { const [m, n] = x.split(' '); return (m === a && n === b) || (m === b && n === a) }
/** Null when they aren't a known pair; "" when there's nothing more to say about it. */
function pairOf(a: string, b: string): string | null {
  const p = TRADED.find(([x]) => same2(x, a, b))
  if (p) return p[1]
  const x = verbsOf(a), y = verbsOf(b), v = VERB_TRADES.find(([m, n]) => (x.has(m) && y.has(n)) || (x.has(n) && y.has(m)))
  return v ? v[2] : null
}
/** Small words that can be missing or extra without the answer being another sentence. */
const SMALL = new Set('a al de del que el la los las lo un una unos unas me te se le les nos no y en con por para muy es ya más tan como cómo mi tu su yo tú él ella usted ellos ellas ustedes nosotros mí ti'.split(' '))
const stem = (w: string): string => fold(w).replace(/(es|s)$/, '').replace(/[ao]$/, '')
/** One word in another gender or number: cansado and cansada, amigo and amigos. */
const endings = (a: string, b: string): boolean => a.length > 2 && stem(a) === stem(b)

/** Which of a form's readings to name: the one nearest the other word's. */
function reading(w: string, like: readonly Cell[]): Cell | null {
  const all = cells(w)
  return all.find((c) => like.some((x) => x.verb === c.verb && x.as === c.as)) ?? all.find((c) => like.some((x) => x.verb === c.verb && x.who === c.who)) ?? all.find((c) => like.some((x) => x.verb === c.verb)) ?? all[0] ?? null
}
const ASKING = /^(qué|quién|quiénes|cómo|dónde|adónde|cuándo|cuál|cuáles|cuánt[oa]s?)$/
/** What's off in one place, in a line. Null when it isn't a slip the page knows. */
function slip(s: Step, before: string | undefined, after: string | undefined): string | null {
  const { t, r } = s
  if (t === null) {
    if (r === 'a' && after) return `${q('a')} is missing before ${q(after)}.`
    return SMALL.has(r!) ? `${q(r!)} is missing${after ? ` before ${q(after)}` : ' at the end'}.` : null
  }
  if (r === null) return SMALL.has(t) ? `${q(t)} doesn’t go here.` : null
  if (fold(t) === fold(r)) {
    const a = reading(t, cells(r)), b = reading(r, cells(t))
    if (!otherWord(t, r)) return `It’s ${q(r)}, with ${/[áéíóú]/.test(r) ? 'its' : 'no'} accent.`.replace('with no', 'without an')
    return a && b && a.verb === b.verb ? `${q(r)} is ${named(b)}. Without that accent, ${q(t)} is ${named(a)}.`.replace('Without that accent, ', /[áéíóú]/.test(r) ? 'Without that accent, ' : 'With an accent, ') : ASKING.test(r) ? `Where there’s a question, the word for it takes an accent: ${q(r)}.` : `The accent makes these two words: it’s ${q(r)}, not ${q(t)}.`
  }
  if (fold(t.replace(/ñ/g, 'n')) === fold(r.replace(/ñ/g, 'n'))) return `The ñ is a letter of its own: ${q(r)}, not ${q(t)}.`
  if (kin(t, r)) {
    const b = reading(r, cells(t)), a = reading(t, b ? [b] : [])
    if (a && b && (a.as !== b.as || a.who !== b.who)) return `${q(t)} is ${named(a)}. Here it’s ${named(b)}: ${q(r)}.`
    return `Here it’s ${q(r)}.`
  }
  const pair = pairOf(t, r)
  if (pair !== null) return pair ? `Here it’s ${q(r)}, not ${q(t)}: ${pair}.` : `Here it’s ${q(r)}, not ${q(t)}${/^(el|la|un|una|los|las|al|del|este|esta)$/.test(r) && after ? `, with ${q(after)}` : ''}.`
  if (endings(t, r)) return `It has to match: ${q(r)}, not ${q(t)}.`
  // hacido, teno: not a word, but made the way a regular one would be.
  if (!isWord(t) && cells(r).length && fold(t)[0] === fold(r)[0] && letters(fold(t), fold(r)) <= 3) return `${q(cells(r)[0].verb)} is irregular here: ${q(r)}, not ${q(t)}.`.replace(' is irregular here', regular(r) ? '' : ' is irregular here')
  if (before !== undefined && `${t} ${r}` === 'mas pero') return null
  return null
}
const regular = (r: string): boolean => letters(r, cells(r)[0].verb) <= 2

// ---------- the judge ----------

const SPAIN = /^(sois|vais|dais|veis|vosotros|vosotras|os|vuestr[oa]s?|\p{L}+([áé]is|asteis|isteis|abais|íais))$/u
const VOS = /^(vos|sos|tenés|querés|podés|sabés|hacés|decís|venís|vivís|hablás)$/

export function judge(p: Problem, a: Answer): Verdict {
  const typed = typedOf(p, a)
  if (p.kind === 'means') return typed === p.key ? { v: 'right', printed: [] } : miss([`It’s this one: ${p.key}`])
  if (p.kind === 'form') return gap(p, typed)
  return sentence(p, typed)
}

/** A word or two in a gap. */
function gap(p: Problem, typed: string): Verdict {
  const t = normal(typed), all = p.answers.map(normal)
  if (all.includes(t)) return { v: 'right', printed: [] }
  // The whole sentence typed into the gap, or the verb with its own pronoun in front, is right too.
  const rest = (s: string) => canon(s).join(' '), got = rest(typed)
  for (const x of p.answers) {
    const w = rest(p.shown.replace('___', x)), has = ` ${t} `.includes(` ${normal(x)} `)
    if (has && (got === w || got === rest(x) || (` ${w} `.includes(` ${got} `) && got.includes(rest(x))))) return { v: 'right', printed: [] }
    if (!has && got === rest(x) && got !== t) return { v: 'form', say: [`That would work too. The gap is after ${q(p.cue)}.`] }
  }
  const near = all.find((x) => fold(x) === fold(t)), right = near ?? all[0]
  const diff: Diff = { typed: [[typed.trim(), true]], right: [[p.key, true]] }
  if (near) {
    const ts = t.split(' '), rs = near.split(' '), off = ts.map((w, i) => [w, rs[i]] as const).filter(([x, y]) => x !== y)
    if (!p.accents && off.every(([x, y]) => !otherWord(x, y))) return { v: 'right', printed: [`One accent to watch: ${q(near)}.`] }
    return miss([slip({ t: off[0][0], r: off[0][1] }, undefined, undefined) ?? `It’s ${q(near)}.`], diff)
  }
  const ts = t.split(' '), rs = right.split(' ')
  if (ts.some((w) => SPAIN.test(w)) && !rs.some((w) => SPAIN.test(w))) return { v: 'form', say: ['That’s how Spain says it, to a group of friends. Here it’s the form most of Latin America uses.'] }
  const one = align(ts, rs, apart).steps.filter((s) => s.t !== s.r)
  const told = one.length === 1 ? slip(one[0], undefined, undefined) : null
  return miss([told ?? `It’s ${q(p.key)}.`], diff)
}

/** A whole sentence. */
function sentence(p: Problem, said: string): Verdict {
  // Being polite is never wrong.
  const please = / ?por favor ?/, typed = p.kind !== 'order' && please.test(normal(said)) && !p.answers.some((x) => please.test(x)) ? normal(said).replace(please, ' ').trim() : said
  const got = canon(typed), key = got.join(' ')
  const all = waysOf(p)
  if (all.has(key) || extra(p, typed).some((x) => all.has(canon(x).join(' ')))) return { v: 'right', printed: [] }
  const raw = tokens(typed), strict = p.accents || p.kind === 'fix'
  if (p.others.some((x) => fold(canon(x).join(' ')) === fold(key))) return { v: 'form', say: ['That’s right too. This one is after the form the lesson is about.'] }

  // The same letters, with an accent off.
  const folded = fold(key)
  for (const [c, plain] of all) {
    if (fold(c) !== folded) continue
    const rs = c.split(' '), off = got.map((w, i) => [w, rs[i]] as const).filter(([x, y]) => x !== y)
    if (!strict && off.every(([x, y]) => !otherWord(x, y))) return { v: 'right', printed: [`One accent to watch: ${off.map(([, y]) => q(y)).join(', ')}.`] }
    const bad = off.find(([x, y]) => otherWord(x, y)) ?? off[0]
    return miss([slip({ t: bad[0], r: bad[1] }, undefined, undefined)!], marks(raw, tokens(plain), plain), keeps(p, raw))
  }

  if (raw.some((w) => SPAIN.test(w) || VOS.test(w)) && ![...all.values()].some((x) => tokens(x).some((w) => SPAIN.test(w)))) {
    return { v: 'form', say: [raw.some((w) => VOS.test(w)) ? 'That’s `vos`, as in Argentina and Central America. Here it’s `tú`.' : 'That’s how Spain says it, to a group of friends. Here it’s the form most of Latin America uses: `ustedes`.'] }
  }

  const because = raw.join(' ').replace(/(^| )por qu[eé](?= |$)/g, '$1porque')
  if (because !== raw.join(' ') && all.has(canon(because).join(' '))) return miss(['`porque`, one word with no accent, gives the reason. `¿por qué?`, two words, asks for it.'], undefined, keeps(p, raw))

  // Two words run together, or one in two: con migo, aveces.
  for (let i = 0; i < raw.length && p.kind !== 'order'; i++) {
    const one = raw[i] + (raw[i + 1] ?? ''), joined = [...raw.slice(0, i), one, ...raw.slice(i + 2)].join(' ')
    if (raw[i + 1] && all.has(canon(joined).join(' '))) return { v: 'slip', say: [`${q(one)} is one word.`] }
    for (let k = 1; k < raw[i].length; k++) {
      const two = `${raw[i].slice(0, k)} ${raw[i].slice(k)}`
      if (all.has(canon([...raw.slice(0, i), two, ...raw.slice(i + 1)].join(' ')).join(' '))) return { v: 'slip', say: [`${q(two)} is two words.`] }
    }
  }

  // The nearest right answer, and what's between them.
  let best: { cost: number; steps: Step[]; plain: string } | null = null
  for (const [c, plain] of all) { const x = align(got, c.split(' '), apart); if (!best || x.cost < best.cost - 1e-9) best = { ...x, plain } }
  const { steps, plain } = best!, right = tokens(plain), off = steps.map((s, i) => ({ s, i })).filter(({ s }) => s.t !== s.r && (strict || !s.t || !s.r || fold(s.t) !== fold(s.r) || otherWord(s.t, s.r))), kept = steps.length - off.length
  const diff = marks(raw, right, plain), near = keeps(p, raw)
  const next = (i: number) => steps.slice(i + 1).find((s) => s.r !== null)?.r ?? undefined

  // Two words that Spanish always runs together.
  const run = raw.findIndex((w, i) => raw[i + 1] === 'el' && (w === 'a' || w === 'de'))
  if (run >= 0 && all.has(canon(raw.join(' ').replace(/\ba el\b/g, 'al').replace(/\bde el\b/g, 'del')).join(' '))) return miss([`${q(`${raw[run]} el`)} always runs together: ${q(raw[run] === 'a' ? 'al' : 'del')}.`], diff, near)
  // The right words in another order.
  const bag = [...got].sort().join(' ')
  let turned: { cost: number; c: string[]; plain: string } | null = null
  for (const [c, x] of all) { const cs = c.split(' '); if ([...cs].sort().join(' ') === bag) { const { cost } = align(got, cs, apart); if (!turned || cost < turned.cost) turned = { cost, c: cs, plain: x } } }
  if (turned) {
    const at = turned.c.findIndex((w, i) => got[i] !== w), out = got.filter((w, i) => w !== turned.c[i]), clitic = out.some((w) => /^(me|te|se|lo|la|los|las|le|les|nos)$/.test(w))
    const pair = turned.c.findIndex((w, i) => i + 1 < turned.c.length && got.indexOf(turned.c[i + 1]) === got.indexOf(w) - 1)
    return miss([clitic ? 'The words are right. The pronoun goes right before the verb, or joined to the end of a command, an infinitive or an -ndo form.' : `The words are right, and the order isn’t: it’s ${q((pair >= 0 ? turned.c.slice(pair, pair + 2) : turned.c.slice(Math.max(at, 0), at + 3)).join(' '))}.`], marks(raw, tokens(turned.plain), turned.plain), near)
  }
  if (p.kind === 'order') return miss(['The words are right, and the order isn’t.'], diff, near)

  // One word that isn't Spanish as far as this page knows, and is a letter or so from the right one: a typing slip. Not in what the line is about, which in a sentence to change is the verb that's new.
  const about = (w: string) => tokens(p.target?.right ?? '').includes(w) || (p.kind === 'change' && cells(w).length > 0 && !tokens(p.shown).includes(w))
  const typos = off.filter(({ s }) => s.t && s.r && !isWord(s.t) && s.t.length > 3 && fold(s.t).replace(/ñ/g, 'n') !== fold(s.r).replace(/ñ/g, 'n') && letters(fold(s.t), fold(s.r)) <= (s.r.length > 7 ? 2 : 1) && !about(s.r))
  if (typos.length && typos.length === off.length && typos.length <= 2) return { v: 'slip', say: typos.map(({ s }) => `Check the spelling of ${q(s.t!)}.`) }

  // The slip this line expects.
  const wrong = p.target?.wrong ? canon(p.target.wrong) : null
  const known = off.map(({ s, i }) => slip(s, steps[i - 1]?.r ?? undefined, next(i)) ?? (typos.some((x) => x.i === i) ? `Check the spelling of ${q(s.t!)}.` : null))
  const expected = wrong !== null && wrong.length > 0 && ` ${key} `.includes(` ${wrong.join(' ')} `) && (!near || p.kind === 'fix')
  const say = (first: string) => miss([first, ...(p.why && !near && !first.includes(p.why) ? [p.why] : [])], diff, near)
  if (off.length <= 3 && known.every((x) => x !== null)) { const at = off.findIndex(({ s }) => s.r !== null && tokens(p.target?.right ?? '').includes(s.r)); return say(known[Math.max(at, 0)]!) }
  if (expected) return say(known.find((x) => x !== null) ?? `Here it’s ${q(p.target!.right)}.`)
  // Mostly something else altogether, or hardly started.
  if (kept < right.length / 3 && !raw.every(isWord)) return miss([known.find((x) => x !== null) ?? 'That’s some way off this one.'], diff, near)
  return { v: 'unsure', say: [`One way to say it: ${q(pretty(plain))}`, 'If yours says the same thing, it may well be right.'] }
}

/** "A él", "a mí" and the like can always be added to the little pronoun that says the same: le digo, le digo a él. What's typed without them, where the English has the same person. */
const TOO: readonly (readonly [RegExp, RegExp, RegExp])[] = [[/ a él(?= |$)/, /\b(le|se)\b/, /\b(him|he)\b/i], [/ a ella(?= |$)/, /\b(le|se)\b/, /\b(her|she)\b/i], [/ a ell[oa]s(?= |$)/, /\b(les|se)\b/, /\b(them|they)\b/i], [/ a mí(?= |$)/, /\bme\b/, /\b(me|I)\b/], [/ a ti(?= |$)/, /\bte\b/, /\byou\b/i], [/ a nosotr[oa]s(?= |$)/, /\bnos\b/, /\b(us|we)\b/i]]
function extra(p: Problem, typed: string): string[] {
  const s = ` ${normal(typed)}`
  return TOO.flatMap(([it, small, en]) => (it.test(s) && en.test(p.en) && (small.test(s) || /(me|te|le|les|se|nos)(lo|la|los|las)?( |$)/.test(s.replace(it, ''))) ? [s.replace(it, '')] : []))
}

/** Every right answer in the form it's compared in, with how it's written. */
const kept = new WeakMap<Problem, Map<string, string>>()
export function waysOf(p: Problem): Map<string, string> {
  let m = kept.get(p)
  if (!m) { m = new Map(); for (const x of p.answers) { const c = canon(x).join(' '); if (!m.has(c)) m.set(c, x) } kept.set(p, m) }
  return m
}
/** What the line is about is there, and right. */
const keeps = (p: Problem, raw: readonly string[]): boolean => p.target !== null && p.target.right !== '' && ` ${raw.join(' ')} `.includes(` ${normal(p.target.right)} `)
/** Both sentences with what differs marked. */
function marks(typed: readonly string[], right: readonly string[], plain: string): Diff {
  const { steps } = align(typed, right, apart), shown = pretty(plain).split(' ')
  let i = 0
  return {
    typed: steps.flatMap((s) => (s.t === null ? [] : [[s.t, s.t !== s.r] as [string, boolean]])),
    right: steps.flatMap((s) => (s.r === null ? [] : [[shown[i++] ?? s.r, s.t !== s.r] as [string, boolean]])),
  }
}

/** Two hints: the idea, and where to start. */
export function hints(p: Problem, hint: string): string[][] {
  if (p.kind === 'means') return [[hint]]
  const ws = p.key.replace(/[.?!]$/, '').split(' ')
  if (p.kind === 'form') return [[hint], [`It starts with ${q(p.key[0])} and has ${p.key.length} letters.`]]
  if (p.kind === 'fix') return p.target ? [[hint], [`Look at ${q(p.target.wrong || 'what might be missing')}.`]] : [[hint]]
  return [[hint], [`It can start ${q(ws.slice(0, ws.length > 5 ? 2 : 1).join(' '))}.`]]
}
