import { Camera, ExternalLink, Music2, Users, ShoppingBag } from 'lucide-react'
import { officialChannels } from './channels'
import type { Store } from './model'
const icons = { instagram: Camera, tiktok: Music2, facebook: Users, shopee: ShoppingBag }

export function Channels({ data, compact = false }: { data: Store; compact?: boolean }) {
  const accounts = officialChannels(data.settings)
  if (!accounts.length) return null
  return (
    <nav
      aria-label={compact ? 'Kanal resmi' : 'Temukan Hans Batik'}
      className={compact ? 'social-links compact' : 'social-links'}
    >
      {!compact && <h2>Kanal resmi Hans Batik</h2>}
      {accounts.map(({ key, name, href, handle }) => {
        const Icon = icons[key]
        return (
          <a
            key={key}
            href={href}
            target="_blank"
            rel="me noopener noreferrer"
            aria-label={name + ' ' + handle + ' (tab baru)'}
          >
            <Icon aria-hidden="true" size={compact ? 18 : 24} />
            <span>
              {name}
              {!compact && handle !== name && <small>{handle}</small>}
            </span>
            <ExternalLink aria-hidden="true" size={15} />
          </a>
        )
      })}
    </nav>
  )
}
