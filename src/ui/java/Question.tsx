// One Java question: the code with its places to type, and what a try or an
// answer did. The screen around it is ui/lessons/Question.tsx's.

import { Fragment, useRef, useState, type ReactNode } from 'react'
import { flushSync } from 'react-dom'
import { answerText } from '../../gen/java/index.ts'
import { CODE } from '../../gen/java/judge.ts'
import type { Kind } from '../../gen/java/kit.ts'
import { filled, inputs, isLong, keyAnswer, textOf, usedBy, type Answer, type Piece, type Problem } from '../../gen/java/program.ts'
import { javaSittings, problemNow, type Sitting } from '../../subjects/java/sitting.ts'
import { paragraphs } from '../format.ts'
import { Arrow } from '../icons.tsx'
import type { Key } from '../lessons/Keys.tsx'
import { QuestionFrame, RightNow, type Fill, type QuestionProps } from '../lessons/Question.tsx'
import { Blank, Colored, Line, LineBox, Lines, Marked, Plain, Printed } from './Code.tsx'
import { CodeBox } from './CodeBox.tsx'
import { CHECK_KEY } from './typing.ts'
import { indentOf } from '../lessons/field.ts'

const HINTS = ['The idea', 'One run, a step at a time', 'Where to look']
/** For several lines: the way through, one run, then the lines one by one. */
const longHint = (i: number, runs: boolean) => (i === 0 ? 'One way to go about it' : i === 1 && runs ? HINTS[1] : i === (runs ? 2 : 1) ? 'The first line' : 'And then')
/** A hint's own words, or a line of code in it. */
const hinted = (x: string) => (x.startsWith(CODE) ? <code className="jv-lines"><Colored>{x.slice(1)}</Colored></code> : <Plain>{x}</Plain>)
/** The signs Java needs, which a phone's keyboard keeps two taps away. */
const KEYS: readonly Key[] = [
  [';', 'semicolon'], ['(', 'open parenthesis'], [')', 'close parenthesis'], ['{', 'open brace'], ['}', 'close brace'], ['"', 'quotation mark'], ['.', 'period'], ['=', 'equals'],
  ['<', 'less than'], ['>', 'greater than'], ['[', 'open bracket'], [']', 'close bracket'], ['!', 'exclamation mark'], ['&', 'and sign'], ['|', 'or sign'], ['+', 'plus'], ['-', 'minus'],
  ['*', 'times'], ['/', 'slash'], ['%', 'percent'], ['_', 'underscore'],
]

/** What to write, in short parts where it takes more than a few sentences to say. */
function Asked({ text }: { text: string }) {
  const parts = paragraphs(text)
  return parts.length < 2 ? <Marked>{text}</Marked> : parts.map((x, i) => <Fragment key={i}>{i > 0 && ' '}<span className="jv-part"><Marked>{x}</Marked></span></Fragment>)
}

export function Question(props: QuestionProps<Kind, Answer>) {
  const { s } = props, p = problemNow(s), { given } = p.draft
  const long = isLong(p)
  const used = s.now.said?.say.some((x) => x.startsWith('Wanted: ')) ? usedBy(p.draft) : []
  return (
    <QuestionFrame {...props} sit={javaSittings} ask={<Asked text={p.asks} />} strange="This page can’t read that."
      keys={{ label: 'Signs to type', keys: KEYS }} text={hinted} checks={long ? CHECK_KEY : undefined}
      hintName={(i, n) => (long ? longHint(i, !javaSittings.hintsNow(s)[1]?.[0].startsWith(CODE)) : n === 3 ? HINTS[i] : i ? HINTS[2] : HINTS[0])}
      before={used.length > 0 && <Used code={used} />} end={<Over p={p} s={s} />}
      body={(f) => (
        <>
          {p.draft.told && <div className="jv-beside"><p className="skill">{p.draft.toldBy ?? 'What Java said'}</p><Printed>{p.draft.told}</Printed></div>}
          {given && (p.draft.level ?? 'body') === 'body' && <p className="jv-given">Already there: <code><Colored>{given}</Colored></code></p>}
          <CodeToFill key={`${p.skill}${p.kind}${p.seed}`} p={p} {...f} />
          {p.draft.parts?.map((x) => <div key={x.title} className="jv-beside"><p className="skill">{x.title}</p><Lines label={x.title} code={x.code.split('\n')} /></div>)}
          {p.draft.beside && <div className="jv-beside"><p className="skill">Another class, already written</p><Lines label="Another class" code={p.draft.beside.split('\n')} /></div>}
        </>
      )} />
  )
}

