// The app's Java reader against real Java: the same programs through both, and
// every difference in what's accepted, what's printed and what stops them.

import { execFileSync, spawnSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { JavaError } from '../../src/gen/java/lex.ts'
import { read } from '../../src/gen/java/read.ts'
import { GET_JAVA, ROBOT, ROBOT_JAVA } from '../../src/gen/java/robot.ts'
import { run } from '../../src/gen/java/run.ts'
import { imports } from '../../src/gen/java/whole.ts'

/** One program: a class Main with case0(), case1() and so on. */
export interface Prog { src: string; robot: boolean; cases: number; from: string; /** A whole program: it says itself what it imports, and may use what lib.ts keeps for those. */ whole?: true }
type Said = { ok: false; why: string } | { ok: true; ran: { out: string; err: string }[] }
export interface Difference { prog: Prog; app: string; java: string }
export interface Truth {
  java: string
  programs: number
  accepted: number
  rejected: number
  /** Runs compared: a program's cases, each on its own. */
  runs: number
  /** More than the reader knows, so there's nothing to compare. The app says so, and never counts them. */
  beyond: number
  /** Never ends, or grows without end, so real Java isn't asked to run it. */
  endless: number
  differences: Difference[]
  /** What the compiler said first about each one turned down: "3 incompatible types: …". */
  why: Map<Prog, string>
}

/**
 * The Java to ask: 19 or later, because older ones print a few doubles with a
 * digit too many. GitHub's machines have several, each named by a variable.
 */
const JAVA: string | null = [process.env.JAVA_HOME_21_X64, process.env.JAVA_HOME_25_X64, process.env.JAVA_HOME, '']
  .flatMap((home) => (home === undefined ? [] : [home && join(home, 'bin/')]))
  .find((bin) => Number(/^javac (\d+)/.exec(spawnSync(`${bin}javac`, ['-version'], { encoding: 'utf8' }).stdout ?? '')?.[1]) >= 19) ?? null
export const hasJava = (): boolean => JAVA !== null

/** An object's address is different every time. */
const settle = (s: string) => s.replace(/(\[+[ZCIJFD]|\[+L[\w.$]+;|[\w.$]+)?@([0-9a-f]+\b|…)/g, '@')

/** What the app makes of a program: null where it's more than the reader knows. */
export function appSays(p: Prog): Said | null | 'endless' {
  try {
    const t = read(p.src, p.robot, p.whole)
    if (p.whole) imports(p.src, new Set(t.order.map((c) => c.name.slice(c.name.lastIndexOf('.') + 1))))
    const ran: { out: string; err: string }[] = []
    for (let c = 0; c < p.cases; c++) {
      const r = run(t, 'Main', `case${c}`)
      if (r.endless !== undefined || r.big !== undefined) return 'endless'
      ran.push({ out: settle(r.out), err: r.err?.name ?? '-' })
    }
    return { ok: true, ran }
  } catch (e) {
    if (!(e instanceof JavaError)) throw new Error(`${p.from}\n${p.src}\n${e instanceof Error ? e.stack : e}`)
    return e.fault === 'beyond' ? null : { ok: false, why: e.message }
  }
}

/** `app` is what stands beside real Java: the app's reader, except in the test that a difference would be noticed. */
export function truth(progs: readonly Prog[], app: typeof appSays = appSays): Truth {
  if (JAVA === null) throw new Error('There’s no JDK here, 19 or later.')
  const said = progs.map(app), dir = mkdtempSync(join(tmpdir(), 'java-truth-'))
  const asked = progs.flatMap((p, i) => (said[i] === null || said[i] === 'endless' ? [] : [{ p, app: said[i] as Said, id: String(i) }]))
  try {
    const text = [...[...ROBOT.map((s) => s.replace('  Object find(', `  ${GET_JAVA}\n  Object find(`)), ...ROBOT_JAVA].map((s, i) => `@@ robot${i} 0 0 0\n${s}`), ...asked.map(({ p, app, id }) => `@@ ${id} ${p.whole ? 2 : p.robot ? 1 : 0} ${p.cases} ${app.ok ? 1 : 0}\n${p.src}`)].join('\n')
    writeFileSync(join(dir, 'in.txt'), text)
    const java = execFileSync(`${JAVA}java`, ['-Xshare:auto', join(import.meta.dirname, 'Truth.java'), join(dir, 'in.txt'), join(dir, 'out.txt')], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 1 << 26 }).trim()
    const lines = readFileSync(join(dir, 'out.txt'), 'utf8').split('\n'), differences: Difference[] = [], turnedDown = new Map<Prog, string>()
    let at = 0, accepted = 0, rejected = 0, runs = 0
    for (const { p, app, id } of asked) {
      const [got, verdict, ...why] = lines[at++].split(' ')
      if (got !== id) throw new Error(`expected program ${id}, and Java answered about ${got}`)
      const ok = verdict === 'accepted'
      if (ok) accepted++; else rejected++
      const ran = ok ? Array.from({ length: p.cases }, () => { const [b, ...err] = lines[at++].split(' '); return { out: settle(Buffer.from(b, 'base64').toString('utf8')), err: err.join(' ') } }) : []
      if (ok !== app.ok) { differences.push({ prog: p, app: app.ok ? 'accepts it' : `turns it down: ${app.why}`, java: ok ? 'accepts it' : `turns it down: ${why.join(' ')}` }); continue }
      if (!ok) turnedDown.set(p, why.join(' '))
      if (!app.ok) continue
      runs += ran.length
      const i = ran.findIndex((r, k) => r.out !== app.ran[k].out || r.err !== app.ran[k].err)
      if (i >= 0) differences.push({ prog: p, app: `case ${i}: ${JSON.stringify(app.ran[i])}`, java: `case ${i}: ${JSON.stringify(ran[i])}` })
    }
    return { java, programs: progs.length, accepted, rejected, runs, beyond: said.filter((s) => s === null).length, endless: said.filter((s) => s === 'endless').length, differences, why: turnedDown }
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
}
