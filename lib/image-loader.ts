/**
 * next/image loader: serves the sizes scripts/make-images.mjs made at build
 * time (public/_img) instead of Vercel's paid image service, which stopped
 * answering on 2026-12-12 ("402 Payment required") and left pages empty.
 *
 * WIDTHS must match scripts/make-images.mjs. The browser asks for a width;
 * it gets the nearest made size at or above it.
 */
const WIDTHS = [640, 1080, 1600, 2400]

export default function imageLoader({ src, width }: { src: string; width: number; quality?: number }) {
  if (!src.startsWith('/') || src.startsWith('/_img/') || !/\.(jpe?g|png|webp|avif)$/i.test(src)) return src
  const w = WIDTHS.find((x) => x >= width) ?? WIDTHS[WIDTHS.length - 1]
  return encodeURI(`/_img${decodeURI(src).replace(/\.[^.]+$/, '')}-${w}.webp`)
}

/** For plain <img> tags: a srcset over the made sizes (originals untouched for GIFs and remote files). */
export function srcSetFor(src: string): string | undefined {
  const first = imageLoader({ src, width: WIDTHS[0] })
  if (first === src) return undefined
  return WIDTHS.map((w) => `${imageLoader({ src, width: w })} ${w}w`).join(', ')
}
