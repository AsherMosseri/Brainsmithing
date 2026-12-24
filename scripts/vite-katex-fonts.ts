// Vite plugin: KaTeX's stylesheet names 20 fonts in three formats each. The
// app's math needs six of them, and every browser it supports reads woff2, so
// the rest are dropped before Vite turns them into files (each would be built,
// and each woff2 kept for offline use).

import type { Plugin } from 'vite'

/** Upright letters and digits, italic letters, and the bigger brackets and roots. */
export const KATEX_FONTS = ['Main-Regular', 'Math-Italic', 'Size1-Regular', 'Size2-Regular', 'Size3-Regular', 'Size4-Regular'] as const

export const trimFonts = (css: string): string =>
  css.replace(/@font-face\s*\{[^}]*\}/g, (face) => {
    const file = /KaTeX_([\w-]+)\.woff2/.exec(face)?.[1]
    return (KATEX_FONTS as readonly string[]).includes(file ?? '') ? face.replace(/,\s*url\([^)]*\)\s*format\(["'](?:woff|truetype)["']\)/g, '') : ''
  })

export const katexFonts = (): Plugin => ({
  name: 'brainsmithing-katex-fonts',
  enforce: 'pre',
  transform(code, id) { return /katex(\.min)?\.css$/.test(id.split('?')[0]) ? { code: trimFonts(code), map: null } : null },
})
