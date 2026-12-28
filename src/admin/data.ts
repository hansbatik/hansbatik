import { channels, channelKeys, profile } from '../channels.ts'
import { readReview, reviewText } from '../reviews.ts'
import { unpackQuestion } from '../model.ts'
import type { Photo } from '../model'
export type Row = Record<string, any>
export type Snapshot = {
  settings: Row | null
  profile: Row | null
  user: string
  media: Row[]
  products: Row[]
  categories: Row[]
  article_categories: Row[]
  workshops: Row[]
  testimonials: Row[]
  packages: Row[]
  quotation_requests: Row[]
  workshop_requests: Row[]
  [key: string]: Row | Row[] | string | null
}
export type Media = Photo & { id: string; thumb_path: string; version: number }
export const sections = [
  'kategori',
  'unggulan',
  'terbaru',
  'layanan',
  'keunggulan',
  'portofolio',
  'galeri',
  'testimoni',
  'artikel',
  'lokasi',
  'penutup',
]
export const labels: Record<string, string> = {
  dashboard: 'Ringkasan',
  products: 'Produk',
  categories: 'Kategori',
  variants: 'Varian produk',
  packages: 'Paket aksesori',
  workshops: 'Workshop',
  quotation_requests: 'Penawaran',
  workshop_requests: 'Reservasi',
  contact_requests: 'Pesan masuk',
  crm: 'CRM',
  articles: 'Artikel',
  article_categories: 'Kategori artikel',
  portfolios: 'Portofolio',
  gallery: 'Galeri',
  testimonials: 'Testimoni',
  faqs: 'FAQ',
  media: 'Pustaka media',
  settings: 'Pengaturan website',
  profile: 'Profil & keamanan',
  import: 'Impor produk',
}
export const names: Record<string, string> = {
  name: 'Nama',
  code: 'Kode produk',
  slug: 'Slug',
  position: 'Urutan tampil',
  price_mode: 'Jenis harga',
  public_price: 'Harga (Rp)',
  availability: 'Ketersediaan',
  description: 'Deskripsi',
  category_id: 'Kategori',
  title: 'Judul',
  body: 'Isi',
  byline: 'Nama atau inisial yang diizinkan',
  review_stars: 'Rating asli di Google Maps',
  review_url: 'Tautan dari Bagikan ulasan di Google Maps',
  seo_title: 'Judul SEO',
  seo_description: 'Deskripsi meta',
  product_id: 'Produk terkait',
  media_id: 'Foto utama',
  kind: 'Jenis karya',
  question: 'Pertanyaan',
  answer: 'Jawaban',
  display_name: 'Nama tampilan',
  alt: 'Teks alternatif',
  harga: 'Harga (Rp)',
  image: 'Foto',
  minimum: 'Minimum pesanan',
  keterangan: 'Keterangan',
  estimasi: 'Estimasi produksi',
  custom: 'Opsi kustom',
  perawatan: 'Perawatan',
  isi: 'Isi paket',
  announcement: 'Pengumuman',
  subtitle: 'Subjudul',
  hero: 'Foto utama',
  address: 'Alamat',
  hours: 'Jam buka',
  maps: 'Tautan Google Maps',
  tiktok: 'TikTok',
  whatsapp: 'WhatsApp (628…)',
  about: 'Profil toko',
  history: 'Sejarah',
  institutions: 'Instansi dan organisasi di Portofolio',
  uniform: 'Layanan seragam',
  souvenir: 'Layanan aksesori',
  workshop: 'Kegiatan workshop',
  seoTitle: 'Judul SEO beranda',
  seo: 'Deskripsi meta',
  date: 'Tanggal',
  city: 'Kota',
  organization: 'Instansi',
  material: 'Bahan',
  quantity: 'Jumlah',
  notes: 'Catatan',
  budget: 'Anggaran',
  status: 'Status',
  sku: 'SKU',
  price: 'Harga varian (Rp)',
}
export const productDetails = [
  'kain',
  'teknik',
  'motif',
  'ukuran',
  'warna',
  'minimum',
  'estimasi',
  'custom',
  'perawatan',
]
export const offerDetails: Record<string, string[]> = {
  packages: ['isi', 'harga', 'minimum', 'branding', 'keterangan', 'image'],
  workshops: ['harga', 'durasi', 'kapasitas', 'fasilitas', 'syarat', 'keterangan', 'image'],
}
export const fields: Record<string, string[]> = {
  products: [
    'code',
    'name',
    'slug',
    'category_id',
    'position',
    'price_mode',
    'public_price',
    'availability',
    'description',
  ],
  categories: ['name', 'slug', 'position'],
  packages: ['name'],
  workshops: ['name'],
  articles: [
    'title',
    'slug',
    'category_id',
    'product_id',
    'media_id',
    'seo_title',
    'seo_description',
  ],
  article_categories: ['name'],
  portfolios: ['title', 'kind', 'media_id'],
  gallery: ['title', 'position', 'media_id'],
  faqs: ['question', 'answer'],
  media: ['alt'],
  profile: ['display_name'],
  testimonials: ['body','byline','review_stars','review_url','media_id'],
}
export const groups: Record<string, string[]> = {
  'Tampilan beranda': ['title', 'subtitle', 'announcement', 'hero', 'logo'],
  'Kontak & lokasi': ['whatsapp', 'address', 'hours', 'maps'],
  'Kanal resmi': ['instagram', 'facebook', 'tiktok', 'shopee'],
  'Profil & layanan': ['about', 'history', 'institutions', 'uniform', 'souvenir', 'workshop'],
  'Mesin pencari': ['seoTitle', 'seo'],
}
export const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 120)
export const nameOf = (r: Row) =>
  r.name ||
  r.title ||
  r.question ||
  r.alt ||
  (typeof r.body==='string' && readReview(r.body).body.slice(0, 66)) ||
  r.details?.name ||
  r.customer ||
  'Tanpa nama'
