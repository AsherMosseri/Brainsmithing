// Vite plugin: writes /widget.json, the small public file a phone's widget reads,
// and /widget-trivia.json, its trivia (docs/widget.md), from the app's own content. What makes it is app code, with
// the app's kind of imports, so Vite loads it (runnerImport) apart from the app's
// own bundle, which stays as it is. A fault in the file fails the build.
// `vite dev` makes a fresh one each time it's asked for; `vite preview` serves
// the built one with the rest of dist.

import { join } from 'node:path'
import { runnerImport, type Plugin } from 'vite'

const FILE = 'widget.json', TRIVIA = 'widget-trivia.json'

const load = async (root: string) => (await runnerImport<{ widgetJson: (built: Date) => string; triviaJson: () => string }>(join(root, 'src/widget/index.ts'), { root, logLevel: 'error' })).module
const HERE = join(import.meta.dirname, '..')
export const makeFile = async (built: Date, root = HERE): Promise<string> => (await load(root)).widgetJson(built)
export const makeTriviaFile = async (root = HERE): Promise<string> => (await load(root)).triviaJson()

export const widget = (): Plugin => ({
  name: 'brainsmithing-widget',
  configureServer(server) {
    for (const [file, make] of [[FILE, () => makeFile(new Date())], [TRIVIA, () => makeTriviaFile()]] as const) {
      server.middlewares.use(`/${file}`, (_req, res, next) => {
        make().then((json) => { res.setHeader('Content-Type', 'application/json'); res.end(json) }, next)
      })
    }
  },
  async generateBundle() {
    this.emitFile({ type: 'asset', fileName: FILE, source: await makeFile(new Date()) })
    this.emitFile({ type: 'asset', fileName: TRIVIA, source: await makeTriviaFile() })
  },
})
