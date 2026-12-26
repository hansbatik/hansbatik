import { test } from 'node:test'
import assert from 'node:assert/strict'
import { matchProducts, price, photo, empty, resolvePage, contact } from '../src/model.ts'
const item = {
  slug: 'contoh',
  category: 'seragam',
  name: 'Uji',
  code: 'TES',
  details: { teknik: 'Cap', motif: 'Daun' },
  availability: 'Tersedia',
  price: 100,
  price_mode: 'fixed',
  variants: [{ sku: 'A07' }],
}
const hidden = { ...item, slug: 'tas', category: 'aksesori', price_mode: 'contact', price: null }
const find = (q) => matchProducts([item, hidden], new URLSearchParams(q))
test('tas does not match identitas or komunitas', () => {
  const uniform = { ...item, description: 'Seragam untuk identitas komunitas' }
  const bag = { ...hidden, name: 'Tas Batik' }
  assert.deepEqual(matchProducts([uniform, bag], new URLSearchParams('q=TAS')), [bag])
})
test('catalog combines category, type, availability, keyword and price', () => {
  assert.deepEqual(find('kategori=seragam&status=Tersedia&teknik=Cap&q=DAUN+tes&min=100&max=100'), [
    item,
  ])
  assert.deepEqual(find('q=AKSESORIS'), [hidden])
  assert.deepEqual(find('q=A07&max=99'), [])
  assert.deepEqual(find('q=A07&min=50'), [item])
  assert.deepEqual(find('urut=mahal'), [item, hidden])
})
test('do not expose hidden prices, even at variant level', () => {
  assert.equal(price(hidden, 222), 'Hubungi kami')
  assert.equal(price(item, 12000), 'Rp12.000')
  assert.equal(price({ ...item, price_mode: 'from' }), 'Mulai Rp100')
})
test('unpublished detail routes do not resolve', () => {
  assert.equal(resolvePage(empty, '/produk/contoh').missing, true)
  assert.equal(resolvePage(empty, '/blog/contoh').missing, true)
  assert.equal(resolvePage({ ...empty, products: [item] }, '/produk/contoh').product, item)
})
test('asset links stay inside public storage', () => {
  assert.equal(photo({ path: '../hans-private/a.jpg' }), undefined)
  assert.match(photo({ path: 'file/a b.webp' }), /\/hans-public\/file\/a%20b.webp$/)
})
test('contact drafts preserve text without injecting additional parameters', () => {
  const u = new URL(contact(empty).chat('Kain & tas? #7 + 1'))
  assert.equal(u.hostname, 'wa.me')
  assert.equal(u.pathname, '/6285712714445')
  assert.equal(u.searchParams.size, 1)
  assert.match(u.searchParams.get('text'), /Kain & tas\? #7 \+ 1/)
})
