import type { Row } from './data.ts'
import { safeCell } from './transfer.ts'
export type CRMData = {
  customers: Row[]
  activities: Row[]
  deals: Row[]
  templates: Row[]
  today: string
}
export const segments = [
  'retail',
  'seragam',
  'suvenir',
  'workshop',
  'travel agent',
  'reseller',
  'b2b',
  'kontak',
]
export const stages = [
  'Baru',
  'Dihubungi',
  'Merespons',
  'Potensial',
  'Permintaan sampel',
  'Penawaran',
  'Negosiasi',
  'Deal',
  'Produksi',
  'Selesai',
  'Gagal',
  'Blokir',
]
export const labels: Record<string, string> = {
  name: 'Nama',
  organization: 'Instansi',
  pic: 'PIC',
  role: 'Jabatan',
  whatsapp: 'WhatsApp',
  instagram: 'Instagram',
  email: 'Email',
  address: 'Alamat',
  city: 'Kota',
  province: 'Provinsi',
  segment: 'Segmen',
  source: 'Sumber',
  product: 'Produk',
  quantity: 'Jumlah',
  potential: 'Potensi',
  priority: 'Prioritas',
  stage: 'Tahap',
  last: 'Kontak terakhir',
  next: 'Tindak lanjut',
  annual: 'Tanggal tahunan',
  agenda: 'Agenda',
  notes: 'Catatan',
  do_not_contact: 'Jangan hubungi',
}
export const currency = (v: string | number | bigint) => 'Rp' + BigInt(v || 0).toLocaleString('id-ID')
export const blocked = (r: Row) => !!r.deleted_at || r.do_not_contact || r.stage === 'Blokir'
export const flat = (r: Row) =>
  ({
    ...r.details,
    ...r,
    segment: r.segment || 'retail',
    stage: r.stage || 'Baru',
    priority: r.priority || '',
    next: r.next || '',
  }) as Row
export const keyOf = (r: Row) => ({ id: r.id, version: r.version })
export const dateOf = (stamp: string) =>
  new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Jakarta' }).format(new Date(stamp))
export const displayDate = (s: string) =>
  s
    ? new Date(s.slice(0, 10) + 'T12:00:00Z').toLocaleDateString('id-ID', {
        dateStyle: 'medium',
        timeZone: 'Asia/Jakarta',
      })
    : '—'
export function annualDate(s: string, today: string) {
  if (!s) return ''
  const occurrence = (y: number) => {
    const a = y + s.slice(4)
    return validDay(a) ? a : y + '-02-28'
  }
  const year = Number(today.slice(0, 4)),
    day = occurrence(year)
  return day >= today ? day : occurrence(year + 1)
}
export const validDay = (s: string) =>
  !s.startsWith('0000') &&
  /^\d{4}-\d\d-\d\d$/.test(s) &&
  Number.isFinite(Date.parse(s)) &&
  new Date(s).toISOString().slice(0, 10) === s
