import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  annualDate,
  autoDate,
  phone,
  schedule,
  dateOf,
  serialize,
  checkFile,
  csvCustomers,
  metrics,
  matches,
} from '../src/admin/crmModel.ts'
import { defaults, renderMessage, offers } from '../src/admin/messages.ts'
import app from '../worker/index.ts'
const today = '2026-12-25'
const lead = {
  name: 'Test internal',
  id: 'a',
  segment: 'seragam',
  stage: 'Penawaran',
  priority: 'B',
  whatsapp: '6280000000001',
  details: { city: 'Banyumas', potential: '200000' },
  next: today,
  created_at: '2026-12-24T17:00:01Z',
}
test('WIB rollover, default follow-ups, manual calendar and leap days', () => {
  assert.equal(dateOf(lead.created_at), today)
  assert.equal(autoDate('Penawaran', today, ''), '2027-01-01')
  assert.equal(autoDate('Dihubungi', today, ''), '2026-12-28')
  assert.equal(autoDate('Merespons', today, '2027-01-12'), '2027-01-12')
  assert.equal(annualDate('2024-02-29', today), '2027-02-28')
  assert.equal(schedule(lead, today), 'Hari ini')
  for (const patch of [{ deleted_at: today }, { do_not_contact: true }, { stage: 'Blokir' }])
    assert.equal(schedule({ ...lead, ...patch }, today), '')
})
test('normalization, duplicates within file and active or trashed directory, row numbers and unsafe cells', () => {
  assert.equal(phone(' +62 800-0000-0001 '), lead.whatsapp)
  assert.throws(() => phone('888'), /valid/)
  const rows = checkFile(
    [
      ['Nama', 'WhatsApp'],
      ['Test  Internal', ''],
      ['Lainnya', '0' + lead.whatsapp.slice(2)],
      ['Baru', '08000000002'],
      ['Baru', ''],
      ['Salah', '123'],
    ],
    [lead],
  )
  assert.deepEqual(
    rows.map((r) => r.duplicate),
    [true, true, false, true, false],
  )
  assert.equal(rows[4].line, 6)
  assert.equal(rows.filter((r) => r.item).length, 1)
  assert.match(csvCustomers([{ ...lead, name: '\t=1+1' }]), /"'\t=/)
  assert.throws(() => serialize({ name: 'Pelanggan', next: '2026-02-30' }), /tanggal/)
  assert.ok(matches(lead, { search: '08000', priority: 'B', area: 'BANYU', due: 'Hari ini' }, today))
  assert.ok(!matches(lead, { stage: 'Baru' }, today))
})
test('potential, repeat orders, conversion, segment and period are distinct and exact', () => {
  const db = {
    customers: [lead, { ...lead, id: 'b', stage: 'Deal' }, { ...lead, id: 'c', deleted_at: today }],
    deals: ['12345', '12345', '1'].map((realized, i) => ({
      customer_id: i === 2 ? 'c' : 'b',
      realized,
      won_at: lead.created_at,
    })),
  }
  const r = metrics(db, today, today)
  assert.equal(r.potential, 200000n)
  assert.equal(r.sales, 24691n)
  assert.deepEqual(r.months, [['2026-12', 24691n]])
  assert.equal(r.converted, 1)
  assert.equal(r.active.length, 2)
  assert.equal(r.segments[0].sales, 24691n)
  assert.equal(metrics(db, '2026-12-26').sales, 0n)
})
test('all templates render empty fields and only published offers expose prices or media', () => {
  assert.equal(Object.keys(defaults).length, 13)
  for (const body of Object.values(defaults))
    assert.doesNotMatch(
      renderMessage(body, {}, null, 'https://example.invalid', ''),
      /[{}]|undefined|null/,
    )
  const data = {
    products: [
      { published: false },
      {
        published: true,
        category_id: 'a',
        images: [],
        name: 'Batik',
        slug: 'sample',
        price_mode: 'contact',
        public_price: 70000,
      },
    ],
    categories: [{ id: 'a', published: true }],
    packages: [{ name: 'Tas', published: true, details: { harga: 10000, image: 'x' } }],
    workshops: [],
  }
  const options = offers(data)
  assert.equal(options.length, 2)
  assert.equal(options[0].price, 'Hubungi kami')
  assert.equal(options[1].image, 'x')
  assert.equal(
    renderMessage('{produk} {harga} {link_katalog}', lead, options[1], 'https://example.invalid', ''),
    'Tas Rp10.000 https://example.invalid/aksesori',
  )
})
test('CRM Worker rejects anonymous, cross-origin and non-admin requests, handles conflicts', async (t) => {
  const origin = 'https://test.invalid',
    env = {
      SUPABASE_URL: 'https://abcdefghijklmnopqrst.supabase.co',
      SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_TEST',
    }
  const run = (headers = {}, body) =>
    app.fetch(new Request(origin + '/api/crm', { headers, method: body ? 'POST' : 'GET', body }), env)
  const headers = {
      cookie: '__Host-hans=TEST',
      origin,
      'content-type': 'application/json',
      'content-length': '32',
    },
    body = JSON.stringify({ entity: 'trash', item: { version: 2 } })
  assert.equal((await run()).status, 401)
  assert.equal((await run({ ...headers, origin: 'https://other.invalid' }, body)).status, 403)
  let admin = false
  t.mock.method(globalThis, 'fetch', async (url) =>
    url.endsWith('am_i_admin')
      ? Response.json(admin)
      : url.endsWith('crm_write')
        ? Response.json({ message: 'STALE' }, { status: 400 })
        : Response.json({}),
  )
  assert.equal((await run(headers)).status, 401)
  assert.equal((await run(headers, body)).status, 401)
  admin = true
  assert.equal((await run(headers)).headers.get('cache-control'), 'no-store')
  assert.equal((await run(headers, body)).status, 409)
})
