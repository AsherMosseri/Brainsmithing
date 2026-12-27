import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { MOST } from '../gen/java/limits.ts'
import type { Outcome } from '../gen/java/whole.ts'
import { GRACE, JavaRunner, START, type Result, type WorkerLike } from './java-runner.ts'
import type { Job, Word } from './java-worker.ts'

/** A worker that does nothing by itself. */
class Fake implements WorkerLike {
  jobs: Job[] = []
  dead = false
  onmessage: WorkerLike['onmessage'] = null
  onerror: WorkerLike['onerror'] = null
  postMessage(x: Job) { this.jobs.push(x) }
  terminate() { this.dead = true }
  say(w: Word) { this.onmessage?.({ data: w } as MessageEvent<Word>) }
}
let made: Fake[], runner: JavaRunner
beforeEach(() => { vi.useFakeTimers(); made = []; runner = new JavaRunner(() => { const w = new Fake(); made.push(w); return w }) })
afterEach(() => { vi.useRealTimers() })
const DONE: Outcome = { out: 'hi\n', ended: { k: 'done' } }
/** What a run came to, once it has. */
const heard = (p: Promise<Result>) => { const x: { r?: Result } = {}; void p.then((r) => { x.r = r }); return x }
const tick = () => vi.advanceTimersByTimeAsync(0)

describe('running a program in the worker', () => {
  it('sends it off, and brings back what came of it', async () => {
    const got = heard(runner.go('a')), w = made[0]
    expect(w.jobs).toEqual([{ id: 1, src: 'a' }]); expect(runner.busy).toBe(true)
    w.say({ id: 1, k: 'began' }); w.say({ id: 1, k: 'ran', outcome: DONE }); await tick()
    expect(got.r).toEqual({ k: 'ran', outcome: DONE }); expect(runner.busy).toBe(false)
  })
  it('keeps one worker from run to run, and fetches it ahead', async () => {
    runner.warm(); runner.warm()
    for (const id of [1, 2]) { const got = heard(runner.go('a')); made[0].say({ id, k: 'ran', outcome: DONE }); await tick(); expect(got.r?.k).toBe('ran') }
    expect(made).toHaveLength(1); expect(made[0].dead).toBe(false)
  })
  it('tells what’s printed so far, all of it each time', () => {
    const outs: string[] = []
    void runner.go('a', undefined, (s) => outs.push(s))
    made[0].say({ id: 1, k: 'out', s: 'a\n' }); made[0].say({ id: 1, k: 'out', s: 'b\n' })
    expect(outs).toEqual(['a\n', 'a\nb\n'])
  })
  it('hands over the checks, and what they found', async () => {
    const checks = [{ call: 'f(1)', gives: '1' }], got = heard(runner.go('a', checks))
    expect(made[0].jobs[0]).toEqual({ id: 1, src: 'a', checks })
    made[0].say({ id: 1, k: 'checked', checks: { checks: [] } }); await tick()
    expect(got.r).toEqual({ k: 'checked', checks: { checks: [] } })
  })
})

