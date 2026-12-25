// The orders a sentence can be said in. Spanish lets a time, a place or a clause
// stand first or last, and a subject come after its verb. So a right answer is
// cut into the pieces that can move and the ones that can't, and what was typed
// is right when it's made of the same pieces in an order that's said.

import type { Problem } from './make.ts'
import { ASKS, asWomen, canon, cells, chain, compared, CLITICS, fold, letters, loosely, nounOf, unjoin } from './words.ts'

/** move: a time, a place, a subject, a person named twice. ask: a question word, right before its verb. core: the verb and what stays after it, in its order. */
interface Piece { k: 'move' | 'ask' | 'core'; ws: string[] }
interface Clause { link: string[]; pieces: Piece[] }
/** One right answer: its words as they're compared, what each was before that, how it's written, and its pieces. `turns` when its two halves can change places. */
export interface Way { ws: string[]; as: ReadonlyMap<string, string>; plain: string; clauses: Clause[]; turns: boolean }

const list = (s: string): Set<string> => new Set(s.split(' '))
const DET = list('el la los las un una unos unas mi mis tu tus su sus nuestro nuestra nuestros nuestras este esta estos estas ese esa esos esas otro otra otros otras mucho mucha muchos muchas todo toda todos todas cada dos tres cuatro cinco diez doce veinte treinta cien ningún ninguna algún alguna qué cuánto cuánta cuántos cuántas primer primera último última más mejor peor gran buen buena nuevo nueva')
const NAMES = list('ana diego lucía elena marcos valeria tomás méxico miami ortiz lópez')
const WHO = list('todos todas nadie alguien yo tú él ella usted nosotros nosotras ellos ellas ustedes')
const isNoun = (w: string): boolean => nounOf(w) !== null || NAMES.has(w) || /^(amig|prim|vecin|maestr|mesero|estudiante|jugador|niñ|chic|noticia|gente|tenis|clase|patas)/.test(w)
const NOT_VERBS = list('como para entre nada sobre una uno este esta sí si mañana tarde medio media vez cada tan')
const finite = (ws: readonly string[], i: number): boolean => {
  const w = ws[i], before = ws[i - 1] ?? ''
  if (NOT_VERBS.has(w)) return false
  // la cuenta, mi trabajo, de vuelta: a noun, whatever verb it looks like.
  if (isNoun(w) && (DET.has(before) || /^(de|en|a|con|sin|para|por|al|del)$/.test(before) || (i === 0 && !cells(w).some((c) => c.who !== null)))) return false
  if (cells(w).some((c) => c.who !== null)) return true
  const j = /(me|te|se|nos|l[aeo]s?)$/.test(w) ? unjoin(w, true) : null
  return j !== null && cells(j.base).some((c) => c.who !== null)
}

const NUM = '(?:un|una|dos|tres|cuatro|cinco|diez|doce|veinte|cincuenta|unos|unas)'
const SPAN = '(?:segundos?|minutos?|horas?|días?|semanas?|mes|meses|años?|rato)'
/** Pieces that say when. */
const TIMES = [
  'ayer', 'anoche', 'hoy', 'mañana en la (?:mañana|tarde|noche)', 'mañana', 'ahora mismo', 'ahora', 'esta (?:mañana|tarde|noche|semana)', 'este (?:año|fin|verano)', '(?:el|los) (?:lunes|martes|miércoles|jueves|viernes|sábados?|domingos?|fin)(?: pasado| próximo)?', 'el (?:próximo año|año próximo|año que viene|año pasado|mes pasado|verano)', 'la semana (?:pasada|próxima)', 'todos los (?:días|años|veranos|meses)', 'todas las (?:mañanas|tardes|noches|semanas)', 'todo el (?:día|verano)', 'toda la (?:mañana|tarde|noche|semana)', 'en la (?:mañana|tarde|noche)', 'en (?:el |)(?:verano|invierno|enero|marzo|junio|julio)', 'a las? (?:una|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce)(?: y (?:media|cuarto|treinta|quince))?',
  `desde hace ${NUM}? ?(?:${SPAN}|mucho)`, `hace (?:${NUM} |)(?:${SPAN}|mucho|poco)(?! que)`, 'desde (?:el |)(?:lunes|junio|enero|marzo|primer grado|primero)', `(?:por |durante |)${NUM} (?:segundos?|minutos?|horas?|días?|semanas?|meses|años?)`, 'temprano', 'tarde', 'pronto', 'luego', 'siempre', 'todavía', 'ya', 'también', 'antes de [^ ]+', 'luego de (?:la |)[^ ]+', 'hasta tarde', 'más (?:temprano|tarde)', 'antes', 'de repente', 'al final', 'primero', 'otra vez', 'alguna vez', 'de niñ[oa]', 'de chic[oa]', 'para el lunes', 'para siempre', 'un rato',
].map((x) => new RegExp(`^${x}(?= |$)`, 'u'))
/** Pieces that say where, and other company a verb keeps that isn't its object. */
const PLACES = ['aquí', 'allí', 'afuera', 'atrás', 'cerca(?! )', 'lejos(?! )', 'arriba', 'abajo'].map((x) => new RegExp(`^${x}(?= |$)`, 'u'))
const PLACE_LINK = /^(?:en|por|con|cerca de|lejos de|al lado de|junto a|durante|para|hacia|sin)(?= )|^(?:cerca del|lejos del|al lado del|junto al)(?= )/
/** Verbs whose thing is their subject, and ones that take no object: what comes after them can go in front. */
const TURNS = list('gustar encantar doler faltar quedar importar interesar parecer tocar molestar sorprender olvidar caer perder romper acabar terminar ocurrir descomponer ir llegar venir salir empezar nacer sonar morir entrar pasar abrir cerrar ser estar vivir trabajar volver hablar llamar llover existir crecer')

