type Options = { base: string; key: string; token: string; request: Request }
const send = (body: unknown, status = 200) =>
  Response.json(body, {
    status,
    headers: {
      'Cache-Control': 'no-store',
      'X-Robots-Tag': 'noindex',
      'X-Content-Type-Options': 'nosniff',
    },
  })
const problem = (error: string, status = 400) => send({ error }, status)
const validFile = (path: string) => /^cms\/[a-f0-9-]{36}(-sm)?\.webp$/.test(path)
const validWebp = (bytes: Uint8Array) => {
  const header = new TextDecoder().decode(bytes.subarray(0, 16))
  return (
    bytes.length >= 20 &&
    bytes.length <= 4194304 &&
    header.startsWith('RIFF') &&
    header.slice(8, 15) === 'WEBPVP8' &&
    new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength).getUint32(4, true) ===
      bytes.length - 8
  )
}
export async function cms({ base, key, token, request }: Options) {
  const path = new URL(request.url).pathname
  const crm = path === '/api/crm'
  const remote = (
    endpoint: string,
    method: string,
    body?: BodyInit,
    contentType = 'application/json',
  ) =>
    fetch(base + endpoint, {
      method,
      body,
      headers: { apikey: key, Authorization: 'Bearer ' + token, 'Content-Type': contentType },
      redirect: 'manual',
      signal: AbortSignal.timeout(18000),
    })
  const save = (body: unknown) => remote('/rest/v1/rpc/cms_write', 'POST', JSON.stringify(body))
  async function clean(paths: string[]) {
    const prefixes = paths.filter((p) => validFile(p))
    if (!prefixes.length) return false
    const result = await remote(
      '/storage/v1/object/hans-public',
      'DELETE',
      JSON.stringify({ prefixes }),
    )
    if (!result.ok) return false
    const removed = await result.json<unknown[]>()
    return Array.isArray(removed) && removed.length === prefixes.length
  }
  if (request.method === 'GET') {
    const r = await remote(crm ? '/rest/v1/rpc/crm_read' : '/rest/v1/rpc/cms_read', 'POST', '{}')
    return r.ok ? send(await r.json()) : problem('Data belum dapat dimuat.', 503)
  }
  const size = Number(request.headers.get('content-length') || 0)
  if (!size || size > (path === '/api/media' ? 6_000_000 : 650_000))
    return problem('Berkas atau isian terlalu besar.', 413)
  if (path === '/api/media') {
    const form = await request.formData()
    const main = form.get('original'),
      small = form.get('thumbnail'),
      alt = String(form.get('alt') || '').trim()
    if (
      !main ||
      typeof main === 'string' ||
      !small ||
      typeof small === 'string' ||
      !alt ||
      alt.length > 180
    )
      return problem('Lengkapi foto dan teks alternatif.')
    const images = await Promise.all(
      [main, small].map(async (f) => new Uint8Array(await f.arrayBuffer())),
    )
    if (!images.every(validWebp)) return problem('Format foto harus WebP, maksimal 4 MB.')
    const id = 'cms/' + crypto.randomUUID(),
      paths = [id + '.webp', id + '-sm.webp']
    const uploaded: string[] = []
    try {
      for (const [i, bytes] of images.entries()) {
        const response = await remote(
          '/storage/v1/object/hans-public/' + paths[i],
          'POST',
          bytes,
          'image/webp',
        )
        if (!response.ok) throw Error('storage')
        uploaded.push(paths[i])
      }
      const row = await save({
        entity: 'media',
        item: { bucket: 'hans-public', path: paths[0], thumb_path: paths[1], alt },
      })
      if (!row.ok) throw Error('media')
      return send(await row.json(), 201)
    } catch {
      if (uploaded.length) await clean(uploaded).catch(() => false)
      return problem('Foto gagal disimpan. Periksa jaringan dan coba lagi.', 503)
    }
  }
  const data = await request
    .json<{ entity: string; item: unknown; remove_item?: boolean; password?: string }>()
    .catch(() => null)
  if (!data) return problem('Isian tidak valid.')
  if (path === '/api/password') {
    if (typeof data.password !== 'string' || data.password.length < 12 || data.password.length > 120)
      return problem('Gunakan 12 sampai 120 karakter.')
    const r = await remote('/auth/v1/user', 'PUT', JSON.stringify({ password: data.password }))
    return r.ok
      ? send({ ok: true })
      : problem('Kata sandi gagal diubah. Masuk kembali atau minta tautan baru.')
  }
  if (!data.entity || !data.item || typeof data.item !== 'object') return problem('Lengkapi isian.')
  const r = crm
    ? await remote(
        '/rest/v1/rpc/crm_write',
        'POST',
        JSON.stringify({ entity: data.entity, item: data.item }),
      )
    : await save({
        entity: data.entity,
        item: data.item,
        remove_item: data.remove_item === true,
      })
  if (!r.ok) {
    const err = await r.json<{ code: string; message: string }>().catch(() => null)
    const code = err?.code,
      msg = err?.message
    if (msg === 'STALE') return problem('Data telah berubah. Muat ulang sebelum menyimpan lagi.', 409)
    if (crm && (code === '23505' || msg === 'DUPLICATE'))
      return problem(
        data.entity === 'deal'
          ? 'Nomor transaksi sudah tercatat.'
          : data.entity === 'template'
            ? 'Template telah diubah. Muat ulang data.'
            : 'Nama impor atau WhatsApp sudah tercatat. Periksa juga sampah.',
        409,
      )
    if (code === '23503' || msg === 'LINKED')
      return problem('Data masih digunakan. Lepaskan dari konten terkait terlebih dahulu.', 409)
    if (code === '23505') return problem('Kode, SKU, nama kategori atau slug sudah digunakan.', 409)
    if (msg === 'MEDIA') return problem('Foto tidak tersedia lagi. Muat ulang pustaka.')
    if (msg === 'SLUG') return problem('Periksa slug. Gunakan huruf kecil, angka dan tanda hubung.')
    return problem(
      'Perubahan belum tersimpan. Periksa data dan hak akses.',
      r.status === 403 ? 403 : 400,
    )
  }
  const saved = await r.json<{ path: string; thumb_path: string }>()
  if (!crm && data.entity === 'media' && data.remove_item === true) {
    if (!(await clean([saved.path, saved.thumb_path]).catch(() => false)))
      return send({ warning: 'Entri dihapus. Penghapusan berkas di Storage belum terkonfirmasi.' })
  }
  return send(saved)
}
