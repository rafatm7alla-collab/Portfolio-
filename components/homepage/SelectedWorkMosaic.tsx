'use client'

import { useLocale } from '@/components/i18n/LocaleProvider'
import { localeHref } from '@/lib/i18n'
import { t } from '@/data/i18n'

/**
 * EXPERIMENTAL — editorial mosaic version of "Selected Work".
 *
 * Toggle via the SELECTED_WORK_VARIANT constant in app/page.tsx.
 * Drop this file (plus its .css) to fully revert; the previous
 * PortfolioShowcase component is untouched.
 *
 * Interaction: hover reveals a black overlay with project title,
 * category and a short descriptor. Full tile remains a link to the
 * existing project-detail URL.
 */

import Link from 'next/link'
import NextImage from 'next/image'
import type { Project } from '@/types/project'
import { ShaderBackground } from '@/components/ui/plasma-shader'
import './SelectedWorkMosaic.css'

/**
 * The six selected projects, in this order (Portfolio update, 2026-12).
 * Each tile carries its own English and Arabic card copy, so the cards
 * read in the visitor's language. Vision House and Praline stay on the
 * Projects page; they are no longer featured here.
 *
 * Rhythm on every breakpoint: full · full · pair · full · pair.
 * The slot names drive sizing in SelectedWorkMosaic.css.
 */
type Card = { title: string; category: string; description: string }
type SelectedTile = {
  slot: string
  href: string
  image: string
  en: Card
  ar: Card
}

const SELECTED: SelectedTile[] = [
  {
    slot: 'toyota',
    href: '/projects/toyota-crown-launch',
    image: '/work/toyota-crown/hero.jpg',
    en: {
      title: 'Toyota Crown — Launch Campaign',
      category: 'Campaign',
      description: 'Relaunching the Crown in Iraq through the memories of generations.',
    },
    ar: {
      title: 'تويوتا كراون — حملة الإطلاق',
      category: 'حملة إعلانية',
      description: 'إعادة تقديم كراون في العراق من خلال ذكريات توارثتها الأجيال.',
    },
  },
  {
    slot: 'zaytoun',
    href: '/projects/al-zaytoun-terraces',
    image: '/work/al-zaytoun-terraces/Hero.jpg',
    en: {
      title: 'Al Zaytoun Terraces — Brand Identity',
      category: 'Brand Identity',
      description: 'A visual identity and sales brochure for a residential development in Baghdad’s Green Zone.',
    },
    ar: {
      title: 'تراسات الزيتون — الهوية البصرية',
      category: 'هوية بصرية',
      description: 'هوية بصرية وكتيّب مبيعات لمشروع سكني في المنطقة الخضراء ببغداد.',
    },
  },
  {
    slot: 'placeholder-a',
    href: '/projects/nbi-credit-card-campaign',
    image: '/projects/nbi-credit-card-campaign/cover.jpg',
    en: {
      title: 'National Bank of Iraq — Credit Card Campaign',
      category: 'TVC',
      description: 'A domino game turns a familiar financial frustration into a TV spot.',
    },
    ar: {
      title: 'المصرف الأهلي العراقي — حملة البطاقة الائتمانية',
      category: 'إعلان تلفزيوني',
      description: 'لعبة دومينو تحوّل موقفاً مالياً مألوفاً إلى إعلان تلفزيوني.',
    },
  },
  {
    slot: 'lexus',
    href: '/projects/lexus-lx-launch',
    image: '/work/lexus-lx-2024/cover.jpg',
    en: {
      title: 'Lexus Iraq — LX 2024 Launch',
      category: 'Campaign',
      description: 'Two campaigns for hybrid performance and an offer exclusive to Lexus Iraq.',
    },
    ar: {
      title: 'لكزس العراق — إطلاق LX 2024',
      category: 'حملة إعلانية',
      description: 'حملتان لأداء الهايبرد وعرض حصري لدى لكزس العراق.',
    },
  },
  {
    slot: 'landrover',
    href: '/projects/land-rover-kurdistan',
    image: '/work/land-rover-kurdistan/cover.jpg',
    en: {
      title: 'Land Rover — Iraqi Kurdistan',
      category: 'Art Direction',
      description: 'A multi-location shoot across the region’s mountain roads and historic sites.',
    },
    ar: {
      title: 'لاند روفر — إقليم كردستان العراق',
      category: 'إدارة فنية',
      description: 'تصوير في مواقع متعددة بين الطرق الجبلية والمعالم التاريخية في الإقليم.',
    },
  },
  {
    slot: 'dubairaq',
    href: '/projects/dubiraq',
    image: '/work/dubairaq/COVER.jpg',
    en: {
      title: 'DUBIRAQ — Brand Identity',
      category: 'Brand Identity',
      description: 'A real estate identity connecting Dubai and Iraq through a single typographic idea.',
    },
    ar: {
      title: 'DUBIRAQ — الهوية البصرية',
      category: 'هوية بصرية',
      description: 'هوية لشركة عقارية تربط دبي والعراق من خلال فكرة طباعية واحدة.',
    },
  },
]

const ALL_WORK_SLOT = 'placeholder-b'

function SelectedTileLink({ tile }: { tile: SelectedTile }) {
  const locale = useLocale()
  const c = locale === 'ar' ? tile.ar : tile.en
  const dir = locale === 'ar' ? 'rtl' : 'ltr'
  return (
    <Link
      href={localeHref(tile.href, locale)}
      className="swm-tile"
      data-slot={tile.slot}
      aria-label={`${c.title} — ${c.category}`}
    >
      <div className="swm-image-wrap">
        <NextImage
          src={tile.image}
          alt={c.title}
          fill
          sizes="(min-width: 1024px) 60vw, (min-width: 640px) 50vw, 100vw"
          quality={85}
          className="swm-image"
        />
      </div>

      <div className="swm-overlay" aria-hidden="true" />

      <div className="swm-info" dir={dir}>
        <div className="swm-info-category">{c.category}</div>
        <h3 className="swm-info-title">{c.title}</h3>
        <p className="swm-info-desc">{c.description}</p>
      </div>

      <div className="swm-mobile-caption" dir={dir}>
        <p className="swm-mobile-title">{c.title}</p>
        <p className="swm-mobile-category">{c.category}</p>
      </div>
    </Link>
  )
}

function AllWorkTile({ slot }: { slot: string }) {
  const locale = useLocale()
  const d = t(locale)
  return (
    <Link
      href={localeHref('/work', locale)}
      className="swm-tile swm-tile--placeholder swm-tile--allwork"
      data-slot={slot}
      aria-label="View all projects"
    >
      {/* The homepage banner's dark liquid plasma, behind the label. */}
      <div aria-hidden="true" className="swm-plasma">
        <ShaderBackground className="h-full w-full" />
      </div>
      <div className="swm-placeholder-inner">
        <span className="swm-placeholder-label">{d.home.allProjects} {d.arrow}</span>
      </div>
    </Link>
  )
}

/** `projects` is kept for the old call site; the six tiles above are the list. */
export function SelectedWorkMosaic(_props: { projects?: Project[] }) {
  return (
    <div className="swm-root" dir="ltr">
      <div className="swm-grid">
        {SELECTED.map((tile) => (
          <SelectedTileLink key={tile.slot} tile={tile} />
        ))}
        <AllWorkTile slot={ALL_WORK_SLOT} />
      </div>
    </div>
  )
}
