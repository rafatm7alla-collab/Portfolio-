/**
 * Builds app/opengraph-image.jpg — the card WhatsApp, iMessage, LinkedIn and
 * the rest show when the homepage link is shared.
 *
 * Same composition as the homepage hero once it is clicked: the portrait on
 * the right, the emblem, a hairline divider and RAFAT / MHALLA on the left.
 * Type is Helvetica Neue, the face the hero name actually renders in, so run
 * this on a Mac (it uses the system font). Output is a static file, so the
 * build never needs the font.
 *
 *   node scripts/make-home-share-image.cjs
 */
const sharp = require('sharp')
const { join } = require('node:path')

const W = 1200
const H = 630
const ROOT = join(__dirname, '..')
const PORTRAIT_SHIFT = 300 // px the face moves right, so the name sits on white
const LOGO_W = 170
const X = 60

;(async () => {
  const ph = await sharp(join(ROOT, 'public/hero/portrait.jpg')).resize({ height: H }).toBuffer()
  const pw = (await sharp(ph).metadata()).width
  const portrait = await sharp(ph)
    .extract({ left: pw - W - PORTRAIT_SHIFT, top: 0, width: W, height: H })
    .toBuffer()

  const logo = await sharp(join(ROOT, 'public/hero/RAFAT LOGO black.png')).resize({ width: LOGO_W }).toBuffer()
  const logoH = (await sharp(logo).metadata()).height
  const cy = H / 2
  const divX = X + LOGO_W + 36
  const nameX = divX + 36

  const svg = `<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="g" x1="0" x2="1">
        <stop offset="0" stop-color="#fff" stop-opacity="0.55"/>
        <stop offset="0.48" stop-color="#fff" stop-opacity="0.55"/>
        <stop offset="0.66" stop-color="#fff" stop-opacity="0"/>
      </linearGradient>
    </defs>
    <rect width="${W}" height="${H}" fill="url(#g)"/>
    <text x="${X}" y="64" font-family="Helvetica Neue" font-size="15" letter-spacing="2.7" fill="#000">CREATIVE DIRECTOR · ART DIRECTOR</text>
    <rect x="${divX}" y="${cy - 70}" width="1.5" height="140" fill="#000" fill-opacity="0.35"/>
    <text font-family="Helvetica Neue" font-size="82" letter-spacing="-3.1" fill="#000">
      <tspan x="${nameX}" y="${cy - 6}" font-weight="700">RAFAT</tspan>
      <tspan x="${nameX}" y="${cy + 68}" font-weight="300">MHALLA</tspan>
    </text>
    <text x="${X}" y="${H - 52}" font-family="Helvetica Neue" font-size="15" letter-spacing="2.7" fill="#000">RAFATMHALLA.COM</text>
  </svg>`

  const out = join(ROOT, 'app/opengraph-image.jpg')
  await sharp(portrait)
    .composite([
      { input: Buffer.from(svg), top: 0, left: 0 },
      { input: logo, left: X, top: Math.round(cy - logoH / 2) },
    ])
    .jpeg({ quality: 82, mozjpeg: true })
    .toFile(out)
  console.log('wrote', out)
})()
