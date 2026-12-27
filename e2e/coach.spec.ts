import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { MATCH_MS, planDrill, type DrillPlan } from '../src/subjects/ftc/drill.ts'
import { unfold } from './helpers.ts'

// The Coach screen: the pre-match checklist (kept on the device, across a
// reload), the timing card with the network off, the timed-calls drill on a
// controlled clock, a mock alliance selection on stubbed FTCScout responses,
// and the team settings. Every team and event here is made up: 9000xx team
// numbers and the event code XTEST. Nothing real goes in the repo.

const TEAM = '900002'
const OPRS = [50, 80, 30, 25, 60, 40, 35, 20, 15, 10, 12, 8]
const TEAMS = [
  ...OPRS.map((opr, i) => ({
    season: 2026, eventCode: 'XTEST', teamNumber: 900001 + i, isRemote: false,
    stats: {
      rank: i + 1, rp: 2, wins: 4 - (i % 3), losses: i % 3, ties: i === 5 ? 1 : 0, qualMatchesPlayed: 5,
      opr: { totalPointsNp: opr, tips: 1, autoLeavePoints: 3, autoParkPoints: 2, dcParkPoints: 4 }, avg: { totalPointsNp: opr + 10 },
    },
  })),
  // Registered but never played: no stats, so not ranked.
  { season: 2026, eventCode: 'XTEST', teamNumber: 900099, isRemote: false, stats: null },
]
const TEAMS_URL = 'https://api.ftcscout.org/rest/v1/events/2026/XTEST/teams'
const MATCHES_URL = 'https://api.ftcscout.org/rest/v1/events/2026/XTEST/matches'
const qual = (id: number, red: number[], blue: number[], rs: number, bs: number, played = true) => ({
  eventCode: 'XTEST', id, hasBeenPlayed: played, tournamentLevel: 'Quals',
  scores: played ? { red: { totalPointsNp: rs }, blue: { totalPointsNp: bs } } : null,
  teams: [...red.map((t) => ({ alliance: 'Red', teamNumber: t })), ...blue.map((t) => ({ alliance: 'Blue', teamNumber: t }))],
})
// Q1 has the learner's team (900002) on Red: OPR 50 + 80 against 30 + 25. Q2 doesn't: 60 + 40 against 50 + 30, and Red loses.
const MATCHES = [qual(1, [900001, 900002], [900003, 900004], 120, 60), qual(2, [900005, 900006], [900001, 900003], 70, 95), qual(3, [900007, 900008], [900009, 900010], 0, 0, false)]

async function scan(page: Page, where: string) {
  await page.evaluate(() => Promise.all(document.getAnimations().map((a) => a.finished.catch(() => undefined))))
  const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice']).analyze()
  const found = r.violations.map((v) => `${where}: ${v.id} (${v.nodes.length}) ${v.nodes[0]?.target.join(' ')}`)
  expect(found, found.join('\n')).toEqual([])
}

/** A scan while a drill runs: axe needs its own timers, so time flows for the scan and stops again after it. */
async function scanLive(page: Page, where: string) {
  await page.clock.resume()
  await scan(page, where)
  await page.clock.pauseAt(await page.evaluate(() => Date.now() + 50))
}

type Attempt = { k: string; skill: string; t: number; [key: string]: unknown }
/** The drill's attempts as the device stored them, in order. */
const attempts = (page: Page) => page.evaluate(() => new Promise<Attempt[]>((resolve, reject) => {
  const open = indexedDB.open('brainsmithing')
  open.onerror = () => reject(open.error)
  open.onsuccess = () => {
    const q = open.result.transaction('events').objectStore('events').getAll()
    q.onsuccess = () => {
      resolve((q.result as Attempt[]).filter((e) => e.k === 'at' && e.skill === 'ftc.c2').sort((a, b) => a.t - b.t))
      open.result.close()
    }
    q.onerror = () => reject(q.error)
  }
}))

/** Opens every part, once the page is there. After a reload they're folded again. */
async function openParts(page: Page) {
  await expect(page.getByRole('heading', { level: 1, name: 'Drive coach' })).toBeVisible()
  await unfold(page)
}
async function openCoach(page: Page) {
  await page.goto('/coach')
  await openParts(page)
}

