import type { CSSProperties } from 'react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getManifest, localizeManifest, manifestSlugs, manifestImage } from '@/lib/manifest'
import { getLocale } from '@/lib/i18n-server'
import { localeHref } from '@/lib/i18n'
import { t } from '@/data/i18n'
import { Blocks } from '@/components/blocks/Blocks'
import { Page, Rule } from '@/components/primitives/Layout'
import { Meta, Micro } from '@/components/type/Type'
import { directionProps } from '@/lib/rtl'
import { projects as workProjects } from '@/data/work'
import { MastheadEntrance } from '@/components/blocks/MastheadEntrance'
import { ZaytounGuidelines } from '@/components/guidelines/ZaytounGuidelines'
import { SLUG as GUIDELINES_SLUG } from '@/data/zaytoun-guidelines'
import '@/components/guidelines/guidelines.css'

type Params = { params: Promise<{ slug: string }> }

/** Every manifest becomes a static route at build time. */
export function generateStaticParams() {
  return manifestSlugs().map((slug) => ({ slug }))
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params
  const manifest = getManifest(slug)
  if (!manifest) return {}

  // No summary (a project that opens on its own intro text): describe the
  // page with the first paragraph of that text instead.
  const firstText = manifest.blocks.find((b) => b.type === 'text')
  const description =
    manifest.summary ??
    (firstText?.type === 'text' ? firstText.body.split(/\n\s*\n/).slice(0, 2).join(' ') : undefined) ??
    manifest.subtitle

  return {
    title: manifest.title,
    description,
    alternates: { canonical: `/projects/${slug}` },
    openGraph: {
      title: manifest.title,
      description,
      type: 'article',
    },
  }
}

