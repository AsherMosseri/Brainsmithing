// The in-house icons: inline SVG on a 20px grid, stroke-drawn, colour from the text.

const S = { fill: 'none', stroke: 'currentColor', strokeWidth: 2.2, strokeLinecap: 'round', strokeLinejoin: 'round' } as const

export const Right = () => (
  <svg className="glyph" viewBox="0 0 20 20" aria-hidden="true"><path d="M4.5 10.5l3.5 3.5 7.5-8" {...S} /></svg>
)
export const Miss = () => (
  <svg className="glyph" viewBox="0 0 20 20" aria-hidden="true"><path d="M6 6l8 8M14 6l-8 8" {...S} /></svg>
)
export const Backspace = () => (
  <svg viewBox="0 0 26 26" aria-hidden="true">
    <path d="M9.5 6.5h11a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-11L3.5 13z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
    <path d="M12.5 10l6 6M18.5 10l-6 6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
  </svg>
)

/** The empty boxes the power, fraction and root keys make. */
export const PowerBox = () => (
  <svg viewBox="0 0 26 26" aria-hidden="true"><path d="M5 9.5h10v12H5zM17.5 4h5v6h-5z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round" /></svg>
)
export const FractionBox = () => (
  <svg viewBox="0 0 26 26" aria-hidden="true"><path d="M9 3.5h8v6.5H9zM4.5 13h17M9 16h8v6.5H9z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round" /></svg>
)
export const RootBox = () => (
  <svg viewBox="0 0 26 26" aria-hidden="true"><path d="M3 14.5l3-1.5 3.5 7.5L13 5h10M15 9.5h7v9h-7z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round" /></svg>
)
/** A log with a box for its base. */
export const LogBox = () => (
  <span className="log">log<svg viewBox="0 0 12 14" aria-hidden="true"><path d="M2 5h7v8H2z" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" /></svg></span>
)

/** The four ways a mark on a picture moves. */
export const Arrow = ({ turn }: { turn: number }) => (
  <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10h12M11 5l5 5-5 5" transform={`rotate(${turn} 10 10)`} {...S} strokeWidth={1.8} /></svg>
)

/** Field Notes' motif: a few survey contour lines in the corner of Today. Decorative only. */
export const Contours = () => (
  <svg className="contours" viewBox="0 0 220 160" aria-hidden="true">
    <g fill="none" stroke="currentColor" strokeWidth="1">
      <path d="M170 18c22 4 38 22 36 44s-20 40-46 44-52-6-60-26 4-46 26-56 26-10 44-6z" />
      <path d="M166 34c15 3 26 15 24 30s-14 27-31 29-35-4-40-17 3-30 17-37 18-7 30-5z" />
      <path d="M161 50c8 2 14 9 13 17s-8 14-17 15-18-2-21-9 2-16 9-20 9-4 16-3z" />
      <path d="M58 150c-10-18-4-38 14-50s46-14 64-2 22 34 10 50" />
      <path d="M80 152c-6-12-2-25 10-33s30-9 41-1 14 22 6 33" />
    </g>
  </svg>
)
