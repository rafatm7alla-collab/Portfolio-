'use client'

import { useEffect, useRef } from 'react'

/**
 * A short muted loop that reads as part of the board, not as a player: no
 * controls, never stops.
 *
 * The motion is the point (2026-12-18: "keep it in loop, never stop"), so
 * everything that could hold it on a still is covered:
 * - starts from the HTML itself (autoplay + muted), before any script runs;
 * - plays even with "Reduce motion" on: the loop is the work, not interface
 *   decoration, like every other project video on the site;
 * - never paused when scrolled away;
 * - if the browser refuses to start it on its own (iPhone Low Power Mode,
 *   strict autoplay settings), it starts on the first tap, click or scroll;
 * - if anything pauses or ends it, it starts again.
 * The poster is a finished frame, so a slow phone never sees a blank box.
 */
export function LoopVideo({
  src,
  poster,
  label,
  className,
}: {
  src: string
  poster: string
  label: string
  className?: string
}) {
  const ref = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    const v = ref.current
    if (!v) return
    // React does not write `muted` into the HTML; browsers only allow
    // autoplay for a video that is muted, so make sure of it here too.
    v.muted = true
    v.defaultMuted = true
    v.setAttribute('muted', '')

    const play = () => {
      if (v.paused) v.play().catch(() => {})
    }
    const restart = () => {
      v.currentTime = 0
      play()
    }
    const onVisible = () => {
      if (document.visibilityState === 'visible') play()
    }

    play()
    v.addEventListener('pause', play)
    v.addEventListener('ended', restart)
    v.addEventListener('canplay', play)
    document.addEventListener('visibilitychange', onVisible)
    const once = { once: true, passive: true } as const
    window.addEventListener('pointerdown', play, once)
    window.addEventListener('touchstart', play, once)
    window.addEventListener('scroll', play, once)

    return () => {
      v.removeEventListener('pause', play)
      v.removeEventListener('ended', restart)
      v.removeEventListener('canplay', play)
      document.removeEventListener('visibilitychange', onVisible)
      window.removeEventListener('pointerdown', play)
      window.removeEventListener('touchstart', play)
      window.removeEventListener('scroll', play)
    }
  }, [])

  return (
    <video
      ref={ref}
      className={className}
      src={src}
      poster={poster}
      autoPlay
      muted
      loop
      playsInline
      preload="auto"
      aria-label={label}
    />
  )
}
