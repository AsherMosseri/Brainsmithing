// A made-up learner and a run of days, for the planner's simulations: some
// math and English skills are known from the start, the rest are learned from lessons, and
// answers are sometimes wrong. Test code only.

import { askedAs } from '../../diagram/say.ts'
import { studyDay } from '../../engine/day.ts'
import { empty, foldInto, type Derived } from '../../engine/fold.ts'
import { GRAPH } from '../graph.ts'
import { isDue, recall, reviewedToday, type Schedulers } from '../../engine/fsrs.ts'
import { rng } from '../../engine/rng.ts'
import type { Block, Plan } from '../../engine/session.ts'
import { NOT_LEARNED, type NewEv, type Stored } from '../../sync/events.ts'
import { eventId, nextTime } from '../../sync/ids.ts'
import { mathById } from '../../gen/math/index.ts'
import { frameKey } from '../../gen/math/story.ts'
import type { Problem } from '../../gen/mental/types.ts'
import '../../gen/math/stories/load-now.ts'
import '../../gen/english/load-now.ts'
import '../../gen/words/load-now.ts'
import '../../gen/spelling/load-now.ts'
import '../../gen/trivia/load-now.ts'
import '../../gen/reading/load-now.ts'
import '../../gen/writing/load-now.ts'
import { proseOf, wordCount } from '../../gen/reading/kit.ts'
import { findPassage } from '../../gen/reading/reading.ts'
import { isReading, READING_TURN } from '../reading/catalog.ts'
import { sizeOf as lengthOf, WRITE_S } from '../writing/catalog.ts'
import { dueSpell, isSpelling } from '../spelling/catalog.ts'
import { isTrivia } from '../trivia/catalog.ts'
import { wordKey } from '../../gen/words/words.ts'
import { englishSoftTime } from '../../gen/english/map.ts'
import { sentenceKey } from '../../gen/english/english.ts'
import { ENGLISH_GRAPH, ENGLISH_ORDER, isEnglish } from '../english/catalog.ts'
import { answerText, formToFix } from '../items.ts'
import { ORDER, statusOf } from '../mental/catalog.ts'
import { planDay, type Length } from '../mental/plan.ts'
import { MentalSession, type View } from '../mental/runner.ts'
import { isMath, MATH_GRAPH, MATH_ORDER } from './catalog.ts'
import { mathBeingLearned } from './plan.ts'
import { dueVocab, isPart, isVocab, isWord, metWords, taughtParts } from '../words/catalog.ts'
import '../../gen/mental/load-now.ts'

const DAY = 86_400_000

export interface MathDay {
  day: number
  plan: Plan
  /** Every block that ran, by subject and kind. */
  ran: Block[]
  ms: number
  /** Math prompts asked, in order. */
  prompts: string[]
  /** Story frames asked, in order. */
  frames: string[]
  /** Due cards left at the end. */
  left: number
  leftMath: number
  /** New math skills taught, less the ones their opening questions placed, which are in placedMath. */
  startedMath: string[]
  placedMath: string[]
  startedMental: string[]
  learningMath: number
  checks: number
  placements: Set<string>
  /** Math skills never placed or started, and mental-math tricks the same. */
  freshMath: number
  freshMental: number
  /** Those in mental math's strands A to C, which come before D and E. */
  freshFirst: number
  /** The same for English, with it on. */
  leftEnglish: number
  startedEnglish: string[]
  placedEnglish: string[]
  learningEnglish: number
  freshEnglish: number
  checksEnglish: number
  /** English sentences asked, in order. */
  sentences: string[]
  /** Words met by the end of the day, and today's; words still due at its end; word parts taught. */
  met: number
  newWord: string | undefined
  leftWords: number
  parts: number
  /** Typed word answers (not retries), whether each was right, and the time all words took, in ms. */
  typed: { word: string; key: string; ok: boolean }[]
  wordMs: number
  /** Whether the day had a turn at word parts. */
  partsTurn: boolean
  /** Spelling answers, by role; the time spelling took, in ms; missed words still due at the day's end; and the fact asked at the close. */
  spelled: { word: string; role: string; ok: boolean }[]
  spellMs: number
  leftSpelling: number
  fact: { id: string; ok: boolean } | undefined
  /** Questions about passages, in order; the time they and their passages took, in ms; and whether reading had English's turn, or time to spare. */
  read: { id: string; q: number; ok: boolean }[]
  readMs: number
  readTurn: 'turn' | 'spare' | undefined
  /** The task the day asked for, whether it was finished, and how long it took, in ms. */
  wrote: { id: string; done: boolean } | undefined
  writeMs: number
  /** The subject of every question asked in the review, in order. */
  reviewed: string[]
  /** The state at its end: all of it for the last two days, and marks, checks and which skills and cards there were for any before. */
  d: Derived
}

