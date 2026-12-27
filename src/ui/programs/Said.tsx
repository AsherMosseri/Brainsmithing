// What a run printed and what a check found, drawn. Spoken once, as a whole, by
// the one live region in Bench.tsx: nothing here is announced line by line.

import type { ReactNode } from 'react'
import type { Checked, Checks, Trouble } from '../../gen/java/whole.ts'
import { Miss, Right } from '../icons.tsx'
import { Marked } from '../java/Code.tsx'
import { DONE, HALTED, heading, LOST, NOTHING, passed, SILENT, wentIn } from './words.ts'
import type { Came } from './useBench.ts'

/** Printed text: a long line scrolls sideways in here, and a long list down. */
export const Out = ({ text, label }: { text: string; label: string }) => <pre className="pg-out" tabIndex={0} role="group" aria-label={label}>{text.replace(/\n$/, '')}</pre>
const Code = ({ children, label }: { children: string; label: string }) => (children.includes('\n') ? <Out text={children} label={label} /> : <code className="jv-in">{children || NOTHING}</code>)

/** Code words stand between backticks, unless the only one there is a stray one it's about. */
const words = (s: string) => (s.split('`').length % 2 ? <Marked>{s}</Marked> : s)
/** An error, on its line. */
export function Told({ t, onLine }: { t: Trouble; onLine: (n: number) => void }) {
  return (
    <>
      <p className="pg-told">{t.line !== null && <b>Line {t.line}: </b>}{words(t.say)}</p>
      {t.line !== null && <button type="button" className="linkish" onClick={() => onLine(t.line!)}>Go to line {t.line}</button>}
    </>
  )
}

export function Ran({ came, out, busy, stale, onLine }: { came: Came | null; /** Printed so far, while it runs. */ out: string; busy: boolean; stale: boolean; onLine: (n: number) => void }) {
  if (busy) return out ? <Box title="What it prints"><Out text={out} label="What it prints" /></Box> : null
  if (!came || came.r.k === 'checked') return null
  const { r } = came
  if (r.k === 'lost') return <Box title="It didn’t run"><p className="pg-told">{LOST}</p></Box>
  if (r.k === 'halted') return <Box title={HALTED.slice(0, -1)} stale={stale}>{r.out ? <Out text={r.out} label="What it printed" /> : <p className="pg-told">It hadn’t printed anything.</p>}</Box>
  const { out: text, ended } = r.outcome
  if (ended.k === 'unread') return <Box title={heading(ended.t)} stale={stale}><Told t={ended.t} onLine={onLine} /></Box>
  return (
    <Box title="What it printed" stale={stale}>
      {text ? <Out text={text} label="What it printed" /> : ended.k === 'done' ? <p className="pg-told">{SILENT}</p> : <p className="pg-told">Nothing yet.</p>}
      {ended.k === 'done' ? text && <p className="jv-under">{DONE}</p> : <Told t={ended.t} onLine={onLine} />}
    </Box>
  )
}
function Box({ title, stale, children }: { title: string; stale?: boolean; children: ReactNode }) {
  return (
    <section className="pg-said" aria-labelledby="pg-said">
      <h2 id="pg-said" className="skill">{title}</h2>
      {stale && <p className="jv-under">This was before your last change.</p>}
      {children}
    </section>
  )
}

/** Every check: the ones that pass in a line each, and the first that doesn't with all there is to say. */
export function Found({ checks: c, stale, onLine }: { checks: Checks; stale: boolean; onLine: (n: number) => void }) {
  if (c.unread) return <Box title={heading(c.unread)} stale={stale}><Told t={c.unread} onLine={onLine} /></Box>
  const first = c.checks.findIndex((x) => !x.ok)
  return (
    <Box title={first < 0 ? 'Every check passes' : passed(c.checks)} stale={stale}>
      <ul className="pg-checks">
        {c.checks.map((x, i) => (
          <li key={i}>
            <span className={x.ok ? 'pg-ok' : 'pg-off'}>{x.ok ? <Right /> : <Miss />}<span className="visually-hidden">{x.ok ? 'Passes:' : 'Not yet:'} </span></span>
            {i === first ? <Failed x={x} onLine={onLine} /> : <p>{x.about ?? (x.went ? <code className="jv-in">{x.went}</code> : 'What the whole program prints')}</p>}
          </li>
        ))}
      </ul>
      {c.cut && <p className="jv-under">The ones after that weren’t tried.</p>}
    </Box>
  )
}
function Failed({ x, onLine }: { x: Checked; onLine: (n: number) => void }) {
  return (
    <dl className="pg-failed">
      <dt>What went in</dt><dd>{x.about ?? (x.went ? <Code label="What went in">{x.went}</Code> : wentIn(x))}{x.about && x.went && <details className="pg-ran"><summary>The lines it ran</summary><Code label="The lines it ran">{x.went.replace(/; (?=\S)/g, ';\n')}</Code></details>}</dd>
      <dt>{x.went ? 'What came out' : 'What it printed'}</dt><dd><Code label="What came out">{x.came}</Code></dd>
      {x.stray === undefined ? <><dt>{x.went ? 'What was expected' : 'A line that isn’t there yet'}</dt><dd><Code label="What was expected">{x.wanted}</Code></dd></> : <><dt>A line with no place there</dt><dd><Code label="What has no place there">{x.stray}</Code></dd></>}
      {x.note && <><dt>Why</dt><dd><Told t={x.note} onLine={onLine} /></dd></>}
    </dl>
  )
}
