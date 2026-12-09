import type { ManifestImage } from '@/lib/manifest'
import { BlockImage } from '@/components/blocks/BlockImage'
import { Reveal } from '@/components/primitives/Reveal'
import { directionProps } from '@/lib/rtl'

/**
 * Full-bleed opener at the image's own natural ratio — never cropped —
 * with the title/subtitle set over it, bottom-aligned. Stands in for the
 * page's own masthead — pair with `Manifest.noMasthead` so the two never
 * both render.
 */
export function HeroBlock({
  image,
  title,
  subtitle,
}: {
  image: ManifestImage
  title: string
  subtitle?: string
}) {
  return (
    // Opening image framed in the page column, sharp corners (only the
    // homepage hero is rounded); title set over its lower edge.
    <div className="page">
      <div className="relative overflow-hidden">
        <BlockImage
          image={image}
          sizes="(max-width: 768px) 100vw, 92vw"
          fit="natural"
          priority
          noRounding
        />
        {/* Over the photo from tablet up; on a phone the photo is too short
            for a two-line title, so the text sits below it instead. */}
          <div className="absolute inset-0 hidden bg-gradient-to-t from-black/60 via-black/0 to-black/0 md:block" />
        <div className="pt-6 md:absolute md:inset-x-0 md:bottom-0 md:p-[clamp(20px,3.6vw,56px)]">
          <Reveal>
            <h1 className="t-display-l md:text-white" {...directionProps(title)}>
              {title}
            </h1>
          </Reveal>
          {subtitle && (
            <Reveal delay={80} className="mt-4">
              <p className="t-lede max-w-[60ch] text-[color:var(--ink-secondary)] md:text-white/80" {...directionProps(subtitle)}>
                {subtitle}
              </p>
            </Reveal>
          )}
        </div>
      </div>
    </div>
  )
}
