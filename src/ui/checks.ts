// What each row of "Questions to check" says, for a generated question or an
// FTC card, and the line it copies for a report. Null once a newer version of
// the generator or card has replaced the one that went wrong.

import { display } from '../app/keypad.ts'
import { markable, spotAt, type Spot } from '../diagram/mark.ts'
import type { Diagram } from '../diagram/types.ts'
import type { Derived } from '../engine/fold.ts'
import { englishSkill, englishVersion } from '../gen/english/map.ts'
import { pretty } from '../gen/math/alg/expr.ts'
import { makeMath, mathById, PICTURED } from '../gen/math/index.ts'
import { makersLoaded } from '../gen/math/late.ts'
import { byId } from '../gen/mental/index.ts'
import type { Tier } from '../gen/mental/types.ts'
import { genParts, reportLine } from '../gen/mental/report.ts'
import { cardById, genById } from '../subjects/ftc/catalog.ts'
import { makePart, makeWord, wordsLoaded, wordVersion, type Ask } from '../gen/words/words.ts'
import { isPart, isVocab, known } from '../subjects/words/catalog.ts'
import { answerOf, titleOf } from '../subjects/items.ts'
import { findSpelling, makeSpelling, spellingsLoaded, spellingVersion } from '../gen/spelling/spelling.ts'
import { factsLoaded, factVersion, findFact } from '../gen/trivia/trivia.ts'
import { riddleVersion } from '../gen/riddles/riddles.ts'
import { isJava, javaVersion } from '../gen/java/java.ts'
import { cartaVersion, isCarta } from '../gen/cartas/cartas.ts'
import { earVersion, isEar } from '../gen/listening/listening.ts'
import { isPlain, plainVersion } from '../gen/plain/subjects.ts'
import { isSpanish, spanishVersion } from '../gen/spanish/spanish.ts'
import { isRiddle } from '../subjects/riddles/catalog.ts'
import { isSpelling } from '../subjects/spelling/catalog.ts'
import { isTrivia } from '../subjects/trivia/catalog.ts'
import { isReading } from '../subjects/reading/catalog.ts'
import { findPassage, passageVersion } from '../gen/reading/reading.ts'
import type { Stored } from '../sync/events.ts'

const num = (s: string) => (/^-?[\d.]+(\/\d+)?$/.test(s) ? display(s.replace('-', '−')) : /^\(-?\d+(\/\d+)?, -?\d+(\/\d+)?\)$/.test(s) ? s.replace(/-/g, '−') : s.includes('^') ? pretty(s) : s)

/** The version of a generator, technique or card that's in the app now. */
const current = (id: string): number | undefined => {
  if (isVocab(id)) return wordVersion(id.split('#')[0])
  if (isSpelling(id)) return spellingVersion(id)
  if (isTrivia(id)) return factVersion(id)
  if (isReading(id)) return passageVersion(id.split('#')[0])
  if (isRiddle(id)) return riddleVersion(id)
  if (isJava(id)) return javaVersion(id)
  if (isSpanish(id)) return spanishVersion(id)
  if (isPlain(id)) return plainVersion(id)
  if (isEar(id)) return earVersion(id)
  if (isCarta(id)) return cartaVersion(id)
  const card = cardById.get(id)
  return card ? card.v ?? 1 : byId.get(id)?.v ?? mathById.get(id)?.v ?? (englishSkill.has(id) ? englishVersion(id) : undefined) ?? genById.get(id)?.v
}
const replaced = (gen: string) => {
  const { tech, v } = genParts(gen)
  const now = current(tech)
  return now !== undefined && Number.isFinite(v) && now > v
}

/** The question's picture, with where the answer and the learner's mark sit when it was answered on the picture. */
export interface Pictured { diagram: Diagram; mark?: Spot | null; right?: Spot | null }
/** For four graphs to pick from, the right one and the one picked. */
export interface Named { name: string; diagram: Diagram }
export interface MarkedRow { prompt: string; ans: string; resp: string; from: string; picture?: Pictured; graphs?: Named[]; report: (note: string) => string }

/** The log keeps a question's words and seed, so its picture is made again; only when that gives the same question. */
function pictureOf(e: Extract<Stored, { k: 'at' }>): Pick<MarkedRow, 'picture' | 'graphs'> {
  const g = mathById.get(e.skill)
  if (!g || !PICTURED.has(g.id) || e.gen !== `${g.id}@${g.v}` || (g.late && !makersLoaded())) return {}
  const { prompt, diagram, answer } = makeMath(g, e.seed, e.tier as Tier)
  if (prompt !== e.prompt) return {}
  if (answer.kind === 'choice') return { graphs: [...new Set([e.ans, e.resp])].flatMap((name) => { const graph = answer.options.find((o) => o.text === name)?.graph; return graph ? [{ name, diagram: graph }] : [] }) }
  if (!diagram) return {}
  return { picture: answer.kind === 'spot' && markable(diagram) ? { diagram, mark: spotAt(diagram, e.resp), right: spotAt(diagram, e.ans) } : { diagram } }
}
/** Whether an answer's picture needs the file its problems come from. */
export const wantsMaker = (e: Stored): boolean => e.k === 'at' && PICTURED.has(e.skill) && mathById.get(e.skill)?.late === true

