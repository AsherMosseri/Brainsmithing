/** Words with code in them, marked by backticks. */
export const coded = (s: string) => s.split('`').map((x, i) => (i % 2 ? <code key={i} className="pn-code">{x}</code> : x))
