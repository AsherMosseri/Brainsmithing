// What's said about an answer. It's right when it's one of the ways the sentence
// can be said, by any name the page knows for a thing and in any order that's
// said. It's a miss only when the page can name the one mistake in it for sure
// (faults.ts) and the rest is a right answer. Everything else may well be right,
// and it's for whoever wrote it to say. Nothing good is ever called wrong.

import type { Verdict, Diff } from '../../subjects/lessons/catalog.ts'
import { join, type Tense, forms, form } from './conjugate.ts'
import { accent, extra, instead, lineOf, missing, PLEASES, usted, type Line, type Off, type Step } from './faults.ts'
import { type Answer, type Problem, typedOf } from './make.ts'
import { pretty } from './pattern.ts'
import { canon, cells, CLITICS, compared, fold, inEnglish, isThing, isWord, letters, loosened, loosely, normal, nounOf, perhaps, plainly, sound, tokens, unjoin, type Words } from './words.ts'
import { likeTyped, sameIn, waysOf, type Way } from './ways.ts'

/** `` `x` `` in what's said is Spanish. */
const q = (s: string): string => `\`${s}\``
const cued = (s: string): string => (inEnglish(s) ? `“${s}”` : q(s))
const miss = (say: string[], diff?: Diff, near = false): Verdict => ({ v: 'miss', say, ...(diff ? { diff } : {}), ...(near ? { near } : {}) })
const right = (printed: Iterable<string> = []): Verdict => ({ v: 'right', printed: [...new Set(printed)] })

// ---------- two sentences side by side ----------

/** Lines up what was typed with what's right. `a` and `b` are the words as they were typed and written, `t` and `r` as they're compared. */
function align(t: readonly string[], r: readonly string[], a: readonly string[] = t, b: readonly string[] = r): { cost: number; steps: Step[] } {
  const w = r.length + 1, d = new Float64Array((t.length + 1) * w), sub = (i: number, j: number) => (t[i] === r[j] ? 0 : Math.min(apart(t[i], r[j]), apart(a[i], b[j])))
  for (let i = 1; i <= t.length; i++) d[i * w] = i
  for (let j = 1; j <= r.length; j++) d[j] = j
  for (let i = 1; i <= t.length; i++) for (let j = 1; j <= r.length; j++) d[i * w + j] = Math.min(d[(i - 1) * w + j] + 1, d[i * w + j - 1] + 1, d[(i - 1) * w + j - 1] + sub(i - 1, j - 1))
  const steps: Step[] = []
  let i = t.length, j = r.length
  while (i || j) {
    if (i && j && Math.abs(d[i * w + j] - d[(i - 1) * w + j - 1] - sub(i - 1, j - 1)) < 1e-9) { steps.push({ t: t[--i], r: r[--j] }); continue }
    if (i && Math.abs(d[i * w + j] - d[(i - 1) * w + j] - 1) < 1e-9) { steps.push({ t: t[--i], r: null }); continue }
    steps.push({ t: null, r: r[--j] })
  }
  return { cost: d[t.length * w + r.length], steps: steps.reverse() }
}
const verbsOf = (w: string): Set<string> => { const own = cells(w), j = own.length ? null : unjoin(w, true); return new Set((j ? cells(j.base) : own).map((c) => c.verb)) }
const kin = (a: string, b: string): boolean => { const x = verbsOf(a); return x.size > 0 && [...verbsOf(b)].some((v) => x.has(v)) }
const far = new Map<string, number>()
/** How far apart two words are, from 0 to 1 and a bit: two forms of a verb, or a typing slip, are closer than two words. */
function apart(a: string, b: string): number {
  if (a === b) return 0
  const key = `${a} ${b}`, had = far.get(key)
  if (had !== undefined) return had
  const x = fold(a) === fold(b) ? 0.05 : sound(a) === sound(b) ? 0.2 : kin(a, b) ? 0.5 : letters(fold(a), fold(b)) <= 1 && a.length > 3 ? 0.5 : verbsOf(a).size && verbsOf(b).size ? 0.8 : CLITICS.has(a) && CLITICS.has(b) ? 0.7 : a.length < 5 && b.length < 5 ? 1 : 1.1
  if (far.size > 20_000) far.clear()
  far.set(key, x)
  return x
}

// ---------- the judge ----------

const SPAIN = /^(sois|vais|dais|veis|vosotros|vosotras|os|vuestr[oa]s?|\p{L}+([áé]is|asteis|isteis|abais|íais|ríais|réis)|id|hablad|comed|venid|haced|leed|abrid|decid|poned|esperad|escuchad)$/u
/** Vos: tenés, querés, vivís, sos. A tú form with the stress on its end, or that and an accent off. */
function vos(w: string): boolean {
  if (/^(vos|sos)$/.test(w)) return true
  if (cells(w).length || isWord(w) || !/[áéí]s$/.test(w)) return false
  // No te preocupés, no digás: the same without its accent is tú's.
  if (cells(fold(w)).some((c) => c.who === 'tú' && c.as === 'subj')) return true
  const end = w.slice(-2, -1), verb = `${w.slice(0, -2)}${({ á: 'a', é: 'e', í: 'i' })[end]!}r`
  return cells(verb).some((c) => c.as === 'inf')
}
const TOO = 'That’s right too, and it isn’t counted. This one is after the form the lesson is about.'
const VOS = 'That’s `vos`, as in Argentina and much of Central America, and it isn’t counted. Here it’s `tú`.'
const VOSOTROS = 'That’s how Spain says it, to a group of friends, and it isn’t counted. Here it’s the form most of Latin America uses.'
/** Typed longer than any answer is, it's cut: the box stops there too. */
export const LONGEST = 200

