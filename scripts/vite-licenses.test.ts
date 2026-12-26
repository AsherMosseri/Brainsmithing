import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { dataPkg, notices, packageRoot, readPkg, storedText, type Pkg } from './vite-licenses.ts'

const pkg = (name: string, license: string, text = ''): Pkg => ({ name, version: '1.0.0', license, text })
const APACHE = 'TERMS AND CONDITIONS FOR USE, REPRODUCTION, AND DISTRIBUTION'

describe('licenses.txt', () => {
  it('finds the package root of a bundled module', () => {
    expect(packageRoot('/x/node_modules/@firebase/auth/dist/esm/index.js')).toBe('/x/node_modules/@firebase/auth')
    expect(packageRoot('\0/x/node_modules/a/node_modules/b/c.js?v=1')).toBe('/x/node_modules/a/node_modules/b')
    expect(packageRoot('/x/src/main.tsx')).toBeNull()
  })

  it('gives Firebase, which ships no licence file, the full Apache-2.0 text', () => {
    const firebase = readPkg(join(process.cwd(), 'node_modules', 'firebase'))!
    expect(firebase.license).toBe('Apache-2.0')
    expect(firebase.text).toBe('') // the reason this exists: no LICENSE in the package
    const { body, missing } = notices([firebase])
    expect(missing).toEqual([])
    expect(body).toContain(`firebase ${firebase.version} (Apache-2.0)`)
    expect(body).toContain(APACHE)
    expect(body).toContain('standard text of the license it names (Apache-2.0)')
  })

  it('keeps a package’s own notice and shares one copy between packages with the same text', () => {
    const { body, missing } = notices([pkg('a', 'MIT', 'MIT notice for a'), pkg('b', 'Apache-2.0'), pkg('c', 'Apache-2.0')])
    expect(missing).toEqual([])
    expect(body).toContain('MIT notice for a')
    expect(body.split(APACHE)).toHaveLength(2)
  })

  it('has the notices the maps and flags were made under', () => {
    const data = [['world-atlas', '2.0.2', 'ISC', '2013-2019 Michael Bostock'], ['us-atlas', '3.0.1', 'ISC', '2013-2019 Michael Bostock'], ['flag-icons', '7.10.0', 'MIT', '2013 Panayiotis Lipiridis']] as const
    const { body, missing } = notices(data.map(([name, version, license]) => dataPkg({ name, version, license, notice: join(process.cwd(), `data/maps/licenses/${name}.txt`) })))
    expect(missing).toEqual([])
    for (const [name, version, license, who] of data) { expect(body).toContain(`${name} ${version} (${license})`); expect(body).toContain(who) }
    // The two atlases' notice is the same, so it's there once.
    expect(body.match(/Permission to use, copy, modify, and\/or distribute/g)).toHaveLength(1)
  })

  it('reports a package with no text anywhere, unless it is allowed', () => {
    expect(storedText('Some-Unknown-1.0')).toBeNull()
    expect(storedText('../../etc/passwd')).toBeNull()
    expect(notices([pkg('odd', 'Some-Unknown-1.0')]).missing).toEqual(['odd'])
    expect(notices([pkg('odd', 'Some-Unknown-1.0')], { allowMissing: ['odd'] }).missing).toEqual([])
  })
})
