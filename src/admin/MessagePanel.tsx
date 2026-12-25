import { useEffect, useState } from 'react'
import { photo } from '../model'
import { type Row, type Snapshot, errorText } from './data'
import { type CRMData, keyOf, blocked } from './crmModel'
import { offers, defaults, variables, renderMessage } from './messages'
export function downloadFile(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob),
    a = document.createElement('a')
  a.href = url
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 8000)
}
async function picture(src: string, limit = 1400) {
  const img = new Image()
  img.crossOrigin = 'anonymous'
  img.src = src
  await img.decode()
  const canvas = document.createElement('canvas'),
    scale = Math.min(1, limit / Math.max(img.width, img.height))
  canvas.width = Math.max(1, Math.round(img.width * scale))
  canvas.height = Math.max(1, Math.round(img.height * scale))
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
  const blob = await new Promise<Blob>((resolve, reject) =>
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(Error('Gambar gagal diproses.'))),
      'image/jpeg',
      0.9,
    ),
  )
  return new File([blob], 'hans-batik.jpg', { type: 'image/jpeg' })
}
export function MessagePanel({
  data,
  db,
  lead,
  save,
  changed,
}: {
  data: Snapshot
  db: CRMData
  lead?: Row
  save: (entity: string, r: Row) => Promise<void>
  changed: (v: boolean) => void
}) {
  const catalog = offers(data),
    [product, pick] = useState(''),
    offer = catalog.find((r) => r.id === product)
  const [name, choose] = useState('Perkenalan'),
    [custom, rename] = useState(''),
    [body, edit] = useState<string>(),
    [note, info] = useState(''),
    [busy, lock] = useState(false)
  const stored = db.templates.find((t) => t.name === name),
    text = body ?? stored?.body ?? defaults[name] ?? ''
  const [sales, setSales] = useState(data.profile?.display_name || ''),
    [img, setImg] = useState<File>()
  const imageUrl = (r?: Row, small = false) => {
    const m = data.media.find((x) => x.id === r?.image)
    return m ? photo({ path: small ? m.thumb_path || m.path : m.path, alt: m.alt }) : undefined
  }
  const src = imageUrl(offer),
    message = renderMessage(text, lead || {}, offer, location.origin, sales)
  useEffect(() => {
    let current = true
    setImg(undefined)
    info('')
    if (src)
      picture(src)
        .then((file) => {
          if (current) setImg(file)
        })
        .catch(() => {
          if (current) info('Foto gagal dimuat. Periksa berkas di pustaka.')
        })
    return () => {
      current = false
    }
  }, [src])
  async function work(fn: () => Promise<void>) {
    if (busy) return
    lock(true)
    info('')
    try {
      await fn()
    } catch (e) {
      info((e as Error).name === 'AbortError' ? 'Berbagi dibatalkan.' : errorText(e))
    } finally {
      lock(false)
    }
  }
  const share =
    img && typeof navigator.canShare === 'function' && navigator.canShare({ files: [img] })
  if (lead && blocked(lead)) return <section>Kontak dinonaktifkan.</section>
  return (
    <section className="messages">
      <h3>{lead ? 'Siapkan pesan' : 'Template pesan'}</h3>
      <div className="pair">
        <label>
          Template
          <select
            value={name}
            onChange={(e) => {
              if ((body !== undefined || custom) && !confirm('Ganti template dan abaikan perubahan?'))
                return
              choose(e.target.value)
              rename('')
              edit(undefined)
              changed(false)
              info('')
            }}
          >
            {[...new Set([...Object.keys(defaults), ...db.templates.map((t) => t.name)])].map((n) => (
              <option key={n}>{n}</option>
            ))}
            <option value="">+ Buat template</option>
          </select>
        </label>
        <label>
          Produk atau paket
          <select value={product} onChange={(e) => pick(e.target.value)}>
            <option value="">Minat prospek</option>
            {catalog.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} · {p.price}
              </option>
            ))}
          </select>
        </label>
      </div>
      {!name && (
        <label>
          Nama template
          <input
            maxLength={90}
            value={custom}
            onChange={(e) => {
              rename(e.target.value)
              changed(true)
            }}
          />
        </label>
      )}
      <label>
        Isi template
        <textarea
          rows={5}
          maxLength={3000}
          value={text}
          onChange={(e) => {
            edit(e.target.value)
            changed(true)
          }}
        />
      </label>
      <small>{variables.map((k) => '{' + k + '}').join(' ')}</small>
      <div className="tools">
        <button
          className="light"
          disabled={busy || !text.trim() || !(name || custom.trim())}
          onClick={() =>
            work(async () => {
              if (
                /[{}]/.test(
                  text.replace(/\{([^{}]*)\}/g, (token: string, k: string) =>
                    variables.includes(k) ? '' : token,
                  ),
                )
              )
                throw Error('Gunakan variabel yang tersedia.')
              const label = name || custom.trim()
              if (
                !name &&
                [...Object.keys(defaults), ...db.templates.map((t) => t.name)].some(
                  (k) => k.toLowerCase() === label.toLowerCase(),
                )
              )
                throw Error('Nama sudah digunakan.')
              await save('template', { ...keyOf(stored || {}), name: label, body: text })
              choose(label)
              edit(undefined)
              rename('')
              changed(false)
              info('Template tersimpan.')
            })
          }
        >
          Simpan template
        </button>
      </div>
      <label>
        Nama sales
        <input value={sales} maxLength={90} onChange={(e) => setSales(e.target.value)} />
      </label>
      <h3>Pratinjau pesan</h3>
      {src && <img className="sample" src={src} alt={offer?.name} />}
      <div className="sampleText">{message}</div>
      <small>
        Periksa isi sebelum mengirim. Membuka aplikasi tidak mencatat interaksi. Jika hanya gambar
        yang diterima, salin teks secara terpisah.
      </small>
      <div className="tools">
        <button
          disabled={busy || !message}
          className="solid"
          onClick={() =>
            work(async () => {
              try {
                await navigator.clipboard.writeText(message)
                info('Teks disalin.')
              } catch {
                info('Tekan lama pratinjau untuk menyalin teks.')
              }
            })
          }
        >
          Salin pesan
        </button>
        {lead?.whatsapp && (
          <a
            target="_blank"
            rel="noreferrer"
            className="light"
            href={'https://wa.me/' + lead.whatsapp + '?text=' + encodeURIComponent(message)}
          >
            Buka WhatsApp
          </a>
        )}
        {lead?.details.instagram && /^@?[\w.]{1,30}$/.test(lead.details.instagram) && (
          <a
            target="_blank"
            rel="noreferrer"
            className="light"
            href={'https://www.instagram.com/' + lead.details.instagram.replace(/^@/, '') + '/'}
          >
            Buka Instagram
          </a>
        )}
        {img && <button onClick={() => downloadFile(img, img.name)}>Unduh gambar</button>}
        {img && share && (
          <button
            disabled={busy}
            onClick={() => work(async () => navigator.share({ files: [img], text: message }))}
          >
            Bagikan gambar dan teks
          </button>
        )}
        <button
          disabled={busy || !catalog.length}
          onClick={() =>
            work(async () => {
              const { catalogPDF } = await import('./catalogPdf')
              const blob = await catalogPDF(
                catalog,
                async (r) => {
                  const src = imageUrl(r, true)
                  return src ? picture(src, 360) : undefined
                },
                location.origin,
              )
              downloadFile(blob, 'Katalog-Hans-Batik.pdf')
              info('Katalog siap diunduh.')
            })
          }
        >
          Unduh katalog PDF
        </button>
      </div>
      {!catalog.length && (
        <small>
          Terbitkan produk, paket, atau workshop untuk membuat katalog. Hanya data publik yang
          dicantumkan.
        </small>
      )}
      <p role="status">{busy ? 'Memproses…' : note}</p>
    </section>
  )
}