export function judge(p: Problem, a: Answer): Verdict {
  const typed = typedOf(p, a).slice(0, LONGEST)
  if (p.kind === 'means') return typed === p.key ? right() : miss([`It’s this one: ${p.key}`])
  if (!tokens(typed).length) return { v: 'form', say: ['There’s nothing to read there yet.'] }
  if (p.kind === 'form') return gap(p, typed)
  const v = sentence(p, typed)
  // Its mistake is still there, whatever else it could be.
  return p.kind === 'fix' && v.v !== 'miss' && normal(typed) === normal(p.shown) ? miss([`Here it’s ${q(p.target!.right)}, not ${q(p.target!.wrong!)}.`, ...(p.why ? [p.why] : [])], marks(tokens(typed), p.key)) : v
}

/** A word or two in a gap. */
function gap(p: Problem, typed: string): Verdict {
  const t = normal(typed), all = p.answers.map(normal)
  if (all.includes(t)) return right()
  // The whole sentence typed into the gap, or the verb with its own pronoun in front, is right too.
  const rest = (s: string) => canon(s, p.en).join(' '), got = rest(typed)
  for (const x of p.answers) {
    const w = rest(p.shown.replace('___', x)), has = ` ${t} `.includes(` ${normal(x)} `)
    if (has && (got === w || got === rest(x) || (` ${w} `.includes(` ${got} `) && got.includes(rest(x))))) return right()
  }
  const ts = t.split(' '), l = lineOf(p, all.flatMap((x) => x.split(' ')))
  if (ts.some(vos)) return { v: 'form', say: [VOS] }
  if (ts.some((w) => SPAIN.test(w)) && !all.some((x) => x.split(' ').some((w) => SPAIN.test(w)))) return { v: 'form', say: [VOSOTROS] }
  if (all.some((x) => x !== t && canon(x, p.en).join(' ') === got)) return { v: 'form', say: [`That would work too. The gap is after ${cued(p.cue)}.`] }
  // ¿Me puedes traer mi chamarra?, where the gap is after traes: the whole of it asks the same.
  const fill = (x: string) => p.shown.replace('___', x), full = canon(fill(t), p.en)
  if (waysOf(p).others.some((w) => sameIn(full, w) && w.ws.join(' ') !== canon(p.whole, p.en).join(' '))) return { v: 'form', say: [TOO] }
  const asked = request(full, { ...p, kind: 'say', answers: p.answers.map(fill), others: [] }, l, fill(typed))
  if (asked) return asked.v === 'form' ? asked : { v: 'form', say: [TOO] }
  const diff: Diff = { typed: [[typed.trim(), true]], right: [[p.key, true]] }
  // In its place in the sentence, so what's around it is there to read.
  const [head, tail] = p.shown.split('___').map(tokens)
  let named: string | null = null
  for (const x of all) {
    const rs = x.split(' '), { steps } = align(ts, rs), whole = [...head, ...ts, ...tail], full = [...head, ...rs, ...tail]
    let i = head.length, j = head.length
    const offs = steps.map((s): Off => { const o = s.t === null ? missing(whole, full, j, l) : s.r === null ? extra(whole, i, full, l) : instead(whole, i, full, j, l); if (s.t !== null) i++; if (s.r !== null) j++; return o })
    if (offs.every((o) => o?.v === 'fine')) return right(offs.flatMap((o) => (o && 'say' in o && o.say ? [o.say] : [])))
    named ??= offs.find((o) => o?.v === 'fault')?.say ?? null
  }
  if (named) return miss([named, ...(p.why && !named.includes(p.why) ? [p.why] : [])], diff)
  const wrong = p.target?.wrong ? normal(p.target.wrong) : null
  if (t === wrong) return miss([`Here it’s ${q(p.key)}, not ${q(typed.trim())}.`], diff)
  // The cue says which verb, or which words: another one isn't what's asked, right or not.
  if (l.verbs.length && ts.every((w) => !isWord(w)) && l.verbs.length === 1) return miss([`${q(typed.trim())} isn’t a form of ${q(l.verbs[0])}. Here it’s ${q(p.key)}.`], diff)
  if (p.cue !== '—') return { v: 'form', say: [l.verbs.length === 1 ? `The gap is after ${cued(p.cue)}, in the form that fits here. That isn’t counted.` : `The gap takes one of these: ${cued(p.cue)}. That isn’t counted.`] }
  return { v: 'unsure', say: [], diff }
}

const finite = (w: string): boolean => cells(w).some((c) => c.who !== null)
/** ñ typed as n, and tu for tú before its verb: read as what they are, and said. */
function mended(ws: readonly string[], strict: boolean): { ws: string[]; say: string[] } {
  const say: string[] = []
  const out = ws.map((w, i) => {
    if (!strict && w === 'tu' && ws[i + 1] !== undefined && !nounOf(ws[i + 1]) && loosely(ws[i + 1]).some((c) => c.who === 'tú' && c.as !== 'tú')) { say.push('One accent to watch: `tú`, for you.'); return 'tú' }
    if (!strict && w === 'el' && ws[i + 1] !== undefined && !nounOf(ws[i + 1]) && /^(no|me|te|se|lo|la|le|nos)$|^$/.test(finite(ws[i + 1]) ? '' : ws[i + 1])) { say.push('One accent to watch: `él`, for he.'); return 'él' }
    if (isWord(w) || !w.includes('n')) return w
    for (let k = w.indexOf('n'); k >= 0; k = w.indexOf('n', k + 1)) {
      const y = `${w.slice(0, k)}ñ${w.slice(k + 1)}`
      if (isWord(y) || loosely(y).length || loosely(unjoin(y, true)?.base ?? '').length) { say.push(`The ñ is a letter of its own: ${q(y)}.`); return y }
    }
    return w
  })
  return { ws: out, say }
}

