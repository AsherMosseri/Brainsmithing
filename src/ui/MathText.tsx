// Text with algebra in it, and the answer being typed. The display code and
// its fonts load the first time a screen needs them; until then, or if they
// can't be fetched, the same thing shows as plain text.

import { Fragment, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { spoken, texOf, type Entry } from '../app/mathpad.ts'
import { hasMath, plainText } from '../gen/math/alg/expr.ts'
import { drawn } from './drawn.ts'

type Render = (tex: string, silent?: boolean) => string
let render: Render | null = null
let loading: Promise<void> | null = null
/** Not written with its .then: the build would leave the styles' failing out of it (loading.test.ts). */
const file = () => import('./katex.ts')
const load = () => (loading ??= file().then((m) => { render = m.render }, () => { loading = null }))

/** The renderer once it's here, or null. Asks for it only when there's math to show. */
function useRender(needed: boolean): Render | null {
  const [, ready] = useState(render !== null)
  useEffect(() => {
    if (!needed || render) return
    let here = true
    void load().then(() => { if (here && render) ready(true) })
    return () => { here = false }
  }, [needed])
  return render
}

const SMALL = '⁰¹²³⁴⁵⁶⁷⁸⁹'
/**
 * A power on a number, "10⁴": the app's fonts have small digits only up to 3,
 * so it's drawn as a raised 4 and said as "to the 4". A line with only squares
 * and cubes stays as it is, since every font has those and every screen reader says them.
 */
function Powers({ text }: { text: string }) {
  const parts = text.split(/(?<=[\d)])(⁻?[⁰¹²³⁴-⁹]+|ⁿ)/u)
  if (parts.every((x, i) => i % 2 === 0 || x === '²' || x === '³')) return <>{text}</>
  return <>{parts.map((x, i) => {
    if (i % 2 === 0) return x
    const n = [...x].map((c) => (c === 'ⁿ' ? 'n' : c === '⁻' ? '−' : SMALL.indexOf(c))).join('')
    return <Fragment key={i}><sup aria-hidden="true">{n}</sup><span className="visually-hidden"> to the {n.replace('−', 'minus ')}</span></Fragment>
  })}</>
}

export function MathText({ children: s }: { children: string }) {
  const math = hasMath(s), show = useRender(math)
  const runs = useMemo(() => (math && show ? drawn(s).map((r) => (r.tex === undefined ? r.text : { html: show(r.tex) })) : null), [s, math, show])
  if (!runs) return <Powers text={plainText(s)} />
  return <>{runs.map((r, i) => (typeof r === 'string' ? <Powers key={i} text={r} /> : <span key={i} className="mx" dangerouslySetInnerHTML={{ __html: r.html }} />))}</>
}

/** The answer line for algebra: drawn for the eye, and in words for a screen reader. */
export function MathAnswer({ entry, word, done }: { entry: Entry; word: string; done: boolean }) {
  const show = useRender(true), words = word || spoken(entry)
  const html = useMemo(() => (show && !word ? show(texOf(entry, !done), true) : null), [show, entry, word, done])
  // A long answer scrolls inside its own line; the cursor stays in view.
  const line = useRef<HTMLOutputElement>(null)
  useLayoutEffect(() => {
    const box = line.current, caret = box?.querySelector('.mx-caret')
    if (!box || !caret || box.scrollWidth <= box.clientWidth) return
    const b = box.getBoundingClientRect(), c = caret.getBoundingClientRect(), room = 12
    if (c.right > b.right - room) box.scrollLeft += c.right - b.right + room
    else if (c.left < b.left + room) box.scrollLeft -= b.left + room - c.left
  }, [html])
  return (
    <output ref={line} className={`answer algebra${words ? '' : ' empty'}`} aria-label="Your answer" aria-live="off">
      {html === null ? <span>{words}</span> : (
        <>
          <span className="visually-hidden">{words}</span>
          <span className="mx" aria-hidden="true" dangerouslySetInnerHTML={{ __html: html }} />
        </>
      )}
    </output>
  )
}
