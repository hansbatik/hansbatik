import { domainRedirect, productionOrigin, pageData, pageQuery, robots } from './publicPage'
import { encode, json, meta } from './seo'
import { renderToString } from 'react-dom/server.edge'
import api from './index'
import { currentRating, refreshRating, type RatingEnv } from './googleRating'
import { Home } from '../src/Home'
import { pages, resolvePage, empty, type Store } from '../src/model'
type Env = Parameters<typeof api.fetch>[1] & RatingEnv & {
  FORM_LIMIT?: { limit: (opts: { key: string }) => Promise<{ success: boolean }> }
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
  async scheduled(_event: ScheduledController, env: Env) {
    await refreshRating(env)
  },
  async fetch(request: Request, env: Env) {
    const url = new URL(request.url),
      path = url.pathname
    const redirect = domainRedirect(url, request.method, env.PUBLIC_ORIGIN)
    if (redirect) return redirect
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
    const [data, base, rating] = await Promise.all([
      rpc(env, 'showcase', {}).catch(() => {
        offline = true
        return empty
      }) as Promise<Store>,
      env.ASSETS.fetch(new URL('/', url)),
      path === '/' ? currentRating(env) : undefined,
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
      rating,
      path,
      origin: url.origin,
      query,
      offline,
      today: new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 10),
    }
    const { missing } = resolvePage(data, path)
    const indexable = live && !missing && !offline && !query
    const body = renderToString(<Home {...props} />)
    const html = (await base.text())
      .replace(
        'noindex,nofollow',
        indexable ? 'index,follow,max-image-preview:large' : 'noindex,nofollow',
      )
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
    headers.set(
      'x-robots-tag',
      indexable ? 'index, follow, max-image-preview:large' : 'noindex, nofollow',
    )
    return new Response(request.method === 'HEAD' ? null : html, {
      headers,
      status: offline && /^\/(produk|blog)\//.test(path) ? 503 : missing ? 404 : 200,
    })
  },
}
