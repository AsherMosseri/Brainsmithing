// Clock skew between this device and the server. Event order and review
// timing use the device's clock, so a clock more than 5 minutes off is
// flagged. Measured from the app host's HTTP Date header (no Firestore reads).

export const SKEW_LIMIT_MS = 5 * 60_000

/**
 * Server time minus device time, in ms (positive: the device is behind), from
 * a response's Date header and the request's send and receive times. The Date
 * header has 1-second resolution, so this is good to about a second. The Age
 * header doesn't count: Vercel stamps Date when it answers, cached copy or
 * not, and Age is only how long that copy has been cached. Adding it told
 * every device its clock was off by however long ago the last deploy was.
 */
export function skewFrom(date: string | null, sentAt: number, receivedAt: number): number | null {
  if (!date) return null
  const d = Date.parse(date)
  if (Number.isNaN(d)) return null
  return Math.round(d + 500 - (sentAt + receivedAt) / 2)
}

export const isSkewed = (ms: number | null) => ms !== null && Math.abs(ms) > SKEW_LIMIT_MS

export async function measureSkew(get: (url: string, init: RequestInit) => Promise<Response> = fetch, now: () => number = Date.now): Promise<number | null> {
  try {
    const sentAt = now()
    const res = await get('/', { method: 'HEAD', cache: 'no-store' })
    return skewFrom(res.headers.get('date'), sentAt, now())
  } catch {
    return null // offline: try again later
  }
}
