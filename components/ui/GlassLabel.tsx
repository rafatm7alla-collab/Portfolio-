import type { ReactNode } from 'react'

/**
 * GLASS BUTTON — the inside of every call-to-action on the site.
 * The host <a>/<button> carries the class `glass-btn` and contains this.
 *
 *   rest    a black rounded pill, white text
 *   hover   black glass, one reflection sweeps across
 *   click   white glass, black text, then the page changes (GlassPress.tsx)
 *
 * Styles: globals.css, "GLASS BUTTON". Mirrors in Arabic.
 */
export function GlassLabel({ children }: { children: ReactNode }) {
  return (
    <>
      <span className="glass-btn__sheen" aria-hidden="true" />
      <span className="glass-btn__label">{children}</span>
    </>
  )
}