export const formatDate = (s: string) =>
  new Date(s).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'Asia/Jakarta',
  })
export function initial(type: string, row?: Row, media: Row[] = []): Row {
  if (type === 'settings') return { content: { sections: sections.join(',') }, ...row }
  if (type === 'profile') return { display_name: '', ...row }
  const item: Row = {
    published: false,
    consent: false,
    position: 0,
    details: {},
    ...(type === 'products'
      ? { price_mode: 'contact', public_price: null, featured: false, variants: [], images: [] }
      : {}),
    ...row,
  }
  for (const f of fields[type] || [])
    if (item[f] === undefined) item[f] = f.endsWith('_id') ? null : ''
  if (type === 'testimonials') {
    const r=readReview(item.body || '')
    item.body=r.body
    item.byline=r.byline
    item.review_stars=r.source?.stars ?? ''
    item.review_url=r.source?.url ?? ''
    item.media_id=media.find(m=>m.path===r.path)?.id || null
  }
  if (type === 'faqs') Object.assign(item, unpackQuestion(item.question))
  return item
}
export const requests = ['quotation_requests', 'workshop_requests', 'contact_requests']
export const publishable = [
  'products',
  'categories',
  'articles',
  'packages',
  'workshops',
  'faqs',
  'portfolios',
  'testimonials',
  'gallery',
]
export function prepare(type: string, row: Row, media: Row[] = []) {
  if (requests.includes(type)) return { id: row.id, version: row.version, status: row.status }
  const item = structuredClone(row)
  if (type === 'faqs' && item.topic) {
    if (!item.question.trim() || !item.answer.trim()) throw Error('Lengkapi pertanyaan dan jawaban.')
    item.question = (item.topic === 'Umum' ? '' : '[' + item.topic + '] ') + item.question.trim()
    delete item.topic
  }
  if (type === 'products') {
    if (!item.category_id) throw Error('Pilih kategori terlebih dahulu.')
    if (item.price_mode === 'contact') item.public_price = null
    else if (item.public_price == null || item.public_price === '')
      throw Error('Isi harga atau pilih Hubungi kami.')
    if (
      item.variants.some((v: Row) => !v.sku.trim()) ||
      new Set(item.variants.map((v: Row) => v.sku.trim().toLowerCase())).size !== item.variants.length
    )
      throw Error('Setiap varian memerlukan SKU yang berbeda.')
  }
  if (['products', 'articles', 'categories'].includes(type) && !item.slug)
    throw Error('Lengkapi slug untuk tautan.')
  if (type === 'settings' && item.content.whatsapp && !/^628\d{7,11}$/.test(item.content.whatsapp))
    throw Error('Gunakan awalan 628 untuk WhatsApp tanpa spasi.')
  if (type === 'settings') {
    if (item.content.maps && !/^https:\/\/[^\s]+$/i.test(item.content.maps))
      throw Error('Gunakan tautan HTTPS lengkap.')
    for (const k of channelKeys) {
      if (!item.content[k]) continue
      const channel = profile(k, item.content[k])
      if (!channel)
        throw Error(
          'Periksa tautan profil ' +
            channels[k].name +
            ' di Kanal resmi. Gunakan alamat HTTPS lengkap milik akun, bukan tautan kiriman.',
        )
      item.content[k] = channel.href
    }
  }
  if (item.published && ['testimonials', 'portfolios', 'gallery'].includes(type) && !item.consent)
    throw Error('Konfirmasi izin publikasi terlebih dahulu.')
  if(type==='testimonials'){
    const image=media.find(m=>m.id===item.media_id)
    if(item.media_id && !image) throw Error('Foto tidak ditemukan. Pilih ulang foto.')
    item.body=reviewText(item.body||'',item.byline||'',image?.path||'',
      Number(item.review_stars || 0),item.review_url||'')
    delete item.review_stars
    delete item.review_url
    delete item.byline
    delete item.media_id
  }
  return item
}
export async function request<T = Row>(path: string, body?: unknown): Promise<T> {
  const res = await fetch(
    '/api/' + path,
    body === undefined
      ? { cache: 'no-store' }
      : body instanceof FormData
        ? { method: 'POST', body }
        : {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body),
          },
  )
  const result = await res.json<Row>().catch(() => null)
  if (res.status === 401 && ['cms', 'crm', 'media', 'password'].includes(path))
    throw Error('Sesi berakhir. Masuk kembali di tab lain, lalu coba simpan lagi.')
  if (!res.ok || !result)
    throw Error(
      res.status === 429
        ? 'Terlalu banyak percobaan. Tunggu sebentar.'
        : res.status === 401
          ? 'Akun atau kata sandi tidak sesuai, atau akses belum aktif.'
          : result?.error || 'Belum berhasil. Periksa koneksi dan coba lagi.',
    )
  return result as T
}
export const errorText = (e: unknown) =>
  e instanceof TypeError
    ? 'Periksa koneksi dan coba lagi.'
    : e instanceof Error
      ? e.message
      : 'Terjadi kesalahan.'
export function write(entity: string, item: Row | Row[], remove_item = false) {
  return request('cms', { entity, item, remove_item })
}
