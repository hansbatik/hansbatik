import test from 'node:test'
import assert from 'node:assert/strict'
import { meta } from '../worker/seo.ts'
import { prepare } from '../src/admin/data.ts'
import { officialChannels } from '../src/channels.ts'
import { empty, pages } from '../src/model.ts'

const origin = 'https://batik.example'
const settings = {
  instagram: 'https://www.instagram.com/batik.example/',
  tiktok: 'https://www.tiktok.com/@batik.example',
}
const head = (path, data = { ...empty, settings }) =>
  meta({ origin, path, data, query: '', offline: false, today: '2026-12-27' })
const graph = (html) =>
  JSON.parse(html.split('application/ld+json">')[1].split('</script>')[0])['@graph']
test('official accounts are optional and links stay on the correct platform', () => {
  assert.deepEqual(officialChannels({}), [])
  const good = prepare('settings', {
    content: { instagram: settings.instagram + '?utm_source=example', tiktok: settings.tiktok },
  })
  assert.deepEqual(good.content, settings)
  for (const bad of [
    'https://www.instagram.com.example.org/demo',
    'https://instagram.com/p/demo/',
    'http://instagram.com/demo',
    'https://example.org/',
    'https://www.instagram.com/',
  ]) {
    assert.deepEqual(officialChannels({ instagram: bad }), [])
    assert.throws(() => prepare('settings', { content: { instagram: bad } }), /Instagram/)
  }
})
test('business details match visible channels and can be switched off', () => {
  for (const path of ['/', '/kontak']) {
    const store = graph(head(path)).find((s) => s['@type'] === 'LocalBusiness')
    assert.equal(store.address['@type'], 'PostalAddress')
    assert.deepEqual(store.sameAs, Object.values(settings))
    assert.equal(store.openingHours, 'Mo-Su 08:00-20:00')
  }
  const hidden = graph(head('/', { ...empty, settings: { sections: 'kategori' } }))[0]
  assert.equal(hidden.address, undefined)
  assert.equal(hidden.sameAs, undefined)
  const edited = graph(
    head('/', { ...empty, settings: { address: 'Alamat baru', hours: 'Sesuai janji' } }),
  )[0]
  assert.equal(edited.address.streetAddress, 'Alamat baru')
  assert.equal(edited.openingHours, undefined)
})
test('static pages have unique titles, descriptions, canonical URLs and social previews', () => {
  const titles = new Set(),
    descs = new Set()
  for (const path of Object.keys(pages)) {
    const html = head(path)
    assert.ok(html.includes('rel="canonical" href="' + origin + path + '"'))
    assert.match(html, /property="og:image:alt" content=".+?"/)
    assert.match(html, /name="twitter:card" content="summary_large_image"/)
    titles.add(html.match(/<title>(.+?)<\/title>/)[1])
    const desc = html.match(/name="description" content="(.+?)"/)[1]
    assert.ok(desc.length <= 160)
    descs.add(desc)
  }
  assert.equal(titles.size, Object.keys(pages).length)
  assert.equal(descs.size, titles.size)
})
test('share the individual illustration, never invent a product offer or photo', () => {
  const product = {
    slug: 'tes',
    name: 'Seragam A',
    category: 'seragam',
    code: 'HB-SRG-01',
    price_mode: 'contact',
    price: 123456789,
    variants: [],
    images: [],
    description: 'A'.repeat(200),
  }
  const render = () => head('/produk/tes', { ...empty, products: [product] })
  assert.match(render(), /preview\/HB-SRG-01.jpg/)
  assert.doesNotMatch(render(), /123456789/)
  assert.equal(graph(render())[1].image, undefined)
  product.images.push({ path: 'test.webp', alt: 'Baju' })
  product.price_mode = 'fixed'
  assert.match(graph(render())[1].image, /test.webp$/)
  assert.equal(graph(render())[1].offers.price, 123456789)
})
test('editor overrides and quoted titles stay inside their own metadata', () => {
  const article = {
    slug: 'tes',
    title: 'A </script> & B',
    body: 'Tulisan',
    seoTitle: 'Judul & ringkasan',
    seoDescription: 'Teks "kutipan"',
    date: '2026-12-27',
  }
  const html = head('/blog/tes', { ...empty, articles: [article] })
  assert.match(html, /Judul &amp; ringkasan/)
  assert.match(html, /Teks &quot;kutipan&quot;/)
  assert.equal(html.split('</script>').length, 2)
  assert.equal(graph(html)[1].headline, article.title)
})
