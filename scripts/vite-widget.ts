// Vite plugin: writes /widget.json, the small public file a phone's widget reads
// (docs/widget.md), from the app's own content. What makes it is app code, with
// the app's kind of imports, so Vite loads it (runnerImport) apart from the app's
// own bundle, which stays as it is. A fault in the file fails the build.
// `vite dev` makes a fresh one each time it's asked for; `vite preview` serves
// the built one with the rest of dist.

import { join } from 'node:path'
import { runnerImport, type Plugin } from 'vite'

const FILE = 'widget.json'

export async function makeFile(built: Date, root = join(import.meta.dirname, '..')): Promise<string> {
  const { module } = await runnerImport<{ widgetJson: (built: Date) => string }>(join(root, 'src/widget/index.ts'), { root, logLevel: 'error' })
  return module.widgetJson(built)
}

export const widget = (): Plugin => ({
  name: 'brainsmithing-widget',
  configureServer(server) {
    server.middlewares.use(`/${FILE}`, (_req, res, next) => {
      makeFile(new Date()).then((json) => { res.setHeader('Content-Type', 'application/json'); res.end(json) }, next)
    })
  },
  async generateBundle() {
    this.emitFile({ type: 'asset', fileName: FILE, source: await makeFile(new Date()) })
  },
})
