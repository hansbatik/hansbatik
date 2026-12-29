import { collection, latestSelection } from '../src/collection.ts'
import {
  aboutPhotoTitle,
  uniformPhotoTitle,
  photo,
  empty,
  inquiryKind,
  unpackQuestion,
  resolvePage,
  type Store,
  type Product,
  type Article,
} from '../src/model.ts'

// The approved public Worker is the sole fallback until a custom domain is configured.
// Do not extend domain redirects or authentication redirects to other workers.dev hosts.
export const storefront = 'https://hansbatik.hansbatikbanyumas.workers.dev'
export function publicSite(origin: string, configured?: string) {
  return configured ? productionOrigin(origin, configured) : origin === storefront
}

export function productionOrigin(origin: string, configured?: string) {
  return (
    origin === configured &&
    origin.length <= 261 &&
    /^https:\/\/(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/.test(origin) &&
    origin !== 'https://workers.dev' &&
    !origin.endsWith('.workers.dev')
  )
}
// Only the configured domain and its www counterpart, if both are routed to this Worker.
export function domainRedirect(url: URL, method: string, configured?: string) {
  if (!configured || !productionOrigin(configured, configured) || url.origin === configured) return
  if (url.port || !['http:', 'https:'].includes(url.protocol)) return
  const main = new URL(configured).hostname
  const alias = main.startsWith('www.') ? main.slice(4) : 'www.' + main
  if (url.hostname !== main && url.hostname !== alias) return
  if (method !== 'GET' && method !== 'HEAD') {
    return new Response(null, { status: 421, headers: { 'cache-control': 'no-store' } })
  }
  // Keep even a path beginning with two slashes on our own origin.
  return Response.redirect(configured + url.pathname + url.search, 308)
}
export function robots(origin: string, live: boolean) {
  return (
    'User-agent: *\n' +
    (live
      ? 'Disallow: /admin\nDisallow: /api/\nSitemap: ' + origin + '/sitemap.xml\n'
      : 'Disallow: /\n')
  )
}
const card = (p: Product): Product => ({
  ...p,
  description: p.images.length ? undefined : p.description?.split('\n')[0].slice(0, 180),
  images: p.images.slice(0, 1),
  variants: [],
  details: {},
})
const preview = (a: Article): Article => ({
  ...a,
  body: a.body.replace(/!?\[([^\]]+)\]\([^)]+\)/g, '$1').slice(0, 115),
  seoDescription: undefined,
  seoTitle: undefined,
})
export function pageData(data: Store, path: string, query: string): Store {
  const settings = { ...data.settings }
  if (path !== '/portofolio') delete settings.institutions
  const page = { ...empty, settings }
  const portfolio = () =>
    data.portfolio.map((p) => (p.kind.toLowerCase() === 'suvenir' ? { ...p, kind: 'Aksesori' } : p))
  // Resolve selections only from published, consented records on each request.
  const selected = (kind: string, title: string) =>
    data.portfolio.find((p) => p.kind === kind && p.title === title && photo(p.pic))?.pic
  const galleryCover = (title: string) =>
    data.gallery?.find((g) => photo(g.pic) && g.title.trim().toLowerCase() === title.toLowerCase())
  const listed = collection(data.products)
  if (path === '/') {
    const cover = photo(settings.hero)
      ? settings.hero
      : selected('Seragam', 'Batik kuning dengan aksen hijau')
    const latest = latestSelection(listed)
    const featured = listed.filter((p) => p.featured).slice(0, 4)
    return {
      ...page,
      categories: data.categories,
      products: listed.filter((p) => latest.includes(p) || featured.includes(p)).map(card),
      gallery: data.gallery,
      cover,
      portfolio: portfolio()
        .filter((p) => !cover || p.pic?.path !== cover.path)
        .slice(0, 3),
      reviews: data.reviews.slice(0, 3),
      articles: data.articles.slice(0, 3).map(preview),
    }
  }
  if (path === '/tentang') {
    const entry = galleryCover(aboutPhotoTitle)
    return {
      ...page,
      gallery: entry ? [entry] : [],
      cover: entry?.pic ?? selected('Busana', 'Ragam gaya berkain batik'),
    }
  }
  if (path === '/katalog') {
    const search = !!new URLSearchParams(query).get('q')?.trim()
    return {
      ...page,
      categories: data.categories,
      products: listed.map((p) => ({
        ...card(p),
        ...(search ? { description: p.description } : {}),
        details: { teknik: p.details.teknik, motif: p.details.motif },
        variants: search ? p.variants.map((v) => ({ sku: v.sku, price: null, options: {} })) : [],
      })),
    }
  }
  if (path === '/blog')
    return {
      ...page,
      articles: new URLSearchParams(query).get('q') ? data.articles : data.articles.map(preview),
    }
  if (path === '/portofolio') return { ...page, portfolio: portfolio() }
  if (path === '/faq') return { ...page, faqs: data.faqs }
  if (['/seragam', '/aksesori', '/workshop'].includes(path)) {
    const category = path.slice(1)
    const kind = inquiryKind(path)
    const requested = new URLSearchParams(query).get('produk')
    const products = category === 'workshop' ? [] : listed.filter((p) => p.category === category)
    return {
      ...page,
      cover:
        path === '/seragam'
          ? (galleryCover(uniformPhotoTitle)?.pic ??
            selected('Seragam', 'Seragam batik hijau toska'))
          : undefined,
      offers: data.offers.filter((o) => o.kind === kind),
      portfolio: portfolio().filter((p) => p.kind.toLowerCase() === category),
      faqs: data.faqs.filter((f) => unpackQuestion(f.question).topic.toLowerCase() === category),
      categories: products.length ? data.categories : [],
      products: products.filter((p, i) => i < 4 || p.code === requested).map(card),
    }
  }
  const { product, article } = resolvePage(data, path)
  if (product)
    return {
      ...page,
      categories: data.categories,
      articles: data.articles
        .filter((a) => a.product === product.slug)
        .slice(0, 3)
        .map(preview),
      products: [
        product,
        ...listed
          .filter((p) => p !== product && p.category === product.category)
          .slice(0, 4)
          .map(card),
      ],
    }
  if (article)
    return {
      ...page,
      articles: [
        article,
        ...data.articles
          .filter((a) => a !== article && a.category === article.category)
          .slice(0, 3)
          .map(preview),
      ],
    }
  return page
}
export function pageQuery(url: URL) {
  const keys =
    url.pathname === '/panduan'
      ? ['layanan']
      : url.pathname === '/katalog'
        ? ['q', 'kategori', 'daftar', 'min', 'max', 'status', 'teknik', 'urut']
        : url.pathname === '/blog'
          ? ['q', 'kategori']
          : url.pathname === '/aksesori' || url.pathname === '/seragam'
            ? ['produk']
            : []
  const allowed = new URLSearchParams()
  for (const key of keys) {
    const value = url.searchParams.get(key)
    if (value) allowed.set(key, value.slice(0, 200))
  }
  return allowed.toString()
}
export const descriptions: Record<string, string> = {
  '/': 'Jelajahi seragam dan aksesori batik untuk Nusantara. Pilih koleksi untuk Anda, hadiah, atau kebutuhan tim bersama Hans Batik.',
  '/katalog':
    'Cari seragam dan aksesori batik menurut motif, teknik, harga, dan ketersediaan. Pilih koleksi Hans Batik Banyumas untuk kebutuhan Anda.',
  '/jasa-jahit': 'Konsultasikan kain, ukuran, potongan kemeja atau blus, dan biaya jasa jahit batik bersama Hans Batik di Sokaraja.',
  '/batik-custom': 'Siapkan logo dan warna instansi untuk motif batik custom. Diskusikan penempatan pola, bahan, jumlah, serta jadwal bersama Hans Batik.',
  '/panduan-ukuran': 'Ikuti ilustrasi mengukur lebar dada, bahu, panjang baju dan lengan kemeja atau blus sebelum memesan seragam Hans Batik.',
  '/seragam':
    'Pesan seragam batik untuk kantor, sekolah, dan instansi. Lihat contoh seragam, panduan ukuran tim, dan konsultasikan motif serta logo dengan Hans Batik.',
  '/aksesori':
    'Cari tas, dompet, pouch, dan hampers batik untuk oleh-oleh atau hadiah instansi. Tanyakan pilihan motif, ukuran, isi paket, dan harga ke Hans Batik.',
  '/workshop':
    'Pilih workshop membatik, melukis gerabah, atau melukis tampah di Hans Batik, Sokaraja. Tanyakan harga per peserta dan ajukan jadwal outing class.',
  '/kontak':
    'Lihat lokasi Hans Batik di Sokaraja, jam operasional, petunjuk arah, dan cara menghubungi toko melalui WhatsApp atau formulir.',
  '/tentang':
    'Kenali perjalanan Hans Batik sejak 2010 di Purwokerto, cerita motif Lumbon, serta koleksi dan kegiatan membatik di Sokaraja, Banyumas.',
  '/portofolio':
    'Lihat foto seragam dan busana Hans Batik, kenali instansi yang pernah kami layani, dan minta penawaran untuk tim Anda.',
  '/blog':
    'Cari inspirasi seputar motif, perawatan batik, kegiatan membatik, dan pemesanan seragam dari Hans Batik Banyumas.',
  '/faq':
    'Cari informasi harga, stok, ukuran seragam, hampers, ongkir, pembayaran, dan jadwal workshop atau outing class di Hans Batik.',
  '/panduan':
    'Ikuti langkah belanja satuan, minta penawaran seragam atau aksesori, dan ajukan tanggal outing class. Gunakan contoh pesan WhatsApp untuk menghubungi Hans Batik.',
  '/privasi':
    'Ketahui cara Hans Batik menggunakan data formulir dan riwayat pesanan, serta cara meminta salinan, koreksi, atau penghapusan data Anda.',
  '/ketentuan':
    'Baca ketentuan pesanan seragam dan aksesori, jadwal workshop, pembayaran, pengiriman, pembatalan, serta cara menyampaikan keluhan kepada Hans Batik.',
}
