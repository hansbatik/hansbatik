import test from 'node:test'
import assert from 'node:assert/strict'
import { empty, photo } from '../src/model.ts'
import { domainRedirect, pageData, productionOrigin, publicSite, storefront } from '../worker/publicPage.ts'
import { meta } from '../worker/seo.ts'

const primary = 'https://batik.example'
const alias = 'https://www.batik.example'
const route = (origin, target, method = 'GET', path = '/produk/contoh?q=a%20b&ref=ig') =>
  domainRedirect(new URL(origin + path), method, target)

test('only a configured domain redirects between www, HTTP and canonical HTTPS', () => {
  for (const from of [alias, 'http://www.batik.example', 'http://batik.example']) {
    const r = route(from, primary)
    assert.equal(r.status, 308)
    assert.equal(r.headers.get('location'), primary + '/produk/contoh?q=a%20b&ref=ig')
  }
  assert.equal(
    route(primary, alias, 'HEAD', '//example.org/').headers.get('location'),
    alias + '//example.org/',
  )
  assert.equal(route(alias, primary, 'POST', '/api/permintaan').status, 421)
  for (const from of [
    primary,
    'https://preview.workers.dev',
    'https://batik.example.org',
    'https://www.batik.example:81',
  ]) {
    assert.equal(route(from, primary), undefined)
  }
  assert.equal(route(alias), undefined)
  for (const bad of [
    'https://batik..example',
    'https://batik-.example',
    'https://workers.dev',
    'https://demo.workers.dev',
    'https://user@batik.example',
  ]) {
    assert.equal(productionOrigin(bad, bad), false)
    assert.equal(route(alias, bad), undefined)
  }
})
test('index the exact approved Worker only until a custom origin takes over', () => {
  assert.ok(publicSite(storefront))
  assert.ok(publicSite(storefront, ''))
  assert.ok(publicSite(primary, primary))
  assert.ok(!publicSite(storefront, primary))
  assert.ok(!publicSite(storefront, 'off'))
  for (const host of [primary, 'http://localhost:8787', storefront.replace('https:', 'http:'),
    storefront.replace('hansbatik.', 'preview-hansbatik.'), storefront + '.example',
    'https://other.hansbatikbanyumas.workers.dev']) assert.ok(!publicSite(host))
})

const portfolio = [
  ['Seragam', 'Batik kuning dengan aksen hijau'],
  ['Busana', 'Ragam gaya berkain batik'],
  ['Seragam', 'Seragam batik hijau toska'],
].map(([kind, title], i) => ({ kind, title, pic: { path: 'cms/' + i + '.webp', alt: title } }))
test('covers and sharing images follow published works without reusing them as product photos', () => {
  for (const [i, path] of ['/', '/tentang', '/seragam'].entries()) {
    const data = pageData({ ...empty, portfolio }, path, '')
    assert.deepEqual(data.cover, portfolio[i].pic)
    assert.ok(
      meta({ data, path, origin: primary }).includes(
        'property="og:image" content="' + photo(data.cover) + '"',
      ),
    )
    if (path === '/') assert.ok(!data.portfolio.includes(portfolio[0]))
    assert.equal(
      pageData({ ...empty, portfolio: portfolio.filter((_, j) => i !== j) }, path, '').cover,
      undefined,
    )
  }
  for (const path of ['/katalog', '/aksesori', '/workshop'])
    assert.equal(pageData({ ...empty, portfolio }, path, '').cover, undefined)
})
test('explicit CMS images take priority over portfolio selections', () => {
  const pic = { path: 'cms/new.webp', alt: 'Pilihan admin' }
  const data = {
    ...empty,
    portfolio,
    settings: { hero: pic },
    gallery: ['Tentang Hans Batik', 'Seragam Hans Batik'].map((title) => ({ title, pic })),
  }
  for (const path of ['/', '/tentang', '/seragam'])
    assert.equal(pageData(data, path, '').cover, pic)
})
