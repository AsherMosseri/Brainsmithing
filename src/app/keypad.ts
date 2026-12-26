// The number keypad's input rules, apart from how it looks. The typed answer
// is kept as raw text (an optional leading "−", digits, at most one "." or, for
// a fraction, one "/"; a mixed number has one space before its fraction; a
// length of time is hours, a ":" and two digits of minutes) and
// shown with thousands commas. Answers go to the checker as typed; parseTyped,
// parseFraction and parseMixed read the real minus sign.

export type Key = '0' | '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '.' | '/' | ' ' | ':' | '−' | 'del' | 'clear'

export const MAX_DIGITS = 9
/** Four, for repeating decimals (4/11 is 0.3636...). */
export const MAX_PLACES = 4
const MINUS = '−'

export function press(raw: string, key: Key): string {
  const neg = raw.startsWith(MINUS)
  const body = neg ? raw.slice(1) : raw
  const sign = neg ? MINUS : ''
  switch (key) {
    case 'clear': return ''
    case 'del': return raw.slice(0, -1)
    case MINUS: return neg ? body : MINUS + body
    // A fraction's bar needs a whole top first, and there's only one.
    case '/': return /^(\d+ )?\d+$/.test(body) && body !== '0' ? raw + key : raw
    // The gap in a mixed number: after its whole number, once.
    case ' ': return /^\d+$/.test(body) && body !== '0' ? raw + key : raw
    case '.': return /[./ :]/.test(body) ? raw : sign + (body === '' ? '0.' : body + '.')
    // The colon in a length of time, after its hours.
    case ':': return /^\d{1,3}$/.test(body) && !neg ? raw + key : raw
    default: {
      if (body.includes(':')) return /:\d\d$/.test(body) ? raw : raw + key
      const digits = body.replace(/[./ ]/g, '').length
      const places = body.includes('.') ? body.length - body.indexOf('.') - 1 : 0
      if (digits >= MAX_DIGITS || places >= MAX_PLACES) return raw
      if (body === '0') return sign + key // no leading zeros
      if (key === '0' && /[/ ]$/.test(body)) return raw // nor a zero to open the bottom, or a mixed number's top
      return raw + key
    }
  }
}

/** Whether what's typed is a whole answer: not just a sign, nor cut off before the end ("3/", "2 3" on a mixed number). */
export const complete = (raw: string): boolean => raw !== '' && raw !== MINUS && !/[./ ]$/.test(raw) && !(raw.includes(' ') && !raw.includes('/')) && !/:\d?$/.test(raw)

/** "−1234.5" -> "−1,234.5", "1234/5" -> "1,234/5", "2 3/4" with a space that never breaks; a trailing "." stays while typing. */
export function display(raw: string): string {
  const neg = raw.startsWith(MINUS)
  const body = neg ? raw.slice(1) : raw
  if (body.includes(' ')) return (neg ? MINUS : '') + body.split(' ').map((x) => display(x)).join('\u00a0')
  if (body.includes('/')) return (neg ? MINUS : '') + body.split('/').map((x) => display(x)).join('/')
  const dot = body.indexOf('.')
  const whole = dot === -1 ? body : body.slice(0, dot)
  const rest = dot === -1 ? '' : body.slice(dot)
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ',')
  return (neg ? MINUS : '') + grouped + rest
}

/**
 * A hardware key to a keypad key, or null. Enter, Escape and H are handled by
 * the screen. A typed comma is a thousands separator, as in the prompts, so it's
 * ignored (display() groups digits anyway); only a numeric keypad's decimal key,
 * which types "," on some layouts, is a point.
 */
export function fromKeyboard(key: string, code?: string): Key | null {
  if (/^[0-9]$/.test(key)) return key as Key
  if (key === '.' || (key === ',' && code === 'NumpadDecimal')) return '.'
  if (key === '/' || key === '÷') return '/'
  if (key === ' ') return ' '
  if (key === ':' || key === ';') return ':'
  if (key === '-' || key === MINUS || key === '–') return MINUS
  if (key === 'Backspace') return 'del'
  if (key === 'Delete') return 'clear'
  return null
}
