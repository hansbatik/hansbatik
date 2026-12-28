// Public metadata travels with its quote under the same consent and publish flags.
// Older text-only and [name, path] entries don't imply a rating.
const marker = '\n\n[hb-review-v1]'

function validPhoto(path: string) {
  return /^cms\/[a-f0-9-]{36}\.webp$/.test(path)
}

function googleSource(stars: unknown, url: unknown) {
  if (typeof stars === 'number' && Number.isInteger(stars) && stars >= 1 && stars <= 5 &&
      typeof url === 'string' && /^https:\/\/maps\.app\.goo\.gl\/[A-Za-z0-9_-]{6,64}$/.test(url)) {
    return { stars, url }
  }
}

export function reviewText(body: string, byline: string, path: string, stars = 0, url = '') {
  const name = byline.trim()
  if (!body.trim() || body.includes(marker)) throw Error('Periksa isi ulasan.')
  if (name.length > 90) throw Error('Gunakan nama tampilan maksimal 90 karakter.')
  if (path && !validPhoto(path)) throw Error('Pilih foto dari pustaka Hans Batik.')
  const link = url.trim().split('?')[0]
  if (stars !== 0 || url.trim()) {
    if (!googleSource(stars, link))
      throw Error('Pilih 1–5 bintang dan salin tautan ulasan dari Google Maps (https://maps.app.goo.gl/…).')
    return body.trim() + marker + JSON.stringify([name, path, stars, link])
  }
  return body.trim() + (name || path ? marker + JSON.stringify([name, path]) : '')
}

export function readReview(raw: string) {
  const [body, meta] = raw.split(marker)
  if (meta) {
    try {
      const v: unknown = JSON.parse(meta)
      if (Array.isArray(v) && typeof v[0] === 'string' && typeof v[1] === 'string') {
        const source = googleSource(v[2], v[3])
        return { body, byline: v[0].slice(0, 90), path: validPhoto(v[1]) ? v[1] : '',
          ...(source ? { source } : {}) }
      }
    } catch { /* Keep the quote only. */ }
  }
  return { body, byline: '', path: '' }
}
