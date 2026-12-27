import { productionOrigin, pageData, pageQuery, robots, descriptions } from './publicPage'
import { renderToString } from 'react-dom/server.edge'
import api from './index'
import { Home } from '../src/Home'
import {
  articleIllustration,
  pages,
  contact,
  resolvePage,
  empty,
  photo,
  type Store,
  type PageProps,
} from '../src/model'
type Env = Parameters<typeof api.fetch>[1] & {
  FORM_LIMIT?: { limit: (opts: { key: string }) => Promise<{ success: boolean }> }
}
const encode = (s: string) =>
  s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
const json = (data: unknown) => JSON.stringify(data).replaceAll('<', '\\u003c')
function meta(props: PageProps) {
  const { path, data, origin } = props,
    { title, product, article, group, missing } = resolvePage(data, path)
  const { phone, address } = contact(data),
    canonical = origin + path
  const desc = (
    product?.description ||
    article?.seoDescription ||
    article?.body.replace(/!?\[([^\]]+)\]\([^)]+\)/g, '$1') ||
    (path === '/' && data.settings.seo) ||
    descriptions[path] ||
    title + ' · Seragam dan aksesori batik di Hans Batik Banyumas, Sokaraja.'
  ).slice(0, 160)
  const art = article && articleIllustration(article)
  const pic = art
    ? origin + art.src
    : path === '/tentang'
      ? photo(data.gallery?.[0]?.pic) || origin + '/ilustrasi/tentang.webp'
      : photo(product?.images[0] || article?.pic || data.settings.hero) || origin + '/logo.webp'
  const crumbs = ['/', ...(group ? [group] : []), path]
  const schema: unknown[] = []
  if (path === '/')
    schema.push({
      '@type': 'LocalBusiness',
      name: 'Hans Batik',
      url: canonical,
      address,
      telephone: '+' + phone,
      image: pic,
    })
  else if (!missing)
    schema.push({
      '@type': 'BreadcrumbList',
      itemListElement: crumbs.map((item, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: i === 0 ? 'Beranda' : item === path ? title : pages[item],
        item: origin + item,
      })),
    })
  if (article)
    schema.push({
      '@type': 'Article',
      headline: title,
      datePublished: article.date,
      url: canonical,
      ...(article.pic || art ? { image: pic } : {}),
    })
  const firstPrice = product?.variants[0]?.price ?? product?.price
  if (product)
    schema.push({
      '@type': 'Product',
      name: title,
      sku: product.code,
      description: product.description || undefined,
      ...(product.images.length ? { image: pic } : {}),
      ...(product.price_mode === 'fixed' && firstPrice != null
        ? { offers: { '@type': 'Offer', price: firstPrice, priceCurrency: 'IDR', url: canonical } }
        : {}),
    })
  const full = encode(
    article?.seoTitle ||
      (path === '/' && data.settings.seoTitle) ||
      (path === '/tentang' ? title : title + ' · Hans Batik'),
  )
  return (
    '<title>' +
    full +
    '</title><meta name="description" content="' +
    encode(desc) +
    '"><link rel="canonical" href="' +
    encode(canonical) +
    '"><meta property="og:title" content="' +
    full +
    '"><meta property="og:description" content="' +
    encode(desc) +
    '"><meta property="og:locale" content="id_ID"><meta property="og:type" content="' +
    (article ? 'article' : 'website') +
    '"><meta property="og:url" content="' +
    encode(canonical) +
    '"><meta property="og:image" content="' +
    encode(pic) +
    '"><script type="application/ld+json">' +
    json({ '@context': 'https://schema.org', '@graph': schema }) +
    '</script>'
  )
}
async function rpc(env: Env, name: string, body: object) {
  if (!env.SUPABASE_URL || !env.SUPABASE_PUBLISHABLE_KEY) throw Error('Missing config')
  const r = await fetch(env.SUPABASE_URL + '/rest/v1/rpc/' + name, {
    method: 'POST',
    headers: { apikey: env.SUPABASE_PUBLISHABLE_KEY, 'Content-Type': 'application/json' },
    redirect: 'manual',
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(8000),
  })
  if (!r.ok) throw Error('Unavailable')
  return r.json()
}
async function submit(request: Request, env: Env) {
  const respond = (status: number) =>
    Response.json(
      { ok: status === 201 },
      { status, headers: { 'cache-control': 'no-store', 'x-robots-tag': 'noindex' } },
    )
  if (request.method !== 'POST') return respond(405)
  if (
    request.headers.get('origin') !== new URL(request.url).origin ||
    request.headers.get('content-type') !== 'application/json'
  )
    return respond(403)
  if (!request.headers.has('content-length') || Number(request.headers.get('content-length')) > 8192)
    return respond(413)
  if (
    env.FORM_LIMIT &&
    !(await env.FORM_LIMIT.limit({ key: request.headers.get('CF-Connecting-IP') || 'local' })).success
  )
    return respond(429)
  const payload = await request.json<Record<string, string>>().catch(() => null)
  if (
    !payload ||
    Object.values(payload).some((v) => typeof v !== 'string') ||
    payload.website ||
    payload.consent !== 'yes' ||
    !payload.name?.trim() ||
    !payload.phone ||
    !['kontak', 'seragam', 'suvenir', 'workshop'].includes(payload.kind)
  )
    return respond(400)
  payload.phone = payload.phone.replace(/[+()\s-]/g, '').replace(/^0/, '62')
  if (!/^628\d{7,11}$/.test(payload.phone)) return respond(400)
  try {
    const result = await rpc(env, 'enquire', { payload })
    return respond(result === 'ok' ? 201 : result === 'limited' ? 429 : 400)
  } catch {
    return respond(503)
  }
}
export default {
  async fetch(request: Request, env: Env) {
    const url = new URL(request.url),
      path = url.pathname
    const live = productionOrigin(url.origin, env.PUBLIC_ORIGIN)
    if (path === '/robots.txt') {
      if (!['GET', 'HEAD'].includes(request.method)) return new Response(null, { status: 405 })
      return new Response(request.method === 'GET' ? robots(url.origin, live) : null, {
        headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' },
      })
    }
    if (path === '/api/permintaan') return submit(request, env)
    if (/^\/(admin|api)(\/|$)/.test(path)) return api.fetch(request, env)
    if (
      /^\/(assets\/|ilustrasi\/|logo\.webp$|motif\.svg$|worker-version\.json$|favicon\.ico$)/.test(
        path,
      )
    )
      return env.ASSETS.fetch(request)
    if (!['GET', 'HEAD'].includes(request.method)) return new Response(null, { status: 405 })
    if (path === '/suvenir' || path === '/suvenir/') {
      url.pathname = '/aksesori'
      return Response.redirect(url, 301)
    }
    if ((path.length > 1 && path.endsWith('/')) || path === '/index.html') {
      url.pathname = path === '/index.html' ? '/' : path.replace(/\/+$/, '')
      return Response.redirect(url, 301)
    }
    let offline = false
    const [data, base] = await Promise.all([
      rpc(env, 'showcase', {}).catch(() => {
        offline = true
        return empty
      }) as Promise<Store>,
      env.ASSETS.fetch(new URL('/', url)),
    ])
    if (path === '/sitemap.xml') {
      const urls = [
        ...Object.keys(pages),
        ...data.products.map((p) => '/produk/' + p.slug),
        ...data.articles.map((a) => '/blog/' + a.slug),
      ]
      return new Response(
        '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
          urls.map((p) => '<url><loc>' + encode(url.origin + p) + '</loc></url>').join('') +
          '</urlset>',
        {
          status: offline ? 503 : 200,
          headers: {
            'content-type': 'application/xml; charset=utf-8',
            'cache-control': 'no-store',
            ...(live && !offline ? {} : { 'x-robots-tag': 'noindex' }),
          },
        },
      )
    }
    const query = pageQuery(url)
    const props = {
      data: pageData(data, path, query),
      path,
      origin: url.origin,
      query,
      offline,
      today: new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 10),
    }
    const { missing } = resolvePage(data, path)
    const indexable = live && !missing && !offline && !url.search
    const body = renderToString(<Home {...props} />)
    const html = (await base.text())
      .replace('noindex,nofollow', indexable ? 'index,follow' : 'noindex,nofollow')
      .replace(/<title>.*?<\/title>/, () => meta(props))
      .replace('<!--app-->', () => body)
      .replace(
        '</body>',
        () => '<script id="public-data" type="application/json">' + json(props) + '</script></body>',
      )
    const headers = new Headers(base.headers)
    for (const key of ['etag', 'content-length', 'content-encoding', 'last-modified'])
      headers.delete(key)
    headers.set('cache-control', 'no-store')
    headers.set('x-robots-tag', indexable ? 'index, follow' : 'noindex, nofollow')
    return new Response(request.method === 'HEAD' ? null : html, {
      headers,
      status: offline && /^\/(produk|blog)\//.test(path) ? 503 : missing ? 404 : 200,
    })
  },
}
