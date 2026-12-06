import { readFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import sharp from 'sharp'
import { getManifest, manifestSlugs, manifestImage } from '@/lib/manifest'
import { projects as workProjects } from '@/data/work'

/**
 * The picture a chat app (WhatsApp, iMessage, LinkedIn…) shows when a project
 * link is shared: the project's own cover, cropped to the 1200×630 link-card
 * shape and saved as a light JPEG. Covers on disk run up to several MB, and
 * WhatsApp quietly drops preview images that heavy, falling back to the logo.
 *
 * Built once per project at build time. The cover is the one the homepage
 * tile uses (data/work.ts), else the manifest's own cover, else the site card.
 */
export const alt = 'Project cover'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/jpeg'

export function generateStaticParams() {
  return manifestSlugs().map((slug) => ({ slug }))
}

function coverPath(slug: string): string | null {
  const tile = workProjects.find((p) => p.href === `/projects/${slug}`)?.cover
  if (tile) {
    const abs = join(process.cwd(), 'public', tile.replace(/^\//, ''))
    if (existsSync(abs)) return abs
  }
  const manifest = getManifest(slug)
  if (manifest?.cover) {
    const img = manifestImage(slug, manifest.cover)
    if (!img.missing) return join(process.cwd(), 'public', img.src.replace(/^\//, ''))
  }
  return null
}

export default async function OpengraphImage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const src = coverPath(slug)

  // No cover on disk: hand back the site-wide card rather than a blank image.
  const body = src
    ? await sharp(src, { animated: false })
        .resize(size.width, size.height, { fit: 'cover', position: 'attention' })
        .flatten({ background: '#ffffff' })
        .jpeg({ quality: 78, mozjpeg: true })
        .toBuffer()
    : await sharp(readFileSync(join(process.cwd(), 'app', 'opengraph-image.jpg')))
        .resize(size.width, size.height, { fit: 'cover' })
        .jpeg({ quality: 82, mozjpeg: true })
        .toBuffer()

  return new Response(new Uint8Array(body), {
    headers: { 'Content-Type': contentType, 'Cache-Control': 'public, max-age=31536000, immutable' },
  })
}