const SMALL = /^(a|al|de|del|en|con|por|sin|la|el|lo|se|me|te|le|los|las|les|nos|no|que|como|cuando|para|temprano|bien|mal|muy|tarde|solo|sino|pero|y|o|ni|más|menos|tan|qué|todo|nada|antes|desde|hasta|durante)$/
/** How many words the noun at `i` takes: la última galleta, mi amiga Lucía, el mejor día del verano. 0 when there's none. */
function noun(ws: readonly string[], i: number): number {
  let k = i
  while (k < ws.length && DET.has(ws[k]) && !WHO.has(ws[k]) || (WHO.has(ws[k] ?? '') && DET.has(ws[k]) && /^(los|las|mis|tus|sus|nuestr[oa]s|est[oa]s|partes|lados)$/.test(ws[k + 1] ?? ''))) k++
  if (k === i && WHO.has(ws[k] ?? '')) return 1
  if (k >= ws.length || !(isNoun(ws[k]) || (k > i && !SMALL.test(ws[k]) && !finite(ws, k)))) return 0
  k++
  while (k < ws.length) {
    if (NAMES.has(ws[k])) { k++; continue }
    if (/^(más|menos|muy|tan)$/.test(ws[k]) && /[aeosl]$/.test(ws[k + 1] ?? '') && !SMALL.test(ws[k + 1]) && !isNoun(ws[k + 1]) && !TIMES.some((t) => t.test(ws.slice(k).join(' ')))) { k += 2; continue }
    if (/^(del?|de)$/.test(ws[k])) { const n = noun(ws, k + 1); if (n) { k += 1 + n; continue } }
    if (/[aeosl]$|^(chocolate|verde|azul)$/.test(ws[k]) && !isNoun(ws[k]) && !SMALL.test(ws[k]) && !finite(ws, k) && !TIMES.some((t) => t.test(ws.slice(k).join(' ')))) { k++; continue }
    break
  }
  return k - i
}
const some = (all: readonly RegExp[], text: string): number => { let n = 0; for (const r of all) { const m = r.exec(text); if (m) n = Math.max(n, m[0].split(' ').length) } return n }