export interface MathSim {
  sch: Schedulers
  days: number
  seed: string
  len?: Length
  skip?: (day: number) => boolean
  light?: (day: number) => boolean
  paused?: (day: number) => boolean
  ftc?: boolean
  /** English on, and the skills known in it from the start. Without these two there's no English. */
  english?: boolean
  knowsEnglish?: ReadonlySet<string>
  /** Word of the day on, and the words the learner says they know already. */
  words?: boolean
  knowsWord?: (word: string) => boolean
  /** Spelling on, and the chance a new word is spelled right the first time (0.7). */
  spelling?: boolean
  spells?: number
  /** A fact at the close. */
  trivia?: boolean
  /** Reading on, and the chance of a right answer about a passage (0.75). */
  reading?: boolean
  reads?: number
  /** Writing on, and the chance that a piece is left part-way (0.15). */
  writing?: boolean
  leaves?: number
  /** False: no math. */
  math?: boolean
  course?: string
  /** The math skills the learner starts out knowing. */
  knows?: ReadonlySet<string>
  /** How much slower (or faster) than the usual time this learner is. */
  pace?: number
  start?: number
}

/** A set of known skills with nothing known whose prerequisites aren't: `gaps` is the chance of missing each one. */
export function knowing(seed: string, gaps: number): Set<string> {
  const r = rng(seed), out = new Set<string>()
  for (const id of [...MATH_ORDER].sort((a, b) => MATH_GRAPH.depth.get(a)! - MATH_GRAPH.depth.get(b)!)) {
    if ((MATH_GRAPH.prereqs.get(id) ?? []).every((e) => out.has(e.id)) && !r.bool(gaps)) out.add(id)
  }
  return out
}

/** The same for English. */
export function knowingEnglish(seed: string, gaps: number): Set<string> {
  const r = rng(seed), out = new Set<string>()
  for (const id of [...ENGLISH_ORDER].sort((a, b) => ENGLISH_GRAPH.depth.get(a)! - ENGLISH_GRAPH.depth.get(b)!)) {
    if ((ENGLISH_GRAPH.prereqs.get(id) ?? []).every((e) => out.has(e.id)) && !r.bool(gaps)) out.add(id)
  }
  return out
}

/** A wrong typed answer in a form the question takes, so it's judged and not sent back to fix. */
const WRONG_MATH = ['x = 999999', '(999, 998)', '(999, 998, 997)', 'y = 999x + 998', 'y > 999x + 998', 'x > 999999', '999999']
function wrongMath(p: Parameters<typeof formToFix>[0]): string {
  const at = WRONG_MATH.find((x) => !formToFix(p, x))
  if (at === undefined) throw new Error(`no wrong answer for ${p.prompt}`)
  return at
}

const each = <T extends object>(x: T): T => Object.fromEntries(Object.entries(x).map(([k, v]: [string, unknown]) => [k, v !== null && typeof v === 'object' && !Array.isArray(v) ? { ...v } : v])) as T
/** A past day's state without its bulk. Marks, checks and which skills and cards there were are kept, and not how each card stood: a few years of those are gigabytes. The days after fold into the state it was made from, so it shares nothing they change. */
const slim = (d: Derived): Derived => ({ ...each(d), items: {}, trend: empty().trend, firsts: {}, hist: {}, copy: {}, credit: {}, marks: each(d.marks), cards: Object.fromEntries(Object.keys(d.cards).map((id) => [id, CARD])) })
/** So many of the last days keep the whole state: more than two, since days off are passed over. */
const WHOLE = 10
const CARD = {} as Derived['cards'][string]