describe('stopping one', () => {
  it('ends the worker at once, keeps what was printed, and the next run gets another', async () => {
    const got = heard(runner.go('a'))
    made[0].say({ id: 1, k: 'began' }); made[0].say({ id: 1, k: 'out', s: 'x\n' })
    runner.stop(); await tick()
    expect(got.r).toEqual({ k: 'halted', out: 'x\n' }); expect(made[0].dead).toBe(true); expect(runner.busy).toBe(false)
    void runner.go('b')
    expect(made).toHaveLength(2); expect(made[1].jobs).toEqual([{ id: 2, src: 'b' }])
  })
  it('happens by itself when the worker is past its time and hasn’t', async () => {
    const got = heard(runner.go('a'))
    made[0].say({ id: 1, k: 'began' }); made[0].say({ id: 1, k: 'out', s: 'x\n' })
    await vi.advanceTimersByTimeAsync(MOST.ms + GRACE - 1); expect(got.r).toBeUndefined()
    await vi.advanceTimersByTimeAsync(1)
    expect(got.r).toMatchObject({ k: 'ran', outcome: { out: 'x\n', ended: { k: 'stopped', why: 'time', t: { line: null, say: 'Stopped after 2 seconds. Is there a loop that never ends?' } } } })
    expect(made[0].dead).toBe(true)
  })
  it('counts only from when it began: a slow connection isn’t a slow program', async () => {
    const got = heard(runner.go('a'))
    await vi.advanceTimersByTimeAsync(START - 1); expect(got.r).toBeUndefined()
    made[0].say({ id: 1, k: 'began' }); made[0].say({ id: 1, k: 'ran', outcome: DONE }); await tick()
    expect(got.r?.k).toBe('ran')
  })
  it('goes for the one before when another is run', async () => {
    const one = heard(runner.go('a')), two = heard(runner.go('b')); await tick()
    expect(one.r).toEqual({ k: 'halted', out: '' }); expect(two.r).toBeUndefined()
    // A word from the one before, come late, is no answer to this one.
    made[1].say({ id: 1, k: 'ran', outcome: DONE }); await tick(); expect(two.r).toBeUndefined()
    made[1].say({ id: 2, k: 'ran', outcome: DONE }); await tick(); expect(two.r?.k).toBe('ran')
  })
  it('does nothing when nothing’s going', () => { runner.warm(); runner.stop(); expect(made[0].dead).toBe(false); runner.close(); expect(made[0].dead).toBe(true) })
})

describe('a worker that doesn’t come up', () => {
  it('is said to be lost, and the next run tries again', async () => {
    const got = heard(runner.go('a'))
    made[0].onerror?.({} as ErrorEvent); await tick()
    expect(got.r).toEqual({ k: 'lost' }); expect(made[0].dead).toBe(true)
    void runner.go('a'); expect(made).toHaveLength(2)
    const late = heard(runner.go('b')); await vi.advanceTimersByTimeAsync(START); expect(late.r).toEqual({ k: 'lost' })
  })
  it('that failed while nothing was asked of it is replaced', async () => {
    runner.warm(); made[0].onerror?.({} as ErrorEvent)
    const got = heard(runner.go('a')); made[1].say({ id: 1, k: 'ran', outcome: DONE }); await tick()
    expect(got.r?.k).toBe('ran')
  })
  it('on a device with no workers at all is lost too, and nothing throws', async () => {
    const none = new JavaRunner(() => { throw new Error('no workers') })
    none.warm(); expect(await none.go('a')).toEqual({ k: 'lost' })
  })
})

describe('the worker itself', () => {
  it('says it began, sends on what’s printed, and ends with all of it', async () => {
    const said: Word[] = [], self = { onmessage: null as null | ((e: { data: Job }) => void), postMessage: (w: Word) => said.push(w) }
    vi.useRealTimers(); vi.stubGlobal('self', self)
    await import('./java-worker.ts')
    const src = 'public class Main {\n  public static void main(String[] args) {\n    System.out.println("hi");\n  }\n  static int one() {\n    return 1;\n  }\n}\n'
    self.onmessage!({ data: { id: 4, src } })
    expect(said[0]).toEqual({ id: 4, k: 'began' }); expect(said.at(-1)).toEqual({ id: 4, k: 'ran', outcome: DONE })
    said.length = 0
    self.onmessage!({ data: { id: 5, src, checks: [{ call: 'one()', gives: '1' }] } })
    expect(said).toEqual([{ id: 5, k: 'began' }, { id: 5, k: 'checked', checks: { checks: [{ ok: true, went: 'one()', came: '1', wanted: '1' }] } }])
    // One that prints for longer than a moment is heard from before it's over, and in pieces, not a line at a time.
    said.length = 0
    self.onmessage!({ data: { id: 6, src: src.replace('System.out.println("hi");', 'for (int i = 0; i < 300; i++) {\n      int n = 0;\n      while (n < 5000) {\n        n++;\n      }\n      System.out.println(i);\n    }') } })
    const outs = said.filter((w) => w.k === 'out'), end = said.at(-1)!
    expect(end.k).toBe('ran'); expect(outs.length).toBeLessThan(300)
    if (end.k === 'ran') expect(end.outcome.out.startsWith(outs.map((w) => (w.k === 'out' ? w.s : '')).join(''))).toBe(true)
    vi.unstubAllGlobals()
  })
})
