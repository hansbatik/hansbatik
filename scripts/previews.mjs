// Derive each thumbnail and sharing preview from the published illustration, never customer records.
import sharp from 'sharp'
import { mkdir } from 'node:fs/promises'
import { sheets } from '../src/model.ts'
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
    await tile
      .clone()
      .resize(384)
      .webp({ quality: 82 })
      .toFile(dir + '/' + code + '.webp')
  }
}