export function schedule(r: Row, today: string) {
  if (blocked(r) || !r.next) return ''
  return r.next === today ? 'Hari ini' : r.next < today ? 'Terlambat' : 'Akan datang'
}
export function autoDate(stage: string, today: string, prev: string) {
  const offset = stage === 'Dihubungi' ? 3 : stage === 'Penawaran' ? 7 : 0
  if (!offset) return ['Gagal', 'Selesai', 'Blokir', 'Deal'].includes(stage) ? '' : prev
  return new Date(Date.parse(today) + offset * 86400000).toISOString().slice(0, 10)
}
export function phone(s: string) {
  let p = s
    .trim()
    .replace(/[\s().-]/g, '')
    .replace(/^\+62/, '62')
    .replace(/^08/, '628')
    .replace(/^8/, '628')
  if (s.trim() && !/^628\d{7,11}$/.test(p)) throw Error('Nomor WhatsApp Indonesia tidak valid.')
  return p
}
export function serialize(r: Row, manual = false) {
  const val = (k: string) => String(r[k] ?? '').trim()
  const name = val('name') || val('organization'),
    segment = val('segment').toLowerCase() || 'retail',
    priority = val('priority').toUpperCase()
  const stage = stages.find((s) => s.toLowerCase() === (val('stage') || 'Baru').toLowerCase())
  if (name.length < 2 || name.length > 140)
    throw Error('Isi nama atau instansi sepanjang 2–140 karakter.')
  if (!segments.includes(segment) || !stage || !['', 'A', 'B', 'C'].includes(priority))
    throw Error('Periksa segmen, tahap dan prioritas.')
  if (!/^\d{0,13}$/.test(val('potential')) || !/^\d{0,9}$/.test(val('quantity')))
    throw Error('Potensi dan jumlah perlu diisi dengan angka bulat.')
  if (val('email') && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(val('email')))
    throw Error('Email tidak valid.')
  if (val('instagram') && !/^@?[a-zA-Z0-9_.]{1,30}$/.test(val('instagram')))
    throw Error('Gunakan nama Instagram tanpa URL.')
  for (const k of ['next', 'last', 'annual'])
    if (val(k) && !validDay(val(k))) throw Error('Gunakan tanggal YYYY-MM-DD.')
  if (!/^(ya|tidak|true|false|0|1|)$/i.test(val('do_not_contact')))
    throw Error('Gunakan ya atau tidak untuk Jangan hubungi.')
  const details: Row = {}
  for (const k of Object.keys(labels))
    if (!['name', 'whatsapp', 'segment', 'stage', 'priority', 'next', 'do_not_contact'].includes(k)) {
      if (val(k).length > (k === 'notes' ? 3000 : 350)) throw Error(labels[k] + ' terlalu panjang.')
      details[k] = k === 'instagram' ? val(k).replace(/^@/, '') : val(k)
    }
  return {
    ...keyOf(r),
    name,
    segment,
    stage,
    priority,
    whatsapp: phone(val('whatsapp')),
    details,
    next: val('next'),
    manual,
    do_not_contact: stage === 'Blokir' || /^(true|1|ya)$/i.test(val('do_not_contact')),
  }
}
const norm = (v: string) => v.trim().toLowerCase().replace(/\s+/g, ' ')
export function checkFile(rows: unknown[][], existing: Row[]) {
  if (rows.length > 251) throw Error('Maksimal 250 baris data.')
  const names = new Set(existing.map((r) => norm(r.name))),
    numbers = new Set(existing.map((r) => r.whatsapp).filter(Boolean))
  const header = rows[0]?.map((cell) =>
    Object.keys(labels).find((k) => norm(labels[k]) === norm(String(cell))),
  )
  if (
    !header ||
    !header.includes('name') ||
    header.includes(undefined) ||
    new Set(header).size !== header.length
  )
    throw Error('Gunakan judul kolom dari contoh. Kolom Nama wajib ada.')
  const list = rows.slice(1).flatMap((values, i) => {
    if (!values.some((v) => String(v ?? '').trim())) return []
    const r: Row = {}
    values.forEach((v, j) => {
      if (header[j])
        r[header[j]!] = v instanceof Date ? v.toISOString().slice(0, 10) : String(v ?? '').trim()
    })
    let item: Row | undefined,
      problem = '',
      duplicate = false
    try {
      if (values.length > header.length) throw Error('Ada kolom berlebih.')
      const parsed = serialize(r, !!r.next)
      if (names.has(norm(parsed.name)) || (parsed.whatsapp && numbers.has(parsed.whatsapp))) {
        duplicate = true
        throw Error('Nama atau WhatsApp duplikat.')
      }
      names.add(norm(parsed.name))
      if (parsed.whatsapp) numbers.add(parsed.whatsapp)
      item = parsed
    } catch (e) {
      problem = (e as Error).message
    }
    return [
      { line: i + 2, title: r.name || r.organization || 'Tanpa nama', problem, duplicate, item },
    ]
  })
  if (!list.length) throw Error('Berkas belum berisi data.')
  return list
}
export function csvCustomers(rows: Row[]) {
  const fields = Object.keys(labels)
  return [
    Object.values(labels),
    ...rows.map((r) => {
      const f = flat(r)
      return fields.map((k) => (k === 'do_not_contact' ? (f[k] ? 'ya' : 'tidak') : f[k]))
    }),
  ]
    .map((row) => row.map((v) => '"' + safeCell(v).replaceAll('"', '""') + '"').join(','))
    .join('\r\n')
}
export function matches(r: Row, filters: Row, today: string) {
  const f = flat(r),
    term = norm(filters.search || '')
  const text = norm(
    [
      f.name,
      f.organization,
      f.pic,
      f.whatsapp,
      f.email,
      f.instagram,
      f.city,
      f.province,
      f.product,
      f.source,
    ].join(' '),
  )
  return (
    ['segment', 'priority', 'stage'].every((k) => !filters[k] || filters[k] === f[k]) &&
    (!filters.area || norm([f.city, f.province].join(' ')).includes(norm(filters.area))) &&
    (!filters.due || schedule(r, today) === filters.due) &&
    (!term ||
      text.includes(term) ||
      (/^(\+?62|08|8)[\d -]+$/.test(term) &&
        f.whatsapp?.includes(term.replace(/[+ -]/g, '').replace(/^08/, '628'))))
  )
}
export function metrics(db: CRMData, from = '', to = '') {
  const inRange = (s: string) => !((from && s < from) || (to && s > to))
  const active = db.customers.filter((r) => !r.deleted_at && inRange(dateOf(r.created_at)))
  const paid = db.deals.filter((r) => r.won_at && inRange(dateOf(r.won_at)))
  const wins = new Set(paid.map((d) => d.customer_id)),
    byMonth = new Map<string, bigint>()
  const byId = new Map(db.customers.map((r) => [r.id, r.segment || 'retail']))
  let sales = 0n,
    potential = 0n
  for (const d of paid) {
    const month = dateOf(d.won_at).slice(0, 7),
      amount = BigInt(d.realized || 0)
    sales += amount
    byMonth.set(month, (byMonth.get(month) || 0n) + amount)
  }
  for (const r of active)
    if (!blocked(r) && stages.indexOf(r.stage) < 7) potential += BigInt(r.details.potential || 0)
  const converted = active.filter((c) => wins.has(c.id)).length
  return {
    active,
    paid,
    converted,
    potential,
    sales,
    months: [...byMonth].sort(([a], [b]) => a.localeCompare(b)),
    segments: segments
      .map((s) => ({
        label: s,
        count: active.filter((c) => byId.get(c.id) === s).length,
        sales: paid
          .filter((d) => byId.get(d.customer_id) === s)
          .reduce((sum, d) => sum + BigInt(d.realized || 0), 0n),
      }))
      .filter((s) => s.count || s.sales),
  }
}