/** Whether two sentences are the same but for their accents, and which of those matter. */
function accents(t: Words, w: Way, l: Line): { say: string[]; bad: string | null } {
  const rs = likeTyped(t.ws, w), say: string[] = []
  let bad: string | null = null
  t.ws.forEach((x, i) => { const r = rs[i]; if (r === undefined || x === r || fold(x) !== fold(r)) return; const o = accent(x, r, l, rs[i - 1]); if (o?.v === 'fault') bad ??= o.say; else if (o?.say) say.push(o.say) })
  return { say, bad }
}
/** Accents left off words that were turned into another name, or taken apart, on the way: teléfono, oírme. */
function bare(raw: readonly string[], plain: string): string[] {
  const rs = tokens(plain)
  return raw.flatMap((w) => {
    // Futbol, with no accent, is how Mexico writes it.
    if (w === 'futbol' || (isWord(w) && !unjoinedLoosely(w))) return []
    const r = rs.find((x) => x !== w && fold(x) === fold(w)) ?? (loosely(w).length ? accentOf(w) : unjoinedLoosely(w))
    return r && r !== w ? [r === fold(w) ? `No accent here: ${q(r)}.` : `One accent to watch: ${q(r)}.`] : []
  })
}
const accentOf = (w: string): string | null => { const c = loosely(w)[0]; return !c || c.who === null ? null : [...forms(c.verb, (c.as === 'tú' ? 'pres' : c.as) as Tense)].find((f) => fold(f) === fold(w)) ?? null }
const unjoinedLoosely = (w: string): string | null => { if (cells(w).length || isWord(w)) return null; const j = unjoin(w, true); return j ? join(j.base, j.pro) : null }

/** A whole sentence. */
function sentence(p: Problem, said: string): Verdict {
  const { ws: raw, say: letters } = mended(tokens(said), p.accents), text = raw.join(' '), full = compared(text, p.en), t = full.ws
  const { own, others, about } = waysOf(p), l = lineOf(p, [...about, ...tokens(p.target?.right ?? '')]), near = keeps(about, t)
  // Asked for politely in the English, and not in the Spanish: that may be meant.
  const please = /\bplease\b/i.test(p.en) && !/por favor/.test(fold(text))
  const open = (plain = own[0].plain): Verdict => ({ v: 'unsure', say: [], diff: marks(raw, plain) })
  if (!t.length) return open()

  // No te preocupés: vos, and not an accent too many.
  const voseo = raw.some(vos) && !own.some((w) => tokens(w.plain).some((x) => SPAIN.test(x)))
  if (voseo) return { v: 'form', say: [VOS] }

  // One of the ways, in any order that's said.
  let bad: { say: string; w: Way } | null = null
  for (const w of own) {
    if (!sameIn(t, w)) continue
    const { say, bad: off } = accents(full, w, l)
    if (off) { bad ??= { say: off, w }; continue }
    if (please) return open(w.plain)
    if (moved(p, raw)) return { v: 'form', say: ['That’s right, and it’s the sentence you started from. This one asks for the other way to say it.'] }
    return right([...letters, ...bare(raw, w.plain), ...say])
  }
  const lost = (say: string, w: Way): Verdict => miss([say, ...(p.why && !near && !say.includes(p.why) ? [p.why] : [])], marks(raw, shownAs(t, w, raw)), near)
  if (bad) return lost(bad.say, bad.w)

  // Asked to be more polite, please does it too.
  if (/polite/.test(p.ask) && /por favor/.test(fold(text)) && t.join(' ') === canon(p.shown, p.en).join(' ')) return right(letters)
  if (raw.some((w) => SPAIN.test(w)) && !own.some((w) => tokens(w.plain).some((x) => SPAIN.test(x)))) return { v: 'form', say: [VOSOTROS] }

  // Right, and not what the lesson is after.
  for (const w of others) {
    if (!sameIn(t, w)) continue
    const { say, bad: off } = accents(full, w, l)
    if (!off) return { v: 'form', say: [...new Set([TOO, ...letters, ...bare(raw, w.plain), ...say])] }
  }
  const alike = otherTense(t, own, p, l)
  if (alike) return alike === 'right' ? please ? open() : right([...letters, ...bare(raw, own[0].plain)]) : { v: 'form', say: [TOO] }
  const polite = p.kind === 'order' ? null : request(t, p, l, said)
  if (polite) return polite.v === 'right' ? please ? open() : right([...letters, ...bare(raw, own[0].plain), ...polite.printed]) : polite.v === 'unsure' ? open() : polite
  const other = otherYou(t, own, p, l, raw)
  if (other) return other

  // One mistake that takes more than one word: put right, the rest is a right answer.
  if (p.kind !== 'order') for (const [ws, say, v] of repaired(raw, p)) {
    const x = canon(ws.join(' '), p.en), w = own.find((o) => sameIn(x, o))
    if (w) return v === 'note' ? right([...letters, say]) : v === 'miss' ? lost(say, w) : { v, say: [say] }
  }

  // The nearest right answers, and the one mistake between them.
  let best: { cost: number; say: string; w: Way } | null = null, model: { cost: number; w: Way } | null = null, typo: { cost: number; say: string[] } | null = null
  const hold = (cost: number, say: string, w: Way) => { if (!best || cost < best.cost - 1e-9) best = { cost, say, w } }
  // Yo with a verb that isn't yo's: the verb is what's wrong.
  const lead = t.findIndex((w, i) => /^(yo|tú|nosotros|nosotras|él|ella|ellos|ellas)$/.test(w) && t.slice(i + 1, i + 5).some((x) => cells(x).some((c) => c.who !== null)) && !/^(a|para|que|de|con|sin|por|qué|dónde|cómo)$/.test(t[i - 1] ?? ''))
  for (const u of lead < 0 ? [full] : [full, { ws: t.filter((_, i) => i !== lead), as: full.as.filter((_, i) => i !== lead) }]) {
    const loose = apartAll(u.ws)
    for (const w of own) {
      // Set out in the order it was typed, or as it's written, whichever is nearer.
      const { rs, cost, steps } = nearest(u, w), out = displaced(loose, rs)
      // All its words are there, in an order this can't name: nothing is missing, and nothing is extra.
      const all = bag(loose) === bag(apartAll(rs))
      if (out) { hold(0.4, out, w); if (u === full) model = { cost: 0, w }; continue }
      if (u === full && (!model || cost < model.cost - 1e-9)) model = { cost, w }
      if (all || p.kind === 'order' || cost > 4) continue
      const offs = reading(u, rs, w, steps, l)
      if (offs.some((o) => o === null)) continue
      const faults = offs.filter((o) => o!.v === 'fault'), slips = offs.filter((o) => o!.v === 'slip'), say = offs.flatMap((o) => (o && o.v === 'fine' && o.say ? [o.say] : []))
      if (!faults.length && !slips.length) {
        // She said, he read: the one the question names, said shorter.
        if (u !== full && p.kind === 'change' && /^(él|ell[ao]s?)$/.test(t[lead]) && u.ws.some((x) => cells(x).some((c) => c.who === (/s$/.test(t[lead]) ? 'ellos' : 'él')))) return right([...letters, ...bare(raw, w.plain), ...say])
        if (u !== full) { hold(0.5, PLEASES.test(fold(u.ws.find((x) => PLEASES.test(fold(x))) ?? '')) ? `With this verb it’s the thing that does it, so ${q(t[lead])} isn’t its subject.` : `${q(t[lead])} doesn’t go with this verb.`, w); continue }
        return please ? open(w.plain) : right([...letters, ...bare(raw, w.plain), ...say])
      }
      if (faults.length === 1) hold(cost, faults[0]!.say!, w)
      else if (u === full && !faults.length && slips.length <= 2 && (!typo || cost < typo.cost)) typo = { cost, say: slips.map((o) => o!.say!) }
    }
  }
  const told = best as { cost: number; say: string; w: Way } | null, slip = typo as { cost: number; say: string[] } | null
  if (slip && (!told || slip.cost <= told.cost)) return { v: 'slip', say: slip.say }
  if (told) return lost(told.say, told.w)
  // A no in front of a command, joined pronouns and all: no hazlo.
  const no = afterNo(full, own, l)
  if (no) return lost(no.say, no.w)
  return open(model!.w.plain)
}

