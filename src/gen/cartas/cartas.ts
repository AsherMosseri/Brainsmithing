// What the rest of the app knows of the longer reads and the letters to answer
// without fetching them.

export const READ = 'cartas.lee.', WRITE = 'cartas.escribe.'
/** Whether a name in the log is one of these. */
export const isCarta = (id: string): boolean => id.startsWith('cartas.')

/** Raise a text's version when its questions change after it has shipped. Anything not listed is at 1. */
const VERSIONS: Readonly<Record<string, number>> = {}
/** Of a text, or of one of its questions, "cartas.lee.gato.q2". */
export const cartaVersion = (id: string): number => VERSIONS[id.replace(/\.q\d+$/, '')] ?? 1