async function saveTeam(page: Page, team = TEAM, event = 'xtest') {
  await page.getByLabel('Team number').fill(team)
  await page.getByLabel('Event code').fill(event)
  await page.getByRole('button', { name: 'Save' }).click()
  await expect(page.getByRole('status').filter({ hasText: 'Saved.' })).toBeVisible()
}

/** Starts a drill with the clock paused, and rebuilds its match from the seed it shows. */
async function startDrill(page: Page, mode: 'Tap the call' | 'Say it'): Promise<DrillPlan> {
  await page.clock.pauseAt(new Date('2030-01-08T16:05:00'))
  await page.getByRole('radio', { name: mode }).click()
  await page.getByRole('button', { name: 'Start a match' }).click()
  const drill = page.locator('.drill')
  await expect(drill).toBeVisible()
  const plan = planDrill(Number(await drill.getAttribute('data-seed')), Number(await drill.getAttribute('data-cycle')))
  expect(plan.cycleS).toBe(20) // the default cycle, as no setting is saved
  return plan
}

/** The first event after `from` with a quiet second after its window, so a key pressed then can't land in another window. */
const withGapAfter = (plan: DrillPlan, from: number) =>
  plan.events.findIndex((e, i) => i > from && (plan.events[i + 1]?.startMs ?? Infinity) - e.endMs >= 1500)