/** A clause with one verb, or one group of them, in its pieces. */
function pieces(ws: readonly string[]): Piece[] {
  const at = ws.findIndex((_, i) => finite(ws, i))
  if (at < 0) return [{ k: 'core', ws: [...ws] }]
  let from = at
  while (from > 0 && (CLITICS.has(ws[from - 1]) || ws[from - 1] === 'no')) from--
  while (from > 0 && /^(nunca|tampoco|ya)$/.test(ws[from - 1]) && (ws[from - 1] !== 'ya' || ws[from] === 'no')) from--
  const { end } = chain(ws, at), verbs = new Set(ws.slice(at, end).flatMap((w) => loosely(unjoin(w)?.base ?? w).map((c) => c.verb))), pro = ws.slice(from, end).some((w) => CLITICS.has(w)) || unjoin(ws[at]) !== null
  const turns = [...verbs].some((v) => TURNS.has(v)) || ws.slice(from, at).includes('se'), goes = [...verbs].some((v) => /^(ir|llegar|venir|salir|volver|regresar|entrar|correr|caminar)$/.test(v))
  const out: Piece[] = [], put = (k: Piece['k'], x: string[]) => { const last = out.at(-1); if (k === 'core' && last?.k === 'core' && last !== verb) last.ws.push(...x); else out.push({ k, ws: x }) }
  let verb: Piece | null = null
  const run = (part: readonly string[], after: boolean) => {
    for (let i = 0; i < part.length;) {
      const rest = part.slice(i), text = rest.join(' ')
      const time = some(TIMES, text) || some(PLACES, text)
      if (time) { put('move', rest.slice(0, time)); i += time; continue }
      if (!after && /^(nadie|nada|ningun[oa])$/.test(rest[0]) && rest.length === 1) { put('ask', [rest[0]]); return }
      const q = rest.findIndex((w) => ASKS.test(w))
      if (!after && (q === 0 || (q === 1 && /^(a|de|en|con|por|para|desde|hasta|hace)$/.test(rest[0])))) { put('ask', rest); return }
      if (after && /^(que|y|o|ni|sino|como|si|cuando|porque|aunque|mientras)$/.test(rest[0])) { put('core', rest); return }
      const link = PLACE_LINK.exec(text)
      if (link) { const n = link[0].split(' ').length, x = noun(rest, n) || (rest[n] ? 1 : 0); put('move', rest.slice(0, n + x)); i += n + x; continue }
      if (after && /^(nadie|nada|nunca|ningun[oa])$/.test(rest[0])) { put('core', [rest[0]]); i++; continue }
      if (after && /^del?$/.test(rest[0])) { const m = noun(rest, 1) || (rest[1] ? 1 : 0); put('core', rest.slice(0, 1 + m)); i += 1 + m; continue }
      if (/^al?$/.test(rest[0])) { const n = noun(rest, 1) || (rest[1] ? 1 : 0), k = pro || goes ? 'move' : 'core'; put(k, rest.slice(0, 1 + n)); i += 1 + n; continue }
      const n = noun(rest, 0)
      // What something is stays after ser: es una buena idea.
      const is = after && verbs.has('ser') && !pro && out.at(-1) === verb
      if (n) { put(!after || (turns && !is) ? 'move' : 'core', rest.slice(0, n)); i += n; continue }
      put(after ? 'core' : 'move', [rest[0]]); i++
    }
  }
  run(ws.slice(0, from), false)
  verb = { k: 'core', ws: ws.slice(from, end) }
  out.push(verb)
  run(ws.slice(end), true)
  return out
}

