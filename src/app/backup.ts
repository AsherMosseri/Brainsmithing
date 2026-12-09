// Saving a backup file. Plain downloads fail inside iOS Home Screen apps, so
// on a phone or tablet the file goes to the share sheet (then Save to Files);
// the Mac gets a normal download. Spark has no server backups, so the app
// nudges after 14 days without one.

export const BACKUP_NUDGE_DAYS = 14
const DAY = 86_400_000

/** "brainsmithing-backup-2026-12-04.json.gz" (local date). */
export function backupName(now: Date): string {
  const p = (n: number) => String(n).padStart(2, '0')
  return `brainsmithing-backup-${now.getFullYear()}-${p(now.getMonth() + 1)}-${p(now.getDate())}.json.gz`
}

/** Nudge once there is something to lose and the last backup (or the first answer) is 14+ days old. */
export function needsBackupNudge(lastBackup: number | null, firstEventT: number | null, now: number): boolean {
  if (firstEventT === null) return false
  return now - (lastBackup ?? firstEventT) >= BACKUP_NUDGE_DAYS * DAY
}

export type SaveRoute = 'share' | 'download'

/** Share sheet on touch devices that can share files; a download everywhere else. */
export function saveRoute(env: { canShareFiles: boolean; coarsePointer: boolean }): SaveRoute {
  return env.canShareFiles && env.coarsePointer ? 'share' : 'download'
}

/** failed: nothing was saved (the share sheet refused, inside the Home Screen app, where a download would save nothing either). */
export type SaveResult = 'shared' | 'downloaded' | 'cancelled' | 'failed'

/** Only these mean a file was saved, so only these clear the 14-day nudge. */
export const saved = (r: SaveResult) => r === 'shared' || r === 'downloaded'

export async function saveBackup(blob: Blob, now: Date): Promise<SaveResult> {
  const name = backupName(now)
  const file = new File([blob], name, { type: 'application/gzip' })
  const route = saveRoute({
    canShareFiles: typeof navigator.canShare === 'function' && navigator.canShare({ files: [file] }),
    coarsePointer: matchMedia('(pointer: coarse)').matches,
  })
  if (route === 'share') {
    try {
      await navigator.share({ files: [file], title: 'Brainsmithing backup' })
      return 'shared'
    } catch (e) {
      if (e instanceof DOMException && e.name === 'AbortError') return 'cancelled'
      // Anything else (no user gesture, a share target error). Inside an iOS Home
      // Screen app a download saves nothing, so say it failed; elsewhere, download.
      const standalone = matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true
      if (standalone) return 'failed'
    }
  }
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = name
  document.body.append(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 30_000)
  return 'downloaded'
}
