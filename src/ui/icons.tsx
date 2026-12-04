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
