// English with Spanish in it: what's between backticks is Spanish, and marked so.

export const mixed = (s: string) => s.split('`').map((x, i) => (i % 2 ? <span key={i} lang="es" className="es-in">{x}</span> : x))
