// Vite plugin: writes licenses.txt with the notice of every npm package that
// ends up in the built app, read from the bundle's own module list. Bundling
// strips these notices from the shipped JS, and MIT, BSD and the like require
// them; the About screen links to this file. The service worker is built
// separately, so its packages (Workbox) are listed by name in `extra`.

import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import type { Plugin } from 'vite'

const LICENSE_FILE = /^(licen[sc]e|copying|notice)(\.(md|txt))?$/i

/** "/x/node_modules/@scope/pkg/dist/a.js" -> the package's root folder, innermost node_modules. */
export function packageRoot(id: string): string | null {
  const clean = id.replace(/^\0/, '').split('?')[0]
  const i = clean.lastIndexOf('/node_modules/')
  if (i === -1) return null
  const rest = clean.slice(i + '/node_modules/'.length).split('/')
  const name = rest[0].startsWith('@') ? `${rest[0]}/${rest[1]}` : rest[0]
  return join(clean.slice(0, i), 'node_modules', name)
}

interface Pkg { name: string; version: string; license: string; text: string }

function readPkg(root: string): Pkg | null {
  const pj = join(root, 'package.json')
  if (!existsSync(pj)) return null
  const p = JSON.parse(readFileSync(pj, 'utf8')) as { name: string; version: string; license?: string | { type: string } }
  const file = readdirSync(root).find((f) => LICENSE_FILE.test(f))
  const license = typeof p.license === 'string' ? p.license : p.license?.type ?? 'UNKNOWN'
  return { name: p.name, version: p.version, license, text: file ? readFileSync(join(root, file), 'utf8').trim() : '' }
}

export function licenses(opts: { extra?: string[]; file?: string } = {}): Plugin {
  return {
    name: 'brainsmithing-licenses',
    apply: 'build',
    generateBundle() {
      const roots = new Set<string>()
      for (const id of this.getModuleIds()) { const r = packageRoot(id); if (r) roots.add(r) }
      for (const name of opts.extra ?? []) roots.add(join(process.cwd(), 'node_modules', name))
      const pkgs = [...roots].map(readPkg).filter((p): p is Pkg => p !== null)
      const byName = new Map(pkgs.map((p) => [`${p.name}@${p.version}`, p]))
      const list = [...byName.values()].sort((a, b) => a.name.localeCompare(b.name))
      const missing = list.filter((p) => !p.text)
      if (missing.length) this.warn(`no license file in: ${missing.map((p) => p.name).join(', ')}`)
      // Packages with the same notice text (Firebase's many parts, Workbox's) share one copy.
      const groups = new Map<string, Pkg[]>()
      for (const p of list) {
        const text = p.text || `License: ${p.license}. No license file is shipped with this package.`
        groups.set(text, [...(groups.get(text) ?? []), p])
      }
      const rule = '='.repeat(72)
      const body = [
        'Brainsmithing includes these open-source packages. Their notices follow.',
        '',
        ...[...groups].map(([text, ps]) => `${rule}\n${ps.map((p) => `${p.name} ${p.version} (${p.license})`).join('\n')}\n${rule}\n${text}\n`),
      ].join('\n')
      this.emitFile({ type: 'asset', fileName: opts.file ?? 'licenses.txt', source: body })
    },
  }
}

