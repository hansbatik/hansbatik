// Derive each thumbnail and sharing preview from the published illustration, never customer records.
import sharp from 'sharp'
import { mkdir, readdir } from 'node:fs/promises'
import { sheets, articleIllustration } from '../src/model.ts'
const dir = 'dist/ilustrasi/preview'
await mkdir(dir, { recursive: true })
await sharp('public/logo.webp')
  .resize(112, 112)
  .webp({ quality: 90 })
  .toFile(dir + '/logo.webp')
for (const [category, codes] of sheets) {
  const source = sharp('public/ilustrasi/' + category + '.webp')
  const { width, height } = await source.metadata()
  const w = width / 2,
    h = height / 2
  for (const [i, code] of codes.entries()) {
    const tile = source
      .clone()
      .extract({ left: (i % 2) * w, top: Math.floor(i / 2) * h, width: w, height: h })
    await tile
      .clone()
      .jpeg({ quality: 86, mozjpeg: true })
      .toFile(dir + '/' + code + '.jpg')
    await tile.clone().resize(240).webp({ quality: 76 }).toFile(dir + '/' + code + '-240.webp')
    await tile
      .clone()
      .resize(384)
      .webp({ quality: 77, effort: 5 })
      .toFile(dir + '/' + code + '.webp')
  }
}

// Lightweight candidates for listing cards. Keep full-size originals for detail and sharing.
for (const name of await readdir('public/ilustrasi')) {
  if (!name.endsWith('.webp')) continue
  const slug = name.slice(0, -5)
  const widths = slug === 'workshop' ? [600, 1020] : slug === 'koleksi' ? [384, 704]
    : articleIllustration({ slug }) ? [400, 720] : []
  for (const width of widths) {
    await sharp('public/ilustrasi/' + name)
      .resize(width)
      .webp({ quality: 75, effort: 5 })
      .toFile(dir + '/' + slug + '-' + width + '.webp')
  }
}
