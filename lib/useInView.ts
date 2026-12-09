'use client'

import { useEffect, useRef, useState } from 'react'

/**
 * One IntersectionObserver per element, fired once, then disconnected.
 *
 * Deliberately not Framer Motion's whileInView: the site mounts dozens of
 * reveal targets per page and this keeps them as pure CSS transitions with
 * no per-element animation runtime. Motion is reserved for page transitions
 * and the cursor-following hover image, where a spring actually matters.
 */
export function useInView<T extends HTMLElement = HTMLDivElement>(
  threshold = 0.15,
) {
  const ref = useRef<T>(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    // No observer support, or the page's scripts arrived too late for
    // fades (the reveal safety net) — show immediately.
    if (
      typeof IntersectionObserver === 'undefined' ||
      document.documentElement.classList.contains('reveal-off')
    ) {
      setVisible(true)
      return
    }

    // Triggered by how far the element's TOP has come into the screen, not
    // by how much of the element is showing. A ratio threshold (15% of the
    // element) meant a tall block — a 4,888px banner strip — stayed blank
    // until 733px of it was on screen: a whole phone screen of white.
    // `threshold` is kept as "fraction of the screen", capped at 10%.
    const inset = Math.round(Math.min(threshold, 0.1) * 100)
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true)
          observer.disconnect()
        }
      },
      { threshold: 0, rootMargin: `0px 0px -${inset}% 0px` },
    )

    observer.observe(el)
    return () => observer.disconnect()
  }, [threshold])

  return { ref, visible }
}
