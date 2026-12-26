import test from 'node:test'
import assert from 'node:assert/strict'
import { empty, matchProducts, uniformArt, price } from '../src/model.ts'
test('uniform illustrations follow the SKU and yield to product photos', () => {
  const p = { category: 'seragam', images: [], code: 'HB-SRG-01', price_mode: 'contact', price: null }
  assert.deepEqual(
    [1, 2, 3, 4].map((i) => uniformArt({ ...p, code: 'HB-SRG-0' + i })),
    ['korpri', 'kahuripan', 'lurik', 'parang-lumbon'],
  )
  assert.equal(price(p), 'Hubungi kami')
  assert.equal(uniformArt({ ...p, images: [{ path: 'real.webp' }] }), undefined)
  assert.equal(uniformArt({ ...p, code: 'HB-SRG' }), undefined)
  assert.equal(uniformArt({ ...p, category: 'aksesori' }), undefined)
})
import { pageData, pageQuery, productionOrigin, robots } from '../worker/publicPage.ts'
test('staging stays blocked, only one approved custom HTTPS origin may be indexed', () => {
  const live = 'https://batik.example'
  assert.equal(productionOrigin(live, live), true)
  for (const url of [
    'http://batik.example',
    'https://demo.workers.dev',
    'https://demo.workers.dev:81',
    'https://batik.example/path',
  ])
    assert.equal(productionOrigin(url, url), false)
  assert.equal(productionOrigin(live), false)
  assert.equal(productionOrigin(live + '.example', live), false)
  assert.match(robots(live, false), /Disallow: \/\n$/)
  assert.match(
    robots(live, true),
    /Disallow: \/admin\nDisallow: \/api\/\nSitemap: https:\/\/batik.example\/sitemap.xml/,
  )
})
test('only supported search fields are passed to the client', () => {
  const url = new URL('https://batik.example/katalog?q=biru&other=hapus&min=10&teknik=cap')
  assert.equal(pageQuery(url), 'q=biru&min=10&teknik=cap')
  url.pathname = '/blog'
  assert.equal(pageQuery(url), 'q=biru')
  url.pathname = '/kontak'
  assert.equal(pageQuery(url), '')
})
test('home and detail page payloads keep only required records, catalog still matches SKU', () => {
  const products = Array.from({ length: 100 }, (_, i) => ({
    slug: 'batik-' + i,
    name: 'Batik',
    category: 'seragam',
    created_at: String(i).padStart(3, '0'),
    featured: i < 5,
    price: 25000,
    price_mode: 'fixed',
    details: { motif: 'Daun', teknik: 'Cap' },
    images: [{ path: 'one' }, { path: 'two' }],
    description: 'x'.repeat(1000),
    variants: [{ sku: 'ABC-' + i, price: 30000, options: { warna: 'biru' } }],
  }))
  const articles = Array.from({ length: 30 }, (_, i) => ({
    slug: 'story-' + i,
    body: 'a'.repeat(5000) + 'ekor',
  }))
  const data = { ...empty, products, articles }
  const home = pageData(data, '/', '')
  assert.equal(home.products.length, 8)
  assert.equal(home.articles.length, 3)
  assert.ok(JSON.stringify(home).length < JSON.stringify(data).length * 0.02)
  const catalog = pageData(data, '/katalog', 'q=ABC-88')
  assert.equal(
    matchProducts(catalog.products, new URLSearchParams('q=ABC-88&teknik=Cap'))[0].slug,
    'batik-88',
  )
  const detail = pageData(data, '/produk/batik-88', '')
  assert.equal(detail.products.length, 5)
  assert.deepEqual(detail.products[0], products[88])
  assert.equal(detail.products[1].images.length, 1)
  assert.equal(pageData(data, '/kontak', '').products.length, 0)
  assert.equal(pageData(data, '/blog', '').articles[0].body.length, 115)
  assert.equal(pageData(data, '/blog', 'q=ekor').articles[0].body, articles[0].body)
  assert.equal(pageData(data, '/blog/story-3', '').articles[0].body, articles[3].body)
})

test('product pages surface only their own guides and catalog cards limit copy', () => {
  const p = {
    slug: 'batik',
    images: [],
    details: {},
    description: 'Info utama\nHarga dibahas terpisah.',
  }
  const data = {
    ...empty,
    products: [p],
    articles: [
      { slug: 'pilih', product: 'batik', body: 'Tips' },
      { slug: 'lain', product: 'lain', body: 'Lain' },
    ],
  }
  const page = pageData(data, '/produk/batik', '')
  assert.deepEqual(
    page.articles.map((a) => a.slug),
    ['pilih'],
  )
  assert.equal(page.products[0].description, p.description)
  assert.equal(pageData(data, '/katalog', '').products[0].description, 'Info utama')
})

test('search can find a use case without passing the entire description to a normal grid', () => {
  const product = {
    name: 'Seragam Batik',
    slug: 'seragam',
    category: 'seragam',
    description: 'Untuk tim.\\nUntuk kantor dan sekolah.',
    details: {},
    variants: [],
    images: [],
  }
  const query = 'q=seragam+sekolah'
  const data = pageData({ ...empty, products: [product] }, '/katalog', query)
  assert.equal(matchProducts(data.products, new URLSearchParams(query)).length, 1)
})