/** The change is only in where the pronoun stands, and it hasn't moved. */
const moved = (p: Problem, raw: readonly string[]): boolean => p.kind === 'change' && raw.join(' ') === normal(p.shown)
/** The point of the line is there, and right. */
const keeps = (about: readonly string[], t: readonly string[]): boolean => about.length > 0 && ` ${t.join(' ')} `.includes(` ${about.join(' ')} `)

function nearest(t: Words, w: Way): { rs: string[]; cost: number; steps: Step[] } {
  const of = (rs: string[]) => ({ rs, ...align(t.ws, rs, t.as, rs.map((r) => w.as.get(r) ?? r)) }), a = likeTyped(t.ws, w), x = of(a)
  if (a.join(' ') === w.ws.join(' ')) return x
  const y = of(w.ws)
  return y.cost < x.cost ? y : x
}
/** What each step between two sentences comes to, in the words they were typed and written in. */
function reading(t: Words, rs: readonly string[], w: Way | null, steps: readonly Step[], l: Line): Off[] {
  const was = rs.map((r) => w?.as.get(r) ?? r)
  let i = 0, j = 0
  return steps.map((s): Off => { const o: Off = s.t === null ? missing(t.as, was, j, l) : s.r === null ? extra(t.as, i, was, l) : s.t === s.r ? { v: 'fine' } : instead(t.as, i, was, j, l); if (s.t !== null) i++; if (s.r !== null) j++; return o })
}

/** The words with every joined pronoun taken off. */
const apartAll = (ws: readonly string[]): string[] => ws.flatMap((w) => { const j = cells(w).length || w.length < 4 ? null : unjoin(w, true); return j ? [j.base, ...(j.pro.match(/me|te|se|nos|l[aeo]s?/g) ?? [])] : [w] }).map((w) => (w === 'sé' ? w : fold(w)))
const bag = (ws: readonly string[]): string => [...ws].sort().join(' ')
/** The right words with one kind of word in the wrong place, and what the place is. */
function displaced(loose: readonly string[], rs: readonly string[]): string | null {
  const right = apartAll(rs)
  if (bag(loose) !== bag(right)) return null
  if (loose.join(' ') === right.join(' ')) return null
  // Which of the right sentence's little words are pronouns, and not articles.
  const pros = rs.flatMap((w, i) => (CLITICS.has(w) ? (/^(la|los|las)$/.test(w) && (isThing(rs[i + 1] ?? '') || !finite(rs[i + 1] ?? '')) ? [] : [w]) : apartAll([w]).slice(1)))
  if (pros.length && without(loose, pros) === without(right, pros)) {
    const near = right.findIndex((w, i) => CLITICS.has(w) && CLITICS.has(right[i + 1] ?? '')), a = right[near], b = right[near + 1]
    if (near >= 0 && ` ${loose.join(' ')} `.includes(` ${b} ${a} `)) return 'With two pronouns, the person comes first and the thing second.'
    return 'The words are right. The pronoun goes right before the first verb, or joined to the end of a command, an infinitive or an -ndo form.'
  }
  for (const [w, say] of [['no', '`No` goes right before the verb, or before its pronouns.'], ['hace', '`Hace` goes before the time: `hace dos años`.']] as const) if (right.includes(w) && without(loose, [w]) === without(right, [w])) return say
  const has = right.findIndex((w, i) => cells(w).some((c) => c.verb === 'haber') && cells(right[i + 1] ?? '').some((c) => c.as === 'part'))
  if (has >= 0 && loose[loose.indexOf(right[has]) + 1] !== right[has + 1] && [[right[has]], [right[has + 1]]].some((x) => without(loose, x) === without(right, x))) return 'Nothing goes between `haber` and the -do form.'
  // A color, or what kind it is, comes after its noun.
  const k = right.findIndex((w, i) => isThing(w) && KIND.test(right[i + 1] ?? '') && loose.some((x, n) => x === right[i + 1] && loose[n + 1] === w) && without(loose, [right[i + 1]]) === without(right, [right[i + 1]]))
  if (k >= 0) return `Most descriptions go after the noun: ${q(`${right[k]} ${right[k + 1]}`)}.`
  return null
}
const KIND = /^(roj|blanc|negr|amarill|azul|verde|picante|electric|interesante|caliente|sucio|cubano|peruan)/
function without(ws: readonly string[], drop: readonly string[]): string {
  const left = [...drop], n = new Map<string, number>()
  for (const w of ws) n.set(w, (n.get(w) ?? 0) + 1)
  // Where a word is there more than once, "la" the article stays: the one before a noun.
  return ws.filter((w, i) => { const k = left.indexOf(w); if (k < 0 || ((n.get(w) ?? 0) > left.filter((x) => x === w).length && isThing(ws[i + 1] ?? ''))) return true; left.splice(k, 1); return false }).join(' ')
}

