'use client'

import { useEffect, type RefObject } from 'react'
import { gsap } from '@/lib/gsap'

type Options = {
  delay?: number
  y?: number
  duration?: number
}

/**
 * Fade + rise as a block scrolls into view, once.
 *
 * Two rules so a page can never look empty:
 * - Never hide what the visitor can already see. A block that is on (or
 *   above) the screen when the scripts start stays exactly as it is; only
 *   blocks still below the fold are hidden, to be revealed on arrival.
 * - The trigger is the browser's own IntersectionObserver, not a measured
 *   scroll position. Measured positions go stale as images above load and
 *   the page grows, which left blocks hidden until a scroll back up.
 * And if the scripts came too late (the reveal safety net, `reveal-off`),
 * nothing is hidden at all.
 */
export function useScrollReveal(
  ref: RefObject<HTMLElement | null>,
  { delay = 0, y = 24, duration = 640 }: Options = {},
) {
  useEffect(() => {
    const el = ref.current
    if (!el) return

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    if (document.documentElement.classList.contains('reveal-off')) return
    if (typeof IntersectionObserver === 'undefined') return
    if (el.getBoundingClientRect().top < window.innerHeight) return

    const isTouch = window.matchMedia('(pointer: coarse)').matches
    gsap.set(el, { opacity: 0, y: isTouch ? 0 : y })

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        observer.disconnect()
        gsap.to(el, {
          opacity: 1,
          y: 0,
          duration: Math.min(duration, 800) / 1000,
          delay: delay / 1000,
          ease: 'power3.out',
          clearProps: 'transform',
        })
      },
      // top edge ~10% into the screen (by screen, never by block height)
      { rootMargin: '0px 0px -10% 0px', threshold: 0 },
    )
    observer.observe(el)

    return () => {
      observer.disconnect()
      gsap.killTweensOf(el)
      gsap.set(el, { clearProps: 'opacity,transform' })
    }
  }, [ref, delay, y, duration])
}
