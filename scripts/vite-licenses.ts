// Vite plugin: writes licenses.txt with the notice of every npm package that
// ends up in the built app, read from the bundle's own module list. Bundling
// strips these notices from the shipped JS, and MIT, BSD and the like require
// them; the About screen links to this file. The service worker is built
// separately, so its packages (Workbox) are listed by name in `extra`.
// A package that ships no licence file (Firebase's) gets the standard text of
// the licence it names, from scripts/licenses/<SPDX id>.txt. One with neither
// fails the build, unless it's listed in `allowMissing`. Data made from a package
// that isn't installed here (the maps and flags) is named in `data`, with the file its notice is in.

import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import type { Plugin } from 'vite'

const LICENSE_FILE = /^(licen[sc]e|copying|notice)(\.(md|txt))?$/i
const STORED = join(import.meta.dirname, 'licenses')

/** "/x/node_modules/@scope/pkg/dist/a.js" -> the package's root folder, innermost node_modules. */
export function packageRoot(id: string): string | null {
  const clean = id.replace(/^\0/, '').split('?')[0]
  const i = clean.lastIndexOf('/node_modules/')
  if (i === -1) return null
  const rest = clean.slice(i + '/node_modules/'.length).split('/')
  const name = rest[0].startsWith('@') ? `${rest[0]}/${rest[1]}` : rest[0]
  return join(clean.slice(0, i), 'node_modules', name)
}

export interface Pkg { name: string; version: string; license: string; text: string }

export function readPkg(root: string): Pkg | null {
  const pj = join(root, 'package.json')
  if (!existsSync(pj)) return null
  const p = JSON.parse(readFileSync(pj, 'utf8')) as { name: string; version: string; license?: string | { type: string } }
  const file = readdirSync(root).find((f) => LICENSE_FILE.test(f))
  const license = typeof p.license === 'string' ? p.license : p.license?.type ?? 'UNKNOWN'
  return { name: p.name, version: p.version, license, text: file ? readFileSync(join(root, file), 'utf8').trim() : '' }
}

/** The standard text of an SPDX licence id, when scripts/licenses has it. */
export function storedText(license: string, dir = STORED): string | null {
  if (!/^[A-Za-z0-9.+-]+$/.test(license)) return null
  const f = join(dir, `${license}.txt`)
  return existsSync(f) ? readFileSync(f, 'utf8').trim() : null
}

/** What data in the repo was made from: a package read once by a script, so no bundle knows of it. */
export interface DataSource { name: string; version: string; license: string; notice: string }
export const dataPkg = ({ notice, ...x }: DataSource): Pkg => ({ ...x, text: readFileSync(notice, 'utf8').trim() })

/** licenses.txt's body, and the packages left with no licence text at all. */
export function notices(pkgs: readonly Pkg[], opts: { allowMissing?: readonly string[]; stored?: (license: string) => string | null } = {}) {
  const stored = opts.stored ?? storedText
  const byName = new Map(pkgs.map((p) => [`${p.name}@${p.version}`, p]))
  const list = [...byName.values()].sort((a, b) => a.name.localeCompare(b.name))
  const missing: string[] = []
  // Packages with the same notice text (Firebase's many parts, Workbox's) share one copy.
  const groups = new Map<string, Pkg[]>()
  for (const p of list) {
    let text = p.text
    if (!text) {
      const std = stored(p.license)
      if (std) text = `No license file is shipped with this package. This is the standard text of the license it names (${p.license}).\n\n${std}`
      else {
        if (!opts.allowMissing?.includes(p.name)) missing.push(p.name)
        text = `License: ${p.license}. No license file is shipped with this package.`
      }
    }
    groups.set(text, [...(groups.get(text) ?? []), p])
  }
  const rule = '='.repeat(72)
  const body = [
    'Brainsmithing includes these open-source packages, or data made from them. Their notices follow.',
    '',
    ...[...groups].map(([text, ps]) => `${rule}\n${ps.map((p) => `${p.name} ${p.version} (${p.license})`).join('\n')}\n${rule}\n${text}\n`),
  ].join('\n')
  return { body, missing }
}

export function licenses(opts: { extra?: string[]; data?: readonly DataSource[]; file?: string; allowMissing?: string[] } = {}): Plugin {
  return {
    name: 'brainsmithing-licenses',
    apply: 'build',
    generateBundle() {
      const roots = new Set<string>()
      for (const id of this.getModuleIds()) { const r = packageRoot(id); if (r) roots.add(r) }
      for (const name of opts.extra ?? []) roots.add(join(process.cwd(), 'node_modules', name))
      const pkgs = [...roots].map(readPkg).filter((p): p is Pkg => p !== null)
      const { body, missing } = notices([...pkgs, ...(opts.data ?? []).map(dataPkg)], opts)
      if (missing.length) {
        this.error(`No license text for ${missing.join(', ')}. Add the standard text as scripts/licenses/<SPDX id>.txt, `
          + 'or list the package in allowMissing (vite.config.ts) once its terms are checked.')
      }
      this.emitFile({ type: 'asset', fileName: opts.file ?? 'licenses.txt', source: body })
    },
  }
}

