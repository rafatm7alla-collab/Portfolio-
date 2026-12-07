import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { profile } from '@/data/profile'
import { services } from '@/data/services'
import { publicAssetExists } from '@/lib/asset'
import { PortraitPanel, PortraitBand } from '@/components/media/HeroPortrait'
import { Page, Rule } from '@/components/primitives/Layout'
import { Reveal } from '@/components/primitives/Reveal'
import { Meta, Micro, SectionHeader } from '@/components/type/Type'
import { ContactBlock } from '@/components/chrome/ContactBlock'
import { getLocale } from '@/lib/i18n-server'
import { localeHref } from '@/lib/i18n'
import { t } from '@/data/i18n'

export const metadata: Metadata = {
  title: 'About',
  description: `${profile.name} — ${profile.title}. ${profile.yearsExperience}+ years across branding, campaigns and digital.`,
  alternates: { canonical: '/about' },
}

/** The approved public CV. The button appears once this file exists. */
const CV_PDF = '/cv/Rafat-Mhalla-CV-2026.pdf'

export default async function AboutPage() {
  const locale = await getLocale()
  const d = t(locale)
  const a = d.about
  const hasPortrait = publicAssetExists(profile.aboutPortrait.src)
  const hasCv = publicAssetExists(CV_PDF)

  return (
    <>
      {/* ─── Banner ──────────────────────────────────────────────────
          Same split as the homepage: type on white in the left half,
          portrait in the right. The biography moves into its own section
          below — it used to occupy columns 6–12, which is precisely where
          the panel now sits. */}
      {/* In Arabic the whole banner mirrors: portrait on the left, type on
          the right (PortraitPanel uses end-0). */}
      <section className="relative flex min-h-[50vh] flex-col justify-between overflow-hidden pb-[clamp(16px,4vh,56px)] pt-[clamp(80px,13vh,150px)] md:min-h-[72vh]">
        {hasPortrait && <PortraitPanel portrait={profile.aboutPortrait} priority />}

        <Page className="relative z-10">
          <Reveal>
            <h1 className="t-display-xl uppercase">{a.title}</h1>
          </Reveal>
        </Page>

        <Page className="relative z-10">
          <Reveal delay={80} className="pt-[clamp(32px,5vh,72px)]">
            <Meta as="p"><span lang="en">{profile.name}</span></Meta>
            <Meta as="p" secondary className="mt-2">
              {d.title}
            </Meta>
            {d.contact.cities.map((place) => (
              <Meta as="p" secondary className="mt-2" key={place}>
                {place}
              </Meta>
            ))}
          </Reveal>
        </Page>
      </section>

      {hasPortrait && <PortraitBand portrait={profile.aboutPortrait} priority />}

      {/* ─── Biography ───────────────────────────────────────────── */}
      <section className="pt-[var(--section-gap)]">
        <Page>
          <div className="grid-page">
            <Reveal className="col-span-4 md:col-span-7 lg:col-span-8">
              {a.body.map((paragraph, i) => (
                <p
                  key={i}
                  className={
                    i === 0 ? 't-headline' : i === 1 ? 't-body mt-14 font-light' : 't-body mt-5 font-light'
                  }
                >
                  {paragraph}
                </p>
              ))}
              <div className="mt-10 flex flex-wrap items-center gap-3">
                {hasCv && (
                  <a href={CV_PDF} download="Rafat Mhalla CV 2026.pdf" className="hero-cta hero-cta--solid">
                    {a.cv} <span aria-hidden="true">↓</span>
                  </a>
                )}
                <Link href={`${localeHref('/contact', locale)}?subject=hiring`} className={hasCv ? 'hero-cta' : 'hero-cta hero-cta--solid'}>
                  {a.discussRole} <span aria-hidden="true">{d.arrow}</span>
                </Link>
              </div>
            </Reveal>
          </div>
        </Page>
      </section>

      {/* ─── Services ────────────────────────────────────────────── */}
      <section className="pt-[var(--section-gap)]" aria-labelledby="services">
        <Page>
          <SectionHeader bold={a.whatBold} light={a.whatLight} />
          <Rule className="mt-[clamp(40px,6vw,80px)]" />

          <ul className="mt-[clamp(40px,6vw,80px)]">
            {services.map((service, i) => (
              <li key={service.number}>
                <Reveal delay={i * 60}>
                  <div className="grid-page gap-y-4 py-8">
                    <Micro
                      as="span"
                      secondary
                      className="col-span-1 md:col-span-1 lg:col-span-1"
                    >
                      {service.number}
                    </Micro>

                    <h3 className="col-span-3 text-[clamp(1.5rem,3.2vw,2.75rem)] font-bold leading-[1.02] tracking-[-0.03em] md:col-span-3 lg:col-span-5">
                      {a.services[i]?.title ?? service.title}
                    </h3>

                    <p className="t-body col-span-4 md:col-span-4 lg:col-span-5 lg:col-start-8">
                      {a.services[i]?.description ?? service.description}
                    </p>
                  </div>
                  {i < services.length - 1 && <Rule />}
                </Reveal>
              </li>
            ))}
          </ul>
        </Page>
      </section>

      {/* ─── Brands ──────────────────────────────────────────────── */}
      <section className="pt-[var(--section-gap)]" aria-labelledby="brands">
        <Page>
          <Reveal>
            <div className="space-y-0">
              <h2 className="text-[clamp(2.5rem,5.2vw,4.5rem)] font-bold uppercase leading-[1.02] tracking-[-0.03em]">
                {a.brandsBold}
              </h2>
              <h2 className="text-[clamp(1.8rem,3.8vw,3.2rem)] font-thin leading-[1.1] tracking-[-0.01em]">
                {a.brandsLight}
              </h2>
            </div>
          </Reveal>

          <Reveal delay={120} className="mt-[clamp(32px,5vw,64px)]">
            <div className="w-full">
              <Image
                src="/hero/brands i worked with.jpg"
                alt={a.brandsAlt}
                width={1200}
                height={600}
                className="w-full h-auto"
                priority={false}
              />
            </div>
          </Reveal>
        </Page>
      </section>

      <ContactBlock label="Contact" />
    </>
  )
}
