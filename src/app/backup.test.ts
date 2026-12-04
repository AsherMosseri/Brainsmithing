import { describe, expect, it } from 'vitest'
import { backupName, needsBackupNudge, saveRoute } from './backup.ts'

const DAY = 86_400_000

describe('backups', () => {
  it('names the file by local date', () => {
    expect(backupName(new Date(2026, 11, 4, 23, 30))).toBe('brainsmithing-backup-2026-12-04.json.gz')
  })
  it('nudges after 14 days without a backup, counting from the first answer', () => {
    const t0 = new Date(2026, 11, 1).getTime()
    expect(needsBackupNudge(null, null, t0 + 30 * DAY)).toBe(false)
    expect(needsBackupNudge(null, t0, t0 + 13 * DAY)).toBe(false)
    expect(needsBackupNudge(null, t0, t0 + 14 * DAY)).toBe(true)
    expect(needsBackupNudge(t0 + 10 * DAY, t0, t0 + 20 * DAY)).toBe(false)
  })
  it('uses the share sheet only on touch devices that can share files', () => {
    expect(saveRoute({ canShareFiles: true, coarsePointer: true })).toBe('share')
    expect(saveRoute({ canShareFiles: true, coarsePointer: false })).toBe('download')
    expect(saveRoute({ canShareFiles: false, coarsePointer: true })).toBe('download')
  })
})