/** Right, or one answer that works, and why. */
function Over({ p, s }: { p: Problem; s: Sitting }) {
  const { now } = s, right = now.done === 'right', key = keyAnswer(p)
  const all = filled(p, key), marked = new Set(p.kind === 'fix' ? [p.bug!.line] : p.lines.flatMap((row, i) => (row.some((x) => typeof x !== 'string') ? all[i].split('\n').map((_, n) => i + n) : [])))
  return (
    <>
      <RightNow now={now} />
      {right && p.kind !== 'says' && <Checked p={p} printed={now.printed} />}
      {!right && (p.kind === 'says' ? <><p className="jv-label">It prints</p><Printed>{answerText(p)}</Printed></> : <><p className="jv-label">One that works</p><Lines label="One that works" code={all.flatMap((x) => x.split('\n'))} marked={marked} /></>)}
      {p.draft.why && <p className="slip">{p.draft.why}</p>}
    </>
  )
}
/** The code that called it, for a method or a class. */
const Used = ({ code }: { code: readonly string[] }) => <><p className="jv-label">Tried with</p><Printed>{code.join('\n')}</Printed></>
/** What it did with the values it was tried on: three at most. */
function Checked({ p, printed }: { p: Problem; printed: readonly string[] }) {
  const runs = printed.slice(0, 3).map((o, i) => ({ given: inputs(p.draft, i), lines: o.trimEnd().split('\n').filter(Boolean).slice(0, 6) })).filter((x) => x.lines.length)
  if (!runs.length) return null
  const used = usedBy(p.draft)
  return (
    <div className="jv-runs">
      {used.length > 0 && <Used code={used} />}
      {runs.map((x, i) => <div key={i}><p className="jv-label">{x.given ? <Plain>{`With ${x.given}`}</Plain> : used.length ? 'It prints' : 'When it runs'}</p><Printed>{x.lines.join('\n')}</Printed></div>)}
    </div>
  )
}

interface Fills extends Fill<Answer> { p: Problem }
/** The code, with whatever this kind of question has to type, move or change. */
function CodeToFill({ p, a, over, type, onEnter }: Fills) {
  if (p.kind === 'says') {
    return (
      <>
        <Lines label="The code" code={p.lines.map((row) => textOf(row))} />
        <label className="jv-prints"><span>It prints</span><LineBox label="It prints" value={a.typed[0]} readOnly={over} onChange={(v) => type({ typed: [v] })} onEnter={onEnter} /></label>
      </>
    )
  }
  if (p.kind === 'fix') return <Fix p={p} a={a} over={over} type={type} onEnter={onEnter} />
  if (p.kind === 'order') return <Order p={p} a={a} over={over} type={type} onEnter={onEnter} />
  // Below a box of several lines, the numbers go on from however many there are.
  const more = a.typed[0]?.split('\n').length ?? 1, at = isLong(p) ? p.lines.findIndex((row) => row.some((x) => typeof x !== 'string')) : p.lines.length
  if (isLong(p)) {
    return (
      <>
        <ol className="jv-code" aria-label="The code">
          {p.lines.map((row, i) => (i === at
            ? <li key={i} className="jv-body"><CodeBox label={`Your lines, from line ${at + 1} on`} value={a.typed[0]} rows={Math.max(3, p.key[0].split('\n').length)} readOnly={over} onChange={(v) => type({ typed: [v] })} onCheck={onEnter} /></li>
            : <Row key={i} n={i < at ? i + 1 : i + more} row={row} a={a} over={over} type={type} onEnter={onEnter} />))}
        </ol>
        {!over && <p className="jv-given">Enter starts a new line. How far in a line starts makes no difference to Java.</p>}
      </>
    )
  }
  return <ol className="jv-code" aria-label="The code">{p.lines.map((row, i) => <Row key={i} n={i + 1} row={row} a={a} over={over} type={type} onEnter={onEnter} />)}</ol>
}

