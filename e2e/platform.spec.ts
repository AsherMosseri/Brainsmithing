import { expect, test, type APIRequestContext } from '@playwright/test'
import { readFileSync } from 'node:fs'

// What the server hands out besides the app: the icons a Home Screen install
// and a browser tab use, the licence notices, and the security headers.
// These are plain HTTP checks, so they run once (Chromium's project).

test.skip(({ browserName }) => browserName !== 'chromium', 'HTTP checks: one browser is enough')

/** Width and height of a PNG, from its IHDR chunk. */
async function png(request: APIRequestContext, path: string) {
  const res = await request.get(path)
  expect(res.status(), path).toBe(200)
  const b = await res.body()
  expect(b.subarray(1, 4).toString(), `${path} is a PNG`).toBe('PNG')
  return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) }
}

test('the manifest and the page link real icons at the sizes they claim', async ({ request }) => {
  const manifest = await (await request.get('/manifest.webmanifest')).json() as { icons?: { src: string; sizes: string; purpose?: string }[] }
  const icons = manifest.icons ?? []
  expect(icons.map((i) => `${i.sizes} ${i.purpose ?? 'any'}`)).toEqual(['192x192 any', '512x512 any', '512x512 maskable'])
  for (const i of icons) {
    const { w, h } = await png(request, i.src)
    expect(`${w}x${h}`, i.src).toBe(i.sizes)
  }

  const html = await (await request.get('/')).text()
  const href = (rel: string) => new RegExp(`<link rel="${rel}" href="([^"]+)"`, 'g')
  const touch = [...html.matchAll(href('apple-touch-icon'))].map((m) => m[1])
  expect(touch).toEqual(['/apple-touch-icon.png'])
  expect(await png(request, touch[0])).toEqual({ w: 180, h: 180 })
  const tab = [...html.matchAll(href('icon'))].map((m) => m[1])
  expect(tab).toEqual(['/favicon.ico', '/favicon.svg'])

  const svg = await request.get('/favicon.svg')
  expect(svg.headers()['content-type']).toContain('image/svg+xml')
  expect(await svg.text()).not.toMatch(/gradient|filter|blur/i)
  // Browsers ask for /favicon.ico on their own: it must be an icon, not the app shell.
  const ico = await (await request.get('/favicon.ico')).body()
  expect([...ico.subarray(0, 4)], 'an ICO header').toEqual([0, 0, 1, 0])
})

test('licenses.txt carries the Apache-2.0 text for Firebase', async ({ request }) => {
  const txt = await (await request.get('/licenses.txt')).text()
  const firebase = txt.indexOf('\nfirebase ')
  expect(firebase).toBeGreaterThan(-1)
  const notice = txt.slice(firebase, txt.indexOf('='.repeat(72), txt.indexOf('='.repeat(72), firebase) + 72))
  expect(notice).toContain('TERMS AND CONDITIONS FOR USE, REPRODUCTION, AND DISTRIBUTION')
  expect(txt).not.toContain('No license file is shipped with this package.\n')
})

test('security headers: on the app, never on the proxied sign-in paths', async ({ request }) => {
  for (const path of ['/', '/stats', '/sw.js', '/manifest.webmanifest']) {
    const h = (await request.get(path)).headers()
    expect(h['x-content-type-options'], path).toBe('nosniff')
    expect(h['content-security-policy'], path).toBe("frame-ancestors 'self'")
    expect(h['permissions-policy'], path).toContain('microphone=(self)')
    expect(h['referrer-policy'], path).toBe('strict-origin-when-cross-origin')
  }
  // vercel.json: the rule must skip /__/ (Firebase's sign-in helper, which the app frames).
  const vercel = JSON.parse(readFileSync('vercel.json', 'utf8')) as { headers: { source: string; headers: { key: string }[] }[] }
  const rule = vercel.headers.find((r) => r.headers.some((x) => x.key === 'Content-Security-Policy'))!
  const matches = (path: string) => new RegExp(`^${rule.source}$`).test(path)
  expect(['/', '/stats', '/sw.js', '/assets/x.js', '/diag', '/bank/a.json'].every(matches)).toBe(true)
  expect(['/__/auth/iframe', '/__/auth/handler', '/__/firebase/init.json'].some(matches)).toBe(false)
})
