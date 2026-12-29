import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { expect, it } from 'vitest'
import { makeFile, makeTriviaFile } from './vite-widget.ts'

it('makes the file as the build does, from the app’s own modules', async () => {
  const w = JSON.parse(await makeFile(new Date('2026-12-25T12:00:00Z'))) as { v: number; days: { date: string }[]; subjects: unknown[] }
  expect(w.v).toBe(1)
  expect(w.days[1].date).toBe('2026-12-25')
  expect(w.subjects.length).toBeGreaterThan(10)
  expect((JSON.parse(await makeTriviaFile()) as { questions: unknown[] }).questions.length).toBeGreaterThanOrEqual(400)
})

it('fails when what makes it does, so the build stops', async () => {
  const root = mkdtempSync(join(tmpdir(), 'widget-'))
  try {
    mkdirSync(join(root, 'src/widget'), { recursive: true })
    writeFileSync(join(root, 'src/widget/index.ts'), 'export const widgetJson = (): string => { throw new Error(\'widget.json: no words\') }\n')
    await expect(makeFile(new Date(), root)).rejects.toThrow('widget.json: no words')
  } finally { rmSync(root, { recursive: true }) }
})
