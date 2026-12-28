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
// Codes in reading order on each illustration sheet. Photos take priority.
export const sheets = new Map([
  ['seragam', ['HB-SRG-01', 'HB-SRG-02', 'HB-SRG-03', 'HB-SRG-04']],
  ['aksesori', ['HB-AKS-01', 'HB-AKS-02', 'HB-AKS-03', 'HB-AKS-04']],
])
const quadrants = ['top-left', 'top-right', 'bottom-left', 'bottom-right']
export function productTile(p: Product) {
  const index = sheets.get(p.category)?.indexOf(p.code) ?? -1
  return !p.images.length && index >= 0 ? quadrants[index] : undefined
}
// Preserve the existing CRM segment and package associations.
export const inquiryKind = (path: string) => (path === '/aksesori' ? 'suvenir' : path.slice(1))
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
// Reading order of the three panels in workshop.webp.
const workshopNames = ['Membatik', 'Melukis Gerabah', 'Melukis Tampah']
export function workshopPanel(offer: Offer) {
  return offer.kind === 'workshop' && !offer.pic ? workshopNames.indexOf(offer.name) : -1
}
export function workshopChoices(offers: Offer[]) {
  const rank = (o: Offer) => {
    const index = workshopNames.indexOf(o.name)
    return index < 0 ? workshopNames.length : index
  }
  return offers.filter((o) => o.kind === 'workshop').sort((a, b) => rank(a) - rank(b))
}
export function workshopPrice(offer: Offer) {
  const value = offer.details.harga
  return typeof value === 'number' ? money(value) : 'Hubungi kami'
}
export type Store = {
  products: Product[]
  articles: Article[]
  categories: { name: string; slug: string }[]
  offers: Offer[]
  cover?: Photo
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
      | 'institutions'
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
export const aboutPhotoTitle = 'Tentang Hans Batik'
export const uniformPhotoTitle = 'Seragam Hans Batik'
// A year and heading on the first line are optional. Plain CMS text still works.
export function historyEntries(history?: string) {
  return (history || '')
    .trim()
    .split(/\r?\n\s*\r?\n/)
    .filter(Boolean)
    .map((paragraph) => {
      const match = paragraph.match(/^(\d{4})\s+[—–-]\s+([^\r\n]+)\r?\n([\s\S]+)$/)
      return match ? { year: match[1], heading: match[2], body: match[3] } : { body: paragraph }
    })
}
export const pages: Record<string, string> = {
  '/': 'Batik untuk Nusantara',
  '/katalog': 'Katalog Batik',
  '/seragam': 'Seragam Batik Custom',
  '/jasa-jahit': 'Jasa Jahit Batik',
  '/batik-custom': 'Batik Custom dengan Logo Instansi',
  '/panduan-ukuran': 'Panduan Ukuran Baju',
  '/aksesori': 'Aksesori',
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
export type RatingSummary = { score: string; count: number; asOf: string }
export type PageProps = {
  rating?: RatingSummary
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
    .split(/\s+/)
  const matches = (p: Product) => {
    if (!query[0]) return true
    const codes = [p.code, ...p.variants.map((v) => v.sku)].join(' ').toLowerCase()
    const text = [p.name, p.description, p.category, p.details.motif, p.details.teknik]
      .join(' ')
      .toLowerCase()
    // Short words like 'tas' should not match the end of 'identitas'.
    const words = text.split(/[^\p{L}\p{N}]+/u)
    return query.every(
      (t) =>
        codes.includes(t) || (t.length <= 3 ? words.some((w) => w.startsWith(t)) : text.includes(t)),
    )
  }
  const inRange = (p: Product) =>
    (!get('min') && !get('max')) ||
    (p.price_mode !== 'contact' &&
      p.price !== null &&
      p.price >= Number(get('min')) &&
      (!get('max') || p.price <= Number(get('max'))))
  let result = products.filter(
    (p) =>
      matches(p) &&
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

export function institutionGroups(text?: string) {
  return (text || '')
    .trim()
    .split(/\r?\n\s*\r?\n/)
    .map((block) => {
      const [sector, ...names] = block
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean)
      return { sector, names }
    })
    .filter((group) => group.names.length > 0)
}

const articleArt = new Map([
  ['motif-lumbon-banyumas', 'Daun talas dan motif Lumbon cokelat pada kain biru tua'],
  ['memilih-motif-seragam-batik', 'Dua kemeja batik, contoh kain, dan pita ukur'],
  ['batik-tulis-dan-batik-cap', 'Canting tulis dan cap bermotif bunga di atas kain'],
  ['padu-padan-tas-batik', 'Tas batik merah bata dengan blus krem dan celana biru'],
  ['panduan-pesan-seragam-batik', 'Kain batik hijau dan sketsa model seragam'],
  ['memilih-aksesori-batik', 'Pouch dan dompet batik dalam kotak anyaman'],
])
export function articleIllustration(article: Pick<Article, 'slug' | 'pic'>) {
  const alt = articleArt.get(article.slug)
  return !article.pic && alt
    ? {
        src: '/ilustrasi/' + article.slug + '.webp',
        alt: 'Ilustrasi ' + alt.charAt(0).toLowerCase() + alt.slice(1),
      }
    : undefined
}
export function articleExcerpt(body: string) {
  const intro = body
    .split('\n')[0]
    .replace(/!?\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/\*+/g, '')
    .trim()
  const sentence = intro.match(/^.{45,113}?[.?!](?=\s|$)/)
  if (sentence) return sentence[0]
  return intro.length < 115 && body.length !== 115
    ? intro
    : intro
        .slice(0, 115)
        .replace(/\s+\S*$/, '')
        .replace(/[,.:]+$/, '') + '…'
}

export const faqTopics = ['Belanja', 'Seragam', 'Aksesori', 'Workshop', 'Pesanan', 'Umum'] as const
export type FaqTopic = (typeof faqTopics)[number]
// The existing FAQ field carries a topic prefix. Untagged entries stay readable.
export function unpackQuestion(question: string) {
  const topic = faqTopics.find((label) => question.startsWith('[' + label + '] '))
  return { topic: topic ?? 'Umum', question: topic ? question.slice(topic.length + 3) : question }
}
export function findQuestions(faqs: Store['faqs'], topic: string, search: string) {
  const words = search.trim().toLowerCase().split(/\s+/)
  return faqs
    .map(({ question, answer }) => ({ ...unpackQuestion(question), answer }))
    .filter((item) => {
      const all = [item.topic, item.question, item.answer].join(' ').toLowerCase()
      return (!topic || item.topic === topic) && words.every((word) => all.includes(word))
    })
}
