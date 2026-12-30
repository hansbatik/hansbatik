import {
  articleIllustration,
  pages,
  contact,
  resolvePage,
  photo,
  mediaBase,
  productTile,
  type PageProps,
} from '../src/model.ts'
import { officialChannels } from '../src/channels.ts'
import { descriptions, storefront } from './publicPage.ts'

const titles: Record<string, string> = {
  '/': 'Seragam, Aksesori dan Workshop Batik di Sokaraja',
  '/seragam': 'Seragam Batik Custom untuk Instansi dan Sekolah',
  '/aksesori': 'Tas, Dompet, Pouch dan Hampers Batik',
  '/katalog': 'Katalog Seragam dan Aksesori Batik',
  '/workshop': 'Workshop Membatik dan Outing Class di Banyumas',
  '/kontak': 'Kontak, Jam Buka dan Lokasi Hans Batik di Sokaraja',
  '/portofolio': 'Portofolio Seragam dan Busana Batik',
  '/blog': 'Inspirasi Batik, Motif dan Panduan Belanja',
  '/tentang': 'Tentang Hans Batik di Sokaraja, Banyumas',
}

export const encode = (s: string) =>
  s
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
export const json = (data: unknown) => JSON.stringify(data).replaceAll('<', '\\u003c')
function snippet(s: string) {
  const text = s
    .replace(/!?\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/[*#]+/g, '')
    .replace(/\s+/g, ' ')
    .trim()
  if (text.length <= 160) return text
  const short = text.slice(0, 159).replace(/\s+\S*$/, '')
  const end = short.search(/[.!?](?=[^.!?]*$)/)
  return end > 90 ? short.slice(0, end + 1) : short.replace(/[.,:]+$/, '') + '…'
}

function preview({ path, data, origin }: PageProps) {
  const { product, article } = resolvePage(data, path)
  const art = article && articleIllustration(article)
  const image =
    product?.images[0] ||
    article?.pic ||
    data.cover ||
    (path === '/portofolio' ? data.portfolio[0]?.pic : undefined)
  if (image && photo(image))
    return {
      url: photo(image)!,
      alt: image.alt || product?.name || article?.title || 'Galeri Hans Batik',
    }
  if (product && productTile(product))
    return {
      url: origin + '/ilustrasi/preview/' + product.code + '.jpg',
      alt: 'Ilustrasi ' + product.name,
    }
  if (art) return { url: origin + art.src, alt: art.alt }
  const illustrations: Record<string, [string, string]> = {
    '/jasa-jahit': ['panduan-pesan-seragam-batik', 'sketsa kemeja dan blus bersama kain'],
    '/batik-custom': ['memilih-motif-seragam-batik', 'pilihan warna dan motif batik'],
    '/panduan-ukuran': ['panduan-pesan-seragam-batik', 'pita ukur dan sketsa seragam'],
    '/seragam': ['panduan-pesan-seragam-batik', 'kain, sketsa seragam dan pita ukur'],
    '/aksesori': ['memilih-aksesori-batik', 'pouch dan dompet batik'],
    '/katalog': ['koleksi', 'seragam dan tas batik'],
    '/workshop': ['workshop', 'kain batik, gerabah dan tampah lukis'],
    '/tentang': ['tentang', 'pembatik menggambar motif daun talas'],
    '/blog': ['motif-lumbon-banyumas', 'motif daun talas pada kain batik'],
  }
  const preset = illustrations[product ? '/' + product.category : path]
  if (preset)
    return { url: origin + '/ilustrasi/' + preset[0] + '.webp', alt: 'Ilustrasi ' + preset[1] }
  const hero = data.settings.hero
  return {
    url: photo(hero) || origin + '/ilustrasi/banyumas.webp',
    alt:
      hero?.alt ||
      (photo(hero) ? 'Hans Batik' : 'Ilustrasi pasangan berbusana batik dan tas batik'),
  }
}

export function meta(props: PageProps) {
  const { path, data, origin } = props
  const { title, product, article, group, missing } = resolvePage(data, path)
  const { phone, address, hours, maps } = contact(data)
  const canonical = origin + path
  const label = titles[path] || title
  const full =
    article?.seoTitle ||
    (path === '/' && data.settings.seoTitle) ||
    (label.includes('Hans Batik') ? label : label + ' · Hans Batik')
  const desc = snippet(
    (product?.description && product.name + ' · ' + product.description) ||
      article?.seoDescription ||
      article?.body ||
      (path === '/' && data.settings.seo) ||
      descriptions[path] ||
      title + ' · Hans Batik',
  )
  const pic = preview(props)
  const home = origin + '/'
  const brand = { '@type': 'Organization', name: 'Hans Batik', url: home, '@id': home + '#toko' }
  const schema: unknown[] = []
  const sameAs = officialChannels(data.settings).map((c) => c.href)
  const showLocation =
    path === '/kontak' ||
    (path === '/' &&
      (typeof data.settings.sections !== 'string' ||
        data.settings.sections.split(',').some((k) => k.trim() === 'lokasi')))
  if (path === '/' || path === '/kontak') {
    schema.push({
      ...brand,
      '@type': showLocation ? 'LocalBusiness' : 'Organization',
      logo: photo(data.settings.logo) || origin + '/logo.webp',
      telephone: '+' + phone,
      ...(sameAs.length ? { sameAs } : {}),
      ...(showLocation
        ? {
            address: !data.settings.address
              ? {
                  '@type': 'PostalAddress',
                  streetAddress: 'Jl. Menteri Supeno No. 81, Wiradadi',
                  addressLocality: 'Sokaraja, Banyumas',
                  addressRegion: 'Jawa Tengah',
                  addressCountry: 'ID',
                }
              : { '@type': 'PostalAddress', streetAddress: address },
            hasMap: maps,
            ...(!data.settings.hours && hours === 'Setiap hari · 08.00–20.00 WIB'
              ? { openingHours: 'Mo-Su 08:00-20:00' }
              : {}),
          }
        : {}),
      ...(path === '/' ? { image: pic.url } : {}),
    })
    if (path === '/')
      schema.push({
        '@type': 'WebSite',
        name: 'Hans Batik',
        url: home,
        inLanguage: 'id-ID',
        publisher: { '@id': brand['@id'] },
      })
  }
  if (path !== '/' && !missing) {
    const crumbs = ['/', ...(group ? [group] : []), path]
    schema.push({
      '@type': 'BreadcrumbList',
      itemListElement: crumbs.map((item, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: i === 0 ? 'Beranda' : item === path ? title : pages[item],
        item: origin + item,
      })),
    })
  }
  if (article)
    schema.push({
      '@type': 'Article',
      headline: title,
      datePublished: article.date,
      url: canonical,
      mainEntityOfPage: canonical,
      description: desc,
      inLanguage: 'id-ID',
      publisher: brand,
      articleSection: article.category || undefined,
      ...(article.pic || articleIllustration(article) ? { image: pic.url } : {}),
    })
  if (product) {
    const firstPrice = product.variants[0]?.price ?? product.price
    schema.push({
      '@type': 'Product',
      name: title,
      sku: product.code,
      url: canonical,
      description: product.description || undefined,
      ...(product.images.length ? { image: pic.url } : {}),
      ...(product.price_mode === 'fixed' && firstPrice != null
        ? { offers: { '@type': 'Offer', price: firstPrice, priceCurrency: 'IDR', url: canonical } }
        : {}),
    })
  }
  const tags: Record<string, string> = {
    description: desc,
    // Public Search Console verification for the Hans Batik URL-prefix property.
    ...(path === '/' && origin === storefront
      ? { 'google-site-verification': '5e-NjF9PtKaEfYUJqNeGUa6J6Q7XFbUMGs7Mx-K2FSk' }
      : {}),
    'og:title': full,
    'og:site_name': 'Hans Batik',
    'og:description': desc,
    'og:locale': 'id_ID',
    'og:type': article ? 'article' : 'website',
    'og:url': canonical,
    'og:image': pic.url,
    'og:image:alt': pic.alt,
    'twitter:card': 'summary_large_image',
    'twitter:title': full,
    'twitter:description': desc,
    'twitter:image': pic.url,
    'twitter:image:alt': pic.alt,
    ...(article ? { 'article:published_time': article.date } : {}),
  }
  return (
    (photo(data.cover) ? '<link rel="preconnect" href="' + new URL(mediaBase).origin + '">' : '') +
    '<title>' +
    encode(full) +
    '</title><link rel="canonical" href="' +
    encode(canonical) +
    '">' +
    Object.entries(tags)
      .map(
        ([key, value]) =>
          '<meta ' +
          (key.startsWith('og:') || key.startsWith('article:') ? 'property' : 'name') +
          '="' +
          key +
          '" content="' +
          encode(value) +
          '">',
      )
      .join('') +
    '<script type="application/ld+json">' +
    json({ '@context': 'https://schema.org', '@graph': schema }) +
    '</script>'
  )
}
