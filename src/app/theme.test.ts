import { describe, expect, it } from 'vitest'
import { applyTheme, themeFor } from './theme.ts'

describe('theme', () => {
  it('follows the setting, and light review is always dark', () => {
    expect(themeFor('auto', false)).toBeNull()
    expect(themeFor('light', false)).toBe('light')
    expect(themeFor('light', true)).toBe('dark')
    expect(themeFor('auto', true)).toBe('dark')
  })
  it('sets or clears the override and its cache, and survives blocked storage', () => {
    const root = { dataset: {} as Record<string, string> } as unknown as HTMLElement
    const saved = new Map<string, string>()
    const store = { setItem: (k: string, v: string) => { saved.set(k, v) }, removeItem: (k: string) => { saved.delete(k) } }
    applyTheme('dark', root, store)
    expect(root.dataset.theme).toBe('dark')
    expect(saved.get('theme')).toBe('dark')
    applyTheme(null, root, store)
    expect(root.dataset.theme).toBeUndefined()
    expect(saved.has('theme')).toBe(false)
    const blocked = { setItem: () => { throw new Error('blocked') }, removeItem: () => { throw new Error('blocked') } }
    applyTheme('light', root, blocked)
    expect(root.dataset.theme).toBe('light')
  })
})