/** "No hazlo", "no dime": after no, the command changes and its pronoun goes in front. */
function afterNo({ ws: t }: Words, own: readonly Way[], l: Line): { say: string; w: Way } | null {
  const at = t.indexOf('no')
  if (at < 0) return null
  const x = t[at + 1] ?? '', j = cells(x).length ? null : unjoin(x, true)
  if (!j) return null
  const pros = j.pro.match(/me|te|se|nos|l[aeo]s?/g) ?? [], as = [...t.slice(0, at + 1), ...pros, j.base, ...t.slice(at + 2)], told = { ws: as, as }
  for (const w of own) {
    const { rs, steps } = nearest(told, w), offs = reading(told, rs, w, steps, l)
    if (offs.every((o) => o !== null) && offs.filter((o) => o!.v === 'fault').length <= 1) return { say: 'After `no`, the pronoun goes in front, apart, and the command takes its other form.', w }
  }
  return null
}

type Repair = readonly [string[], string, 'miss' | 'slip' | 'note' | 'form']
const LINKS: readonly (readonly [string, string, RegExp])[] = [['a', 'ir empezar comenzar volver aprender', /^(de|que|por|para|en)$/], ['de', 'acabar terminar', /^(a|que|por|en)$/], ['que', 'tener', /^(a|de|por)$/]]
const isForm = (w: string | undefined, verbs: string): boolean => w !== undefined && cells(w).some((c) => verbs.split(' ').includes(c.verb))
const plainVerb = (w: string | undefined): boolean => w !== undefined && (cells(w).some((c) => c.as === 'inf') || cells(unjoin(w, true)?.base ?? '').some((c) => c.as === 'inf'))
const FLIP = new Map([['el', 'la'], ['los', 'las'], ['un', 'una'], ['unos', 'unas'], ['este', 'esta'], ['ese', 'esa'], ['estos', 'estas'], ['esos', 'esas'], ['buen', 'buena'], ['mal', 'mala'], ['primer', 'primera'], ['mucho', 'mucha'], ['muchos', 'muchas'], ['otro', 'otra'], ['todo', 'toda'], ['todos', 'todas'], ['nuevo', 'nueva'], ['último', 'última'], ['ningún', 'ninguna']])
const FLOP = new Map([...FLIP].map(([a, b]) => [b, a]))
/** What was typed with one common mistake put right, and what that mistake is. */
function* repaired(raw: readonly string[], p: Problem): Generator<Repair> {
  const put = (i: number, n: number, ...ws: string[]) => [...raw.slice(0, i), ...ws, ...raw.slice(i + n)]
  // A lo mejor llueva: tal vez can take the subjunctive, and this never does.
  const doubt = perhaps(raw), c = doubt ? cells(raw[doubt]).find((x) => x.who !== 'yo') ?? null : null
  if (c) {
    const plain = form(c.verb, 'pres', c.who!), at = raw.indexOf('mejor') - 2, say = `${q('a lo mejor')} never takes the subjunctive: ${q(`a lo mejor ${plain}`)}.`
    yield [put(doubt, 1, plain), say, 'miss']; yield [put(at, 3, 'quizás'), say, 'miss']
  }
  for (let i = 0; i < raw.length; i++) {
    const w = raw[i], a = raw[i + 1], b = raw[i + 2]
    if (w === 'alegra' && a === 'de' && b === 'que') yield [put(i + 1, 1), 'It’s `me alegra que`, with no `de`, or `me alegro de que`.', 'miss']
    // ¿Puedo tener la cuenta?: can I have, word for word.
    if (/^pod(emos|r[ií]a|r[ií]amos)$|^puedo$/.test(w) && a === 'tener' && p.skill === 'es.g.ordering') for (const x of ['me da', 'me trae', 'nos trae']) yield [put(i, 2, ...x.split(' ')), 'People will understand that, but it copies English, so it isn’t counted. In Spanish you ask the other person to give it to you, or to bring it.', 'form']
    if (/^por$/.test(w) && /^qu[eé]$/.test(a ?? '')) yield [put(i, 2, 'porque'), '`porque`, one word with no accent, gives the reason. `¿por qué?`, two words, asks for it.', 'miss']
    // Two words that Spanish always runs together, and one that runs together what it shouldn't.
    if ((w === 'a' || w === 'de') && a === 'el') yield [put(i, 2, w === 'a' ? 'al' : 'del'), `${q(`${w} el`)} always runs together: ${q(w === 'a' ? 'al' : 'del')}.`, 'miss']
    if (/^(al|del)$/.test(w) && nounOf(a ?? '')?.g === 'f') yield [put(i, 1, w === 'al' ? 'a' : 'de', 'la'), `${q(a!)} takes ${q('la')}: ${q(`${w === 'al' ? 'a' : 'de'} la ${a}`)}.`, 'miss']
    if (w === 'con' && /^(ti|tú|tu|te)$/.test(a ?? '')) yield [put(i, 2, 'contigo'), '“With you” is one word: `contigo`.', 'miss']
    if (w === 'con' && /^(mí|mi|yo|me)$/.test(a ?? '') && !nounOf(b ?? '')) yield [put(i, 2, 'conmigo'), '“With me” is one word: `conmigo`.', 'miss']
    if (w === 'para' && a === 'favor') yield [put(i, 2, 'por', 'favor'), 'Please is `por favor`.', 'miss']
    if (w === 'más' && /^buen[oa]?s?$/.test(a ?? '')) yield [put(i, 2, /s$/.test(a!) ? 'mejores' : 'mejor'), '“Better” is one word: `mejor`.', 'miss']
    if (w === 'más' && /^mal[oa]?s?$/.test(a ?? '')) yield [put(i, 2, /s$/.test(a!) ? 'peores' : 'peor'), '“Worse” is one word: `peor`.', 'miss']
    // voy comer, acabo a comer, tengo ir: the little word between two verbs.
    for (const [link, verbs, not] of LINKS) {
      if (!isForm(w, verbs)) continue
      const why = link === 'que' ? 'Having to is `tener que`, always with `que`.' : `Between ${q(w)} and the plain verb goes ${q(link)}.`
      if (plainVerb(a)) yield [put(i + 1, 0, link), why, 'miss']
      if (not.test(a ?? '') && plainVerb(b)) yield [put(i + 1, 1, link), why, 'miss']
    }
    // Mi papá me quiere estudiar: what one wants of another is que and the subjunctive.
    if (isForm(w, 'querer necesitar esperar') && plainVerb(a)) {
      const base = cells(a).length ? a : unjoin(a, true)!.base, pro = cells(a).length ? [] : [unjoin(a, true)!.pro], verb = cells(base).find((c) => c.as === 'inf')!.verb, from = CLITICS.has(raw[i - 1] ?? '') ? 1 : 0
      for (const x of new Set(forms(verb, 'subj'))) yield [[...raw.slice(0, i - from), w, 'que', ...pro, x, ...raw.slice(i + 2)], `When somebody wants another person to do it, it’s ${q('que')} and the subjunctive: ${q(`${w} que ${x}`)}.`, 'miss']
    }
    // Yo gusto los perros, and mi mamá gusta cocinar.
    if (w === 'gusto') for (const x of ['gusta', 'gustan']) yield [[...raw.slice(0, i).filter((y) => y !== 'yo'), 'me', x, ...raw.slice(i + 1)], 'With `gustar` it’s the thing that pleases, and you’re the one it pleases: `me gusta`, not `gusto`.', 'miss']
    if (/^gustan?$/.test(w) && i > 0 && !raw.slice(0, i).some((x) => CLITICS.has(x) && !/^l[ao]s?$/.test(x))) for (const x of ['le', 'les']) for (const y of ['gusta', 'gustan']) yield [[...(raw[0] === 'a' ? [] : ['a']), ...raw.slice(0, i), x, y, ...raw.slice(i + 1)], `It’s the thing that pleases, and the person takes ${raw[0] === 'a' ? '' : '`a` in front and '}\`${x}\` before the verb: \`${x} ${y}\`.`, 'miss']
    // La mejor jugadora en el equipo.
    if (w === 'en' && /^(el|la)$/.test(a ?? '') && raw.slice(0, i).some((x) => /^(más|mejor|peor|mayor|menor)$/.test(x)) && raw.slice(0, i).some((x) => /^(el|la|los|las)$/.test(x))) yield [a === 'el' ? put(i, 2, 'del') : put(i, 1, 'de'), `“The best in” is ${q('de')} in Spanish: ${q(a === 'el' ? 'del' : `de ${a}`)}.`, 'miss']
    // Haber qué pasa, vamos a haber: a ver to the ear.
    if (w === 'haber' && /^(qué|que|si|cómo|como|quién|quien)$/.test(a ?? '')) yield [raw[i - 1] === 'a' ? put(i, 1, 'ver') : put(i, 1, 'a', 'ver'), 'It sounds the same, and it’s spelled `a ver`.', 'note']
    if (p.accents && w === 'tu' && a !== undefined && finite(a) && !nounOf(a)) yield [put(i, 1, 'tú'), 'You is `tú`, with its accent. `Tu` is “your”.', 'miss']
    if (p.accents && w === 'el' && a !== undefined && finite(a) && !nounOf(a)) yield [put(i, 1, 'él'), 'He is `él`, with its accent. `El` is “the”.', 'miss']
    // The article and the description around a noun, all for the other gender.
    const n = nounOf(w)
    if (n) {
      const turn = (x: string): string => (n.g === 'f' ? FLIP.get(x) ?? (/o(s?)$/.test(x) && isWord(x) ? x.replace(/o(s?)$/, 'a$1') : x) : FLOP.get(x) ?? (/a(s?)$/.test(x) && isWord(x) ? x.replace(/a(s?)$/, 'o$1') : x))
      for (const [from, to] of [[1, 1], [2, 0], [2, 1], [1, 2]] as const) {
        const ws = raw.map((x, k) => (k !== i && k >= i - from && k <= i + to ? turn(x) : x))
        if (ws.filter((x, k) => x !== raw[k]).length > 1) yield [ws, `${q(w)} is ${n.g === 'f' ? 'feminine' : 'masculine'}, and what goes with it matches.`, 'miss']
      }
    }
    // A verb and its pronoun in two words: espera me.
    if (CLITICS.has(a ?? '') && cells(w).some((c) => /^(inf|ger|tú|subj)$/.test(c.as))) {
      const two = CLITICS.has(b ?? ''), one = join(w, two ? `${a}${b}` : a!)
      yield [put(i, two ? 3 : 2, one), `${q(one)} is one word.`, 'slip']
    }
    const had = a !== undefined && CLITICS.has(a) && !cells(w).length ? unjoin(w, true) : null
    if (had && /^(me|te|se|nos)$/.test(had.pro)) { const whole = join(had.base, `${had.pro}${a}`); yield [put(i, 2, whole), `${q(whole)} is one word.`, 'slip'] }
    const one = w + (a ?? '')
    if (a && isWord(one)) yield [put(i, 2, one), `${q(one)} is one word.`, 'slip']
    if (!isWord(w)) for (let k = 1; k < w.length; k++) { const x = w.slice(0, k), y = w.slice(k); if (isWord(x) && isWord(y)) yield [put(i, 1, x, y), `${q(`${x} ${y}`)} is two words.`, 'slip'] }
  }
  // Nunca, nada and nadie after the verb want a no in front of it.
  const late = raw.findIndex((w, i) => i > 0 && /^(nunca|nada|nadie|tampoco|ningún|ninguna)$/.test(w)), verb = raw.findIndex((w) => cells(w).some((c) => c.who !== null))
  if (late > 0 && verb >= 0 && verb < late && !raw.slice(0, late).some((w) => /^(no|nunca|nadie|nada|tampoco|ni)$/.test(w))) {
    let k = verb
    while (k > 0 && CLITICS.has(raw[k - 1])) k--
    yield [put(k, 0, 'no'), `When ${q(raw[late])} comes after the verb, ${q('no')} goes before it.`, 'miss']
  }
}

