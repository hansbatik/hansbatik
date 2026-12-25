import { createRoot, hydrateRoot } from 'react-dom/client'
import { useState } from 'react'
import { Home } from './Home'
import '@fontsource/inter/latin-400.css'
import '@fontsource/inter/latin-600.css'
import '@fontsource/cormorant-garamond/latin-600-italic.css'
import './style.css'
function Admin() {
  const [info, setInfo] = useState(''),
    [busy, setBusy] = useState(false)
  const signin = location.pathname === '/admin/login'
  async function submit(data: Record<string, string>) {
    if (busy) return
    setBusy(true)
    setInfo('')
    try {
      const r = await fetch(signin ? '/api/login' : '/api/logout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      if (r.ok) location.replace(signin ? '/admin' : '/admin/login')
      else
        setInfo(
          r.status === 401
            ? 'Akun atau kata sandi tidak sesuai, atau akses admin belum aktif.'
            : r.status === 429
              ? 'Terlalu banyak percobaan. Coba lagi nanti.'
              : 'Layanan belum tersedia. Coba lagi nanti.',
        )
    } catch {
      setInfo('Periksa sambungan internet.')
    } finally {
      setBusy(false)
    }
  }
  return (
    <main className="admin">
      <a className="brand" href="/">
        <img src="/logo.webp" alt="" width="48" height="48" />
        Hans Batik
      </a>
      <h1>{signin ? 'Masuk Admin' : location.pathname === '/admin/crm' ? 'CRM' : 'Dashboard'}</h1>
      {signin ? (
        <form
          onSubmit={(e) => {
            e.preventDefault()
            const f = new FormData(e.currentTarget)
            submit({ email: String(f.get('email')), password: String(f.get('password')) })
          }}
        >
          <label>
            Email
            <input name="email" type="email" required autoComplete="username" />
          </label>
          <label>
            Kata sandi
            <input name="password" type="password" required autoComplete="current-password" />
          </label>
          <button disabled={busy} className="action primary">
            {busy ? 'Memeriksa…' : 'Masuk'}
          </button>
        </form>
      ) : (
        <>
          <p>Akses admin terverifikasi. Pengelolaan konten dan CRM masih dalam pengembangan.</p>
          <button className="action primary" disabled={busy} onClick={() => submit({})}>
            Keluar
          </button>
        </>
      )}
      <p role="status">{info}</p>
    </main>
  )
}
const el = document.getElementById('root')!
if (location.pathname.startsWith('/admin')) createRoot(el).render(<Admin />)
else
  hydrateRoot(
    el,
    <Home {...JSON.parse(document.getElementById('public-data')!.textContent || '{}')} />,
  )
