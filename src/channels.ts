import type { Store } from './model'

export const channels = {
  instagram: { name: 'Instagram', host: 'instagram.com' },
  tiktok: { name: 'TikTok', host: 'tiktok.com' },
  facebook: { name: 'Facebook', host: 'facebook.com' },
  shopee: { name: 'Shopee', host: 'shopee.co.id' },
}
export const channelKeys = Object.keys(channels) as (keyof typeof channels)[]
export function profile(key: keyof typeof channels, raw?: string) {
  if (!raw) return
  const { host, name } = channels[key]
  try {
    const link = new URL(raw.trim())
    if (
      link.protocol !== 'https:' ||
      link.username ||
      link.password ||
      link.port ||
      ![host, 'www.' + host].includes(link.hostname)
    )
      return
    const slug = link.pathname.replace(/^\/|\/$/g, '')
    if (!/^@?[\w.-]+$/.test(slug)) return
    if (key === 'facebook' && slug === 'profile.php') {
      const id = link.searchParams.get('id')
      if (!id || !/^\d+$/.test(id)) return
      return { name, key, href: link.origin + '/profile.php?id=' + id, handle: name }
    }
    if (key === 'tiktok' ? !slug.startsWith('@') : slug.startsWith('@')) return
    if (
      [
        'reel',
        'p',
        'share',
        'login',
        'explore',
        'watch',
        'redirect',
        'l.php',
        'accounts',
        'stories',
        'shop',
        'search',
        'sharer.php',
      ].includes(slug.toLowerCase())
    )
      return
    return {
      key,
      name,
      href: link.origin + link.pathname,
      handle: key === 'shopee' ? slug : '@' + slug.replace(/^@/, ''),
    }
  } catch {
    return
  }
}
export function officialChannels(settings: Store['settings']) {
  return channelKeys.map((k) => profile(k, settings[k])).filter((x) => x !== undefined)
}