const GOING = /^going-to$/, FUTURE = /^future$/, HAVE = /^have-done$/, PRETERITE = /^(preterite|preterite-spelling|preterite-stems|preterite-strong|fui|ago)$/, DOING = /^doing$/
/** Right in another tense that says the same here: what the lesson is on decides whether it's what was asked for. */
function otherTense(t: readonly string[], own: readonly Way[], p: Problem, l: Line): 'right' | 'form' | null {
  // What's still going isn't what's over: he vivido aquí desde junio.
  if (l.skill === 'time-span') return null
  // The same but for one verb, in the present where this has another tense.
  const now = (as: 'fut' | 'cond') => own.some((w) => {
    const rs = likeTyped(t, w), at = rs.findIndex((r, i) => r !== t[i])
    return rs.length === t.length && at >= 0 && rs.every((r, i) => i === at || r === t[i]) && cells(t[at]).some((x) => x.as === 'pres' && cells(rs[at]).some((y) => y.as === as && y.verb === x.verb && y.who === x.who))
  })
  // Mañana salgo, for what's ahead: only where the sentence says when.
  if (/\b(tomorrow|tonight|next|later)\b/i.test(p.en) && now('fut')) return FUTURE.test(l.skill) ? 'form' : 'right'
  // ¿Me puedes…? for could you: a request either way, and the lesson is after the other.
  if (/^(could|would) you\b/i.test(p.en) && l.skill === 'would' && now('cond')) return 'form'
  const a = loosened(t)
  for (const w of own) {
    const b = loosened(w.ws)
    if (!a.was.size && !b.was.size) continue
    if (!sameIn(a.ws, { ...w, clauses: w.clauses.map((c) => ({ ...c, pieces: c.pieces.map((x) => ({ ...x, ws: loosened(x.ws).ws })) })) })) continue
    const has = (k: 'ger' | 'have' | 'going') => [a.was.has(k), b.was.has(k)] as const
    // I eat is never I'm eating: only the other way around.
    const [ing, wantIng] = has('ger')
    if (ing && !wantIng && !/ing\b/.test(p.en)) continue
    if (ing !== wantIng) return DOING.test(l.skill) ? 'form' : 'right'
    const [go, wantGo] = has('going')
    if (go !== wantGo) return (wantGo ? GOING : FUTURE).test(l.skill) ? 'form' : 'right'
    const [have, wantHave] = has('have')
    if (have !== wantHave) return (wantHave ? HAVE : PRETERITE).test(l.skill) ? 'form' : 'right'
    return 'right'
  }
  return null
}

