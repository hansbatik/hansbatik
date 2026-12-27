// Store the optional public caption with the quote, under the same consent and publish flags.
// Old text-only entries remain readable. Only CMS image paths are accepted.
const marker = '\n\n[hb-review-v1]'
export function reviewText(body: string, byline: string, path: string) {
  const name = byline.trim()
  if (!body.trim() || body.includes(marker)) throw Error('Periksa isi ulasan.')
  if (name.length > 90) throw Error('Gunakan nama tampilan maksimal 90 karakter.')
  if (path && !valid(path)) throw Error('Pilih foto dari pustaka Hans Batik.')
  return body.trim() + (name || path ? marker + JSON.stringify([name,path]) : '')
}
function valid(path:string) {
  return /^cms\/[a-f0-9-]{36}\.webp$/.test(path)
}
export function readReview(raw:string) {
  const [body,meta] = raw.split(marker)
  if (meta) {
    try {
      const v:unknown = JSON.parse(meta)
      if (Array.isArray(v) && typeof v[0]==='string' && typeof v[1]==='string') {
        return {body,byline:v[0].slice(0,90),path:valid(v[1])?v[1]:''}
      }
    } catch { /* Keep the quote only. */ }
  }
  return {body,byline:'',path:''}
}