/** A question about a word or a word part, by its item id ("vo.mitigate#t2"): asked again from the bank, once that's in. */
function wordQuestion(item: string): { prompt: string; ans: string } | null {
  const [id, ask] = item.split('#')
  if (!isVocab(id) || !ask || !wordsLoaded() || !known(id)) return null
  const p = (isPart(id) ? makePart : makeWord)(id, ask as Ask, 0)
  return { prompt: p.prompt, ans: p.answer.text }
}

/** A spelling word's, a fact's or a passage's question, once its bank is in. */
function bankQuestion(id: string): { prompt: string; ans: string } | null {
  if (isSpelling(id)) { const p = spellingsLoaded() && findSpelling(id) ? makeSpelling(id) : null; return p && { prompt: p.prompt, ans: p.answer.text } }
  if (isReading(id)) { const [page, q] = id.split('#'), p = findPassage(page), x = p?.questions[Number(q)]; return x ? { prompt: `${p!.title}: ${x.ask}`, ans: x.right } : null }
  const f = isTrivia(id) && factsLoaded() ? findFact(id) : undefined
  return f ? { prompt: f.ask, ans: f.right } : null
}

/** An answer marked "I was right" or reported. */
export function markedRow(e: Stored): MarkedRow | null {
  if (e.k === 'at') {
    if (replaced(e.gen)) return null
    return {
      ...pictureOf(e),
      prompt: e.prompt, ans: num(e.ans), resp: num(e.resp), from: `${e.gen}, tier ${e.tier}, seed ${e.seed}`,
      report: (note) => reportLine({ gen: e.gen, tier: e.tier, seed: e.seed, prompt: e.prompt, ans: e.ans, resp: e.resp, note }),
    }
  }
  if (e.k !== 'rv') return null
  if (isVocab(e.card) || isSpelling(e.card) || isTrivia(e.card) || isReading(e.card)) {
    const q = replaced(`${e.item}@${e.cv}`) ? null : isVocab(e.card) ? wordQuestion(e.item) : bankQuestion(e.item), resp = e.resp || 'nothing'
    return q && { ...q, resp, from: `${e.item}, version ${e.cv}`, report: (note) => reportLine({ gen: `${e.item}@${e.cv}`, prompt: q.prompt, ans: q.ans, resp, note }) }
  }
  const card = cardById.get(e.card), gen = `${e.card}@${e.cv}`
  if (!card || replaced(gen)) return null
  const ans = answerOf(card.a), resp = e.resp ?? ''
  return { prompt: card.q, ans: num(ans), resp: num(resp), from: `card ${e.card}, version ${e.cv}`, report: (note) => reportLine({ gen, prompt: card.q, ans, resp, note }) }
}

/** A question missed more than the model expected, by its key in Derived.items ("mm.a6@1:2", or "ftc.c.tip@1" for a card). */
export function flaggedRow(key: string, x: Derived['items'][string]): { title: string; detail: string; report: string } | null {
  const [gen, t] = key.split(':')
  if (replaced(gen)) return null
  const { tech, v } = genParts(gen)
  const card = cardById.get(tech), tier = t === undefined ? undefined : Number(t)
  const range = tier === undefined ? undefined : byId.get(tech)?.ranges[tier - 1]
  return {
    title: card ? card.q : isSpelling(tech) || isTrivia(tech) || isReading(tech) ? bankQuestion(tech)?.prompt ?? `A question about ${titleOf(tech.split('#')[0])}` : isVocab(tech) ? wordQuestion(tech)?.prompt ?? `A question about ${titleOf(tech.split('#')[0])}` : titleOf(tech),
    detail: `${range ? `${range}: missed` : 'Missed'} ${x.wrong} of ${x.n} though expected right. From ${card || isVocab(tech) || isSpelling(tech) || isTrivia(tech) || isReading(tech) ? `${card ? 'card ' : ''}${tech}, version ${v}` : `${gen}, tier ${tier}`}.`,
    report: reportLine({ gen, ...(tier === undefined ? {} : { tier }), note: `missed ${x.wrong} of ${x.n}, mean predicted ${(x.p / x.n).toFixed(2)}` }),
  }
}