const LINK = /^(?:en cuanto|tan pronto como|para que|hasta que|si|cuando|aunque|porque|mientras)(?= )/
const LEAD = /^(?:en cuanto|tan pronto como|para que|hasta que|si|cuando|aunque|porque|mientras|como)(?= )/
/** The links that join two sentences whose order stays. */
const JOIN = /^(?:así que|por eso|entonces|pero|sino|y)(?= )/
/** Words that stand in front of all the rest. */
const FRONT = /^(?:disculpe|disculpa|perdón|perdone|perdona|gracias|sí|que|y|ojalá|quizás)$/
/** A sentence in its clauses: which come first, and whether they can change places. */
function clauses(text: string, en: string): { list: Clause[]; turns: boolean } {
  const parts = text.split(/(?<=[.?!])\s+/).filter((x) => /\p{L}/u.test(x))
  if (parts.length > 1) return { list: parts.map((x) => ({ link: [], pieces: pieces(canon(x, en)) })), turns: false }
  const lead = LEAD.exec(text.toLowerCase().replace(/^[¿¡]/, '')), comma = text.indexOf(',')
  const simple = (s: string, link: RegExpExecArray | null): Clause => { const l = link ? link[0].split(' ') : [], ws = canon(s, en); let n = l.length; while (FRONT.test(ws[n] ?? '') && n < ws.length - 1) n++; return { link: ws.slice(0, n), pieces: pieces(ws.slice(n)) } }
  if (lead && comma > 0) return { list: [simple(text.slice(0, comma), lead), simple(text.slice(comma + 1), null)], turns: true }
  if (lead && !text.toLowerCase().startsWith('como')) {
    // No comma: the second verb starts the other half. Cuando era chico tenía un gato.
    const words = text.split(/\s+/), low = words.map((w) => w.toLowerCase().replace(/[^\p{L}]/gu, '')), n = lead[0].split(' ').length
    const one = low.findIndex((_, i) => i >= n && finite(low, i))
    let two = one < 0 ? -1 : low.findIndex((_, i) => i >= chain(low, one).end && finite(low, i))
    while (two > 0 && (CLITICS.has(low[two - 1]) || low[two - 1] === 'no')) two--
    if (two > 0) return { list: [simple(words.slice(0, two).join(' '), lead), simple(words.slice(two).join(' '), null)], turns: true }
  }
  if (!lead) {
    const words = text.split(/\s+/)
    for (let i = 1; i < words.length - 1; i++) {
      const rest = words.slice(i).join(' '), here = rest.toLowerCase(), m = LINK.exec(here), j = m ? null : JOIN.exec(here), before = words.slice(0, i).join(' ')
      if (!m && !j) continue
      const a = canon(before, en), b = canon(rest, en), n = (m ?? j)![0].split(' ').length
      if ((!a.some((_, k) => finite(a, k)) && !(j && FRONT.test(a[0]))) || !b.slice(n).some((_, k) => finite(b.slice(n), k))) continue
      return { list: [simple(before, null), simple(rest, m ?? j)], turns: m !== null }
    }
  }
  return { list: [simple(text, null)], turns: false }
}

/** Everything `ws` could be a right order of. */
export function wayOf(plain: string, en: string): Way {
  const { list, turns } = clauses(plain, en)
  // The pieces hold the same words as the whole, or the whole is one piece.
  const { ws, as: was } = compared(plain, en), as = new Map(ws.map((w, i) => [w, was[i]])), flat = list.flatMap((c) => [...c.link, ...c.pieces.flatMap((x) => x.ws)])
  return fold(flat.join(' ')) === fold(ws.join(' ')) ? { ws, as, plain, clauses: list, turns } : { ws, as, plain, clauses: [{ link: [], pieces: [{ k: 'core', ws }] }], turns: false }
}
/** The same answer said of women. */
export function womens(w: Way): Way | null {
  const plain = w.plain.split(' '), f = asWomen(plain.map((x) => x.toLowerCase().replace(/[^\p{L}]/gu, '')))
  if (!f || f.length !== plain.length) return null
  return { ...w, plain: plain.map((x, i) => (x.toLowerCase().replace(/[^\p{L}]/gu, '') === f[i] ? x : x.replace(/\p{L}+/u, /^\p{Lu}/u.test(x) ? f[i][0].toUpperCase() + f[i].slice(1) : f[i]))).join(' ') }
}

