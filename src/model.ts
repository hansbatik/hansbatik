export type Photo = { path: string; alt: string; thumb?: string }
type Display = Record<string, string | number | boolean>
export type Product = {
  name: string
  slug: string
  code: string
  category: string
  featured: boolean
  created_at: string
  description?: string
  availability?: string
  price_mode: 'fixed' | 'from' | 'contact'
  price: number | null
  details: Display
  images: Photo[]
  variants: { sku: string; price: number | null; options: Display }[]
}
// Quadrants of seragam.webp. A published photo always takes priority.
const uniformTiles = new Map([
  ['HB-SRG-01', 'korpri'],
  ['HB-SRG-02', 'kahuripan'],
  ['HB-SRG-03', 'lurik'],
  ['HB-SRG-04', 'parang-lumbon'],
])
export function uniformArt(p: Product) {
  return p.category === 'seragam' && !p.images.length ? uniformTiles.get(p.code) : undefined
}
export type Article = {
  seoTitle?: string
  seoDescription?: string
  title: string
  body: string
  category?: string
  date: string
  slug: string
  pic?: Photo
  product?: string
}
export type Offer = {
  name: string
  id: string
  kind: 'suvenir' | 'workshop'
  details: Display
  pic?: Photo
}
export type Store = {
  products: Product[]
  articles: Article[]
  categories: { name: string; slug: string }[]
  offers: Offer[]
  gallery?: { title: string; pic: Photo }[]
  portfolio: { title: string; kind: string; pic: Photo }[]
  reviews: string[]
  faqs: { question: string; answer: string }[]
  settings: Partial<
    Record<
      | 'title'
      | 'subtitle'
      | 'announcement'
      | 'address'
      | 'hours'
      | 'whatsapp'
      | 'maps'
      | 'instagram'
      | 'facebook'
      | 'tiktok'
      | 'shopee'
      | 'about'
      | 'history'
      | 'uniform'
      | 'souvenir'
      | 'workshop'
      | 'seoTitle'
      | 'seo'
      | 'sections',
      string
    >
  > & { hero?: Photo; logo?: Photo }
}
export const empty: Store = {
  settings: {},
  categories: [],
  products: [],
  offers: [],
  articles: [],
  reviews: [],
  portfolio: [],
  faqs: [],
}
export const pages: Record<string, string> = {
  '/': 'Batik Banyumasan di Purwokerto',
  '/katalog': 'Katalog Batik',
  '/seragam': 'Seragam Batik Custom',
  '/suvenir': 'Suvenir & Seminar Kit',
  '/workshop': 'Workshop & Outing Class',
  '/tentang': 'Tentang Hans Batik',
  '/portofolio': 'Portofolio',
  '/blog': 'Inspirasi Batik',
  '/kontak': 'Hubungi Kami',
  '/faq': 'Pertanyaan Umum',
  '/privasi': 'Kebijakan Privasi',
  '/ketentuan': 'Syarat & Ketentuan',
  '/panduan': 'Panduan Pemesanan',
}
export function resolvePage(data: Store, path: string) {
  const product = data.products.find((p) => '/produk/' + p.slug === path)
  const article = data.articles.find((a) => '/blog/' + a.slug === path)
  const title = product?.name || article?.title || pages[path]
  const group = product ? '/katalog' : article ? '/blog' : ''
  return { product, article, title: title || 'Halaman tidak ditemukan', group, missing: !title }
}
export type PageProps = {
  data: Store
  path: string
  query: string
  origin: string
  offline: boolean
  today: string
}
export const mediaBase =
  'https://bbuloqozrylypaqijase.supabase.co/storage/v1/object/public/hans-public/'
export function photo(pic?: Photo) {
  return pic?.path && !pic.path.split('/').some((part) => !part || part === '.' || part === '..')
    ? mediaBase + pic.path.split('/').map(encodeURIComponent).join('/')
    : undefined
}
export function contact({ settings: s }: Store) {
  const phone = /^628\d{7,11}$/.test(s.whatsapp || '') ? s.whatsapp! : '6285712714445'
  const wa = 'https://wa.me/' + phone
  return {
    wa,
    phone,
    chat: (text: string) => wa + '?text=' + encodeURIComponent('Halo Hans Batik, ' + text),
    address: s.address || 'Jl. Menteri Supeno No. 81, Wiradadi, Sokaraja, Banyumas',
    hours: s.hours || 'Setiap hari · 08.00–20.00 WIB',
    maps: s.maps?.startsWith('https://')
      ? s.maps
      : 'https://www.google.com/maps/place/hans+batik/data=!4m2!3m1!1s0x2e655c10c27338b7:0xfd5fd3a62dcf839f',
  }
}
export function money(n: number) {
  return 'Rp' + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.')
}
export function price(p: Product, v?: number | null) {
  if (p.price_mode === 'contact' || (v ?? p.price) == null) return 'Hubungi kami'
  return (p.price_mode === 'from' && v == null ? 'Mulai ' : '') + money((v ?? p.price)!)
}
export function matchProducts(products: Product[], params: URLSearchParams) {
  const get = (s: string) => params.get(s)?.trim() || ''
  const query = get('q')
    .toLowerCase()
    .replace(/aksesoris/g, 'aksesori')
  const inRange = (p: Product) =>
    (!get('min') && !get('max')) ||
    (p.price_mode !== 'contact' &&
      p.price !== null &&
      p.price >= Number(get('min')) &&
      (!get('max') || p.price <= Number(get('max'))))
  let result = products.filter(
    (p) =>
      query
        .split(/\s+/)
        .every((t) =>
          [
            p.name,
            p.code,
            p.description,
            p.category,
            p.details.motif,
            p.details.teknik,
            ...p.variants.map((v) => v.sku),
          ]
            .join(' ')
            .toLowerCase()
            .includes(t),
        ) &&
      (!get('kategori') || get('kategori') === p.category) &&
      (!get('teknik') || get('teknik') === p.details.teknik) &&
      (!get('status') || get('status') === p.availability) &&
      inRange(p),
  )
  if (get('urut') === 'nama') result.sort((a, b) => a.name.localeCompare(b.name, 'id'))
  if (get('urut') === 'terbaru') result.sort((a, b) => b.created_at.localeCompare(a.created_at))
  if (['murah', 'mahal'].includes(get('urut')))
    result.sort((a, b) =>
      a.price == null
        ? Number(b.price != null)
        : b.price == null
          ? -1
          : (a.price - b.price) * (get('urut') === 'murah' ? 1 : -1),
    )
  return result
}
