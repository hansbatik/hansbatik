import { empty, resolvePage, type Store, type Product, type Article } from '../src/model.ts'

// Only the explicitly configured HTTPS origin can be indexed.
// Staging and admin pages always stay out of the index.
export function productionOrigin(origin: string, configured?: string) {
  return (
    origin === configured &&
    /^https:\/\/[a-z0-9](?:[a-z0-9.-]*[a-z0-9])?\.[a-z]{2,}$/.test(origin) &&
    !origin.endsWith('.workers.dev')
  )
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
  const page = { ...empty, settings: data.settings }
  if (path === '/') {
    const latest = [...data.products]
      .sort((a, b) => b.created_at.localeCompare(a.created_at))
      .slice(0, 4)
    const featured = data.products.filter((p) => p.featured).slice(0, 4)
    return {
      ...page,
      categories: data.categories,
      products: data.products.filter((p) => latest.includes(p) || featured.includes(p)).map(card),
      gallery: data.gallery,
      portfolio: data.portfolio.slice(0, 3),
      reviews: data.reviews.slice(0, 3),
      articles: data.articles.slice(0, 3).map(preview),
    }
  }
  if (path === '/katalog') {
    const search = !!new URLSearchParams(query).get('q')?.trim()
    return {
      ...page,
      categories: data.categories,
      products: data.products.map((p) => ({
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
  if (path === '/portofolio') return { ...page, portfolio: data.portfolio }
  if (path === '/faq') return { ...page, faqs: data.faqs }
  if (['/seragam', '/suvenir', '/workshop'].includes(path)) {
    const kind = path.slice(1)
    return {
      ...page,
      offers: data.offers.filter((o) => o.kind === kind),
      portfolio: data.portfolio.filter((p) => p.kind.toLowerCase() === kind),
      faqs: data.faqs,
      categories: kind === 'seragam' ? data.categories : [],
      products:
        kind === 'seragam'
          ? data.products
              .filter((p) => p.category === 'seragam')
              .slice(0, 4)
              .map(card)
          : [],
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
        ...data.products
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
    url.pathname === '/katalog'
      ? ['q', 'kategori', 'min', 'max', 'status', 'teknik', 'urut']
      : url.pathname === '/blog'
        ? ['q', 'kategori']
        : []
  const allowed = new URLSearchParams()
  for (const key of keys) {
    const value = url.searchParams.get(key)
    if (value) allowed.set(key, value.slice(0, 200))
  }
  return allowed.toString()
}
export const descriptions: Record<string, string> = {
  '/': 'Temukan seragam dan aksesori batik Banyumasan di Hans Batik, Sokaraja. Lihat koleksi atau konsultasikan kebutuhan instansi melalui WhatsApp.',
  '/katalog':
    'Cari seragam dan aksesori batik menurut motif, teknik, harga, dan ketersediaan. Pilih koleksi Hans Batik Banyumas untuk kebutuhan Anda.',
  '/seragam':
    'Diskusikan motif, ukuran, jumlah, dan jadwal seragam batik untuk sekolah, kantor, komunitas atau instansi. Ajukan penawaran ke Hans Batik.',
  '/suvenir':
    'Rencanakan suvenir batik dan seminar kit untuk acara Anda. Diskusikan pilihan isi, kemasan, jumlah, dan kebutuhan logo dengan Hans Batik.',
  '/workshop':
    'Ajukan tanggal workshop membatik atau outing class di Sokaraja, Banyumas. Isi jumlah peserta dan tunggu konfirmasi jadwal dari admin.',
  '/kontak':
    'Lihat lokasi Hans Batik di Sokaraja, jam operasional, petunjuk arah, dan cara menghubungi toko melalui WhatsApp atau formulir.',
  '/tentang':
    'Kenali Hans Batik di Sokaraja, Banyumas, dan layanan untuk pembeli retail, sekolah, komunitas serta instansi.',
  '/portofolio':
    'Jelajahi dokumentasi karya Hans Batik menurut jenis kegiatan dan tanyakan contoh yang sesuai dengan kebutuhan acara atau instansi.',
  '/blog':
    'Cari inspirasi seputar motif, perawatan batik, kegiatan membatik, dan pemesanan seragam dari Hans Batik Banyumas.',
  '/faq':
    'Temukan jawaban atas pertanyaan tentang pemesanan batik, pilihan produk dan kunjungan ke Hans Batik.',
  '/panduan':
    'Pelajari langkah pemesanan koleksi, seragam, suvenir dan reservasi kegiatan bersama Hans Batik Banyumas.',
  '/privasi':
    'Pelajari penggunaan data kontak dan permintaan yang Anda kirimkan ke Hans Batik melalui website.',
  '/ketentuan':
    'Baca ketentuan pemesanan, penawaran dan konfirmasi reservasi Hans Batik sebelum mengirim permintaan.',
}
