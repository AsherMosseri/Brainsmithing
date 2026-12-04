// Clock skew between this device and the server. Event order and review
// timing use the device's clock, so a clock more than 5 minutes off is
// flagged. Measured from the app host's HTTP Date header (no Firestore reads).

export const SKEW_LIMIT_MS = 5 * 60_000

/**
 * Server time minus device time, in ms (positive: the device is behind), from
 * a response's Date and Age headers and the request's send and receive times.
 * The Date header has 1-second resolution, so this is good to about a second.
 */
export function skewFrom(date: string | null, age: string | null, sentAt: number, receivedAt: number): number | null {
  if (!date) return null
  const d = Date.parse(date)
  if (Number.isNaN(d)) return null
  const server = d + 500 + (Number(age) || 0) * 1000
  return Math.round(server - (sentAt + receivedAt) / 2)
}

export const isSkewed = (ms: number | null) => ms !== null && Math.abs(ms) > SKEW_LIMIT_MS

export async function measureSkew(get: (url: string, init: RequestInit) => Promise<Response> = fetch, now: () => number = Date.now): Promise<number | null> {
  try {
    const sentAt = now()
    const res = await get('/', { method: 'HEAD', cache: 'no-store' })
    return skewFrom(res.headers.get('date'), res.headers.get('age'), sentAt, now())
  } catch {
    return null // offline: try again later
  }
}
