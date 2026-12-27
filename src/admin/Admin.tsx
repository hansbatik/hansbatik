import { lazy, Suspense } from 'react'
import { useEffect, useState, useRef } from 'react'
import {
  LayoutDashboard,
  Shirt,
  Tags,
  Layers,
  Gift,
  Paintbrush,
  ClipboardList,
  CalendarDays,
  Mail,
  Users,
  BookOpen,
  Folder,
  Images,
  Camera,
  Quote,
  HelpCircle,
  Image,
  Settings,
  UserCircle,
  LogOut,
  ArrowUpRight,
  ArrowRight,
  Menu,
  X,
  Trash2,
  Plus,
  Search,
  Copy,
  Edit3,
  RefreshCw,
  Download,
  Upload,
  Check,
} from 'lucide-react'
import {
  labels,
  nameOf,
  formatDate,
  requests,
  publishable,
  request,
  write,
  errorText,
  type Snapshot,
  type Row,
  type Media,
} from './data'
import { Thumbnail, UploadBox } from './Media'
import { Editor, Password } from './Editor'
import { readFile, download, preview } from './transfer'
import './admin.css'
const icons = [
  LayoutDashboard,
  Shirt,
  Tags,
  Layers,
  Gift,
  Paintbrush,
  ClipboardList,
  CalendarDays,
  Mail,
  Users,
  BookOpen,
  Folder,
  Images,
  Camera,
  Quote,
  HelpCircle,
  Image,
  Settings,
  UserCircle,
]
const menu = Object.keys(labels).filter((k) => k !== 'import')
const brand = (
  <a className="brand" href="/">
    <img src="/logo.webp" alt="" width="45" height="45" />
    Hans Batik
  </a>
)
const urlSection = () => {
  const section =
    location.pathname === '/admin/crm' ? 'crm' : new URLSearchParams(location.search).get('bagian')
  return section && Object.hasOwn(labels, section) ? section : 'dashboard'
}
function Login() {
  const [mode, setMode] = useState('login'),
    [info, setInfo] = useState(''),
    [busy, lock] = useState(false)
  useEffect(() => {
    const hash = new URLSearchParams(location.hash.slice(1))
    if (!location.hash) return
    history.replaceState({}, '', location.pathname)
    if (hash.get('type') !== 'recovery' || !hash.get('access_token')) {
      setInfo('Tautan pemulihan tidak valid atau sudah kedaluwarsa.')
      return
    }
    lock(true)
    request('recovery', { access: hash.get('access_token') })
      .then(() => setMode('reset'))
      .catch(() => setInfo('Minta tautan pemulihan baru.'))
      .finally(() => lock(false))
  }, [])
  async function submit(f: HTMLFormElement) {
    if (busy) return
    lock(true)
    setInfo('')
    try {
      await request(mode, Object.fromEntries(new FormData(f)))
      if (mode === 'login') location.replace('/admin')
      else setInfo('Jika akun terdaftar, periksa email untuk melanjutkan pemulihan.')
    } catch (e) {
      setInfo(errorText(e))
    } finally {
      lock(false)
    }
  }
  return (
    <main className="login">
      <div className="login-card">
        {brand}
        <h1>{mode === 'login' ? 'Masuk Admin' : 'Pulihkan akses'}</h1>
        {mode === 'reset' ? (
          <Password recovery />
        ) : (
          <>
            <form
              method="post"
              action="/api/login"
              onSubmit={(e) => {
                e.preventDefault()
                submit(e.currentTarget)
              }}
            >
              <label>
                Email
                <input name="email" type="email" required autoComplete="username" />
              </label>
              {mode === 'login' && (
                <label>
                  Kata sandi
                  <input name="password" type="password" required autoComplete="current-password" />
                </label>
              )}
              <button disabled={busy} className="solid">
                {busy ? 'Mohon tunggu…' : mode === 'login' ? 'Masuk' : 'Kirim tautan pemulihan'}
              </button>
            </form>
            <button
              className="textBtn"
              disabled={busy}
              onClick={() => {
                setMode(mode === 'login' ? 'recover' : 'login')
                setInfo('')
              }}
            >
              {mode === 'login' ? 'Lupa kata sandi?' : 'Kembali ke login'}
            </button>
          </>
        )}
        <p role="status">{info}</p>
      </div>
    </main>
  )
}
function Importer({
  data,
  saved,
  back,
  busyChange,
}: {
  busyChange: (b: boolean) => void
  data: Snapshot
  saved: (text: string) => void
  back: () => void
}) {
  const [rows, set] = useState<ReturnType<typeof preview>>([]),
    [busy, lock] = useState(false),
    [note, show] = useState('')
  const valid = rows.filter((r) => !r.error),
    repeat = rows.filter((r) => r.duplicate).length
  async function read(file: File) {
    lock(true)
    set([])
    show('')
    try {
      set(preview(await readFile(file), data))
    } catch (e) {
      show(errorText(e))
    } finally {
      lock(false)
    }
  }
  async function upload() {
    if (busy || !valid.length) return
    lock(true)
    busyChange(true)
    try {
      await write(
        'import',
        valid.map((r) => r.item),
      )
      saved(valid.length + ' draf produk diimpor.')
    } catch (e) {
      show(errorText(e))
    } finally {
      lock(false)
      busyChange(false)
    }
  }
  return (
    <div>
      <button disabled={busy} onClick={back}>
        ← Kembali ke produk
      </button>
      <h2>Impor produk</h2>
      <section>
        <p>
          Unggah CSV atau lembar pertama XLSX. Maksimal 250 produk dan 2 MB. Gunakan slug kategori.
          Jenis harga adalah fixed (tetap), from (mulai), atau contact (harga kosong). Perubahan hanya
          menambah draf baru.
        </p>
        <button className="textBtn" onClick={() => download(data, true)}>
          Unduh contoh CSV
        </button>
        <label>
          Berkas produk
          <input
            type="file"
            accept=".csv,.xlsx"
            disabled={busy}
            onChange={(e) => {
              const f = e.target.files?.[0]
              if (f) read(f)
              e.target.value = ''
            }}
          />
        </label>
        {busy && <p role="status">Memproses…</p>}
        {note && <p role="alert">{note}</p>}
        {rows.length > 0 && (
          <>
            <h3>
              {valid.length} valid · {repeat} duplikat · {rows.length - valid.length - repeat} salah
            </h3>
            <div className="previewList">
              {rows.map((r) => (
                <p key={r.index}>
                  <b>Baris {r.index}</b> · {r.code} · {r.name} · {r.error || 'Valid'}
                </p>
              ))}
            </div>
            <button className="solid" disabled={busy || !valid.length} onClick={upload}>
              Impor {valid.length} baris valid
            </button>
          </>
        )}
      </section>
    </div>
  )
}
const CRM = lazy(() => import('./CRM'))
const paths: Record<string, string> = { products: 'produk', articles: 'blog' }
function Console() {
  const [data, setData] = useState<Snapshot>(),
    [section, select] = useState(urlSection()),
    [edit, setEdit] = useState<{ type: string; row?: Row }>(),
    [search, find] = useState(''),
    [filter, choose] = useState('')
  const [loading, load] = useState(false),
    [busy, lock] = useState(false),
    [info, show] = useState(''),
    [error, warn] = useState(''),
    [target, ask] = useState<Row>()
  const side = useRef<HTMLDialogElement>(null),
    confirm = useRef<HTMLDialogElement>(null)
  const dirty = useRef(false)
  const [leadId, focusLead] = useState('')
  const type = section === 'variants' ? 'products' : section
  const open = (key: string, row?: Row) => {
    show('')
    warn('')
    setEdit({ type: key, row })
    window.scrollTo(0, 0)
  }
  function go(next: string, push = true, force = false, customerId = '') {
    if (busy || (!force && dirty.current && !window.confirm('Kembali tanpa menyimpan perubahan?')))
      return
    dirty.current = false
    side.current?.close()
    const route = Object.hasOwn(labels, next) ? next : 'dashboard'
    if (push)
      history.pushState(
        {},
        '',
        route === 'crm' ? '/admin/crm' : route === 'dashboard' ? '/admin' : '/admin?bagian=' + route,
      )
    if (section === 'crm' && route !== 'crm') refresh()
    focusLead(customerId)
    select(route)
    find('')
    choose('')
    setEdit(undefined)
    show('')
    warn('')
    window.scrollTo(0, 0)
  }
  async function refresh() {
    load(true)
    warn('')
    try {
      setData(await request<Snapshot>('cms'))
    } catch (e) {
      warn(errorText(e))
    } finally {
      load(false)
    }
  }
  useEffect(() => {
    refresh()
    const restore = (e: PageTransitionEvent) => {
      if (e.persisted) location.reload()
    }
    window.addEventListener('pageshow', restore)
    return () => window.removeEventListener('pageshow', restore)
  }, [])
  useEffect(() => {
    const pop = () => go(urlSection(), false)
    window.addEventListener('popstate', pop)
    const leave = (e: BeforeUnloadEvent) => {
      if (dirty.current || busy) e.preventDefault()
    }
    window.addEventListener('beforeunload', leave)
    return () => {
      window.removeEventListener('popstate', pop)
      window.removeEventListener('beforeunload', leave)
    }
  })
  function saved(message: string) {
    dirty.current = false
    const destination = section === 'import' ? 'products' : section
    if (section === 'import') {
      history.replaceState({}, '', '/admin?bagian=products')
      select(destination)
    }
    setEdit(undefined)
    find('')
    choose('')
    show(message)
    window.scrollTo(0, 0)
    refresh()
  }
  async function logout() {
    if (busy || (dirty.current && !window.confirm('Keluar tanpa menyimpan perubahan?'))) return
    try {
      await request('logout', {})
      dirty.current = false
      setEdit(undefined)
      setData(undefined)
      location.replace('/admin/login')
    } catch (e) {
      warn(errorText(e))
    }
  }
  async function remove() {
    if (!target || busy) return
    lock(true)
    try {
      if (type==='media' && target.path && data?.testimonials?.some((r:Row)=>typeof r.body==='string' && r.body.includes(target.path)))
        throw Error('Lepaskan foto dari testimoni terlebih dahulu.')
      const result = await write(type, { id: target.id, version: target.version }, true)
      saved(result.warning || 'Data dihapus.')
    } catch (e) {
      warn(errorText(e))
      window.scrollTo(0, 0)
    } finally {
      lock(false)
      confirm.current?.close()
      ask(undefined)
    }
  }
  function addMedia(m: Media) {
    setData((current) => current && ({ ...current, media: [m, ...current.media] } as Snapshot))
  }
  const nav = (
    <>
      {brand}
      <nav aria-label="Menu admin">
        {menu.map((k, i) => {
          const Icon = icons[i]
          return (
            <div key={k}>
              {[1, 6, 10, 17].includes(i) && (
                <small>{{ 1: 'Katalog', 6: 'Permintaan', 10: 'Konten', 17: 'Akun' }[i]}</small>
              )}
              <button
                aria-current={
                  k === section || (k === 'products' && section === 'import') ? 'page' : undefined
                }
                disabled={busy}
                onClick={() => go(k)}
              >
                <Icon size={18} />
                {labels[k]}
              </button>
            </div>
          )
        })}
      </nav>
      <button onClick={logout} disabled={busy}>
        <LogOut size={18} />
        Keluar
      </button>
    </>
  )
  const profile = data?.profile?.display_name || 'Admin'
  function panel(d: Snapshot) {
    if (edit)
      return (
        <Editor
          key={edit.type}
          {...edit}
          data={d}
          close={() => {
            dirty.current = false
            setEdit(undefined)
            window.scrollTo(0, 0)
          }}
          saved={saved}
          dirtyChange={() => {
            dirty.current = true
          }}
          busyChange={lock}
          add={addMedia}
        />
      )
    if (section === 'settings' || section === 'profile')
      return (
        <Editor
          key={section}
          type={section}
          row={d[section] ?? undefined}
          data={d}
          close={() => go('dashboard', true, true)}
          saved={saved}
          dirtyChange={() => {
            dirty.current = true
          }}
          busyChange={lock}
          add={addMedia}
        />
      )
    if (section === 'import')
      return <Importer busyChange={lock} data={d} back={() => go('products')} saved={saved} />
    if (section === 'crm')
      return (
        <Suspense fallback={<p role="status">Memuat CRM…</p>}>
          <CRM
            initialId={leadId}
            data={d}
            busyChange={lock}
            changed={(value) => {
              dirty.current = value
            }}
          />
        </Suspense>
      )
    if (section === 'dashboard') {
      const newItems = requests
        .flatMap((k) => (d[k] as Row[]).map((row) => ({ k, row })))
        .sort((a, b) => b.row.created_at.localeCompare(a.row.created_at))
      const published = d.products.filter(
        (p) => p.published && d.categories.find((c) => c.id === p.category_id)?.published,
      )
      const stats: [string, string, number, typeof Shirt][] = [
        ['products', 'Produk tayang', published.length, Shirt],
        ['products', 'Draf produk', d.products.filter((p) => !p.published).length, Layers],
        [
          'quotation_requests',
          'Penawaran baru',
          d.quotation_requests.filter((q) => q.status === 'Baru').length,
          ClipboardList,
        ],
        [
          'workshop_requests',
          'Menunggu konfirmasi',
          d.workshop_requests.filter((q) => q.status === 'Menunggu konfirmasi admin').length,
          CalendarDays,
        ],
      ]
      return (
        <>
          <div className="welcome">
            <small>HANS BATIK BANYUMAS</small>
            <h1>Halo, {profile}.</h1>
            <button className="sun" onClick={() => open('products')}>
              <Plus size={19} />
              Tambah produk
            </button>
          </div>
          <div className="stats">
            {stats.map(([k, label, total, Icon]) => (
              <button key={label} onClick={() => go(k)}>
                <Icon />
                <strong>{total}</strong>
                <span>{label}</span>
              </button>
            ))}
          </div>
          <div className="overview">
            <section>
              <h3>Permintaan terbaru</h3>
              {newItems.length ? (
                newItems.slice(0, 5).map(({ k, row }) => (
                  <button className="recent" key={row.id} onClick={() => open(k, row)}>
                    <span>
                      <b>{nameOf(row)}</b>
                      <small>
                        {labels[k]} · {formatDate(row.created_at)}
                      </small>
                    </span>
                    <span className="badge">{row.status}</span>
                  </button>
                ))
              ) : (
                <div className="zero">
                  <Mail />
                  <strong>Belum ada permintaan</strong>
                  <p>Penawaran, reservasi, dan pesan dari website akan muncul di sini.</p>
                </div>
              )}
            </section>
            <section>
              <h3>Akses cepat</h3>
              {['products', 'media', 'articles', 'settings'].map((k) => (
                <button className="recent" key={k} onClick={() => go(k)}>
                  {labels[k]}
                  <ArrowRight size={16} />
                </button>
              ))}
            </section>
          </div>
        </>
      )
    }
    const inbound = requests.includes(type)
    const list = (d[type] || []) as Row[]
    const filtered = list.filter(
      (r) =>
        (!filter || (inbound ? r.status === filter : r.published === (filter === 'published'))) &&
        [
          nameOf(r),
          r.code,
          r.slug,
          r.phone,
          r.details?.organization,
          r.message,
          ...(r.variants || []).map((v: Row) => v.sku),
        ]
          .join(' ')
          .toLowerCase()
          .includes(search.trim().toLowerCase()),
    )
    return (
      <>
        <div className="headrow">
          <h2>{labels[section]}</h2>
          {!inbound && type !== 'media' && section !== 'variants' && (
            <button className="solid" onClick={() => open(type)}>
              <Plus size={17} />
              Tambah {labels[type].toLowerCase()}
            </button>
          )}
        </div>
        {section === 'products' && (
          <div className="tools">
            <button className="light" onClick={() => go('import')}>
              <Upload size={16} />
              Impor CSV / XLSX
            </button>
            <button className="light" onClick={() => download(d)}>
              <Download size={16} />
              Ekspor CSV
            </button>
          </div>
        )}
        {type === 'media' && (
          <section>
            <UploadBox onAdd={addMedia} onBusy={lock} />
          </section>
        )}
        {section === 'variants' && (
          <p>Pilih produk untuk menambah atau mengubah SKU, harga dan pilihan variannya.</p>
        )}
        <section>
          <div className="searchline">
            <label>
              <Search size={18} />
              <input
                type="search"
                aria-label="Cari data"
                value={search}
                placeholder="Cari data…"
                onChange={(e) => find(e.target.value)}
              />
            </label>
            {(publishable.includes(type) || inbound) && (
              <select
                aria-label="Filter status"
                value={filter}
                onChange={(e) => choose(e.target.value)}
              >
                <option value="">Semua status</option>
                {inbound ? (
                  [...new Set(list.map((r) => r.status))].map((x) => <option key={x}>{x}</option>)
                ) : (
                  <>
                    <option value="published">Terbit</option>
                    <option value="draft">Draf</option>
                  </>
                )}
              </select>
            )}
          </div>
          {!filtered.length && (
            <div className="zero">
              <Folder />
              <strong>{list.length ? 'Tidak ada hasil yang sesuai' : 'Belum ada data'}</strong>
              {!list.length && type === 'products' && (
                <button className="light" onClick={() => open('products')}>
                  Tambah produk pertama
                </button>
              )}
            </div>
          )}
          {filtered.map((r) => {
            const img =
              type === 'media'
                ? r
                : d.media.find((m) => m.id === (r.media_id || r.images?.[0] || r.details?.image))
            const visible =
              type !== 'products' || d.categories.find((c) => c.id === r.category_id)?.published
            return (
              <div key={r.id} className="record">
                <div className="recordBody">
                  {(img || type === 'products') && <Thumbnail row={img} />}
                  <div>
                    <b>{nameOf(r)}</b>
                    <small>
                      {r.code && r.code + ' · '}
                      {r.variants && r.variants.length + ' varian · '}
                      {inbound && r.details?.kind && r.details.kind + ' · '}
                      {formatDate(r.updated_at)}
                    </small>
                    {(inbound || publishable.includes(type)) && (
                      <span className={'badge ' + (r.published && visible ? 'live' : '')}>
                        {inbound
                          ? r.status
                          : r.published
                            ? visible
                              ? 'Terbit'
                              : 'Kategori tersembunyi'
                            : 'Draf'}
                      </span>
                    )}
                  </div>
                </div>
                <div className="tools">
                  {paths[type] && r.published && visible && (
                    <a
                      className="light"
                      href={'/' + paths[type] + '/' + r.slug}
                      target="_blank"
                      rel="noopener"
                    >
                      Lihat <ArrowUpRight size={16} />
                    </a>
                  )}
                  <button className="light" disabled={busy} onClick={() => open(type, r)}>
                    <Edit3 size={16} />
                    {inbound ? 'Tinjau' : section === 'variants' ? 'Edit varian' : 'Edit'}
                  </button>
                  {inbound && r.customer_id && (
                    <button className="light" onClick={() => go('crm', true, false, r.customer_id)}>
                      Buka prospek
                    </button>
                  )}
                  {section === 'products' && (
                    <button
                      aria-label={'Duplikasi ' + r.name}
                      title="Duplikasi"
                      onClick={() =>
                        open(type, {
                          ...r,
                          id: undefined,
                          version: undefined,
                          code: '',
                          slug: '',
                          name: r.name + ' (salinan)',
                          published: false,
                          variants: r.variants.map((v: Row) => ({ ...v, sku: '' })),
                        })
                      }
                    >
                      <Copy size={18} />
                    </button>
                  )}
                  {!inbound && section !== 'variants' && (
                    <button
                      disabled={busy}
                      className="danger"
                      aria-label={'Hapus ' + nameOf(r)}
                      onClick={() => {
                        ask(r)
                        confirm.current?.showModal()
                      }}
                    >
                      <Trash2 size={18} />
                    </button>
                  )}
                </div>
              </div>
            )
          })}
        </section>
      </>
    )
  }
  return (
    <div className="desk">
      <div className="rail">{nav}</div>
      <dialog className="drawer" ref={side} aria-label="Navigasi admin">
        <button className="close" aria-label="Tutup menu" onClick={() => side.current?.close()}>
          <X />
        </button>
        {nav}
      </dialog>
      <div className="workspace">
        <div className="topbar">
          <button aria-label="Buka menu" className="toggle" onClick={() => side.current?.showModal()}>
            <Menu />
          </button>
          <strong>{labels[section] || 'Dashboard'}</strong>
          <a href="/" target="_blank" rel="noopener">
            Website <ArrowUpRight size={16} />
          </a>
          <button
            aria-label="Muat ulang data"
            disabled={busy || loading || !!edit || ['settings', 'profile'].includes(section)}
            onClick={() => {
              if (dirty.current && !window.confirm('Muat ulang dan abaikan perubahan?')) return
              dirty.current = false
              refresh()
            }}
          >
            <RefreshCw size={18} />
          </button>
          <button className="avatar" aria-label="Profil" onClick={() => go('profile')}>
            {profile.slice(0, 1).toUpperCase()}
          </button>
        </div>
        <main>
          {info && (
            <div className="success" role="status">
              <Check size={18} />
              {info}
            </div>
          )}
          {error && (
            <div role="alert">
              {error} <a href="/admin/login">Masuk lagi</a>
            </div>
          )}
          {loading && <p role="status">Memuat data…</p>}
          {data && !loading && panel(data)}
        </main>
      </div>
      <dialog
        ref={confirm}
        onCancel={(e) => {
          if (busy) e.preventDefault()
        }}
        aria-label="Konfirmasi penghapusan"
      >
        <h3>Hapus {target && nameOf(target)}?</h3>
        <p>
          Data akan dihapus permanen.{' '}
          {type === 'products'
            ? 'Varian dan tautan foto ikut dilepas. Berkas foto tetap ada di pustaka.'
            : 'Data yang masih dipakai harus dilepas terlebih dahulu.'}
        </p>
        <div className="tools">
          <button disabled={busy} onClick={() => confirm.current?.close()}>
            Batal
          </button>
          <button disabled={busy} className="danger" onClick={remove}>
            {busy ? 'Menghapus…' : 'Ya, hapus'}
          </button>
        </div>
      </dialog>
    </div>
  )
}
export function Admin() {
  return <div className="cms">{location.pathname === '/admin/login' ? <Login /> : <Console />}</div>
}
