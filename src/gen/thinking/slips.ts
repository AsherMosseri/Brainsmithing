/** Wrong answers and their notes, without any that happens to be the right one, or a second note on the same number. */
export const apart = (right: number, slips: readonly (readonly [number, string])[]): (readonly [number, string])[] =>
  slips.filter(([x], i) => x !== right && slips.findIndex(([y]) => y === x) === i)
/** So much of so much, as a whole percent, halves up. */
export const whole = (part: number, all: number): number => Math.round(part * 100 / all)
/** The same in words: "50%", or "about 46%" when it isn't exact. */
export const roughly = (part: number, all: number): string => `${part * 100 % all ? 'about ' : ''}${whole(part, all)}%`
