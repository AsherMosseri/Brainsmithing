// Small helps for the makers of Everyday skills.

/** Minutes after midnight, as a clock says it: 1035 is "5:15 PM". */
export function clock(min: number): string {
  const m = ((min % 1440) + 1440) % 1440, h = Math.floor(m / 60)
  return `${h % 12 || 12}:${String(m % 60).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`
}
/** "35 minutes", "1 hour", "1 hour 20 minutes". */
export function spell(min: number): string {
  const h = Math.floor(min / 60), m = min % 60
  return [h ? `${h} hour${h > 1 ? 's' : ''}` : '', m ? `${m} minutes` : ''].filter(Boolean).join(' ')
}
/** As many decimals as the number has, two at most. */
export const placesOf = (n: number): number => (Number.isInteger(n) ? 0 : Number.isInteger(Math.round(n * 1000) / 100) ? 1 : 2)
