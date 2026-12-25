import { initial, slugify, productDetails, type Snapshot, type Row } from './data.ts'
export const columns = [
  'kode',
  'nama',
  'kategori',
  'slug',
  'jenis_harga',
  'harga',
  'ketersediaan',
  'deskripsi',
  'urutan',
  ...productDetails,
]
export function safeCell(value: unknown) {
  const text = String(value ?? '')
  return /^[\s\u0000-\u001f]*[=+@-]/.test(text) ? "'" + text : text
}
export function exportRows(data: Snapshot, example = false) {
  const rows = example
    ? [['CONTOH-001', 'Contoh lokal', 'seragam', 'contoh-lokal', 'contact', '', '', '', '0']]
    : data.products.map((p) => [
        p.code,
        p.name,
        data.categories.find((c) => c.id === p.category_id)?.slug,
        p.slug,
        p.price_mode,
        p.public_price,
        p.availability,
        p.description,
        p.position,
        ...productDetails.map((k) => p.details[k]),
      ])
  return [columns, ...rows]
    .map((row) => row.map((cell) => '"' + safeCell(cell).replaceAll('"', '""') + '"').join(','))
    .join('\r\n')
}
export function download(data: Snapshot, example = false) {
  const url = URL.createObjectURL(
    new Blob(['\uFEFF' + exportRows(data, example)], { type: 'text/csv;charset=utf-8' }),
  )
  const a = document.createElement('a')
  a.href = url
  a.download = example ? 'contoh-produk.csv' : 'produk-hans-batik.csv'
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 5000)
}
export function preview(rows: unknown[][], data: Snapshot) {
  const header = rows[0]?.map((v) =>
    String(v ?? '')
      .trim()
      .toLowerCase(),
  )
  if (
    !header ||
    !['kode', 'nama', 'kategori'].every((k) => header.includes(k)) ||
    new Set(header).size !== header.length ||
    header.some((k) => !columns.includes(k))
  )
    throw Error('Gunakan tajuk kolom dari contoh CSV dan jangan ulangi nama kolom.')
  if (rows.length > 251) throw Error('Maksimal 250 baris per berkas.')
  const codes = new Set(data.products.map((r) => r.code.toLowerCase())),
    slugs = new Set(data.products.map((r) => r.slug))
  const result: {
    index: number
    code: string
    name: string
    error: string
    duplicate: boolean
    item: Row
  }[] = []
  rows.slice(1).forEach((row, i) => {
    const get = (k: string) => String(row[header.indexOf(k)] ?? '').trim()
    if (!row.some((v) => String(v ?? '').trim())) return
    const code = get('kode'),
      name = get('nama'),
      category = data.categories.find((c) => c.slug === get('kategori').toLowerCase()),
      slug = get('slug') || slugify(name),
      mode = get('jenis_harga') || 'contact',
      price = get('harga'),
      position = get('urutan') || '0'
    const duplicate = codes.has(code.toLowerCase()) || slugs.has(slug)
    const error =
      !code || !name
        ? 'Kode atau nama kosong'
        : !category
          ? 'Kategori tidak ditemukan'
          : !/^[a-z0-9][a-z0-9-]{0,119}$/.test(slug)
            ? 'Slug tidak valid'
            : !['fixed', 'from', 'contact'].includes(mode) ||
                (mode !== 'contact' && !/^\d{1,13}$/.test(price)) ||
                (mode === 'contact' && price !== '')
              ? 'Periksa jenis harga dan harga'
              : !/^\d{1,6}$/.test(position)
                ? 'Urutan tidak valid'
                : row.length > header.length || row.some((v) => String(v ?? '').length > 1500)
                  ? 'Kolom berlebih atau teks panjang'
                  : duplicate
                    ? 'Kode atau slug duplikat'
                    : ''
    const item = {
      ...initial('products'),
      code,
      name,
      category_id: category?.id,
      slug,
      price_mode: mode,
      public_price: mode === 'contact' ? null : Number(price),
      availability: get('ketersediaan'),
      description: get('deskripsi'),
      position: Number(position),
      details: Object.fromEntries(productDetails.map((k) => [k, get(k)])),
    }
    if (!error) {
      codes.add(code.toLowerCase())
      slugs.add(slug)
    }
    result.push({
      index: i + 2,
      name,
      code,
      error,
      duplicate: error === 'Kode atau slug duplikat',
      item,
    })
  })
  if (!result.length) throw Error('Berkas belum berisi produk.')
  return result
}
export async function readFile(file: File) {
  if (file.size > 2 * 1024 * 1024) throw Error('Ukuran maksimal 2 MB.')
  if (/\.xlsx$/i.test(file.name)) {
    const { readSheet } = await import('read-excel-file/browser')
    return readSheet(file, { worker: false })
  }
  if (!/\.csv$/i.test(file.name)) throw Error('Pilih berkas CSV atau XLSX.')
  const parser = await import('papaparse')
  const parsed = parser.default.parse<string[]>(await file.text(), {
    skipEmptyLines: false,
    delimitersToGuess: [',', ';', '\t'],
  })
  if (parsed.errors.length)
    throw Error('CSV tidak dapat dibaca. Periksa penulisan tanda kutip dan pemisah.')
  if (parsed.data.at(-1)?.join('') === '') parsed.data.pop()
  return parsed.data
}
