// One Spanish question: what it says in English, a place to answer, and what
// came of it. The screen around it is ui/lessons/Question.tsx's.

import { useLayoutEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import type { Kind } from '../../gen/spanish/kit.ts'
import type { Answer, Problem } from '../../gen/spanish/make.ts'
import { LONGEST } from '../../gen/spanish/judge.ts'
import { inEnglish, normal } from '../../gen/spanish/words.ts'
import { isWaiting } from '../../subjects/lessons/sitting.ts'
import { spanishSittings, type Sitting } from '../../subjects/spanish/course.ts'
import { Blank, LineBox } from '../lessons/box.tsx'
import type { Key } from '../lessons/Keys.tsx'
import { QuestionFrame, RightNow, type Fill, type QuestionProps } from '../lessons/Question.tsx'
import { accents } from './accents.ts'
import { mixed } from './mixed.tsx'
import { toldOf } from './order.ts'
import { Compared, Hear } from './Text.tsx'

const HINTS = ['The idea', 'Where to look']
/** The letters and signs an English keyboard keeps out of reach. */
const KEYS: readonly Key[] = [['ñ', 'eñe'], ['á', 'a with an accent'], ['é', 'e with an accent'], ['í', 'i with an accent'], ['ó', 'o with an accent'], ['ú', 'u with an accent'], ['ü', 'u with two dots'], ['¿', 'opening question mark'], ['¡', 'opening exclamation mark']]
/** English doesn't say which "you" it is. */
const YOU = /\byou(r|rs)?\b/i

export function Question(props: QuestionProps<Kind, Answer>) {
  const { s } = props, p = spanishSittings.problemNow(s), typed = p.kind !== 'order' && p.kind !== 'means'
  return (
    <QuestionFrame {...props} sit={spanishSittings} ask={mixed(p.ask)} strange="That may be right. This app doesn’t know it." text={mixed}
      after={isWaiting(s) && s.now.said?.diff && <Compared diff={s.now.said.diff} label="One way to say it" />}
      keys={typed ? { label: 'Letters to type', keys: KEYS } : null} hintName={(i) => HINTS[i]}
      onKey={(key, f) => pressed(p, key, f)} end={<Over p={p} s={s} />}
      body={(f) => (
        <div className="es">
          {p.en && <p className="es-en">{p.en}</p>}
          {YOU.test(p.en) && !p.en.includes('(') && p.kind !== 'order' && <p className="es-note">“You” is one friend: <span lang="es">tú</span>.</p>}
          {p.rare.length > 0 && <p className="es-note">{p.rare.map((x, i) => { const [w, ...m] = x.split(': '); return <span key={w}>{i > 0 && '; '}<span lang="es" className="es-in">{w}</span>: {m.join(': ')}</span> })}</p>}
          <Answering key={`${p.skill}${p.kind}${p.seed}`} p={p} {...f} />
        </div>
      )} />
  )
}

/** Keys for the kinds with no box: a choice by its number, and Backspace takes the last word back. */
function pressed(p: Problem, key: string, f: Fill<Answer>): boolean {
  if (p.kind === 'means' && /^[1-9]$/.test(key) && Number(key) <= p.choices.length) { f.type({ pick: Number(key) - 1 }); return true }
  if (p.kind === 'order' && key === 'Backspace' && f.a.order?.length) { f.type({ order: f.a.order.slice(0, -1) }); return true }
  return false
}

type Fills = Fill<Answer> & { p: Problem }
function Answering({ p, a, over, type, onEnter }: Fills) {
  const box = { value: a.typed, readOnly: over, onChange: (typed: string) => type({ typed }), onEnter, lang: 'es', most: LONGEST, onKey: accents }
  if (p.kind === 'means') return <Choose p={p} a={a} over={over} type={type} onEnter={onEnter} />
  if (p.kind === 'order') return <Order p={p} a={a} over={over} type={type} onEnter={onEnter} />
  if (p.kind === 'form') {
    const [before, after] = p.shown.split('___'), english = p.cue === '—' || inEnglish(p.cue)
    return <p lang="es" className="es-line es-gap">{before}<Blank label={english ? `Blank (${p.cue === '—' ? 'a small word' : p.cue})` : 'Blank'} about={english ? undefined : p.cue} {...box} />{after} <span className="es-cue" lang={english ? 'en' : undefined}>({p.cue === '—' ? 'a small word' : p.cue})</span></p>
  }
  return (
    <>
      {p.kind === 'change' && <p lang="es" className="es-line">{p.shown}</p>}
      <LineBox label={p.kind === 'fix' ? 'The sentence, to fix' : 'In Spanish'} {...box} />
    </>
  )
}

/** One of two or three. */
function Choose({ p, a, over, type }: Fills) {
  return (
    <>
      <p lang="es" className="es-line">{p.shown}</p>
      <div className="es-choices" role="group" aria-label="Choices">
        {p.choices.map((c, i) => <button key={c} type="button" className="secondary" aria-pressed={a.pick === i} aria-disabled={over || undefined} onClick={() => { if (!over) type({ pick: i }) }}>{c}</button>)}
      </div>
    </>
  )
}

/** Words to put in order: each goes to the end of the sentence when it's pressed, and back when it's pressed there. */
function Order({ p, a, over, type }: Fills) {
  const root = useRef<HTMLDivElement>(null), order = a.order ?? []
  // Told whatever moved it: a press, or Backspace, which the whole screen listens for.
  const [was, setWas] = useState(order), [told, setTold] = useState<ReturnType<typeof toldOf>>(null)
  if (was.join() !== order.join()) { setWas(order); setTold(toldOf(p.words, was, order)) }
  // Backspace can take away the very word that focus is on: then it goes to the words that are left, not back to the top of the page.
  const many = useRef(order.length)
  useLayoutEffect(() => {
    if (order.length < many.current && document.activeElement === document.body) root.current?.querySelector<HTMLElement>('.es-bank button:not(:disabled)')?.focus({ preventScroll: true })
    many.current = order.length
  }, [order.length])
  const set = (next: number[], focus: string) => {
    flushSync(() => type({ order: next }))
    // What was pressed has moved, so focus goes on to the next one of its kind, or to Check once every word is in.
    const el = root.current
    ;(el?.querySelector<HTMLElement>(focus) ?? el?.closest('.screen')?.querySelector<HTMLElement>('.jv-bar .primary'))?.focus({ preventScroll: true })
  }
  const put = (i: number) => set([...order, i], '.es-bank button:not(:disabled)')
  const back = (at: number) => set(order.filter((_, n) => n !== at), `.es-bank [data-word="${order[at]}"]`)
  return (
    <div ref={root}>
      <div className="es-built" role="group" aria-label="Your sentence">
        {order.length === 0 && <p className="es-empty">Press the words in order. Press one here to take it back.</p>}
        {order.map((i, at) => <button key={i} type="button" className="es-word" aria-disabled={over || undefined} onClick={() => { if (!over) back(at) }}><span className="visually-hidden">Take back </span><span lang="es">{p.words[i]}</span></button>)}
      </div>
      {!over && (
        <div className="es-bank" role="group" aria-label="Words">
          {p.words.map((w, i) => <button key={i} type="button" className="es-word" lang="es" data-word={i} disabled={order.includes(i)} onClick={() => put(i)}>{w}</button>)}
        </div>
      )}
      <p className="visually-hidden" role="status">{told && <><span lang="es">{told.es}</span>{told.back && (told.es.includes(' ') ? ' are back' : ' is back')}</>}</p>
    </div>
  )
}

/** Right, or what works, and why. */
function Over({ p, s }: { p: Problem; s: Sitting }) {
  const { now } = s, right = now.done === 'right', diff = now.said?.diff
  const told = now.said?.say.includes(p.why) === true, heard = p.kind === 'means' ? p.shown : p.whole
  // Typed another way than the page would: its way is worth seeing too.
  const same = right && (p.kind === 'means' || p.kind === 'order' || normal(now.answer.typed) === normal(p.whole))
  return (
    <>
      <RightNow now={now} />
      {right && now.printed.map((x) => <p key={x} className="slip">{mixed(x)}</p>)}
      {p.kind === 'means' ? !right && now.said === null && <p className="slip">{p.key}</p>
        : diff && p.kind !== 'form' ? <Compared diff={diff} label={right ? 'One way to say it' : 'What works'} />
          : !same && <><p className="jv-label">{right ? p.kind === 'form' ? 'The whole sentence' : 'As this page would say it' : 'What works'}</p><p lang="es" className="es-line">{p.kind === 'form' ? filled(p) : p.whole}</p></>}
      {p.why && !told && <p className="slip">{mixed(p.why)}</p>}
      <Hear text={heard} />
    </>
  )
}
/** The sentence with the right word in its gap, marked. */
const filled = (p: Problem) => {
  const [before, after] = p.shown.split('___'), opens = /(^|[.?!] )[¿¡]?$/.test(before)
  return <>{before}<strong>{opens ? p.key[0].toUpperCase() + p.key.slice(1) : p.key}</strong>{after}</>
}
