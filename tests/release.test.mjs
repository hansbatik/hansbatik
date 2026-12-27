import test from 'node:test'
import assert from 'node:assert/strict'
import {
  empty,
  findQuestions,
  unpackQuestion,
  historyEntries,
  articleIllustration,
  articleExcerpt,
  institutionGroups,
  matchProducts,
  productTile,
  price,
  workshopPanel,
  workshopChoices,
  workshopPrice,
} from '../src/model.ts'
test('uniform illustrations follow the SKU and yield to product photos', () => {
  const p = { category: 'seragam', images: [], code: 'HB-SRG-01', price_mode: 'contact', price: null }
  assert.deepEqual(
    [1, 2, 3, 4].map((i) => productTile({ ...p, code: 'HB-SRG-0' + i })),
    ['top-left', 'top-right', 'bottom-left', 'bottom-right'],
  )
  assert.equal(price(p), 'Hubungi kami')
  assert.equal(productTile({ ...p, images: [{ path: 'real.webp' }] }), undefined)
  assert.equal(productTile({ ...p, code: 'HB-SRG' }), undefined)
  assert.equal(productTile({ ...p, category: 'aksesori' }), undefined)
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

test('accessory art stays separate from uniforms and yields to real photos', () => {
  const p = { category: 'aksesori', images: [], code: 'HB-AKS-01' }
  assert.deepEqual(
    [1, 2, 3, 4].map((i) => productTile({ ...p, code: 'HB-AKS-0' + i })),
    ['top-left', 'top-right', 'bottom-left', 'bottom-right'],
  )
  assert.equal(productTile({ ...p, category: 'seragam' }), undefined)
  assert.equal(productTile({ ...p, images: [{ path: 'tas.webp' }] }), undefined)
})
test('accessory page keeps legacy offers, portfolio and the requested item outside its four cards', () => {
  const data = {
    ...empty,
    offers: [{ kind: 'suvenir' }, { kind: 'workshop' }],
    portfolio: [{ kind: 'Suvenir' }],
    products: [
      ...Array.from({ length: 7 }, (_, i) => ({
        category: 'aksesori',
        code: 'item-' + i,
        images: [],
      })),
      { category: 'seragam', images: [] },
    ],
  }
  const query = pageQuery(new URL('https://example.invalid/aksesori?produk=item-6&other=x'))
  assert.equal(query, 'produk=item-6')
  const result = pageData(data, '/aksesori', query)
  assert.deepEqual(
    result.products.map((p) => p.code),
    ['item-0', 'item-1', 'item-2', 'item-3', 'item-6'],
  )
  assert.equal(result.portfolio[0].kind, 'Aksesori')
  assert.deepEqual(result.offers, [{ kind: 'suvenir' }])
})

test('published workshop cards match the illustration order and defer to uploaded photos', () => {
  const offers = ['Melukis Tampah', 'Membatik', 'Melukis Gerabah', 'Baru'].map((name) => ({
    name,
    kind: 'workshop',
    details: {},
  }))
  const data = { ...empty, offers: [...offers, { name: 'Paket', kind: 'suvenir' }] }
  const results = workshopChoices(pageData(data, '/workshop', '').offers)
  assert.deepEqual(
    results.map((o) => o.name),
    ['Membatik', 'Melukis Gerabah', 'Melukis Tampah', 'Baru'],
  )
  assert.deepEqual(results.map(workshopPanel), [0, 1, 2, -1])
  assert.equal(workshopPanel({ ...results[0], pic: { path: 'real.webp' } }), -1)
  assert.equal(workshopPanel({ ...results[0], kind: 'suvenir' }), -1)
  assert.equal(pageData(data, '/aksesori', '').offers.length, 1)
})
test('workshops have a contact price until a numeric fee is published', () => {
  for (const harga of [undefined, null, ''])
    assert.equal(workshopPrice({ details: { harga } }), 'Hubungi kami')
  assert.equal(workshopPrice({ details: { harga: 42500 } }), 'Rp42.500')
})

test('about timeline supports years, line breaks and unstructured copy from the editor', () => {
  assert.deepEqual(historyEntries(), [])
  assert.deepEqual(
    historyEntries('2010 — Awal\r\nGaleri batik\r\n\r\n2016 - Berikutnya\nPusat oleh-oleh'),
    [
      { year: '2010', heading: 'Awal', body: 'Galeri batik' },
      { year: '2016', heading: 'Berikutnya', body: 'Pusat oleh-oleh' },
    ],
  )
  assert.deepEqual(historyEntries('Cerita kami.'), [{ body: 'Cerita kami.' }])
})
test('about cover only uses an explicitly titled public gallery entry', () => {
  const other = { title: 'Lainnya', pic: { path: 'other.webp' } }
  const cover = { title: ' Tentang Hans Batik ', pic: { path: 'about.webp' } }
  assert.deepEqual(pageData({ ...empty, gallery: [other] }, '/tentang', '').gallery, [])
  assert.deepEqual(pageData({ ...empty, gallery: [other, cover, cover] }, '/tentang', '').gallery, [
    cover,
  ])
})

test('portfolio separates approved names from photos and limits previews to their page', () => {
  const institutions = 'Sekolah\r\nNama 1\r\nNama 2\r\n \r\nOrganisasi\r\nNama 3'
  const data = {
    ...empty,
    settings: { institutions },
    portfolio: ['Seragam', 'Busana', 'Seragam', 'Busana'].map((kind) => ({ kind })),
  }
  const all = pageData(data, '/portofolio', '')
  assert.deepEqual(institutionGroups(all.settings.institutions), [
    { sector: 'Sekolah', names: ['Nama 1', 'Nama 2'] },
    { sector: 'Organisasi', names: ['Nama 3'] },
  ])
  assert.deepEqual(institutionGroups(''), [])
  assert.equal(all.portfolio.length, 4)
  assert.equal(pageData(data, '/', '').portfolio.length, 3)
  assert.equal(pageData(data, '/seragam', '').portfolio.length, 2)
  for (const path of ['/', '/seragam', '/tentang'])
    assert.equal(pageData(data, path, '').settings.institutions, undefined)
})

test('article covers prefer uploaded photos and excerpts end at a word boundary', () => {
  const slug = 'motif-lumbon-banyumas'
  assert.equal(articleIllustration({ slug })?.src, '/ilustrasi/' + slug + '.webp')
  assert.equal(articleIllustration({ slug, pic: { path: 'real.webp' } }), undefined)
  assert.equal(articleIllustration({ slug: 'unrelated' }), undefined)
  assert.equal(articleExcerpt('Pilih **batik**.\n\n## Detail'), 'Pilih batik.')
  assert.ok(articleExcerpt('kain batik '.repeat(14)).endsWith('batik kain…'))
})

import { initial, prepare } from '../src/admin/data.ts'
test('FAQ topics survive editing and legacy questions are preserved', () => {
  const row = { question: '[Workshop] Kapan?', answer: 'Hubungi admin.' }
  const item = initial('faqs', row)
  assert.equal(item.topic, 'Workshop')
  assert.equal(item.question, 'Kapan?')
  assert.equal(prepare('faqs', item).question, row.question)
  assert.equal(prepare('faqs', { ...item, topic: 'Seragam' }).question, '[Seragam] Kapan?')
  assert.equal(prepare('faqs', { ...item, topic: 'Umum' }).question, 'Kapan?')
  assert.deepEqual(unpackQuestion('Jam buka?'), { topic: 'Umum', question: 'Jam buka?' })
  assert.throws(() => prepare('faqs', { ...item, question: ' ' }))
})
test('FAQ search covers both question and answer and service pages only load their own entries', () => {
  const faqs = ['Seragam', 'Workshop', 'Aksesori', 'Pesanan'].map((t) => ({
    question: '[' + t + '] Harga?',
    answer: 'Tanya admin.',
  }))
  const data = { ...empty, faqs }
  assert.equal(findQuestions(faqs, '', ' admin   HARGA ').length, 4)
  assert.equal(findQuestions(faqs, 'Workshop', 'ADMIN')[0].question, 'Harga?')
  assert.equal(findQuestions(faqs, 'Workshop', 'tas').length, 0)
  assert.equal(pageData(data, '/faq', '').faqs.length, 4)
  for (const [i, url] of ['/seragam', '/workshop', '/aksesori'].entries())
    assert.deepEqual(pageData(data, url, '').faqs, [faqs[i]])
  assert.equal(
    pageQuery(new URL('https://example.org/panduan?layanan=workshop&name=test')),
    'layanan=workshop',
  )
})

import { policies } from '../src/policies.ts'
import { pages } from '../src/model.ts'
import { descriptions } from '../worker/publicPage.ts'

test('privacy and terms have stable jump links, contact drafts and page descriptions', () => {
  for (const url of ['/privasi', '/ketentuan']) {
    const { sections, message } = policies[url]
    assert.ok(pages[url] && descriptions[url].length <= 160)
    const ids = new Set(['bantuan', 'utama', 'menu', 'nav', 'root'])
    for (const [id, title, ...paragraphs] of sections) {
      assert.match(id, /^[a-z-]+$/)
      assert.ok(!ids.has(id) && title && paragraphs.length)
      ids.add(id)
    }
    assert.ok(message && !/\d/.test(message))
  }
})

import { catalogOptions, collection, latestSelection, mixed } from '../src/collection.ts'
const samples = ['aksesori', 'seragam'].flatMap((category) =>
  Array.from({ length: 4 }, (_, i) => ({
    slug: category + '-' + i,
    code: category + i,
    category,
    price_mode: 'contact',
    price: null,
    images: [],
    details: {},
    created_at: '2026-12-' + (25 - i),
  })),
)
const general = {
  category: 'seragam',
  code: 'HB-SRG',
  slug: 'seragam-batik',
  details: {},
  images: [],
  variants: [],
  created_at: '2026-10-01',
}

test('collection links stay usable but do not duplicate category cards', () => {
  const store = { ...empty, products: [general, ...samples] }
  assert.deepEqual(collection([general]), [general])
  assert.equal(pageData(store, '/katalog', '').products.length, 8)
  assert.equal(pageData(store, '/produk/seragam-batik', '').products[0].code, 'HB-SRG')
  assert.equal(pageData(store, '/seragam', '').products[0].code, 'seragam0')
  assert.equal(mixed(samples).length, 8)
  assert.deepEqual(
    latestSelection(pageData(store, '/', '').products).map((p) => p.code),
    ['seragam0', 'aksesori0', 'seragam1', 'aksesori1'],
  )
  assert.equal(latestSelection(samples.slice(0, 4)).length, 4)
})
test('unavailable filters do not hide contact-only products even via old links', () => {
  const query = 'min=10&max=100&urut=mahal&kategori=seragam&teknik=cap&status=siap'
  const options = catalogOptions(samples, query)
  assert.equal(options.priced, false)
  assert.equal(options.params.toString(), 'kategori=seragam')
  assert.equal(matchProducts(samples, options.params).length, 4)
  const listed = [
    ...samples,
    {
      ...samples[4],
      price: 50,
      price_mode: 'fixed',
      availability: 'siap',
      details: { teknik: 'cap' },
    },
  ]
  const active = catalogOptions(listed, query)
  assert.equal(active.params.toString(), query)
  assert.equal(matchProducts(listed, active.params).length, 1)
})
test('uniform quotes carry only an existing product reference for their category', () => {
  const query = pageQuery(new URL('https://example.org/seragam?produk=seragam5&phone=no'))
  assert.equal(query, 'produk=seragam5')
  const store = { ...empty, products: [...samples, { ...samples[4], code: 'seragam5' }] }
  assert.equal(pageData(store, '/seragam', query).products.at(-1).code, 'seragam5')
  assert.equal(pageData(store, '/seragam', 'produk=aksesori1').products.length, 4)
})