export default async function ManifestProjectPage({ params }: Params) {
  const { slug } = await params
  const locale = await getLocale()
  const d = t(locale)
  const source = getManifest(slug)
  if (!source) notFound()
  const manifest = localizeManifest(slug, source, locale)

  // Al Zaytoun Terraces is laid out as brand guidelines (data/zaytoun-guidelines.ts).
  if (slug === GUIDELINES_SLUG) return <ZaytounGuidelines locale={locale} />

  const cover = manifest.cover ? manifestImage(slug, manifest.cover, manifest.title) : null

  const isArtSection = workProjects
    .find((p) => p.href === `/projects/${slug}`)
    ?.categories.includes('art') ?? false
  const dark = manifest.invert || manifest.theme === 'dark' || isArtSection

  // A project's own colour paints one band only: from the top of the page,
  // behind the title and intro text, down to where the first banner starts.
  // The rest of the page keeps the site's white. Only a plain hex value is
  // accepted. Ink is pinned to the light values so dark mode never sets
  // white text on the light band.
  const background =
    manifest.background && /^#[0-9a-f]{3,8}$/i.test(manifest.background) ? manifest.background : null
  const bandStyle = background
    ? ({
        background,
        color: '#000000',
        '--ink': '#000000',
        '--color-ink': '#000000',
        '--ink-secondary': '#5c5c5c',
        '--color-ink-secondary': '#5c5c5c',
        '--hairline': 'rgba(0, 0, 0, 0.12)',
        '--color-hairline': 'rgba(0, 0, 0, 0.12)',
      } as CSSProperties)
    : undefined

  const metaFields = (
    [
      [d.project.client, manifest.client],
      [d.project.developer, manifest.developer],
      [d.project.agency, manifest.agency],
      [d.project.role, manifest.role],
      [d.project.collaborator, manifest.collaborator],
      [d.project.year, manifest.year],
      [d.project.location, manifest.location],
      [d.project.onThisPage, manifest.onThisPage],
      // A page that says what it holds no longer needs the tag list.
      [d.project.tags, manifest.onThisPage ? undefined : manifest.tags?.join(' · ')],
    ] as const
  ).filter(([, value]) => Boolean(value))

  /**
   * WIP overlay is only shown to ONLINE visitors — in production
   * builds (e.g. Vercel). Locally (`next dev`) the flag is ignored so
   * Rafat can keep working on the page without the overlay in the way.
   */
  const wip = manifest.wip === true && process.env.NODE_ENV === 'production'

  // A film within the first two blocks (only intro text before it) is
  // promoted to sit directly under the title.
  const filmIndex = manifest.noMasthead
    ? -1
    : manifest.blocks.slice(0, 2).findIndex((b) => b.type === 'videoEmbed')
  const leadFilm =
    filmIndex >= 0 && manifest.blocks.slice(0, filmIndex).every((b) => b.type === 'text')
      ? manifest.blocks[filmIndex]
      : null
  const restBlocks = leadFilm
    ? manifest.blocks.filter((_, i) => i !== filmIndex)
    : manifest.blocks

  // With a colour band, the opening text blocks sit inside it and the
  // banners start right at its lower edge.
  const firstMedia = background ? restBlocks.findIndex((b) => b.type !== 'text') : -1
  const bandBlocks = firstMedia > 0 ? restBlocks.slice(0, firstMedia) : []
  const bodyBlocks = firstMedia > 0 ? restBlocks.slice(firstMedia) : restBlocks
  const topPad = manifest.noMasthead ? '' : leadFilm ? 'pt-[12vh] md:pt-[16vh]' : 'pt-[12vh] md:pt-[24vh]'

  const workIndex = workProjects.findIndex((p) => p.href === `/projects/${slug}`)
  const nextProject =
    workIndex >= 0 && workProjects.length > 1
      ? workProjects[(workIndex + 1) % workProjects.length]
      : null

  return (
    <article
      className={`relative ${background ? '' : topPad}`}
      style={{ overflowAnchor: 'none' }}
      {...(dark ? { 'data-invert': 'true', 'data-nav': 'dark' } : {})}
    >
      {wip && (
        <div
          className="fixed inset-0 z-[90] flex items-center justify-center"
          style={{
            background: 'rgba(10,10,10,0.92)',
            backdropFilter: 'blur(28px)',
            WebkitBackdropFilter: 'blur(28px)',
          }}
          role="status"
          aria-live="polite"
        >
          <div className="px-6 text-center">
            <div
              className="font-bold uppercase text-white"
              style={{
                fontSize: 'clamp(72px, 14vw, 220px)',
                letterSpacing: '-0.05em',
                lineHeight: 0.92,
              }}
            >
              {d.project.soon}
            </div>
            <div
              className="mt-6 uppercase text-white/65"
              style={{
                fontSize: 'clamp(11px, 1.2vw, 14px)',
                letterSpacing: '0.3em',
              }}
            >
              {d.project.soonNote}
            </div>
          </div>
        </div>
      )}
      <div
        className="pb-[var(--section-gap)]"
        style={wip ? { filter: 'blur(10px)' } : undefined}
        aria-hidden={wip || undefined}
      >
      <div
        className={background ? `${topPad} pb-[var(--block-gap-prose-media)]` : undefined}
        style={bandStyle}
      >
      {/* ─── Masthead, from the manifest's own fields ─── */}
      {!manifest.noMasthead && (
      <MastheadEntrance>
        <Page>
          <div data-masthead="title">
            <h1 className="t-display-l" {...directionProps(manifest.title)}>
              {manifest.title}
            </h1>
            {manifest.subtitle && (
              <p className="t-lede mt-4 md:mt-6" {...directionProps(manifest.subtitle)}>
                {manifest.subtitle}
              </p>
            )}
          </div>
        </Page>

        {/* Film-led projects: the film sits directly under the title so
            the work is on the first screen, ahead of summary and meta. */}
        {leadFilm && (
          <div className="pt-[clamp(24px,4vw,56px)]">
            <Blocks slug={slug} blocks={[leadFilm]} noRounding={manifest.noRounding} />
          </div>
        )}

        <Page>
          {manifest.summary && (
            <div data-masthead="summary" className="mt-4 md:mt-8">
              <p className="t-lede max-w-[60ch]" {...directionProps(manifest.summary)}>
                {manifest.summary}
              </p>
            </div>
          )}

          {metaFields.length > 0 && (
          <div data-masthead="meta" className="mt-[clamp(20px,6vw,80px)]">
            <Rule />
            <dl className="grid-page mt-5 gap-y-6">
              {metaFields.map(([label, value]) => (
                <div key={label} data-masthead="meta-item" className="col-span-2 md:col-span-4 lg:col-span-3">
                  <dt>
                    <Meta secondary as="span">
                      {label}
                    </Meta>
                  </dt>
                  <dd className="mt-2 text-[15px] leading-[1.5]">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
          )}
        </Page>
      </MastheadEntrance>
      )}

      {bandBlocks.length > 0 && (
        <div className="pt-[var(--block-gap)]">
          <Blocks slug={slug} blocks={bandBlocks} />
        </div>
      )}
      </div>

      {/* ─── The blocks, in manifest order ─── */}
      <div className={bandBlocks.length > 0 ? undefined : 'pt-[var(--block-gap)]'}>
        <Blocks slug={slug} blocks={bodyBlocks} noRounding={manifest.noRounding} noBlockGaps={manifest.noBlockGaps} flushBanners={manifest.flushBanners} />
      </div>
      </div>

      <Page>
        <div className="pb-[clamp(64px,10vh,128px)]">
          <Rule />
          <div className="flex flex-col gap-4 pt-6 md:flex-row md:items-baseline md:justify-between">
            {nextProject ? (
              <Link href={localeHref(nextProject.href, locale)} className="all-projects-cta__link">
                {d.project.next} {nextProject.title} {d.arrow}
              </Link>
            ) : (
              <span />
            )}
            <Link href={localeHref('/work', locale)} className="all-projects-cta__link">
              {d.project.all} {d.arrow}
            </Link>
          </div>
        </div>
      </Page>
    </article>
  )
}
