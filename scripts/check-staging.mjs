// Read-only checks on the agreed workers.dev environment. No login or personal data.
import assert from 'node:assert/strict'
import { pages } from '../src/model.ts'
import { storefront as base, robots } from '../worker/publicPage.ts'
const live = !process.argv.includes('--staging')
const revision = process.argv[2]
assert.match(
  revision || '',
  /^[a-f0-9]{12}([a-f0-9]{28})?$/,
  'Supply the expected GitHub main commit SHA',
)
let total = 0
async function get(path, status = 200) {
  const response = await fetch(base + path, {
    redirect: 'manual',
    signal: AbortSignal.timeout(30000),
  })
  assert.equal(response.status, status, path)
  total++
  return response
}
const version = await (await get('/worker-version.json')).json()
assert.equal(version.source, 'workers-builds')
assert.equal(version.revision, revision.slice(0, 12))
assert.equal(await (await get('/robots.txt')).text(), robots(base, live))
const xml = await (await get('/sitemap.xml')).text()
assert.doesNotMatch(xml, /<loc>[^<]*\/(admin|api)\b/)
const descriptions = new Set()
for (const path of Object.keys(pages)) {
  assert.ok(xml.includes('<loc>' + base + path + '</loc>'), path)
  const response = await get(path)
  assert.match(response.headers.get('x-robots-tag') || '', live ? /^index, follow/ : /noindex/)
  assert.match(response.headers.get('content-security-policy') || '', /frame-ancestors 'none'/)
  assert.match(response.headers.get('cache-control') || '', /no-store/)
  const html = await response.text()
  assert.ok(html.includes('rel="canonical" href="' + base + path + '"'), path)
  assert.match(html, /<h1[ >]/)
  assert.match(html, /property="og:title"/)
  assert.match(html, /application\/ld\+json/)
  assert.doesNotMatch(html, /Koleksi belum bisa dimuat/)
  const description = html.match(/name="description" content="([^"]+)"/)?.[1]
  assert.ok(description, path)
  descriptions.add(description)
  if (path === '/') {
    const js = html.match(/src="(\/assets\/[^"]+\.js)"/)?.[1]
    assert.ok(js)
    const asset = await get(js)
    assert.match(asset.headers.get('cache-control') || '', /immutable/)
    await asset.body.cancel()
  }
}
assert.equal(descriptions.size, Object.keys(pages).length)
for (const path of ['/admin', '/admin/crm'])
  assert.equal((await get(path, 303)).headers.get('location'), '/admin/login')
for (const path of ['/api/session', '/api/cms', '/api/crm']) await get(path, 401)
assert.match((await get('/admin/login')).headers.get('x-robots-tag') || '', /noindex/)
for (const path of ['/tidak-ada', '/produk/tidak-ada', '/blog/tidak-ada'])
  assert.match(await (await get(path, 404)).text(), /Halaman tidak ditemukan/)
console.log('Lulus', total, 'GET', version.revision, version.source)
