import { useState, useRef } from 'react'
import { ArrowLeft, Plus, Check, Save, Trash2, Eye } from 'lucide-react'
import { Story } from '../Story'
import { photo, aboutPhotoTitle, uniformPhotoTitle, faqTopics } from '../model'
import {
  names,
  fields,
  groups,
  labels,
  sections,
  productDetails,
  offerDetails,
  publishable,
  requests,
  prepare,
  slugify,
  errorText,
  write,
  request,
  initial,
  type Row,
  type Snapshot,
  type Media,
} from './data'
import { Thumbnail, UploadBox, ImageList, Order } from './Media'

export function Password({ recovery = false }: { recovery?: boolean }) {
  const [note, show] = useState(''),
    [busy, set] = useState(false)
  async function submit(form: HTMLFormElement) {
    if (busy) return
    const d = new FormData(form)
    if (d.get('password') !== d.get('confirm')) return show('Kata sandi belum sama.')
    set(true)
    try {
      await request('password', { password: d.get('password') })
      form.reset()
      show('Kata sandi sudah diperbarui.')
      if (recovery) {
        await request('logout', {})
        location.replace('/admin/login')
      }
    } catch (e) {
      show(errorText(e))
    } finally {
      set(false)
    }
  }
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        submit(e.currentTarget)
      }}
    >
      <h3>Kata sandi baru</h3>
      <label>
        Minimal 12 karakter
        <input
          autoComplete="new-password"
          name="password"
          type="password"
          minLength={12}
          maxLength={120}
          required
        />
      </label>
      <label>
        Ulangi kata sandi
        <input autoComplete="new-password" name="confirm" type="password" required />
      </label>
      <button className="solid" disabled={busy}>
        Perbarui kata sandi
      </button>
      <p role="status">{note}</p>
    </form>
  )
}
function ArticleEditor({
  media,
  value,
  change,
}: {
  media: Row[]
  value: string
  change: (v: string) => void
}) {
  const area = useRef<HTMLTextAreaElement>(null),
    [preview, toggle] = useState(false)
  function insert(start: string, end = '', fallback = '') {
    const el = area.current!
    const a = el.selectionStart,
      b = el.selectionEnd,
      part = value.slice(a, b) || fallback
    const before = value.slice(0, a)
    change(before + start + part + end + value.slice(b))
    requestAnimationFrame(() => {
      el.focus()
      el.setSelectionRange(a + start.length, a + start.length + part.length)
    })
  }
  const tools = [
    ['H2', '\n## ', '', 'Subjudul'],
    ['H3', '\n### ', '', 'Subjudul'],
    ['Tebal', '**', '**', 'teks'],
    ['Miring', '*', '*', 'teks'],
    ['Poin', '\n- ', '', 'poin'],
    ['Nomor', '\n1. ', '', 'langkah'],
    ['Tabel', '\n| Kolom A | Kolom B |\n|---|---|\n| Isi | Isi |\n'],
    ['Tautan', '[', '](/katalog)', 'Judul tautan'],
  ]
  return (
    <section>
      <h3>Isi artikel</h3>
      <div className="tools formatting">
        {tools.map(([title, a, b, c]) => (
          <button type="button" key={title} onClick={() => insert(a, b, c)}>
            {title}
          </button>
        ))}
      </div>
      <select
        value=""
        aria-label="Sisipkan gambar"
        onChange={(e) => {
          const m = media.find((m) => m.id === e.target.value)!
          insert(
            '\n![' +
              m.alt.replace(/[\[\]]/g, '') +
              '](' +
              photo({ alt: m.alt, path: m.path }) +
              ')\n',
          )
        }}
      >
        <option value="" disabled>
          Sisipkan gambar dari pustaka
        </option>
        {media.map((m) => (
          <option value={m.id} key={m.id}>
            {m.alt}
          </option>
        ))}
      </select>
      <textarea
        ref={area}
        required
        rows={11}
        aria-label="Isi artikel"
        maxLength={50000}
        value={value}
        onChange={(e) => change(e.target.value)}
      />
      <small>
        Untuk tautan, ganti /katalog dengan alamat internal atau URL https://. HTML ditampilkan
        sebagai teks.
      </small>
      <button type="button" className="light" onClick={() => toggle(!preview)}>
        <Eye size={16} />
        {preview ? 'Tutup pratinjau' : 'Pratinjau artikel'}
      </button>
      {preview && (
        <div className="preview">
          <Story text={value} />
        </div>
      )}
    </section>
  )
}
type Props = {
  dirtyChange: () => void
  type: string
  row?: Row
  data: Snapshot
  close: () => void
  saved: (message: string) => void
  add: (m: Media) => void
  busyChange: (busy: boolean) => void
}
export function Editor({ dirtyChange, type, row, data, close, saved, add, busyChange }: Props) {
  const [item, set] = useState<Row>(() => initial(type, row, data.media)),
    [busy, lock] = useState(false),
    [note, warn] = useState(''),
    [upload, uploading] = useState(false)
  const [autoSlug, auto] = useState(!row?.slug)
  const [dirty, mark] = useState(false),
    cancel = useRef<HTMLDialogElement>(null)
  const update = (patch: Row) => {
    dirtyChange()
    mark(true)
    set((prev: Row) => ({ ...prev, ...patch }))
  }
  const inbound = requests.includes(type),
    product = type === 'products',
    story = type === 'articles',
    setting = type === 'settings'
  const title =
    setting || type === 'profile'
      ? labels[type]
      : inbound
        ? 'Detail ' + labels[type].toLowerCase()
        : (item.id ? 'Edit ' : 'Tambah ') + labels[type].toLowerCase()
  function field(key: string, group = '', variant = -1) {
    const record = variant !== -1 ? item.variants[variant] : item
    const value = (group ? record[group]?.[key] : record[key]) ?? ''
    const required =
      (!group &&
        [
          'name',
          'slug',
          'code',
          'title',
          'body',
          'question',
          'answer',
          'display_name',
          'kind',
          'alt',
          'sku',
          'position',
          'public_price',
        ].includes(key)) ||
      (key === 'category_id' && product) ||
      (key === 'media_id' && !story && type!=='testimonials')
    const numeric = ['harga', 'price', 'public_price', 'position'].includes(key)
    const image = ['media_id', 'hero', 'image', 'logo'].includes(key)
    const status =
      type === 'workshop_requests'
        ? ['Menunggu konfirmasi admin', 'Dikonfirmasi', 'Selesai', 'Dibatalkan']
        : ['Baru', 'Sedang diproses', 'Selesai', 'Dibatalkan']
    const source = image
      ? data.media
      : key === 'category_id'
        ? data[story ? 'article_categories' : 'categories']
        : key === 'product_id'
          ? data.products
          : null
    const choices = source
      ? source.map((m: Row) => [m.id, m.alt || m.name])
      : key === 'review_stars'
        ? [['', 'Tanpa rating dan tautan'], ...[1,2,3,4,5].map(n => [String(n), n + ' bintang'])]
      : key === 'status'
        ? status.map((x) => [x, x])
        : key === 'price_mode'
          ? [
              ['contact', 'Hubungi kami'],
              ['fixed', 'Harga tetap'],
              ['from', 'Harga mulai'],
            ]
          : null
    function change(raw: string) {
      const next = numeric ? (raw === '' ? null : Number(raw)) : source ? raw || null : raw
      const patch: Row = group ? { [group]: { ...record[group], [key]: next } } : { [key]: next }
      if (variant !== -1) {
        update({
          variants: item.variants.map((v: Row, i: number) =>
            i === variant ? { ...v, ...patch } : v,
          ),
        })
        return
      }
      if (
        autoSlug &&
        ['title', 'name'].includes(key) &&
        ['categories', 'products', 'articles'].includes(type)
      )
        patch.slug = slugify(raw)
      if (key === 'slug') auto(false)
      if (type==='testimonials') patch.consent=false
      update(patch)
    }
    const attrs = {
      required,
      value,
      onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
        change(e.target.value),
    }
    const long = [
      'description',
      'body',
      'answer',
      'about',
      'history',
      'institutions',
      'uniform',
      'workshop',
      'souvenir',
      'perawatan',
      'keterangan',
      'isi',
      'seo',
      'seo_description',
    ].includes(key)
    return (
      <label key={key} className={long ? 'wide' : ''}>
        {names[key] || key.charAt(0).toUpperCase() + key.slice(1)}
        {required ? ' *' : ''}
        {choices ? (
          <select {...attrs}>
            {source && <option value="">{required ? 'Pilih…' : 'Tanpa pilihan'}</option>}
            {choices.map(([id, n]) => (
              <option key={id} value={id}>
                {n}
              </option>
            ))}
          </select>
        ) : long ? (
          <textarea {...attrs} rows={4} maxLength={4000} />
        ) : (
          <input
            {...attrs}
            type={
              numeric
                ? 'number'
                : ['review_url', 'maps', 'instagram', 'facebook', 'shopee', 'tiktok'].includes(key)
                  ? 'url'
                  : 'text'
            }
            min={0}
            max={key === 'position' ? 100000 : 9999999999999}
            maxLength={key === 'byline' ? 90 : key === 'slug' ? 120 : key === 'alt' ? 180 : 350}
            placeholder={
              key === 'availability'
                ? 'Misalnya Tersedia atau Habis'
                : key === 'slug'
                  ? 'nama-produk'
                  : undefined
            }
          />
        )}
        {image && value && <Thumbnail row={data.media.find((m) => m.id === value)} />}
        {type === 'gallery' && key === 'title' && (
          <small>
            Gunakan judul “{aboutPhotoTitle}” atau “{uniformPhotoTitle}” untuk mengganti foto utama
            halaman Tentang atau Seragam. Foto akan tampil setelah diterbitkan.
          </small>
        )}
        {key === 'institutions' && (
          <small>
            Hanya cantumkan nama yang sudah diizinkan untuk tayang. Tulis bidang di baris pertama,
            lalu satu nama per baris. Pisahkan bidang dengan baris kosong.
          </small>
        )}
        {key === 'history' && (
          <small>
            Tulis tahun dan judul pada baris pertama, misalnya “2010 — Awal perjalanan”. Tulis
            ceritanya di baris berikutnya. Pisahkan tiap peristiwa dengan satu baris kosong.
          </small>
        )}
      </label>
    )
  }
  function check(key: string, label: string) {
    return (
      <label className="tick">
        <input
          type="checkbox"
          checked={!!item[key]}
          onChange={(e) => update({ [key]: e.target.checked })}
        />
        {label}
      </label>
    )
  }
  async function submit() {
    if (busy || upload) return
    lock(true)
    busyChange(true)
    warn('')
    try {
      const record = prepare(type, item, data.media)
      await write(type, record)
      saved(
        inbound
          ? 'Status diperbarui.'
          : publishable.includes(type)
            ? item.published
              ? 'Konten diterbitkan.'
              : 'Draf disimpan.'
            : 'Perubahan tersimpan.',
      )
    } catch (e) {
      warn(errorText(e))
    } finally {
      lock(false)
      busyChange(false)
    }
  }
  const setUpload = (b: boolean) => {
    uploading(b)
    busyChange(b)
  }
  const ordered: string[] =
    typeof item.content?.sections === 'string'
      ? item.content.sections.split(',').filter((k: string) => sections.includes(k))
      : sections
  const order = (next: string[]) => update({ content: { ...item.content, sections: next.join(',') } })
  const offer = (type === 'quotation_requests' ? data.packages : data.workshops).find(
    (r) => r.id === (item.package_id || item.workshop_id),
  )
  return (
    <div className="editor">
      <button
        type="button"
        disabled={busy || upload}
        className="textBtn"
        onClick={() => (dirty ? cancel.current?.showModal() : close())}
      >
        <ArrowLeft size={17} />
        Kembali
      </button>
      <h2>{title}</h2>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          submit()
        }}
      >
        <fieldset disabled={busy}>
          {inbound && (
            <section>
              <h3>{item.details?.name || item.customer}</h3>
              <dl>
                {Object.entries({
                  WhatsApp: item.phone,
                  Paket: offer?.name,
                  Tanggal: item.requested_date,
                  Pesan: item.message,
                  ...item.details,
                })
                  .filter(([key, v]) => !!v && !['name', 'consent'].includes(key))
                  .map(([key, v]) => (
                    <div key={key}>
                      <dt>{names[key] || key}</dt>
                      <dd>{String(v)}</dd>
                    </div>
                  ))}
              </dl>
              {item.blocked ? (
                <p>Pelanggan tidak boleh dihubungi.</p>
              ) : (
                item.phone && (
                  <a
                    className="light"
                    href={'https://wa.me/' + item.phone}
                    target="_blank"
                    rel="noopener"
                  >
                    Buka WhatsApp
                  </a>
                )
              )}
              {field('status')}
            </section>
          )}
          {setting && (
            <>
              {Object.entries(groups).map(([label, keys]) => (
                <section key={label}>
                  <h3>{label}</h3>
                  {label === 'Kanal resmi' && (
                    <small>
                      Tempel tautan lengkap profil atau toko, misalnya
                      https://www.tiktok.com/@namatoko. Kosongkan untuk menyembunyikan kanal. Tautan
                      tampil di Kontak dan bagian bawah website.
                    </small>
                  )}
                  <div className="pair">{keys.map((k) => field(k, 'content'))}</div>
                </section>
              ))}
              <section>
                <h3>Urutan bagian beranda</h3>
                <small>
                  Bagian tanpa konten terbit disembunyikan. Lepaskan bagian untuk menyembunyikannya
                  tanpa menghapus isinya.
                </small>
                <Order
                  list={ordered}
                  update={order}
                  describe={(id) => id.charAt(0).toUpperCase() + id.slice(1)}
                />
                <div className="tools">
                  {sections
                    .filter((k) => !ordered.includes(k))
                    .map((k) => (
                      <button
                        type="button"
                        className="light"
                        key={k}
                        onClick={() => order([...ordered, k])}
                      >
                        + {k}
                      </button>
                    ))}
                </div>
              </section>
            </>
          )}
          {fields[type] && (
            <section>
              {type === 'media' && <Thumbnail row={row} />}
              {type === 'faqs' && (
                <label>
                  Topik FAQ
                  <select value={item.topic} onChange={(e) => update({ topic: e.target.value })}>
                    {faqTopics.map((topic) => (
                      <option key={topic}>{topic}</option>
                    ))}
                  </select>
                </label>
              )}
              <div className="pair">
                {fields[type]
                  .filter((k) => k !== 'public_price' || item.price_mode !== 'contact')
                  .map((k) => field(k))}
              </div>
              {product && check('featured', 'Tampilkan sebagai produk unggulan')}
              {product &&
                item.category_id &&
                !data.categories.find((c) => c.id === item.category_id)?.published && (
                  <p>Kategori ini disembunyikan. Produk belum terlihat di katalog.</p>
                )}
            </section>
          )}
          {(product || offerDetails[type]) && (
            <section>
              <h3>Rincian</h3>
              <div className="pair">
                {(product ? productDetails : offerDetails[type]).map((k) => field(k, 'details'))}
              </div>
            </section>
          )}
          {(product ||
            story ||
            setting ||
            offerDetails[type] ||
            ['gallery', 'portfolios','testimonials'].includes(type)) && (
            <section>
              <h3>{product ? 'Galeri produk' : 'Tambah foto ke pustaka'}</h3>
              {product && (
                <ImageList
                  list={item.images}
                  update={(images) => update({ images })}
                  media={data.media}
                />
              )}
              <UploadBox
                onBusy={setUpload}
                onAdd={(m) => {
                  add(m)
                  if (type==='testimonials') update({media_id:m.id,consent:false})
                  if (product) {
                    dirtyChange()
                    mark(true)
                    set((prev) => ({ ...prev, images: [...prev.images, m.id] }))
                  }
                }}
              />
            </section>
          )}
          {story && (
            <ArticleEditor
              media={data.media}
              value={item.body || ''}
              change={(body) => update({ body })}
            />
          )}
          {product && (
            <section id="varian">
              <h3>Varian produk</h3>
              {item.price_mode === 'contact' && (
                <small>Harga varian disembunyikan saat mode Hubungi kami aktif.</small>
              )}
              {item.variants.map((v: Row, i: number) => (
                <div className="variant" key={i}>
                  <div className="pair">
                    {field('sku', '', i)}
                    {field('price', '', i)}
                    {['warna', 'ukuran', 'model', 'motif'].map((k) => field(k, 'attributes', i))}
                  </div>
                  <button
                    type="button"
                    className="danger"
                    onClick={() =>
                      update({ variants: item.variants.filter((_: unknown, j: number) => j !== i) })
                    }
                  >
                    <Trash2 size={17} />
                    Lepas varian {i + 1}
                  </button>
                </div>
              ))}
              <button
                type="button"
                className="light"
                onClick={() =>
                  update({ variants: [...item.variants, { sku: '', price: null, attributes: {} }] })
                }
              >
                <Plus size={18} />
                Tambah varian
              </button>
            </section>
          )}
          {['testimonials', 'gallery', 'portfolios'].includes(type) && (
            <section>
              {check('consent', type==='testimonials'?'Saya memiliki izin untuk menampilkan ulasan asli ini beserta nama, foto, rating, dan tautan yang diisi.':'Saya memiliki izin untuk menampilkan materi ini di situs publik.')}
            </section>
          )}
        </fieldset>
        <div className="savebar">
          {note && (
            <div role="alert">
              {note}{' '}
              {note.startsWith('Sesi') && (
                <a href="/admin/login" target="_blank" rel="noopener">
                  Masuk
                </a>
              )}
            </div>
          )}
          {publishable.includes(type) && check('published', 'Terbitkan di website')}
          <button className="solid" disabled={busy || upload}>
            {busy ? <Check size={17} /> : <Save size={17} />}
            {busy
              ? 'Menyimpan…'
              : publishable.includes(type)
                ? item.published
                  ? 'Simpan & terbitkan'
                  : row?.published
                    ? 'Tarik publikasi'
                    : 'Simpan draf'
                : 'Simpan perubahan'}
          </button>
        </div>
      </form>
      {type === 'profile' && (
        <section>
          <Password />
        </section>
      )}
      <dialog ref={cancel} aria-label="Batalkan perubahan">
        <h3>Buang perubahan?</h3>
        <p>Isian yang belum disimpan akan hilang.</p>
        <button type="button" onClick={() => cancel.current?.close()}>
          Tetap mengedit
        </button>
        <button type="button" className="danger" onClick={close}>
          Buang perubahan
        </button>
      </dialog>
    </div>
  )
}