/** A deep copy of a state, which is all plain objects, lists and values: several times quicker than structuredClone. */
const copy = <T>(x: T): T => {
  if (x === null || typeof x !== 'object') return x
  if (Array.isArray(x)) return x.map(copy) as T
  if (Object.getPrototypeOf(x) !== Object.prototype) return structuredClone(x)
  const out: Record<string, unknown> = {}
  for (const k of Object.keys(x)) out[k] = copy((x as Record<string, unknown>)[k])
  return out as T
}

export async function simulateMath(o: MathSim): Promise<{ days: MathDay[]; events: Stored[] }> {
  const learner = rng(`learner:${o.seed}`), speller = rng(`speller:${o.seed}`), reader = rng(`reader:${o.seed}`), writer = rng(`writer:${o.seed}`), start = o.start ?? new Date(2027, 0, 4, 17).getTime(), pace = o.pace ?? 1
  const knows = new Set([...(o.knows ?? []), ...(o.knowsEnglish ?? [])])
  const events: Stored[] = [], days: MathDay[] = [], drafted = new Set<string>()
  let d = empty(), seq = 0, lastT = 0
  for (let day = 0; day < o.days; day++) {
    if (o.skip?.(day)) continue
    let clock = start + day * DAY
    const today = studyDay(new Date(clock)), len = o.len ?? 10
    const record = async (ev: NewEv): Promise<Stored> => {
      const t = nextTime(clock, lastT); lastT = t
      const s = { ...ev, t, id: eventId('wmaths', seq++) } as Stored
      events.push(s)
      foldInto(live, o.sch, [s], GRAPH)
      return s
    }
    // One state, folded in place as the days go by. Each day keeps what it needs of it.
    const live = d
    const plan = planDay({ d, now: new Date(clock), len, light: o.light?.(day) ?? false, paused: o.paused?.(day) ?? false, sch: o.sch, ftc: o.ftc ?? false, math: o.math ?? true, english: o.english ?? false, words: o.words ?? false, spelling: o.spelling ?? false, trivia: o.trivia ?? false, reading: o.reading ?? false, writing: o.writing ?? false }, rng(`${o.seed}:${day}`))
    const shown = structuredClone(plan)
    const started = (ids: readonly string[], x: Derived) => ids.filter((id) => x.marks[id]?.started === today)
    const had = new Set(Object.keys(d.marks).filter((id) => d.marks[id].started !== undefined)), t0 = clock, prompts: string[] = [], frames: string[] = [], sentences: string[] = [], reviewed: string[] = [], placements = new Set<string>(), ran = new Set<Block>()
    const run = new MentalSession({ sch: o.sch, derived: live, record, current: () => live, now: () => clock, seed: `${o.seed}:${day}`, copyMs: 2000, drafted: () => [...drafted] }, plan)
    let v: View = await run.start(), checks = 0, checksEnglish = 0, wordMs = 0
    const typed: MathDay['typed'] = [], spelled: MathDay['spelled'] = []
    const read: MathDay['read'] = []
    let readMs = 0, writeMs = 0, wrote: MathDay['wrote']
    let spellMs = 0, fact: MathDay['fact']
    for (let guard = 0; guard < 500 && v.type !== 'done'; guard++) {
      if (v.type !== 'intro') for (const b of plan.blocks) if (b.kind === v.block && (b.subject ?? '') === ((v as { subject?: string }).subject ?? '')) ran.add(b)
      const at = clock, vocab = v.type === 'meet' || ((v.type === 'item' || v.type === 'explain') && isVocab(v.served.slot.tech))
      // Spelling and facts draw on chances of their own, so the rest of the day goes just as it would without them.
      if (v.type === 'item' && (isSpelling(v.served.slot.tech) || isTrivia(v.served.slot.tech))) {
        const { slot, problem } = v.served, card = run.derived.cards[slot.tech], spell = isSpelling(slot.tech)
        const ok = speller.next() < (!spell ? 0.45 : slot.role === 'retry' ? 0.9 : card ? recall(o.sch, card, new Date(clock)) : o.spells ?? 0.7), ms = Math.round((7000 + speller.next() * 6000) * pace)
        if (v.block === 'review' && slot.role !== 'retry') reviewed.push(spell ? 'sp' : 'tr')
        clock += ms
        await run.answer(ok ? answerText(problem) : problem.answer.kind === 'choice' ? problem.answer.options.find((x) => x.text !== answerText(problem))!.text : '', ms, { visible: true })
        clock += 4000
        if (spell) { spelled.push({ word: slot.tech, role: slot.role, ok }); spellMs += clock - at } else fact = { id: slot.tech, ok }
        v = await run.next()
      } else if (v.type === 'item' && isReading(v.served.slot.tech)) {
        // The first question comes with the passage to read, at some 200 words a minute.
        const { slot, problem } = v.served, ok = reader.next() < (o.reads ?? 0.75), page = findPassage(slot.tech)!
        const ms = Math.round(((slot.opens ? (wordCount(proseOf(page)) / 200) * 60_000 : 0) + 12_000 + reader.next() * 14_000) * pace)
        clock += ms
        await run.answer(ok ? answerText(problem) : problem.answer.kind === 'choice' ? problem.answer.options.find((x) => x.text !== answerText(problem))!.text : '', ms, { visible: true })
        clock += 8000
        read.push({ id: slot.tech, q: slot.q!, ok }); readMs += clock - at
        v = await run.next()
      } else if (v.type === 'write') {
        // Reading the task, writing and looking it over; some take half as long again. Now and then one is left for another day.
        const id: string = v.task, left = writer.next() < (o.leaves ?? 0.15), ms = Math.round(WRITE_S[lengthOf(id) as 1 | 2] * 1000 * (left ? 0.5 : 0.65 + writer.next() * 0.75) * pace)
        clock += 30_000
        await run.beganWriting()
        clock += ms - 30_000
        if (left) { drafted.add(id); v = await run.leaveWriting() } else { drafted.delete(id); v = await run.wrote({ of: `wmaths_${day}`, words: 40 }, ms) }
        wrote = { id, done: !left }; writeMs += clock - at
      } else if (v.type === 'meet') { clock += 20_000; v = v.canPass && o.knowsWord?.(v.word) ? await run.knowWord() : await run.next() } else if (v.type === 'item' && isVocab(v.served.slot.tech)) {
        const { slot, problem } = v.served, card = run.derived.cards[slot.tech], isTyped = problem.answer.kind === 'word'
        // Recall as the scheduler expects it: three in four the day after meeting a word, and nine in ten just after a miss.
        const p = !isTyped ? 0.85 : slot.role === 'retry' ? 0.9 : card ? recall(o.sch, card, new Date(clock)) : 0.75
        const ok = learner.next() < p, ms = Math.round((9000 + learner.next() * 9000) * pace)
        if (v.block === 'review' && slot.role !== 'retry') reviewed.push('vo')
        if (isTyped && slot.role !== 'retry') typed.push({ word: slot.tech, key: wordKey(problem), ok })
        clock += ms
        await run.answer(ok ? answerText(problem) : problem.answer.kind === 'choice' ? learner.pick(problem.answer.options.filter((x) => x.text !== answerText(problem))).text : '', ms, { visible: true })
        clock += 4000
        v = await run.next()
      } else if (v.type === 'item') {
        const { slot, problem, skill } = v.served
        if (isMath(slot.tech)) { prompts.push(askedAs(problem)); const f = frameKey(problem as Problem); if (f) frames.push(f) }
        const en = isEnglish(slot.tech)
        if (en) sentences.push(sentenceKey(problem as Problem)!)
        if (v.block === 'review') reviewed.push(slot.tech.slice(0, 2))
        if (v.block === 'check') { if (en) checksEnglish++; else checks++; placements.add(en ? 'english' : 'math') }
        if (slot.role === 'probe') placements.add(isMath(slot.tech) ? 'math' : en ? 'english' : 'mental')
        if (slot.role === 'baseline') placements.add('mental')
        const math = mathById.get(slot.tech)
        // Known well, being learned (a lesson has just explained it), or not known at all.
        const taught = math || en ? knows.has(slot.tech) || slot.role === 'gate' || slot.role === 'example' || run.derived.cards[slot.tech] !== undefined : statusOf(run.derived, skill, today) !== 'new'
        const p = math || en ? (knows.has(slot.tech) ? 0.92 : taught ? 0.82 : en ? 0.25 : 0.05) : taught ? 0.88 : 0.6
        const ok = learner.next() < p
        const ms = Math.round((en ? englishSoftTime(slot.tech, v.served.tier) * 1000 * (0.6 + learner.next() * 0.8) : math ? math.softTime[v.served.tier - 1] * 1000 * (0.6 + learner.next() * 0.8) : 3500 + learner.next() * 4000) * pace)
        clock += ms
        const resp = problem.answer.kind === 'self' ? (ok ? 'got' : 'missed') : ok ? answerText(problem)
          : v.canSkip && learner.next() < 0.6 ? NOT_LEARNED : problem.answer.kind === 'choice' ? learner.pick(problem.answer.options.filter((x) => x.text !== answerText(problem))).text : problem.answer.kind === 'yesno' ? (answerText(problem) === 'yes' ? 'no' : 'yes') : problem.answer.kind === 'math' ? wrongMath(problem) : '999999'
        if (formToFix(problem, resp)) throw new Error(`asked to fix ${resp} for ${problem.prompt}`)
        await run.answer(resp, ms, { visible: true })
        clock += 4000
        v = await run.next()
      } else if (v.type === 'intro') {
        if (o.course && v.first) await run.setCourse(o.course as 'alg1')
        clock += 15_000
        v = await run.next()
      } else if (v.type === 'explain') { clock += 25_000; if (isSpelling(v.served.slot.tech)) spellMs += clock - at; v = await run.next() } else { clock += 3000; v = await run.rate() }
      if (vocab) wordMs += clock - at
    }
    if (v.type !== 'done') throw new Error(`day ${day} never ended`)
    d = run.derived
    const opened = started(MATH_ORDER, d).filter((id) => !had.has(id))
    const due = (ids: string[]) => ids.filter((id) => { const c = d.cards[id]; return c && isDue(c, today) && !reviewedToday(c, today) }).length
    days.push({
      day, plan: shown, ran: [...ran], ms: clock - t0, prompts, frames, sentences, reviewed, typed, wordMs, spelled, spellMs, fact, read, readMs, wrote, writeMs, readTurn: !read.length ? undefined : d.marks[READING_TURN]?.dives?.includes(today) ? 'turn' : 'spare', leftSpelling: dueSpell(d, today).length, checks, checksEnglish, placements, d: day < o.days - WHOLE ? slim(d) : copy(d),
      met: metWords(d).length, newWord: Object.keys(d.marks).find((id) => isWord(id) && d.marks[id].started === today), leftWords: dueVocab(d, today).length, parts: taughtParts(d).filter(isPart).length,
      partsTurn: [...ran].some((b) => b.kind === 'dive' && b.subject === 'vo'),
      left: due(Object.keys(d.cards)), leftMath: due(Object.keys(d.cards).filter(isMath)),
      startedMath: opened.filter((id) => d.marks[id].placed !== today),
      placedMath: opened.filter((id) => d.marks[id].placed === today),
      startedMental: started(ORDER, d).filter((id) => !had.has(id)),
      learningMath: MATH_ORDER.filter((id) => mathBeingLearned(d, id, today)).length,
      leftEnglish: due(Object.keys(d.cards).filter(isEnglish)),
      startedEnglish: started(ENGLISH_ORDER, d).filter((id) => !had.has(id) && d.marks[id].placed !== today),
      placedEnglish: started(ENGLISH_ORDER, d).filter((id) => !had.has(id) && d.marks[id].placed === today),
      learningEnglish: ENGLISH_ORDER.filter((id) => mathBeingLearned(d, id, today)).length,
      freshEnglish: ENGLISH_ORDER.filter((id) => statusOf(d, id, today) === 'new').length,
      freshMath: MATH_ORDER.filter((id) => statusOf(d, id, today) === 'new').length,
      freshMental: ORDER.filter((id) => statusOf(d, id, today) === 'new').length,
      freshFirst: ORDER.filter((id) => id[3] <= 'c' && statusOf(d, id, today) === 'new').length,
    })
  }
  return { days, events }
}
