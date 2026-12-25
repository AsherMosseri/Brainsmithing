/** Wrong answers and their notes, without any that happens to be the right one, or a second note on the same number. */
export const apart = (right: number, slips: readonly (readonly [number, string])[]): (readonly [number, string])[] =>
  slips.filter(([x], i) => x !== right && slips.findIndex(([y]) => y === x) === i)
