/**
 * Our own image sizes, made at build time — so no image ever depends on
 * Vercel's paid image service.
 *
 * Why: on 2026-12-12 Vercel's free image-optimisation allowance ran out and
 * every /_next/image request not already cached answered "402 Payment
 * required": images vanished on Al Zaytoun and across the site. Now every
 * photo in public/ is resized here, once, into public/_img/, and
 * lib/image-loader.ts points next/image at those files. They are plain
 * static files, served free from Vercel's CDN.
 *
 *   public/projects/al-zaytoun-terraces/hero.jpg
 *   → public/_img/projects/al-zaytoun-terraces/hero-640.webp  (and 1080, 1600, 2400)
 *
 * Fast on repeat builds: each result is kept in .next/cache/rm-img, keyed by
 * the photo's content, and Vercel keeps .next/cache between deploys — only a
 * new or changed photo is encoded again.
 *
 * WIDTHS must match lib/image-loader.ts.
 */
import { createHash } from 'node:crypto'
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync } from 'node:fs'
import { availableParallelism } from 'node:os'
import { dirname, join, relative } from 'node:path'
import sharp from 'sharp'

export const WIDTHS = [640, 1080, 1600, 2400]
const QUALITY = 80

const ROOT = join(import.meta.dirname, '..')
const PUBLIC = join(ROOT, 'public')
const OUT = join(PUBLIC, '_img')
const CACHE = join(ROOT, '.next', 'cache', 'rm-img')
const RASTER = /\.(jpe?g|png|webp|avif)$/i

function* walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name)
    if (p === OUT) continue
    if (statSync(p).isDirectory()) yield* walk(p)
    else if (RASTER.test(name)) yield p
  }
}

const files = [...walk(PUBLIC)]
rmSync(OUT, { recursive: true, force: true })
mkdirSync(CACHE, { recursive: true })
sharp.concurrency(1)

let made = 0
let reused = 0
const t0 = Date.now()

async function one(file) {
  const buf = readFileSync(file)
  const key = createHash('sha1').update(buf).digest('hex').slice(0, 20)
  const rel = relative(PUBLIC, file).replace(/\.[^.]+$/, '')
  for (const w of WIDTHS) {
    const cached = join(CACHE, `${key}-${w}.webp`)
    if (existsSync(cached)) reused++
    else {
      await sharp(buf, { failOn: 'none' })
        .rotate()
        .resize({ width: w, withoutEnlargement: true })
        .webp({ quality: QUALITY, effort: 4 })
        .toFile(cached)
      made++
    }
    const dest = join(OUT, `${rel}-${w}.webp`)
    mkdirSync(dirname(dest), { recursive: true })
    copyFileSync(cached, dest)
  }
}

// a few photos at a time, one per core
const queue = [...files]
await Promise.all(
  Array.from({ length: Math.max(2, availableParallelism()) }, async () => {
    for (let f = queue.shift(); f; f = queue.shift()) {
      try {
        await one(f)
      } catch (e) {
        console.error(`image sizes: could not read ${relative(PUBLIC, f)} — ${e.message}`)
        process.exitCode = 1
      }
    }
  }),
)

console.log(
  `image sizes: ${files.length} photos × ${WIDTHS.length} widths → public/_img ` +
    `(${made} made, ${reused} from cache, ${((Date.now() - t0) / 1000).toFixed(1)}s)`,
)
