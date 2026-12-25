import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import app from '../worker/index.ts'
import { initial, prepare } from '../src/admin/data.ts'
import { preview, readFile, exportRows, safeCell } from '../src/admin/transfer.ts'

const base = 'https://test.invalid'
const env = {
  SUPABASE_URL: 'https://abcdefghijklmnopqrst.supabase.co',
  SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_TEST',
}
async function send(path, body, cookie = true) {
  const headers = cookie ? { cookie: '__Host-hans=local' } : {}
  if (!body) return app.fetch(new Request(base + path, { headers }), env)
  const req = new Request(base + path, {
    method: 'POST',
    headers: {
      ...headers,
      origin: base,
      ...(body instanceof FormData ? {} : { 'content-type': 'application/json' }),
    },
    body: body instanceof FormData ? body : JSON.stringify(body),
  })
  req.headers.set('content-length', String((await req.clone().arrayBuffer()).byteLength))
  return app.fetch(req, env)
}
function stub(t, handle, admin = true) {
  t.mock.method(globalThis, 'fetch', async (url, init) => {
    assert.equal(init.redirect, 'manual')
    const path = new URL(url).pathname
    if (path === '/auth/v1/user' && init.method === 'GET') return Response.json({})
    if (path.endsWith('/am_i_admin')) return Response.json(admin)
    return handle(path, init)
  })
}
test('admin content and password changes require a verified admin', async (t) => {
  const seen = []
  stub(
    t,
    (path) => {
      seen.push(path)
      return Response.json({})
    },
    false,
  )
  for (const cookie of [true, false]) {
    for (const [url, body] of [
      ['/api/cms', undefined],
      ['/api/cms', { entity: 'products', item: {} }],
      ['/api/media', new FormData()],
      ['/api/password', { password: 'local-example' }],
    ]) {
      assert.equal((await send(url, body, cookie)).status, 401)
    }
  }
  assert.deepEqual(seen, [])
})
test('snapshot is private and stale writes return a conflict', async (t) => {
  stub(t, (path, init) => {
    assert.equal(init.headers.Authorization, 'Bearer local')
    if (path.endsWith('/cms_read')) return Response.json({ products: [] })
    return Response.json({ message: 'STALE' }, { status: 400 })
  })
  const r = await send('/api/cms')
  assert.deepEqual(await r.json(), { products: [] })
  assert.equal(r.headers.get('cache-control'), 'no-store')
  assert.equal((await send('/api/cms', { entity: 'products', item: { version: 1 } })).status, 409)
})
test('recovery checks admin role, sets a short session and does not expose token', async (t) => {
  stub(t, () => Response.json({}))
  const r = await send('/api/recovery', { access: 'LOCAL_TEST' }, false)
  assert.match(r.headers.get('set-cookie'), /Secure; HttpOnly; Path=\/; Max-Age=900/)
  assert.deepEqual(await r.json(), { ok: true })
  assert.equal((await send('/api/password', { password: 'short' })).status, 400)
})
function upload(bytes) {
  const form = new FormData()
  for (const key of ['original', 'thumbnail'])
    form.append(key, new Blob([bytes], { type: 'image/webp' }), 'image.webp')
  form.append('alt', 'Motif')
  return form
}
test('only WebP accepted and both staged images cleaned up if registration fails', async (t) => {
  const paths = []
  let deleted
  stub(t, (path, init) => {
    if (path.endsWith('/cms_write')) return Response.json({}, { status: 400 })
    if (init.method === 'DELETE') {
      deleted = JSON.parse(init.body).prefixes
      return Response.json(deleted)
    }
    paths.push(path.split('hans-public/')[1])
    return Response.json({})
  })
  assert.equal((await send('/api/media', upload('bad'))).status, 400)
  assert.equal(paths.length, 0)
  assert.equal((await send('/api/media', upload(readFileSync('public/logo.webp')))).status, 503)
  assert.equal(paths.length, 2)
  assert.deepEqual(deleted, paths)
})
test('linked media cannot trigger storage deletion', async (t) => {
  const called = []
  stub(t, (path) => {
    called.push(path)
    return Response.json({ message: 'LINKED' }, { status: 400 })
  })
  assert.equal(
    (await send('/api/cms', { entity: 'media', remove_item: true, item: { id: 'test' } })).status,
    409,
  )
  assert.deepEqual(called, ['/rest/v1/rpc/cms_write'])
})
test('CSV preview validates records and detects duplicates before insert', async () => {
  const data = { categories: [{ id: 'c', slug: 'seragam' }], products: [] }
  const rows = await readFile(new File([exportRows(data, true)], 'example.csv'))
  const v = preview([...rows, rows[1], ['T', 'Tes', 'missing']], data)
  assert.equal(v[0].item.published, false)
  assert.equal(v[1].duplicate, true)
  assert.equal(v[2].index, 4)
  assert.match(v[2].error, /Kategori/)
  assert.equal(safeCell('  =1+1'), "'  =1+1")
  assert.throws(() => preview([rows[0], ...Array(251).fill(rows[1])], data), /250/)
})
test('editors only send request status, protect hidden prices and check consent', () => {
  assert.deepEqual(
    prepare('workshop_requests', { id: 'a', version: 2, status: 'Selesai', phone: 'test' }),
    { id: 'a', version: 2, status: 'Selesai' },
  )
  const row = { ...initial('products'), category_id: 'c', slug: 'tes', public_price: 200 }
  assert.equal(prepare('products', row).public_price, null)
  assert.throws(() => prepare('products', { ...row, variants: [{ sku: 'A' }, { sku: 'a' }] }), /SKU/)
  assert.throws(() => prepare('gallery', { published: true, consent: false }), /izin/)
  assert.throws(() => prepare('settings', { content: { maps: 'javascript:void(0)' } }), /HTTPS/)
})
