'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'

/**
 * The click beat of the glass button (see GlassLabel.tsx).
 *
 * On click the button gets `.is-pressed`: white glass, black text. For a
 * link to another page on this site, the page change waits a beat
 * (~180ms) so the flash is seen; everything else (buttons, downloads,
 * in-page jumps, new-tab clicks) proceeds untouched.
 *
 * One document listener, rendered once in the root layout.
 */
const FLASH_MS = 180

export function GlassPress() {
  const router = useRouter()

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0) return
      const el = (e.target as Element | null)?.closest<HTMLElement>('.glass-btn')
      if (!el || (el as HTMLButtonElement).disabled) return

      el.classList.add('is-pressed')
      window.setTimeout(() => el.classList.remove('is-pressed'), 700)

      if (!(el instanceof HTMLAnchorElement)) return
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      if (el.hasAttribute('download') || (el.target && el.target !== '_self')) return
      const url = new URL(el.href, window.location.href)
      if (url.origin !== window.location.origin) return
      if (url.pathname === window.location.pathname && url.hash) return

      // hold the link (next/link skips a prevented click), then go
      e.preventDefault()
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      window.setTimeout(() => router.push(url.pathname + url.search + url.hash), reduce ? 0 : FLASH_MS)
    }
    document.addEventListener('click', onClick, true)
    return () => document.removeEventListener('click', onClick, true)
  }, [router])

  return null
}