/** Asked another way than the page asks it: ¿me traerías…?, ¿me puedes traer…? and ¿me podrías traer…? for ¿me traes…?, or for a command. Right, unless the lesson is on the form it asks with. */
function request(t: readonly string[], p: Problem, l: Line, said: string): Verdict | null {
  const orders = l.skill === 'ordering'
  if (!l.telling && !orders && !/^(can|could) you (?!hear)/i.test(p.en) && !(p.kind === 'change' && /^¿(me|nos|puedes?|podrías?) /iu.test(p.key))) return null
  const { ws, how } = plainly(t), form: Verdict = { v: 'form', say: [TOO] }, own: Way[] = []
  for (const w of waysOf(p).own) {
    if (l.telling && w.ws.includes('no')) continue
    const x: Way = { ...w, ws: plainly(w.ws, l.telling).ws, clauses: w.clauses.map((c) => ({ ...c, pieces: c.pieces.map((y) => ({ ...y, ws: plainly(y.ws, l.telling).ws })) })) }
    own.push(x)
    if (!sameIn(ws, x)) continue
    // Cierras la puerta tells nobody to do it. ¿Cierras la puerta? may well.
    if (l.telling) return how ? form : /[¿?]/.test(said) ? { v: 'unsure', say: [], diff: marks(t, w.plain) } : null
    if (!how && !t.some((y) => y === 'me' || y === 'nos')) continue
    if (l.skill === 'would') return how === 'cond' || how === 'could' ? right() : p.kind === 'change' ? null : form
    return l.skill === 'stems' ? form : right()
  }
  // To a friend, where a waiter is asked.
  if (orders && own.some((w) => swapped(likeTyped(ws, w), ws, 'usted', l))) return { v: 'form', say: [TO_FRIEND] }
  const other = how ? otherYou(ws, own, p, l, tokens(said)) : null
  return other?.v === 'right' && l.skill === 'stems' ? form : other
}

