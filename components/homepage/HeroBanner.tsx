'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import NextImage from 'next/image'
import Link from 'next/link'
import { profile } from '@/data/profile'
import { Page } from '@/components/primitives/Layout'
import { DisplayStack, Meta, Micro } from '@/components/type/Type'
import { gsap } from '@/lib/gsap'
import { ShaderBackground } from '@/components/ui/plasma-shader'
import { useLocale } from '@/components/i18n/LocaleProvider'
import { localeHref } from '@/lib/i18n'
import { t } from '@/data/i18n'
import { GlassLabel } from '@/components/ui/GlassLabel'

/** DRAFT — flip to false to restore the solid-black banner. */
const SHADER_HERO = true

export function HeroBanner({ hasLogo }: { hasLogo: boolean }) {
  const [isClicked, setIsClicked] = useState(false)
  const locale = useLocale()
  const d = t(locale).hero
  const [isMobile, setIsMobile] = useState(false)
  const bannerRef = useRef<HTMLDivElement>(null)
  const subtitleRef = useRef<HTMLParagraphElement>(null)
  const titleRef = useRef<HTMLDivElement>(null)
  const ledeRef = useRef<HTMLDivElement>(null)
  const ledeMetaRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768)
    checkMobile()
    window.addEventListener('resize', checkMobile)
    return () => window.removeEventListener('resize', checkMobile)
  }, [])

  // GSAP entrance timeline on mount
  useEffect(() => {
    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches

    const targets = [
      subtitleRef.current,
      titleRef.current,
      ledeRef.current,
      ledeMetaRef.current,
    ].filter(Boolean)

    if (prefersReduced) {
      // Simple 120ms opacity fade
      gsap.fromTo(
        targets,
        { opacity: 0 },
        { opacity: 1, duration: 0.12, stagger: 0 },
      )
      return
    }

    const tl = gsap.timeline()

    // Subtitle (Creative Director)
    if (subtitleRef.current) {
      gsap.set(subtitleRef.current, { opacity: 0, y: 30 })
      tl.to(subtitleRef.current, {
        opacity: 1,
        y: 0,
        duration: 0.64,
        ease: 'power3.out',
      }, 0)
    }

    // Title block (logo + name)
    if (titleRef.current) {
      gsap.set(titleRef.current, { opacity: 0, y: 30 })
      tl.to(titleRef.current, {
        opacity: 1,
        y: 0,
        duration: 0.64,
        ease: 'power3.out',
      }, 0.12)
    }

    // Lede paragraph
    if (ledeRef.current) {
      gsap.set(ledeRef.current, { opacity: 0, y: 30 })
      tl.to(ledeRef.current, {
        opacity: 1,
        y: 0,
        duration: 0.64,
        ease: 'power3.out',
      }, 0.32)
    }

    // Lede meta info
    if (ledeMetaRef.current) {
      gsap.set(ledeMetaRef.current, { opacity: 0, y: 30 })
      tl.to(ledeMetaRef.current, {
        opacity: 1,
        y: 0,
        duration: 0.64,
        ease: 'power3.out',
      }, 0.40)
    }

    return () => {
      tl.kill()
    }
  }, [])

  const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (isMobile) return
    e.stopPropagation()
    setIsClicked(true)
  }

  const handleClickAway = useCallback(() => {
    setIsClicked(false)
  }, [])

  useEffect(() => {
    if (isClicked) {
      document.addEventListener('click', handleClickAway)
      return () => {
        document.removeEventListener('click', handleClickAway)
      }
    }
  }, [isClicked, handleClickAway])

  // Ink on the banner: white on the dark liquid plasma, dark on the bare
  // photo once clicked. Same in light and dark site themes.
  const darkInk = isClicked
  const ink = darkInk ? '#0a0a0a' : '#ffffff'

  return (
    <>
      <div className="page mt-[clamp(84px,11vh,124px)]">
      <div
        ref={bannerRef}
        onClick={handleClick}
        className="relative overflow-hidden cursor-pointer"
        style={{
          minHeight: 'clamp(380px, 54vh, 580px)',
          borderRadius: 'clamp(20px, 2.4vw, 32px)',
          isolation: 'isolate',
          background: '#000',
        }}
      >
        {/* Portrait layer — always behind */}
        {!isMobile && (
          <div
            className="absolute inset-0 z-[1]"
            style={{
              backgroundImage: "url('/hero/portrait.jpg')",
              backgroundPosition: 'right center',
              backgroundSize: 'cover',
            }}
          />
        )}

        {/* Plasma layer.
            - Desktop: multiplies over the portrait so lighter plasma
              swirls reveal the photo underneath.
            - Mobile: no portrait layer exists, so the plasma runs on
              solid black as a straight motion background. */}
        {SHADER_HERO && !isClicked && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-[2]"
            style={
              isMobile
                ? { background: '#000' }
                : { mixBlendMode: 'multiply', filter: 'brightness(0.55)' }
            }
          >
            <ShaderBackground className="h-full w-full" />
          </div>
        )}

        {/* Banner layer — solid black by default (no shader), transparent
            when clicked, transparent while the shader is running. */}
        <section
          data-invert={!darkInk}
          data-nav={darkInk ? "light" : "dark"}
          className="absolute inset-0 z-[3] flex flex-col justify-center overflow-hidden transition-all duration-300"
          style={{
            backgroundColor:
              isClicked || SHADER_HERO ? 'transparent' : 'black',
          }}
        >
          <Page>
            <div
              ref={titleRef}
              dir="ltr"
              lang="en"
              className="flex flex-col items-center gap-8 md:flex-row md:items-center md:justify-center md:gap-[clamp(20px,4vw,72px)]"
            >
              {hasLogo && (
                <div className="shrink-0">
                  <div className="relative aspect-[3800/2000] w-[clamp(140px,19vw,340px)]">
                    <NextImage
                      src="/hero/RAFAT LOGO white.png"
                      alt={profile.heroLogo.alt}
                      fill
                      priority
                      quality={90}
                      sizes="(max-width: 768px) 40vw, 17vw"
                      className="object-contain"
                      style={{
                        filter: darkInk ? 'invert(1)' : 'none',
                      }}
                    />
                  </div>
                </div>
              )}

              <div
                aria-hidden="true"
                className="w-px shrink-0"
                style={{
                  backgroundColor: darkInk ? 'rgba(0,0,0,0.35)' : 'rgba(255,255,255,0.45)',
                  height: 'clamp(80px, 22vw, 180px)',
                  alignSelf: 'center',
                  opacity: isClicked ? 0 : 1,
                  visibility: isClicked ? 'hidden' : 'visible',
                }}
              />

              <div className="shrink-0" style={{ color: ink, opacity: isClicked ? 0 : 1, visibility: isClicked ? 'hidden' : 'visible' }}>
                <DisplayStack
                  as="h1"
                  lines={profile.heroName}
                  size="l"
                  delay={160}
                />
              </div>
            </div>
          </Page>
        </section>
      </div>
      </div>

      {/* Lede section below: the line, where Rafat is, and the two ways
          on — always in the same place, in solid ink, whatever the banner
          above is doing. */}
      <div className="pt-[clamp(20px,3vh,36px)]">
        <Page>
          <div className="grid-page gap-y-6">
            <div ref={ledeRef} className="col-span-4 md:col-span-5 lg:col-span-6">
              <p className="t-lede font-bold">{d.role}</p>
              <p className="t-lede">{d.lede}</p>
              <Micro as="p" secondary className="mt-4">
                {d.meta}
              </Micro>
            </div>
            <div
              ref={ledeMetaRef}
              className="col-span-4 flex flex-wrap items-center gap-3 md:col-span-3 md:col-start-6 md:justify-end lg:col-span-6 lg:col-start-7"
            >
              <a href="#selected-work" className="hero-cta glass-btn">
                <GlassLabel>{d.ctaWork}</GlassLabel>
              </a>
              <Link href={localeHref('/contact', locale)} className="hero-cta glass-btn">
                <GlassLabel>{d.ctaContact}</GlassLabel>
              </Link>
            </div>
          </div>
        </Page>
      </div>
    </>
  )
}
