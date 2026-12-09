import { describe, expect, it } from 'vitest'
import { checkWhenBack, UPDATE_CHECK_MS } from './register-sw.ts'

function setup() {
  let t = 1_000_000
  let calls = 0
  const doc = Object.assign(new EventTarget(), { visibilityState: 'visible' as DocumentVisibilityState })
  const win = new EventTarget()
  checkWhenBack(async () => { calls++ }, doc as unknown as Document, win as unknown as Window, () => t)
  const show = () => { doc.visibilityState = 'visible'; doc.dispatchEvent(new Event('visibilitychange')) }
  return { doc, win, show, wait: (ms: number) => { t += ms }, calls: () => calls }
}

describe('checking for a new version while the app stays open', () => {
  it('asks again when the app comes back into view, at most once an hour', () => {
    const s = setup()
    s.wait(10 * 60_000)
    s.show()
    expect(s.calls()).toBe(0) // registering checked 10 minutes ago
    s.wait(UPDATE_CHECK_MS)
    s.show()
    expect(s.calls()).toBe(1)
    s.show()
    s.win.dispatchEvent(new Event('focus'))
    expect(s.calls()).toBe(1)
    s.wait(UPDATE_CHECK_MS)
    s.win.dispatchEvent(new Event('focus'))
    expect(s.calls()).toBe(2)
  })

  it('does nothing while hidden, and a failed check (offline) is quiet', async () => {
    let t = 0
    let calls = 0
    const doc = Object.assign(new EventTarget(), { visibilityState: 'hidden' as DocumentVisibilityState })
    checkWhenBack(() => { calls++; return Promise.reject(new Error('offline')) }, doc as unknown as Document, new EventTarget() as unknown as Window, () => t)
    t += 2 * UPDATE_CHECK_MS
    doc.dispatchEvent(new Event('visibilitychange'))
    expect(calls).toBe(0)
    doc.visibilityState = 'visible'
    doc.dispatchEvent(new Event('visibilitychange'))
    expect(calls).toBe(1)
    await new Promise((r) => setTimeout(r, 0)) // no unhandled rejection
  })
})
