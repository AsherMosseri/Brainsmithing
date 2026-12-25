// One question of Money, Clear thinking or How computers work: what it's about,
// a place to answer, and what came of it. The screen around it is
// ui/lessons/Question.tsx's.

import { type ReactNode } from 'react'
import { keyText, numText, rightPicks, SURE, type Answer, type Problem } from '../../gen/plain/problem.ts'
import type { Kind } from '../../gen/plain/kit.ts'
import type { PlainPage, Sitting } from '../../subjects/plain/course.ts'
import { Miss, Right } from '../icons.tsx'
import { Blank } from '../lessons/box.tsx'
import { QuestionFrame, RightNow, type Fill, type QuestionProps } from '../lessons/Question.tsx'
import { coded } from './coded.tsx'
import { SceneView } from './Scene.tsx'

const HINTS = ['The idea', 'Where to look']
const DO: Partial<Record<Kind, string>> = { wrong: 'Choose the line.', all: 'Choose every one that fits.', order: 'Press them in order. Press one again to take it back.', sure: 'True or false, and how sure are you?' }

export function Question({ page, ...props }: QuestionProps<Kind, Answer> & { page: PlainPage }) {
  const { s } = props, p = page.sit.problemNow(s)
  return (
    <QuestionFrame {...props} sit={page.sit} ask={coded(p.ask)} strange="" text={coded} keys={null} hintName={(i) => HINTS[i]}
      onKey={(key, f) => pressed(p, key, f)} end={<Over p={p} s={s} />}
      body={(f) => (
        <div className="pn">
          <SceneView scene={p.scene} label="What the question is about" />
          {DO[p.kind] && <p className="pn-do">{DO[p.kind]}</p>}
          <Answering p={p} {...f} />
        </div>
      )} />
  )
}

const one = (p: Problem) => p.kind !== 'all' && p.kind !== 'order'
/** What pressing the choice at `i` makes of what's picked: one at a time, or on and off. */
const press = (p: Problem, a: Answer, i: number): Partial<Answer> => ({ picks: one(p) ? [i] : a.picks.includes(i) ? a.picks.filter((x) => x !== i) : [...a.picks, i] })
/** A choice by its number, and Backspace takes the last step back. */
function pressed(p: Problem, key: string, f: Fill<Answer>): boolean {
  if (/^[1-9]$/.test(key) && Number(key) <= p.options.length) { f.type(press(p, f.a, Number(key) - 1)); return true }
  if (p.kind === 'order' && key === 'Backspace' && f.a.picks.length) { f.type({ picks: f.a.picks.slice(0, -1) }); return true }
  return false
}

type Fills = Fill<Answer> & { p: Problem }
function Answering({ p, a, over, type, onEnter }: Fills) {
  if (p.kind === 'number' || p.kind === 'word') {
    const unit = p.num?.unit ?? '', before = unit === '$', box = <Blank label={p.num ? `Your answer${unit ? `, in ${before ? 'dollars' : unit === '%' ? 'percent' : unit}` : ''}` : 'Your answer'} value={a.typed} readOnly={over} onChange={(typed) => type({ typed })} onEnter={onEnter} most={60} />
    return <p className="pn-type">{before && <span aria-hidden="true">$</span>}{box}{unit && !before && <span aria-hidden="true">{unit}</span>}</p>
  }
  return (
    <>
      <Options p={p} a={a} over={over} onPick={(i) => type(press(p, a, i))} />
      {p.kind === 'sure' && (
        <>
          <p className="pn-do" id="pn-sure">How sure?</p>
          <div className="pn-sure" role="group" aria-labelledby="pn-sure">
            {SURE.map((n) => <button key={n} type="button" className="secondary" aria-pressed={a.sure === n} aria-disabled={over || undefined} onClick={() => { if (!over) type({ sure: n }) }}>{n}%</button>)}
          </div>
        </>
      )}
    </>
  )
}

const ORDINAL = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth']
/** The choices, the lines, or the steps with their numbers. Once it's over, what's right and what was picked say so with a sign and in words, not by color alone. */
function Options({ p, a, over, onPick }: { p: Problem; a: Answer; over: boolean; onPick: (i: number) => void }) {
  const steps = p.kind === 'order', lines = p.kind === 'wrong'
  const mark = (i: number): ReactNode => {
    if (!over || steps) return null
    const right = p.options[i].right, mine = a.picks.includes(i)
    return right ? <span className="pn-mark pn-right"><Right /><span className="visually-hidden">{mine ? 'Right' : 'This one was right'}</span></span> : mine ? <span className="pn-mark pn-wrong"><Miss /><span className="visually-hidden">You chose this</span></span> : null
  }
  return (
    <div className={p.kind === 'sure' ? 'pn-options pn-two' : 'pn-options'} role="group" aria-label={steps ? 'Steps' : lines ? 'Lines' : 'Choices'}>
      {p.options.map((o, i) => {
        const at = a.picks.indexOf(i)
        return (
          <button key={i} type="button" className="secondary" aria-pressed={at >= 0} aria-disabled={over || undefined} onClick={() => { if (!over) onPick(i) }}>
            {(steps || lines) && <span className="pn-n" aria-hidden="true">{steps ? (at < 0 ? '' : at + 1) : i + 1}</span>}
            <span className="pn-o">{coded(o.text)}{steps && at >= 0 && <span className="visually-hidden">, {ORDINAL[at]}</span>}</span>{mark(i)}
          </button>
        )
      })}
    </div>
  )
}

/** Right, or what is, and why. */
function Over({ p, s }: { p: Problem; s: Sitting }) {
  const right = s.now.done === 'right'
  return (
    <>
      <RightNow now={s.now} />
      {!right && (p.kind === 'number' || p.kind === 'word') && <p className="pn-key"><span className="jv-label">Answer</span> <strong>{p.num ? numText(p.num) : keyText(p)}</strong></p>}
      {!right && p.kind === 'order' && <><p className="jv-label">In order</p><ol className="pn-ordered">{rightPicks(p).map((i) => <li key={i}>{coded(p.options[i].text)}</li>)}</ol></>}
      {p.kind === 'sure' && <p className="slip">It’s {p.options[0].right ? 'true' : 'false'}.</p>}
      {p.then && <><p className="jv-label">What happens</p><p className="pn-text">{coded(p.then)}</p></>}
      <p className="slip">{coded(p.why)}</p>
    </>
  )
}
