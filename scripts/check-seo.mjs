// Audit public HTML and first-party sharing images only, without logging in or posting data.
import assert from 'node:assert/strict'
import { mediaBase } from '../src/model.ts'
import { storefront, productionOrigin } from '../worker/publicPage.ts'
const base = process.argv[2] || storefront
const live = process.argv[3] !== '--staging'
assert.ok(base === storefront || productionOrigin(base, base), 'Gunakan origin HTTPS domain utama')
const get = async (url, asset = false) => {
  assert.ok(
    new URL(url).origin === base || (asset && new URL(url).href.startsWith(mediaBase + 'cms/')),
  )
  const r = await fetch(url, { redirect: 'manual', signal: AbortSignal.timeout(30000) })
  assert.equal(r.status, 200, url)
  return r
}
const robots = await (await get(base + '/robots.txt')).text()
if (live) {
  assert.ok(robots.includes('Sitemap: ' + base + '/sitemap.xml'))
  assert.doesNotMatch(robots, /^Disallow: \/$/m)
} else assert.match(robots, /^Disallow: \/$/m)
const admin = await get(base + '/admin/login')
assert.match(admin.headers.get('x-robots-tag') || '', /noindex/)
await admin.body?.cancel()
for (const path of ['/katalog?q=batik','/katalog?daftar=favorit','/blog?kategori=motif','/?ref=ig']) {
  const res = await get(base + path)
  assert.match(res.headers.get('x-robots-tag') || '', /noindex/)
  assert.match(await res.text(), /name="robots" content="noindex,nofollow"/)
}
const xml = await (await get(base + '/sitemap.xml')).text()
const urls = Array.from(xml.matchAll(/<loc>([^<]+)<\/loc>/g), (match) => match[1])
assert.ok(urls.includes(base + '/'))
assert.equal(new Set(urls).size, urls.length)
const images = new Set(),
  titles = new Set(),
  descs = new Set()
async function check(url) {
  const { pathname, search } = new URL(url)
  assert.ok(!search && !/^\/(admin|api)(\/|$)/.test(pathname))
  const response = await get(url)
  assert.match(response.headers.get('x-robots-tag') || '', live ? /^index, follow/ : /noindex/)
  const html = await response.text()
  assert.ok(html.includes('name="robots" content="' + (live ? 'index,follow,max-image-preview:large' : 'noindex,nofollow') + '"'), url)
  assert.equal((html.match(/<h1[ >]/g) || []).length, 1, url)
  assert.ok(html.includes('rel="canonical" href="' + url + '"'), url)
  assert.ok(html.includes('property="og:url" content="' + url + '"'), url)
  const graph = JSON.parse(html.split('type="application/ld+json">')[1].split('</script>')[0])[
    '@graph'
  ]
  const has = (type) => graph.some((entry) => entry['@type'] === type)
  if (pathname === '/') assert.ok(has('WebSite'))
  else assert.ok(has('BreadcrumbList'), url)
  if (pathname.startsWith('/produk/')) assert.ok(has('Product'), url)
  if (pathname.startsWith('/blog/')) assert.ok(has('Article'), url)
  const title = html.match(/<title>([^<]+)<\/title>/)?.[1]
  const desc = html.match(/name="description" content="([^"]+)"/)?.[1]
  assert.ok(title && !titles.has(title), 'Judul kosong atau berulang ' + url)
  assert.ok(desc && !descs.has(desc), 'Deskripsi kosong atau berulang ' + url)
  titles.add(title)
  descs.add(desc)
  const image = html.match(/property="og:image" content="([^"]+)"/)?.[1]
  assert.ok(image && html.includes('name="twitter:image" content="' + image + '"'), url)
  assert.match(html, /property="og:image:alt" content="[^"]+"/)
  images.add(image)
}
async function batch(items, fn) {
  for (let i = 0; i < items.length; i += 4) await Promise.all(items.slice(i, i + 4).map(fn))
}
await batch(urls, check)
await batch([...images], async (url) => {
  const res = await get(url, true)
  assert.match(res.headers.get('content-type') || '', /^image\//, url)
  assert.ok((await res.arrayBuffer()).byteLength > 0)
})
console.log(
  'Lulus',
  urls.length,
  'halaman,',
  images.size,
  'gambar pratinjau,',
  titles.size,
  'judul dan',
  descs.size,
  'deskripsi unik',
)
