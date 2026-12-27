// The screen a program is written on: what to do, the box, what came of running
// it, the row of signs over a phone's keyboard, and Run. It's held to the part of
// the screen the keyboard leaves free, as the lesson pages' questions are.

import { useEffect, useLayoutEffect, useRef, type ReactNode, type RefObject } from 'react'
import { likelyInput } from '../ctx.tsx'
import { CHECK_KEY } from '../java/typing.ts'
import { KeyRow } from '../lessons/Keys.tsx'
import { useKeys } from '../play/keys.ts'
import { Ask } from '../play/kit.tsx'
import { Hint } from '../SessHead.tsx'
import { useRoom } from '../useRoom.ts'
import { caretIn, KEYS, type Editing } from './box.ts'
import { Editor } from './Editor.tsx'
import { Found, Ran } from './Said.tsx'
import type { Bench as Bench_ } from './useBench.ts'
import { announce, badLine, NOT_KEPT } from './words.ts'

export interface BenchProps {
  title: string
  /** "Step 2 of 4" */
  place?: string
  heading: string
  /** Changes when there's something else to do, so a screen reader hears its heading. */
  on: string
  top: ReactNode
  under?: ReactNode
  text: string
  onText: (s: string) => void
  bench: Pick<Bench_, 'came' | 'busy' | 'slow' | 'out' | 'stop'>
  onRun: () => void
  /** The main button beside Run. */
  main: { label: string; go: () => void } | null
  onOut: () => void
  /** The device isn't keeping it. */
  unkept: boolean
  editing: RefObject<Editing | null>
}

export function Bench({ title, place, heading, on, top, under, text, onText, bench, onRun, main, onOut, unkept, editing }: BenchProps) {
  const screen = useRef<HTMLDivElement>(null), scroll = useRef<HTMLElement>(null), said = useRef<HTMLDivElement>(null), room = useRoom(screen)
  const { came, busy, slow, out } = bench, stale = came !== null && came.src !== text
  /** Something new was said, and the box hasn't been used since. */
  const fresh = useRef(false)
  const show = () => { const el = said.current, r = scroll.current; if (el && r) el.scrollIntoView({ block: el.offsetHeight > r.clientHeight - 16 ? 'start' : 'nearest' }) }
  useLayoutEffect(() => { if (came) { fresh.current = true; show() } }, [came])
  // The keyboard coming up covers what it came up for, and going away it makes room: what matters is brought back into view.
  useLayoutEffect(() => {
    const see = () => { const el = document.activeElement; if (el instanceof HTMLTextAreaElement && scroll.current?.contains(el)) caretIn(el); else if (fresh.current) show() }
    const both = () => { see(); requestAnimationFrame(see) }
    see()
    const vv = window.visualViewport
    vv?.addEventListener('resize', both)
    return () => vv?.removeEventListener('resize', both)
  }, [room])
  useLayoutEffect(() => { scroll.current?.scrollTo({ top: 0 }) }, [on])
  useEffect(() => { fresh.current = false }, [on])
  useKeys((k) => { if (k === 'Escape') { onOut(); return true } })
  /** With a finger, the phone's keyboard goes away first, so there's room to see what came of it. */
  const press = (go: () => void) => { if (likelyInput() === 'pad' && document.activeElement instanceof HTMLElement && editing.current?.has()) document.activeElement.blur(); go() }
  const line = (n: number) => { fresh.current = false; editing.current?.go(n) }
  return (
    <div ref={screen} className={`screen session editing jv pg${room}`} onFocus={(e) => { if (e.target instanceof HTMLTextAreaElement) fresh.current = false }}>
      <header className="sess-head">
        <button type="button" className="quiet" onClick={onOut}>Programs<Hint k="Esc" /></button>
        <p className="block">{title}</p>
        <p className="count">{place ?? ''}</p>
      </header>
      <p role="status" className={unkept ? 'note' : 'visually-hidden'}>{unkept ? NOT_KEPT : ''}</p>
      <section ref={scroll} className="jv-scroll" tabIndex={0} aria-label="The program">
        <Ask on={on} className="prompt long story jv-ask">{heading}</Ask>
        {top}
        <Editor text={text} onText={onText} onRun={onRun} bad={stale ? null : badLine(came?.r ?? null)} label="Your program" boxRef={editing} />
        <div ref={said}>
          <Ran came={came} out={out} busy={busy === 'run'} stale={stale} onLine={line} />
          {came?.r.k === 'checked' && <Found checks={came.r.checks} stale={stale} onLine={line} />}
        </div>
        {under}
      </section>
      {/* Read out once, when it's over: all of it, and not a line at a time. */}
      <p role="status" className="visually-hidden">{busy ? '' : announce(came?.r ?? null)}</p>
      <KeyRow keys={KEYS} label="Keys for code" into={(k) => editing.current?.press(k) ?? false} />
      <div className={`actionbar jv-bar${main ? ' jv-two' : ''}`}>
        <button type="button" className={main ? 'secondary' : 'primary'} aria-disabled={(busy !== null && !slow) || undefined}
          onClick={() => { if (busy === null) press(onRun); else if (slow) bench.stop() }}>{busy && slow ? 'Stop' : 'Run'}{!(busy && slow) && <Hint k={CHECK_KEY} />}</button>
        {main && <button type="button" className="primary" aria-disabled={busy !== null || undefined} onClick={(e) => { if (busy === null && e.detail < 2) press(main.go) }}>{main.label}</button>}
      </div>
    </div>
  )
}
