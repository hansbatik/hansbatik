import { createRoot, hydrateRoot } from 'react-dom/client'

import { Home } from './Home'
import '@fontsource/inter/latin-400.css'
import '@fontsource/inter/latin-600.css'
import '@fontsource/cormorant-garamond/latin-600-italic.css'
import './style.css'
import './shop.css'
const el = document.getElementById('root')!
if (/^\/admin(\/|$)/.test(location.pathname)) {
  document.title = 'Admin · Hans Batik'
  import('./admin/Admin')
    .then(({ Admin }) => createRoot(el).render(<Admin />))
    .catch(() => {
      el.textContent = 'Dashboard gagal dimuat. Periksa koneksi lalu muat ulang.'
    })
} else
  hydrateRoot(
    el,
    <Home {...JSON.parse(document.getElementById('public-data')!.textContent || '{}')} />,
  )
