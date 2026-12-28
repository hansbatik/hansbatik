import type { RatingSummary } from '../src/model.ts'

// Only the scheduled Worker talks to Google. Never request review text or author data.
export type RatingEnv = {
  GBP_RATING?: KVNamespace
  GBP_PUBLIC_SUMMARY?: string
  GBP_LOCATION_ID?: string
  GBP_CLIENT_ID?: string
  GBP_CLIENT_SECRET?: string
  GBP_REFRESH_TOKEN?: string
}

const ttl = 48 * 3600
function config(env: RatingEnv) {
  const id = env.GBP_LOCATION_ID
  if (env.GBP_PUBLIC_SUMMARY !== 'approved' || !id || !/^\d{1,25}$/.test(id) ||
      !env.GBP_RATING || !env.GBP_CLIENT_ID || !env.GBP_CLIENT_SECRET || !env.GBP_REFRESH_TOKEN) return
  return { kv: env.GBP_RATING, key: 'summary:' + id, name: 'locations/' + id + '/reviewSummary',
    client: env.GBP_CLIENT_ID, secret: env.GBP_CLIENT_SECRET, refresh: env.GBP_REFRESH_TOKEN }
}

function numbers(raw: unknown) {
  if (!raw || typeof raw !== 'object') return
  const { averageRating, reviewCount } = raw as Record<string, unknown>
  if (typeof averageRating !== 'number' || !Number.isInteger(averageRating * 10) ||
      averageRating < 1 || averageRating > 5 || typeof reviewCount !== 'number' ||
      !Number.isSafeInteger(reviewCount) || reviewCount < 1) return
  return { averageRating, reviewCount }
}

export async function refreshRating(env: RatingEnv) {
  const cfg = config(env)
  if (!cfg) return
  const token = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST', redirect: 'error', signal: AbortSignal.timeout(8000),
    body: new URLSearchParams({ grant_type: 'refresh_token', client_id: cfg.client,
      client_secret: cfg.secret, refresh_token: cfg.refresh }),
  })
  if (!token.ok) throw Error('Google rating authorization failed')
  const { access_token } = await token.json<{ access_token?: string }>()
  if (typeof access_token !== 'string' || !access_token) throw Error('Google rating token unavailable')
  const res = await fetch('https://businessprofilereviews.googleapis.com/v1alpha/' + cfg.name, {
    redirect: 'error', signal: AbortSignal.timeout(8000),
    headers: { Authorization: 'Bearer ' + access_token },
  })
  if (!res.ok) throw Error('Google rating unavailable')
  const raw = await res.json<{name?: string}>()
  const summary = numbers(raw)
  if (!summary || raw.name !== cfg.name) throw Error('Unexpected rating or location')
  await cfg.kv.put(cfg.key, JSON.stringify({ ...summary, checked: Date.now() }), { expirationTtl: ttl })
}

export async function currentRating(env: RatingEnv): Promise<RatingSummary | undefined> {
  const cfg = config(env)
  if (!cfg) return
  try {
    const data = await cfg.kv.get<{checked?: number}>(cfg.key, 'json')
    const summary = numbers(data)
    const checked = data?.checked
    if (!summary || typeof checked !== 'number' || !Number.isSafeInteger(checked) ||
        checked > Date.now() || Date.now() - checked >= ttl * 1000) return
    return {
      score: summary.averageRating.toFixed(1).replace('.', ','),
      count: summary.reviewCount,
      asOf: new Intl.DateTimeFormat('id-ID', { timeZone: 'Asia/Jakarta', dateStyle: 'long' }).format(checked),
    }
  } catch {
    return undefined // Home still renders with the dated, manually verified figure.
  }
}
