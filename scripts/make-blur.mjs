/**
 * Writes lib/blur-data.json: a tiny blurred preview of every project image,
 * keyed by its public path ("/projects/al-zaytoun-terraces/hero.jpg").
 *
 * Banners show this soft preview the moment they come into view and sharpen
 * when the full file arrives, so a slow connection sees the picture forming
 * instead of a white box. Each preview is ~0.5 KB.
 *
 * Runs before every build (package.json "prebuild"), so new images get a
 * preview without anyone remembering to run it.
 *
 *   node scripts/make-blur.mjs
 */
import { readdirSync, statSync, writeFileSync } from 'node:fs'
import { join, relative, sep } from 'node:path'
import sharp from 'sharp'

const ROOT = join(import.meta.dirname, '..')
const PUBLIC = join(ROOT, 'public')
const DIRS = ['projects', 'work'].map((d) => join(PUBLIC, d))
const OUT = join(ROOT, 'lib', 'blur-data.json')
const IMAGE = /\.(jpe?g|png|webp)$/i

function* walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name)
    if (statSync(p).isDirectory()) yield* walk(p)
    else if (IMAGE.test(name)) yield p
  }
}

const out = {}
for (const dir of DIRS) {
  for (const file of walk(dir)) {
    try {
      const buf = await sharp(file, { failOn: 'none' })
        .resize(24, 24, { fit: 'inside' })
        .flatten({ background: '#ffffff' })
        .jpeg({ quality: 60 })
        .toBuffer()
      out['/' + relative(PUBLIC, file).split(sep).join('/')] = `data:image/jpeg;base64,${buf.toString('base64')}`
    } catch (e) {
      console.warn('blur skipped:', file, e.message)
    }
  }
}
writeFileSync(OUT, JSON.stringify(out))
console.log(`blur previews: ${Object.keys(out).length} images → lib/blur-data.json`)