/** Do these words, from `at`, make the pieces of one clause in an order that's said? Answers where it ends. */
function fits(t: readonly string[], at: number, c: Clause): number {
  const { link, pieces: all } = c
  if (link.some((w, i) => fold(t[at + i] ?? '') !== fold(w))) return -1
  const cores = all.filter((x) => x.k !== 'move'), moves = all.filter((x) => x.k === 'move')
  const here = (p: number, ws: readonly string[]) => p + ws.length <= t.length && ws.every((w, i) => fold(t[p + i]) === fold(w))
  const go = (p: number, core: number, left: readonly Piece[]): number => {
    if (core === cores.length && !left.length) return p
    if (core < cores.length && here(p, cores[core].ws)) { const e = go(p + cores[core].ws.length, core + 1, left); if (e >= 0) return e }
    // Nothing comes between a question word and its verb.
    if (core > 0 && cores[core - 1].k === 'ask') return -1
    for (const m of left) if (here(p, m.ws)) { const e = go(p + m.ws.length, core, left.filter((x) => x !== m)); if (e >= 0) return e }
    return -1
  }
  return go(at + link.length, 0, moves)
}
/** Is this the same sentence, in any order that's said? */
export function sameIn(t: readonly string[], w: Way): boolean {
  const n = w.clauses.reduce((x, c) => x + c.link.length + c.pieces.reduce((y, p) => y + p.ws.length, 0), 0)
  if (t.length !== n) return false
  const run = (cs: readonly Clause[]) => { let at = 0; for (const c of cs) { at = fits(t, at, c); if (at < 0) return false } return at === t.length }
  return run(w.clauses) || (w.turns && run([...w.clauses].reverse()))
}
/** Its pieces in the order nearest what was typed, to set the two side by side. */
export function likeTyped(t: readonly string[], w: Way): string[] {
  const at = new Map<string, number>()
  t.forEach((x, i) => { if (!at.has(fold(x))) at.set(fold(x), i) })
  // One that isn't there may be there in another form: durmeron for durmieron.
  const near = (x: string) => at.get(fold(x)) ?? (x.length < 4 ? undefined : [...at].find(([y]) => y[0] === fold(x)[0] && letters(y, fold(x)) <= 3 && !w.ws.some((z) => fold(z) === y))?.[1])
  const mean = (ws: readonly string[]) => { const xs = ws.map(near).filter((x) => x !== undefined); return xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null }
  const cs = w.turns && (mean(w.clauses[1].pieces.flatMap((x) => x.ws)) ?? 1) < (mean(w.clauses[0].pieces.flatMap((x) => x.ws)) ?? 0) ? [...w.clauses].reverse() : w.clauses
  return cs.flatMap((c) => {
    // The ones that move go before the first core piece they were typed before.
    const cores = c.pieces.filter((x) => x.k !== 'move'), slots: Piece[][] = Array.from({ length: cores.length + 1 }, () => []), own = new Map<Piece, number>()
    c.pieces.forEach((p, i) => { if (p.k === 'move') own.set(p, c.pieces.slice(0, i).filter((x) => x.k !== 'move').length) })
    for (const p of c.pieces) {
      if (p.k !== 'move') continue
      const m = mean(p.ws)
      const places = cores.map((x) => mean(x.ws))
      let slot = m === null || places.every((x) => x === null) ? own.get(p)! : places.findIndex((x) => x !== null && x > m)
      if (slot < 0) slot = places.at(-1) === null ? Math.max(own.get(p)!, places.findLastIndex((x) => x !== null) + 1) : cores.length
      if (slot > 0 && cores[slot - 1].k === 'ask') slot--
      slots[slot].push(p)
    }
    for (const s of slots) if (s.every((p) => mean(p.ws) !== null)) s.sort((a, b) => mean(a.ws)! - mean(b.ws)!)
    return [...c.link, ...cores.flatMap((x, i) => [...slots[i].flatMap((p) => p.ws), ...x.ws]), ...slots.at(-1)!.flatMap((p) => p.ws)]
  })
}
/** The pieces of an answer, for looking at: core in capitals. */
export const cutOf = (w: Way): string => w.clauses.map((c) => `${c.link.join(' ')}: ${c.pieces.map((p) => (p.k === 'core' ? p.ws.join(' ').toUpperCase() : p.k === 'ask' ? `?${p.ws.join(' ')}` : p.ws.join(' '))).join(' / ')}`).join(w.turns ? ' <> ' : ' + ')

// ---------- the ways a question can be answered ----------

interface Ways { own: Way[]; others: Way[]; about: string[] }
const kept = new WeakMap<Problem, Ways>()
/** Every right answer, each once however many ways it's written, and the same said of women where the English doesn't say. */
export function waysOf(p: Problem): Ways {
  let x = kept.get(p)
  if (x) return x
  const all = (from: readonly string[]): Way[] => {
    const out = new Map<string, Way>()
    const add = (w: Way) => { const k = w.ws.join(' '); if (!out.has(k)) out.set(k, w) }
    const plain = from.map((a) => wayOf(a, p.en))
    plain.forEach(add)
    // The ask names who it's about: then it's them.
    if (!/`(mis|mi) [^`]*`/.test(p.ask)) for (const w of plain) { const f = womens(w); if (f) add(wayOf(f.plain, p.en)) }
    return [...out.values()]
  }
  x = { own: all(p.answers), others: all(p.others), about: p.target ? canon(p.target.right, p.en) : [] }
  kept.set(p, x)
  return x
}
/** Whether these words are right in the order they're in. */
export const rightOrder = (p: Problem, ws: string): boolean => { const t = canon(ws, p.en); return waysOf(p).own.some((w) => sameIn(t, w)) }

