import { productionOrigin } from './publicPage.ts'
import { cms } from './cms.ts'
type Env = {
  ASSETS: Fetcher
  PUBLIC_ORIGIN?: string
  AUTH_LIMIT?: { limit: (o: { key: string }) => Promise<{ success: boolean }> }
  SUPABASE_URL?: string
  SUPABASE_PUBLISHABLE_KEY?: string
}
function reply(data: unknown, status = 200, cookie?: string) {
  const headers = new Headers({
    'cache-control': 'no-store',
    'x-robots-tag': 'noindex, nofollow',
    'x-content-type-options': 'nosniff',
  })
  if (cookie) headers.set('set-cookie', cookie)
  return Response.json(data, { status, headers })
}
const sessionCookie = (s: string, seconds: number) =>
  '__Host-hans=' + s + '; SameSite=Strict; Secure; HttpOnly; Path=/; Max-Age=' + seconds
const denied = () => reply({ error: 'Akses ditolak' }, 401, sessionCookie('', 0))
const unavailable = () => reply({ error: 'Layanan belum tersedia' }, 503)
export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    const url = new URL(req.url),
      path = url.pathname
    const admin = ['/admin', '/admin/', '/admin/login', '/admin/crm'].includes(path)
    const api = [
      '/api/login',
      '/api/logout',
      '/api/session',
      '/api/catalog',
      '/api/cms',
      '/api/crm',
      '/api/media',
      '/api/password',
      '/api/recover',
      '/api/recovery',
    ].includes(path)
    if (!admin && !api) return reply({ error: 'Halaman tidak ditemukan' }, 404)
    const post =
      [
        '/api/login',
        '/api/logout',
        '/api/media',
        '/api/password',
        '/api/recover',
        '/api/recovery',
      ].includes(path) ||
      (['/api/cms', '/api/crm'].includes(path) && req.method === 'POST')
    if (post ? req.method !== 'POST' : req.method !== 'GET') return reply({}, 405)
    if (
      post &&
      (req.headers.get('origin') !== url.origin ||
        (path === '/api/media'
          ? !req.headers.get('content-type')?.startsWith('multipart/form-data;')
          : req.headers.get('content-type') !== 'application/json'))
    )
      return reply({}, 403)
    const base = env.SUPABASE_URL,
      key = env.SUPABASE_PUBLISHABLE_KEY
    const token = req.headers.get('cookie')?.match(/(?:^|;\s*)__Host-hans=([a-zA-Z0-9._-]+)/)?.[1]
    const go = (s: string) =>
      new Response(null, {
        status: 303,
        headers: { location: s, 'cache-control': 'no-store', 'x-robots-tag': 'noindex' },
      })
    async function shell() {
      const page = await env.ASSETS.fetch(new URL('/', url))
      const response = new Response(page.body, page)
      response.headers.set('cache-control', 'no-store')
      response.headers.set('x-robots-tag', 'noindex, nofollow')
      return response
    }
    if (path === '/admin/login') return shell()
    if (admin && !token) return go('/admin/login')
    if (
      !base ||
      !/^https:\/\/[a-z]{20}\.supabase\.co$/.test(base) ||
      !key?.startsWith('sb_publishable_')
    )
      return unavailable()
    const call = (endpoint: string, auth?: string, body?: unknown) =>
      fetch(base + endpoint, {
        method: body ? 'POST' : 'GET',
        headers: {
          apikey: key,
          'Content-Type': 'application/json',
          ...(auth ? { Authorization: 'Bearer ' + auth } : {}),
        },
        body: body ? JSON.stringify(body) : undefined,
        redirect: 'manual',
        signal: AbortSignal.timeout(8000),
      })
    async function allowed(jwt: string) {
      const r = await call('/auth/v1/user', jwt)
      if (!r.ok) return false
      const a = await call('/rest/v1/rpc/am_i_admin', jwt, {})
      return a.ok && (await a.json()) === true
    }
    try {
      if (path === '/api/catalog') {
        const search = (url.searchParams.get('q') || '')
          .trim()
          .slice(0, 64)
          .replace(/[^\p{L}\p{N} -]/gu, '')
          .trim()
        const params = new URLSearchParams({
          select: 'code,name,slug',
          order: 'name.asc',
          limit: '24',
        })
        const group = search.toLowerCase().replace(/^aksesoris$/, 'aksesori')
        if (group === 'seragam' || group === 'aksesori') {
          params.set('select', 'code,name,slug,categories!inner(slug)')
          params.set('categories.slug', 'eq.' + group)
        } else if (search)
          params.set('or', '(name.ilike.*' + search + '*,code.ilike.*' + search + '*)')
        const r = await call('/rest/v1/products?' + params)
        return r.ok ? reply(await r.json()) : unavailable()
      }
      if (
        ['/api/login', '/api/recover', '/api/recovery'].includes(path) &&
        env.AUTH_LIMIT &&
        !(await env.AUTH_LIMIT.limit({ key: req.headers.get('CF-Connecting-IP') || 'local' })).success
      )
        return reply({}, 429)
      if (path === '/api/recover' || path === '/api/recovery') {
        if (!req.headers.has('content-length') || Number(req.headers.get('content-length')) > 8192)
          return reply({}, 413)
        const body = await req.json<{ email?: string; access?: string }>().catch(() => null)
        if (path === '/api/recover') {
          if (typeof body?.email !== 'string' || body.email.length > 254 || !body.email.includes('@'))
            return reply({}, 400)
          const dest = productionOrigin(url.origin, env.PUBLIC_ORIGIN)
            ? url.origin + '/admin/login'
            : 'https://hansbatik.hansbatikbanyumas.workers.dev/admin/login'
          const r = await call(
            '/auth/v1/recover?redirect_to=' + encodeURIComponent(dest),
            undefined,
            { email: body.email.trim() },
          )
          return reply(
            { ok: r.ok },
            r.status === 429 ? 429 : r.status >= 500 ? 503 : r.ok ? 200 : 400,
          )
        }
        if (!body?.access || !/^[-a-zA-Z0-9_.]+$/.test(body.access) || !(await allowed(body.access)))
          return denied()
        return reply({ ok: true }, 200, sessionCookie(body.access, 900))
      }
      if (path === '/api/login') {
        if (!req.headers.has('content-length') || Number(req.headers.get('content-length')) > 4096)
          return reply({}, 413)
        const body = await req.json<{ email: string; password: string }>().catch(() => null)
        if (!body || typeof body.email !== 'string' || typeof body.password !== 'string')
          return reply({}, 400)
        const r = await call('/auth/v1/token?grant_type=password', undefined, {
          email: body.email.trim(),
          password: body.password,
        })
        if (r.status === 429) return reply({}, 429)
        if (!r.ok) return denied()
        const session = await r.json<{ access_token: string; expires_in: number }>()
        if (!session.access_token || !(await allowed(session.access_token))) return denied()
        return reply(
          { ok: true },
          200,
          sessionCookie(session.access_token, Math.min(session.expires_in, 3600)),
        )
      }
      if (path === '/api/logout') {
        if (token) await call('/auth/v1/logout?scope=local', token, {}).catch(() => null)
        return reply({ ok: true }, 200, sessionCookie('', 0))
      }
      if (!token || !(await allowed(token))) return admin ? go('/admin/login') : denied()
      if (['/api/cms', '/api/crm', '/api/password', '/api/media'].includes(path))
        return await cms({ base, key, token, request: req })
      return admin ? shell() : reply({ admin: true })
    } catch {
      return unavailable()
    }
  },
}
