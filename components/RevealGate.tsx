'use client'

import { useEffect } from 'react'

/**
 * The other half of the reveal safety net (boot script in app/layout.tsx).
 * Marks <html> as `reveal-ready` the moment the page's scripts are running,
 * which tells the boot script's 1.5s timer that scroll fades can stay on.
 * If the timer got there first (`reveal-off`), fades stay off this visit.
 */
export function RevealGate() {
  useEffect(() => {
    const h = document.documentElement
    if (!h.classList.contains('reveal-off')) h.classList.add('reveal-ready')
  }, [])
  return null
}