const TO_FRIEND = 'That’s how you’d say it to a friend, and it isn’t counted. This one is to someone you call `usted`.'
const FRIEND = /\b(you|your|yours|yourself)\b/i
/** Said to someone called usted, or to a group, where the question has a friend in mind, or the other way around. */
function otherYou(t: readonly string[], own: readonly Way[], p: Problem, l: Line, raw: readonly string[]): Verdict | null {
  const told = own.some((w) => w.ws.some((x) => friendly(x, l).some((c) => c.as === 'tú' || c.as === 'subj'))), asks = FRIEND.test(p.en) || told || raw.some((w) => /^ustede?s?$/.test(w)) || /polite/.test(p.ask) || /\(to /.test(p.en)
  if (!asks) return null
  const other = p.en.includes('('), friend = !other || /\(one friend\)|\((it|the [^)]*|I [^)]*)\)/.test(p.en)
  for (const w of own) {
    const rs = likeTyped(t, w)
    if (friend && swapped(t, rs, 'usted', l)) {
      if (l.telling || /\(one friend\)/.test(p.en) || /friend|\(tú\)/.test(p.ask)) return { v: 'form', say: ['That’s right for someone you call usted, and it isn’t counted. This one is to a friend: `tú`.'] }
      return right(['That’s `usted`, for someone you don’t know well. To a friend it’s `tú`.'])
    }
    if (friend && swapped(t, rs, 'ustedes', l)) return { v: 'form', say: ['That’s to more than one person, and it isn’t counted. This one is to one friend: `tú`.'] }
    if (!friend && l.skill !== 'command-usted' && !(p.kind === 'fix' && [...l.about].some((x) => cellsIn(x).some((c) => c.who === 'él'))) && swapped(rs, t, 'usted', l)) return { v: 'form', say: [TO_FRIEND] }
  }
  return null
}
/** Its tú forms. Llega is a command to a friend too, and only one where commands are the point, or a pronoun is joined on. */
const friendly = (w: string, l: Line) => cellsIn(w).filter((c) => c.who === 'tú' && (c.as !== 'tú' || l.telling || !cells(w).length || /\((one friend|to )/.test(l.p.en) || /friend|\(tú\)/.test(l.p.ask)))
const cellsIn = (w: string) => { const c = cells(w); return c.length ? c : cells(unjoin(w, true)?.base ?? '') }
const TO_USTED = new Map([['te', ['se', 'le', 'lo', 'la']], ['tu', ['su']], ['tus', ['sus']], ['ti', ['usted']], ['contigo', ['usted']]])
const TO_USTEDES = new Map([['te', ['se', 'les', 'los', 'las']], ['tu', ['su']], ['tus', ['sus']], ['ti', ['ustedes']], ['contigo', ['ustedes']]])
/** Is `t` the sentence `rs` with every tú in it turned into usted, or ustedes, and nothing else changed? */
function swapped(t: readonly string[], rs: readonly string[], to: 'usted' | 'ustedes', l: Line): boolean {
  const map = to === 'usted' ? TO_USTED : TO_USTEDES, said = t.join(' ').replace(/con (usted(?:es)?)/, '$1').split(' ')
  if (said.length !== rs.length) return false
  let any = false
  for (const [i, r] of rs.entries()) {
    const x = said[i], alone = map.get(r)
    if (alone) { if (!alone.includes(x)) return false; any = true; continue }
    const j = cells(r).length ? null : unjoin(r, true), base = j ? j.base : r, tú = friendly(r, l), now = cells(base).some((c) => c.who !== 'tú' && c.as !== 'tú')
    const forms = tú.map((c) => (to === 'usted' ? usted(c)! : c.as === 'tú' ? form(c.verb, 'subj', 'ellos') : form(c.verb, c.as as Tense, 'ellos'))).map((f) => (j ? join(f, j.pro.replace(/^te/, 'se')) : f))
    if (forms.some((f) => fold(f) === fold(x)) && fold(x) !== fold(r)) { any = true; continue }
    if (fold(x) !== fold(r) || (tú.length > 0 && !now)) return false
  }
  return any
}

/** The right answer as it's shown beside what was typed: in its order, and in its words where they're right. */
function shownAs(t: readonly string[], w: Way, raw: readonly string[]): string {
  const { rs } = nearest({ ws: [...t], as: [...t] }, w)
  if (rs.join(' ') === w.ws.join(' ')) return w.plain
  const pool = [...raw, ...tokens(w.plain)], names = new Map(w.plain.split(' ').map((x) => x.replace(/[^\p{L}]/gu, '')).filter((x) => /^\p{Lu}/u.test(x)).map((x) => [x.toLowerCase(), x]))
  const out = rs.map((r) => { const x = pool.find((y) => y === r) ?? pool.find((y) => canon(y).join(' ') === r) ?? r; return names.get(x) ?? x }).join(' ')
  return /^¿/.test(w.plain) ? `¿${out}?` : out
}
/** Both sentences with what differs marked. */
function marks(typed: readonly string[], plain: string): Diff {
  const { steps } = align(typed, tokens(plain)), shown = pretty(plain).split(' ')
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