function put(a: Answer, i: number, v: string): Partial<Answer> { return { typed: a.typed.map((x, n) => (n === i ? v : x)) } }
function Row({ n, row, a, over, type, onEnter, after }: { n: number; row: readonly Piece[]; a: Answer; over: boolean; type: (a: Partial<Answer>) => void; onEnter: () => void; after?: ReactNode }) {
  const indent = typeof row[0] === 'string' ? indentOf(row[0]) : 0, holes = row.filter((x) => typeof x !== 'string')
  // The whole line is the answer: a box as wide as the page, that wraps.
  const alone = holes.length === 1 && row.every((x) => typeof x !== 'string' || !x.trim())
  return (
    <Line n={n} indent={indent} after={after} className={alone ? 'jv-alone' : undefined}>
      {alone ? <LineBox label={`Line ${n}`} value={a.typed[holes[0].hole]} readOnly={over} onChange={(v) => type(put(a, holes[0].hole, v))} onEnter={onEnter} />
        : row.map((x, i) => (typeof x === 'string' ? <code key={i}><Colored>{i ? x : x.trimStart()}</Colored></code>
          : <Blank key={i} label={holes.length > 1 ? `Blank ${holes.indexOf(x) + 1} on line ${n}` : `Blank on line ${n}`} value={a.typed[x.hole]} readOnly={over} onChange={(v) => type(put(a, x.hole, v))} onEnter={onEnter} />))}
    </Line>
  )
}

/** Lines to put in order, each moved a place at a time by its own two buttons. */
function Order({ p, a, over, type, onEnter }: Fills) {
  const list = useRef<HTMLOListElement>(null)
  const [told, setTold] = useState('')
  const order = a.order ?? p.start
  const move = (at: number, by: 1 | -1) => {
    const to = at + by
    if (to < 0 || to >= order.length) return
    const next = [...order];
    [next[at], next[to]] = [next[to], next[at]]
    flushSync(() => { type({ order: next }); setTold(`Now line ${to + 1} of ${order.length}: ${textOf(p.lines[order[at]], 'blank').trim()}`) })
    // The line's own button keeps focus, wherever the line went.
    list.current?.querySelector<HTMLElement>(`[data-line="${order[at]}"] [data-by="${by}"]`)?.focus({ preventScroll: true })
  }
  return (
    <>
      <ol ref={list} className="jv-code jv-order" aria-label="The lines to put in order">
        {order.map((line, at) => (
          <Row key={line} n={at + 1} row={p.lines[line]} a={a} over={over} type={type} onEnter={onEnter} after={(
            <div className="jv-moves" data-line={line}>
              {!over && ([-1, 1] as const).map((by) => (
                <button key={by} type="button" data-by={by} aria-label={`Move line ${at + 1} ${by < 0 ? 'up' : 'down'}`} aria-disabled={(by < 0 ? at === 0 : at === order.length - 1) || undefined} onClick={() => move(at, by)}><Arrow turn={by * 90} /></button>
              ))}
            </div>
          )} />
        ))}
      </ol>
      <p className="visually-hidden" role="status">{told}</p>
    </>
  )
}

/** Code with a mistake: choose a line, and change it. */
function Fix({ p, a, over, type, onEnter }: Fills) {
  const list = useRef<HTMLOListElement>(null)
  const lines = p.lines.map((row) => textOf(row)), at = a.edit?.line ?? -1
  const open = (line: number) => {
    flushSync(() => type({ edit: { line, text: lines[line] } }))
    const box = list.current?.querySelector('textarea')
    box?.focus()
    box?.setSelectionRange(box.value.length, box.value.length)
  }
  const close = () => { flushSync(() => type({ edit: undefined })); list.current?.querySelectorAll<HTMLElement>('.jv-pick')[0]?.focus({ preventScroll: true }) }
  return (
    <>
      {!over && <p className="jv-given">{at < 0 ? 'Choose the line to change.' : 'Change it, or choose another line.'}</p>}
      <ol ref={list} className="jv-code jv-fix" aria-label="The code">
        {lines.map((line, i) => {
          const indent = indentOf(line), text = line.trimStart()
          return (
            <Line key={i} n={i + 1} indent={indent} after={at === i && !over ? <button type="button" className="linkish jv-back" onClick={close}>Put it back</button> : undefined}>
              {at === i ? <LineBox label={`Line ${i + 1}`} value={a.edit!.text.trimStart()} readOnly={over} onChange={(v) => type({ edit: { line: i, text: ' '.repeat(indent) + v } })} onEnter={onEnter} />
                : over || !text ? <code><Colored>{text}</Colored></code>
                  : <button type="button" className="jv-pick" onClick={() => open(i)}><span className="visually-hidden">Change line {i + 1}: </span><code><Colored>{text}</Colored></code></button>}
            </Line>
          )
        })}
      </ol>
    </>
  )
}