test.describe('Coach', () => {
  test.beforeEach(async ({ page }) => {
    // Nothing reaches the real FTCScout from a test.
    await page.route('https://api.ftcscout.org/**', (r) => r.fulfill({ status: 599, json: { error: 'not stubbed' } }))
  })

  test('the checklist keeps its ticks across a reload; New match clears them, with an undo', async ({ page }) => {
    await openCoach(page)
    await expect(page.getByText('0 of 18 done')).toBeVisible()
    await page.getByRole('checkbox', { name: /Phones in airplane mode/ }).check()
    await page.getByRole('checkbox', { name: /Press start right as the match starts/ }).check()
    await expect(page.getByText('2 of 18 done')).toBeVisible()
    await page.reload()
    // With ticks in it, it's open by itself.
    await expect(page.getByRole('checkbox', { name: /Phones in airplane mode/ })).toBeChecked()
    await expect(page.getByRole('checkbox', { name: /Press start right as the match starts/ })).toBeChecked()
    await expect(page.getByRole('checkbox', { name: /Four POLLEN pre-loads/ })).not.toBeChecked()
    // Each check cites its rules.
    await expect(page.locator('.check').filter({ hasText: 'Robot signs show' })).toContainText('Rules G303, R402')
    await page.getByRole('button', { name: 'New match' }).click()
    await expect(page.getByText('0 of 18 done')).toBeVisible()
    await expect(page.getByRole('status').filter({ hasText: 'Cleared 2 ticks for the next match.' })).toBeVisible()
    await page.getByRole('button', { name: 'Undo' }).click()
    await expect(page.getByText('2 of 18 done')).toBeVisible()
    await page.getByRole('button', { name: 'New match' }).click()
    await page.reload()
    await openParts(page)
    await expect(page.getByText('0 of 18 done')).toBeVisible()
    await expect(page.getByRole('button', { name: 'New match' })).toBeDisabled()
  })

  test('the timing card and checklist show with the network off', async ({ page, context }) => {
    await openCoach(page)
    await expect.poll(() => page.evaluate(async () => (await navigator.serviceWorker.getRegistration())?.active?.state)).toBe('activated')
    await page.reload()
    await expect.poll(() => page.evaluate(() => navigator.serviceWorker.controller !== null)).toBe(true)
    await openParts(page)
    await page.getByRole('checkbox', { name: /Fresh robot battery/ }).check()
    await context.setOffline(true)
    await page.reload()
    await openParts(page)
    const timing = page.getByRole('region', { name: 'Timing' })
    await expect(timing).toBeVisible()
    await expect(timing.getByRole('definition').first()).toHaveText('30 s')
    await expect(timing).toContainText('Transition')
    await expect(timing).toContainText('Rule G403')
    await expect(page.getByRole('checkbox', { name: /Fresh robot battery/ })).toBeChecked()
    // The drill works offline too: it needs no network.
    await page.getByRole('button', { name: 'Start a match' }).click()
    await expect(page.getByRole('timer')).toHaveText('2:30')
    await context.setOffline(false)
  })

  test('timed calls: a tap inside the window scores, a key pressed after it doesn’t, and every call is recorded', async ({ page }) => {
    test.setTimeout(60_000)
    await page.clock.install({ time: new Date('2030-01-08T16:00:00') })
    await openCoach(page)
    const plan = await startDrill(page, 'Tap the call')
    const cue = page.getByRole('heading', { level: 1 })
    const calls = page.getByRole('group', { name: 'Calls' })
    await expect(page.getByRole('timer')).toHaveText('2:30')
    await expect(cue).toHaveText('AUTO: hands off everything but stop.')
    await expect(cue).toHaveAttribute('aria-live', 'assertive')
    await page.clock.runFor(31_000)
    await expect(page.locator('.drill-phase')).toHaveText('Transition, 7 s')
    await expect(page.getByRole('timer')).toHaveText('2:00')

    // The first event: tapped half a second in, inside its 3-second window.
    const a = plan.events[0]
    await page.clock.runFor(a.startMs + 500 - 31_000)
    await expect(cue).toHaveText(a.cue)
    await expect(calls.getByRole('button')).toHaveCount(4)
    await calls.getByRole('button', { name: a.say, exact: true }).click()
    await expect(page.locator('.drill-feedback')).toHaveText(`Right: ${a.say}, 0.5 s.`)
    await expect(calls.getByRole('button', { name: a.say, exact: true })).toHaveAttribute('aria-pressed', 'true')

    // A later event, left alone: its window closes as a miss, and pressing its key afterwards counts for nothing.
    const k = withGapAfter(plan, 0)
    const b = plan.events[k]
    await page.clock.runFor(b.endMs + 500 - (a.startMs + 500))
    await expect(cue).toHaveText(b.cue)
    for (const btn of await calls.getByRole('button').all()) await expect(btn).toBeDisabled()
    await expect(page.locator('.drill-feedback')).toHaveText(`No call in 3 seconds. The call was ${b.say}.`)
    await page.keyboard.press(String(b.choices.findIndex((c) => c.id === b.call) + 1))
    await expect(page.locator('.drill-feedback')).toHaveText('No call is due right now.')

    await page.clock.runFor(MATCH_MS - (b.endMs + 500))
    await expect(page.getByRole('heading', { level: 1, name: 'Match over' })).toBeVisible()
    await expect(page.getByRole('status').filter({ hasText: `1 of ${plan.events.length} calls right inside the window.` })).toBeVisible()
    const rows = page.locator('.drill-done .rows li')
    await expect(rows).toHaveCount(plan.events.length)
    await expect(rows.nth(0)).toContainText('Right, 0.5 s')
    await expect(rows.nth(k)).toContainText('No call')

    // One attempt per event, in order, through the store's record path.
    await page.clock.resume()
    await expect.poll(async () => (await attempts(page)).length).toBe(plan.events.length)
    const got = await attempts(page)
    expect(got[0]).toMatchObject({
      skill: 'ftc.c2', gen: 'ftc.c2@1', seed: plan.seed, tier: 1, prompt: a.cue, ans: a.say, resp: a.call, ok: true, ms: 500, b: 0, g: null, blk: 'drill',
    })
    expect(typeof got[0].vis).toBe('boolean')
    expect(got[0].self).toBeUndefined()
    expect(got[k]).toMatchObject({ prompt: b.cue, ans: b.say, resp: '', ok: false, ms: 3000, g: null })
    expect(got.filter((e) => e.ok)).toHaveLength(1)

    await page.getByRole('button', { name: 'Back to Coach' }).click()
    await expect(page.getByRole('heading', { level: 2, name: 'Timed calls' })).toBeFocused()
  })

  test('say-it mode: each call is self-rated after its window, by tap or by key, and stays ratable after Stop', async ({ page }) => {
    await page.clock.install({ time: new Date('2030-01-08T16:00:00') })
    await openCoach(page)
    const plan = await startDrill(page, 'Say it')
    const [e0, e1, e2] = plan.events
    await page.clock.runFor(e0.startMs + 100)
    await expect(page.locator('.drill-note')).toHaveText('Say the call now.')
    await page.clock.runFor(e0.endMs - e0.startMs)
    const panel = page.locator('.rate-call')
    await expect(panel).toContainText(`the call was ${e0.say}.`)
    await panel.getByRole('button', { name: 'Called it' }).click()
    await page.clock.runFor(e2.endMs + 100 - (e0.endMs + 100))
    await expect(panel).toContainText(`the call was ${e1.say}.`)
    await expect(panel).toContainText('(1 more to rate.)')
    await page.keyboard.press('2') // Late
    await expect(panel).toContainText(`the call was ${e2.say}.`)
    await page.getByRole('button', { name: 'Stop' }).click()
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(/^Stopped at \d:\d\d$/)
    await expect(page.getByRole('status').filter({ hasText: 'Called 1 of 2 in time, with 1 still to rate.' })).toBeVisible()
    await panel.getByRole('button', { name: 'Missed' }).click()
    await expect(page.getByRole('status').filter({ hasText: 'Called 1 of 3 in time.' })).toBeVisible()
    await expect(panel).toHaveCount(0)
    await page.clock.resume()
    await expect.poll(async () => (await attempts(page)).length).toBe(3)
    const got = await attempts(page)
    expect(got.map((x) => [x.resp, x.ok, x.self, x.ans])).toEqual([['called', true, true, e0.say], ['late', false, true, e1.say], ['missed', false, true, e2.say]])
  })

  test('mock selection on FTCScout data: decline once, then pick, with OPR places and alliance sums', async ({ page }) => {
    let calls = 0
    await page.route(TEAMS_URL, (r) => { calls++; return r.fulfill({ json: TEAMS }) })
    await openCoach(page)
    const sel = page.getByRole('region', { name: 'Mock alliance selection' })
    await expect(sel).toContainText('Add the event code under Team')
    await saveTeam(page)
    await sel.getByRole('button', { name: 'Load XTEST rankings' }).click()
    await expect(sel).toContainText('XTEST: 12 ranked teams, so 4 alliances.')
    const ranks = sel.locator('.mock-ranks tbody tr')
    await expect(ranks).toHaveCount(12)
    await expect(ranks.nth(0)).toHaveText(['1', '900001', '50.0', '4–0–0'].join(''))
    await expect(ranks.nth(1)).toContainText('your team')
    await expect(ranks.nth(5)).toContainText('2–2–1')
    expect(calls).toBe(1)

    await sel.getByRole('button', { name: 'Start the selection' }).click()
    // Alliance 1's captain invites the strongest team by OPR, which is ours.
    await expect(sel.getByRole('heading', { level: 3 })).toHaveText('Alliance 1’s captain invites your team')
    await expect(sel).toContainText('Team 900001, ranked 1, OPR 50.0, invites team 900002. Together: 130.0 OPR.')
    await sel.getByRole('button', { name: 'Decline' }).click()
    await expect(sel.getByRole('heading', { level: 3 })).toHaveText('Alliance 2: your team invites')
    const options = sel.getByRole('radiogroup', { name: 'Teams you may invite' }).getByRole('radio')
    await expect(options).toHaveCount(9)
    await expect(options.first()).toContainText('900003')
    await sel.getByRole('radio', { name: 'By OPR' }).click()
    await expect(options.first()).toContainText('900006')
    await sel.getByRole('radio', { name: /^900007/ }).click()
    await sel.getByRole('button', { name: 'Invite team 900007' }).click()

    await expect(sel.getByRole('heading', { level: 3 })).toHaveText('Selection done')
    await expect(sel.getByRole('list', { name: 'Your invitations' })).toHaveText('Alliance 2: you invited team 900007, 2nd by OPR of the 9 teams you could invite. They accepted.')
    const alliances = sel.locator('table.alliances tbody tr')
    await expect(alliances).toHaveText([
      ['1', '900001', '900005', '110.0'].join(''),
      ['2', '900002 (your team)', '900007', '115.0'].join(''),
      ['3', '900003', '900006', '70.0'].join(''),
      ['4', '900004', '900008', '45.0'].join(''),
    ])
    await sel.getByText('Every invitation, in order').click()
    await expect(sel.locator('.mock-log li').first()).toHaveText('Alliance 1: 900001 invited 900002 (your team). Declined.')
    await expect(sel).toContainText('OPR is one estimate')
    // Selection records nothing.
    expect(await attempts(page)).toEqual([])
  })

  test('FTCScout errors and being offline are said plainly, with Retry', async ({ page, context }) => {
    let fail = true
    let url = ''
    await page.route(TEAMS_URL, (r) => { url = r.request().url(); return fail ? r.fulfill({ status: 503, body: 'busy' }) : r.fulfill({ json: TEAMS }) })
    await openCoach(page)
    await saveTeam(page)
    const sel = page.getByRole('region', { name: 'Mock alliance selection' })
    await sel.getByRole('button', { name: 'Load XTEST rankings' }).click()
    await expect(sel.getByRole('alert')).toHaveText('FTCScout didn’t send the rankings (error 503). Check the event code, or try again in a minute.')
    // The 2026-27 season is FTCScout's season 2026.
    expect(url).toBe(TEAMS_URL)
    await context.setOffline(true)
    await sel.getByRole('button', { name: 'Retry' }).click()
    await expect(sel.getByRole('alert')).toContainText('This device is offline, so the rankings can’t load.')
    await context.setOffline(false)
    fail = false
    await sel.getByRole('button', { name: 'Retry' }).click()
    await expect(sel).toContainText('XTEST: 12 ranked teams')
  })

  test('an event with no results yet says so', async ({ page }) => {
    await page.route(TEAMS_URL, (r) => r.fulfill({ json: [TEAMS[12]] }))
    await openCoach(page)
    await saveTeam(page)
    const sel = page.getByRole('region', { name: 'Mock alliance selection' })
    await sel.getByRole('button', { name: 'Load XTEST rankings' }).click()
    await expect(sel).toContainText('FTCScout has no rankings for XTEST yet.')
  })

  test('real matches: call each played match from the right side, see the working and the real score, and each call is recorded', async ({ page }) => {
    await page.route(TEAMS_URL, (r) => r.fulfill({ json: TEAMS }))
    await page.route(MATCHES_URL, (r) => r.fulfill({ json: MATCHES }))
    await openCoach(page)
    await saveTeam(page)
    const real = page.getByRole('region', { name: 'Real matches' })
    await real.getByRole('button', { name: 'Load XTEST matches' }).click()
    await expect(real).toContainText('Match 1 of 2.')
    for (let n = 0; n < 2; n++) {
      const id = Number(/(\d+)$/.exec((await real.getByRole('heading', { level: 3 }).textContent()) ?? '')![1])
      if (id === 1) {
        await expect(real).toContainText('Going in, Your alliance (Red) was:')
        await real.getByRole('button', { name: 'Favoured' }).click()
        await expect(real.locator('.verdict')).toHaveText('Right.')
        await expect(real).toContainText('Red: 50.0 + 80.0 = 130.0. Blue: 30.0 + 25.0 = 55.0.')
        await expect(real).toContainText('Red won by 60, as OPR said.')
      } else {
        expect(id).toBe(2)
        await expect(real).toContainText('Going in, Red was:')
        await real.getByRole('button', { name: 'Toss-up' }).click()
        await expect(real.locator('.verdict')).toHaveText('Not quite. OPR says favoured.')
        await expect(real).toContainText('A predicted margin of +20.0 for Red, more than 15: favoured.')
        await expect(real).toContainText('An upset: Red lost by 25.')
        await expect(real.getByRole('button', { name: 'Favoured' })).toBeDisabled()
      }
      if (n === 0) await scan(page, 'real matches, after a call')
      await expect(real.getByRole('button', { name: n === 0 ? 'Next match' : 'Finish' })).toBeFocused()
      await page.keyboard.press('Enter')
    }
    await expect(real.getByRole('heading', { level: 3 })).toHaveText('That’s all 2 matches')
    await expect(real).toContainText('1 of 2 called right.')
    const calls = await page.evaluate(() => new Promise<{ skill: string; ok: boolean; g: unknown }[]>((resolve) => {
      const open = indexedDB.open('brainsmithing')
      open.onsuccess = () => {
        const q = open.result.transaction('events').objectStore('events').getAll()
        q.onsuccess = () => { resolve((q.result as { k: string; skill: string; ok: boolean; g: unknown }[]).filter((e) => e.k === 'at' && e.skill === 'ftc.s4')); open.result.close() }
      }
    }))
    expect(calls.map((c) => [c.ok, c.g]).sort()).toEqual([[false, null], [true, null]])
  })

  test('team settings save as settings, read back after a reload, and refuse bad values', async ({ page }) => {
    await openCoach(page)
    await expect(page.getByLabel('Tip cycle, in seconds')).toHaveValue('20')
    await page.getByLabel('Team number').fill('900002')
    await page.getByLabel('Event code').fill('xtest')
    await page.getByLabel('Tip cycle, in seconds').fill('3')
    await page.getByLabel('Next event').fill('2030-01-31')
    await page.getByRole('button', { name: 'Save' }).click()
    await expect(page.getByLabel('Tip cycle, in seconds')).toHaveAttribute('aria-invalid', 'true')
    await expect(page.getByLabel('Tip cycle, in seconds')).toBeFocused()
    await expect(page.getByText('Use whole seconds from 6 to 60.')).toBeVisible()
    await page.getByLabel('Tip cycle, in seconds').fill('14')
    await page.getByRole('button', { name: 'Save' }).click()
    await expect(page.getByRole('status').filter({ hasText: 'Saved.' })).toBeVisible()
    await page.reload()
    await openParts(page)
    await expect(page.getByLabel('Team number')).toHaveValue('900002')
    await expect(page.getByLabel('Event code')).toHaveValue('XTEST')
    await expect(page.getByLabel('Tip cycle, in seconds')).toHaveValue('14')
    await expect(page.getByLabel('Next event')).toHaveValue('2030-01-31')
    await expect(page.getByRole('region', { name: 'Timed calls' })).toContainText('a 14-second tip cycle')
    // Each value is its own settings event, read back by key.
    const st = await page.evaluate(() => new Promise<Record<string, unknown>>((resolve) => {
      const open = indexedDB.open('brainsmithing')
      open.onsuccess = () => {
        const q = open.result.transaction('events').objectStore('events').getAll()
        q.onsuccess = () => {
          const out: Record<string, unknown> = {}
          for (const e of (q.result as { k: string; key: string; val: unknown; t: number }[]).sort((x, y) => x.t - y.t)) if (e.k === 'st' && e.key.startsWith('ftc.')) out[e.key] = e.val
          resolve(out)
          open.result.close()
        }
      }
    }))
    expect(st).toEqual({ 'ftc.team': '900002', 'ftc.event': 'XTEST', 'ftc.cycle': 14, 'ftc.next': '2030-01-31' })
    // A drill now runs at the saved cycle.
    await page.getByRole('button', { name: 'Start a match' }).click()
    await expect(page.locator('.drill')).toHaveAttribute('data-cycle', '14')
  })

  for (const scheme of ['light', 'dark'] as const) {
    test(`passes axe mid-drill, after it, and mid-selection (${scheme})`, async ({ browser }) => {
      test.setTimeout(60_000)
      const ctx = await browser.newContext({ colorScheme: scheme, viewport: { width: 390, height: 844 } })
      const page = await ctx.newPage()
      await page.route(TEAMS_URL, (r) => r.fulfill({ json: TEAMS }))
      await page.clock.install({ time: new Date('2030-01-08T16:00:00') })
      await openCoach(page)
      await page.getByRole('checkbox', { name: /Phones in airplane mode/ }).check()
      await saveTeam(page)
      await page.getByRole('button', { name: 'Load XTEST rankings' }).click()
      await page.getByRole('button', { name: 'Start the selection' }).click()
      await scan(page, 'coach, invited')
      await page.getByRole('button', { name: 'Decline' }).click()
      await page.getByRole('radio', { name: /^900007/ }).click()
      await scan(page, 'coach, inviting')
      const plan = await startDrill(page, 'Tap the call')
      const t0 = await page.evaluate(() => Date.now())
      await scanLive(page, 'drill, AUTO')
      // To 0.2 s into the first event, counted from the start, as the scan let time pass.
      await page.clock.runFor(t0 + plan.events[0].startMs + 200 - await page.evaluate(() => Date.now()))
      await expect(page.getByRole('group', { name: 'Calls' }).getByRole('button').first()).toBeEnabled()
      await page.keyboard.press('Shift') // key hints show
      await scanLive(page, 'drill, an event')
      await page.keyboard.press('Escape')
      await expect(page.getByRole('button', { name: 'Resume' }).first()).toBeVisible()
      await scanLive(page, 'drill, paused')
      await page.keyboard.press('Escape')
      await page.clock.runFor(MATCH_MS)
      await expect(page.getByRole('heading', { name: 'Match over' })).toBeVisible()
      await scanLive(page, 'drill, results')
      await ctx.close()
    })
  }

  test('evidence log: add with awards, refuse an empty entry, keep across a reload, delete with an undo, copy grouped by award', async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(navigator, 'clipboard', { value: { writeText: async (t: string) => { (window as unknown as { copied: string }).copied = t } } })
    })
    await page.clock.setFixedTime(new Date('2030-01-08T16:05:00'))
    await openCoach(page)
    const log = page.getByRole('region', { name: 'Evidence log' })
    await expect(log).toContainText('Nothing logged yet.')
    await expect(log.getByLabel('When')).toHaveValue('2030-01-08')
    await log.getByRole('button', { name: 'Add' }).click()
    await expect(log.getByLabel('What happened')).toBeFocused()
    await expect(log.getByLabel('What happened')).toHaveAttribute('aria-invalid', 'true')
    await expect(log.getByText('Write what happened.')).toBeVisible()
    await log.getByLabel('What happened').fill('Compared two intake rollers over 20 cycles each; the foam one jammed half as often.')
    await log.getByRole('checkbox', { name: 'Think' }).check()
    await log.getByRole('checkbox', { name: 'Design' }).check()
    await log.getByLabel('Where the proof is').fill('Notebook, Jan 8')
    await log.getByRole('button', { name: 'Add' }).click()
    await expect(log.getByRole('status')).toHaveText('Added.')
    await expect(log.getByLabel('What happened')).toHaveValue('')
    await expect(log.getByLabel('What happened')).toBeFocused()
    await log.getByLabel('When').fill('2030-01-06')
    await log.getByLabel('What happened').fill('Ran a robot demo at a library for 30 kids.')
    await log.getByRole('checkbox', { name: 'Reach' }).check()
    await log.getByRole('button', { name: 'Add' }).click()
    await expect(log).toContainText('2 entries. Nothing yet for Innovate, Control, Connect and Sustain.')
    await expect(log.locator('.evidence li').first()).toContainText('Jan 8, 2030, for Think and Design')
    await scan(page, 'evidence log')
    await page.reload()
    await openParts(page)
    await expect(log.locator('.evidence li')).toHaveCount(2)
    await log.getByRole('button', { name: /^Delete the entry from Jan 6, 2030/ }).click()
    await expect(log.locator('.evidence li')).toHaveCount(1)
    await expect(log.getByRole('status')).toHaveText('Entry deleted.')
    await log.getByRole('button', { name: 'Undo' }).click()
    await expect(log.locator('.evidence li')).toHaveCount(2)
    await log.getByRole('button', { name: 'Copy all' }).click()
    await expect(log.getByRole('status')).toHaveText('Copied, grouped by award.')
    expect(await page.evaluate(() => (window as unknown as { copied: string }).copied)).toBe([
      'Think\n- Jan 8, 2030: Compared two intake rollers over 20 cycles each; the foam one jammed half as often. (proof: Notebook, Jan 8)',
      'Design\n- Jan 8, 2030: Compared two intake rollers over 20 cycles each; the foam one jammed half as often. (proof: Notebook, Jan 8)',
      'Reach\n- Jan 6, 2030: Ran a robot demo at a library for 30 kids.',
    ].join('\n\n'))
  })

  test('presentation timer: says a minute left, 30 seconds and time, shows it over, and gives the run’s length', async ({ page }) => {
    await page.clock.install({ time: new Date('2030-01-08T16:05:00') })
    // No microphone here: a recorded run goes on without the recording, and says so.
    await page.addInitScript(() => { navigator.mediaDevices.getUserMedia = () => Promise.reject(new DOMException('no mic', 'NotFoundError')) })
    await openCoach(page)
    await page.clock.pauseAt(new Date('2030-01-08T16:06:00'))
    const pres = page.getByRole('region', { name: 'Presentation practice' })
    await expect(pres.locator('.pres-time')).toHaveText('0:00')
    await pres.getByRole('button', { name: 'Start', exact: true }).click()
    await expect(pres.getByRole('button', { name: 'Stop' })).toBeVisible()
    await expect(pres.getByRole('checkbox', { name: /^Record it/ })).toBeDisabled()
    await page.clock.runFor(240_500)
    await expect(pres.getByRole('status')).toHaveText('One minute left.')
    await expect(pres.locator('.pres-left')).toHaveText('1:00 left')
    await page.clock.runFor(30_000)
    await expect(pres.getByRole('status')).toHaveText('30 seconds left.')
    await page.clock.runFor(38_000)
    await expect(pres.getByRole('status')).toHaveText('That’s 5 minutes.')
    await expect(pres.locator('.pres-clock')).toHaveClass(/over/)
    await expect(pres.locator('.pres-left')).toHaveText('Over by 0:08')
    await pres.getByRole('button', { name: 'Stop' }).click()
    await expect(pres.getByRole('status')).toHaveText('5:08: 8 seconds over the 5 minutes.')
    await expect(pres.locator('.pres-left')).toHaveText('Last run')
    await pres.getByRole('checkbox', { name: /^Record it/ }).check()
    await pres.getByRole('button', { name: 'Start again' }).click()
    await expect(pres.getByRole('status')).toHaveText('No microphone, so this run isn’t recorded.')
    await page.clock.runFor(272_000)
    await pres.getByRole('button', { name: 'Stop' }).click()
    await expect(pres.getByRole('status')).toHaveText('4:32, inside the 5 minutes.')
    await expect(pres).toContainText('Runs this visit, latest first: 4:32, 5:08.')
    await expect(pres.locator('audio')).toHaveCount(0)
  })

  test('on a phone it’s a list of parts, each folded until it’s pressed, and open again after a drill', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto('/coach')
    const parts = page.locator('details.fold')
    await expect(parts).toHaveCount(10)
    await expect(page.locator('details.fold[open]')).toHaveCount(0)
    await expect(page.getByRole('heading', { name: 'Team', exact: true })).toBeInViewport()
    await page.getByRole('heading', { name: 'Evidence log' }).click()
    await expect(page.getByLabel('What happened')).toBeVisible()
    await expect(page.locator('details.fold[open]')).toHaveCount(1)
    expect(new URL(page.url()).hash).toBe('')
  })

  test('every target is at least 44 px, and nothing scrolls sideways at 320 px', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 })
    await page.route(TEAMS_URL, (r) => r.fulfill({ json: TEAMS }))
    await openCoach(page)
    await saveTeam(page)
    await page.getByRole('button', { name: 'Load XTEST rankings' }).click()
    await page.getByRole('button', { name: 'Start the selection' }).click()
    await page.getByRole('button', { name: 'Decline' }).click()
    await page.getByLabel('What happened').fill('A test entry, long enough to wrap at 320 px and show its Delete button.')
    await page.getByRole('checkbox', { name: 'Sustain' }).check()
    await page.getByRole('button', { name: 'Add' }).click()
    await expect(page.getByRole('button', { name: /^Delete the entry/ })).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
    const small = await page.evaluate(() => [...document.querySelectorAll('main button, main a[href], main label.check, main .award-tags label, main summary, main input, main textarea')]
      .map((el) => ({ el, r: el.getBoundingClientRect() }))
      .filter(({ el, r }) => r.width > 0 && !(el instanceof HTMLInputElement && el.type === 'checkbox') && (r.height < 44 || r.width < 44))
      .map(({ el, r }) => `${el.tagName} "${el.textContent?.trim().slice(0, 30)}" ${Math.round(r.width)}x${Math.round(r.height)}`))
    expect(small).toEqual([])
  })
})
