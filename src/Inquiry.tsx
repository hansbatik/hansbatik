import { useRef, useState, useEffect } from 'react'
import { CheckCircle2, ArrowUpRight } from 'lucide-react'
import { contact, inquiryKind, type PageProps } from './model'
import { Facts, Picture } from './Catalog'
export function Inquiry({ path, data, today, offline, query }: PageProps) {
  const kind = inquiryKind(path),
    work = kind === 'workshop',
    uniform = kind === 'seragam',
    message = kind === 'kontak'
  const choices = data.offers.filter((o) => o.kind === kind)
  const requested = new URLSearchParams(query).get('produk')
  const item =
    path === '/aksesori' && requested
      ? data.products.find((p) => p.code === requested && p.category === 'aksesori')
      : undefined
  const subject = item
    ? item.name + ' (' + item.code + ')'
    : path === '/aksesori'
      ? 'aksesori batik'
      : kind
  const [choice, pick] = useState(''),
    [busy, setBusy] = useState(false),
    [error, warn] = useState(''),
    [done, finish] = useState(false)
  const [ready, setReady] = useState(false)
  useEffect(() => setReady(true), [])
  const key = useRef(''),
    sent = useRef(false),
    panel = useRef<HTMLDivElement>(null)
  const title = work ? 'Ajukan tanggal kunjungan' : message ? 'Kirim pesan' : 'Minta penawaran'
  const focus = () => requestAnimationFrame(() => panel.current?.focus())
  async function submit(form: HTMLFormElement) {
    if (sent.current) return
    const values = Object.fromEntries(new FormData(form))
    if (!/^((\+?62)|0)8\d{7,11}$/.test(String(values.phone).replace(/[() -]/g, ''))) {
      warn('Periksa nomor WhatsApp. Gunakan awalan 08 atau +628.')
      return
    }
    sent.current = true
    setBusy(true)
    warn('')
    try {
      key.current ||= crypto.randomUUID()
      const response = await fetch('/api/permintaan', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ ...values, kind, requestId: key.current }),
      })
      if (response.status === 201) {
        finish(true)
        focus()
        return
      }
      warn(
        response.status === 429
          ? 'Permintaan terlalu sering. Coba lagi dalam 10 menit.'
          : response.status === 400
            ? 'Periksa nama, nomor, tanggal, dan isian wajib.'
            : 'Belum tersimpan. Coba lagi atau hubungi kami lewat WhatsApp.',
      )
    } catch {
      warn('Koneksi terputus. Coba kirim lagi dengan isian yang sama.')
    } finally {
      sent.current = false
      setBusy(false)
    }
  }
  return (
    <>
      {choices.length > 0 && (
        <div className="grid">
          {choices.map((o) => (
            <article key={o.id}>
              {o.pic && <Picture pic={o.pic} alt={o.name} />}
              <h3>{o.name}</h3>
              <Facts items={o.details} />
              <button
                className="btn outline"
                onClick={() => {
                  pick(o.id)
                  focus()
                }}
              >
                Pilih paket
              </button>
            </article>
          ))}
        </div>
      )}
      <div className="split inquiry">
        <div>
          <h2>{title}</h2>
          <p>
            {message
              ? 'Tanyakan alamat, koleksi, atau kebutuhan lainnya.'
              : work
                ? 'Beri tahu kami jumlah peserta dan tanggal yang Anda inginkan. Jadwal menunggu konfirmasi admin.'
                : 'Sebutkan kebutuhan dan jumlah pesanan agar kami bisa menyiapkan penawaran yang sesuai.'}
          </p>
          <a
            className="more"
            href={contact(data).chat(
              'saya ingin ' +
                (message
                  ? 'bertanya tentang Hans Batik'
                  : work
                    ? 'menanyakan workshop dan outing class'
                    : 'meminta penawaran ' + subject) +
                (choice ? ' untuk ' + choices.find((c) => c.id === choice)?.name : '') +
                '.',
            )}
          >
            Konsultasi WhatsApp <ArrowUpRight size={17} />
          </a>
        </div>
        <div ref={panel} tabIndex={-1} id="formulir" className="panel">
          {done ? (
            <div role="status">
              <CheckCircle2 size={36} />
              <h3>{message ? 'Pesan diterima' : 'Permintaan diterima'}</h3>
              <p>
                {work
                  ? 'Tanggal kunjungan belum dikonfirmasi. Tunggu kabar admin melalui WhatsApp.'
                  : 'Tim Hans Batik dapat menindaklanjuti melalui nomor WhatsApp yang Anda isi.'}
              </p>
              <a href="/">Kembali ke beranda</a>
            </div>
          ) : (
            <form
              method="post"
              action="/api/permintaan"
              onSubmit={(e) => {
                e.preventDefault()
                submit(e.currentTarget)
              }}
            >
              <fieldset disabled={!ready || busy}>
                <legend>Kolom bertanda * wajib diisi.</legend>
                <label>
                  {work ? 'Nama penanggung jawab' : 'Nama'} *
                  <input name="name" required autoComplete="name" minLength={2} maxLength={90} />
                </label>
                <label>
                  WhatsApp *
                  <input
                    type="tel"
                    name="phone"
                    autoComplete="tel"
                    required
                    maxLength={22}
                    placeholder="08… atau +628…"
                  />
                </label>
                {!message && (
                  <>
                    <label>
                      Instansi
                      <input name="organization" autoComplete="organization" maxLength={120} />
                    </label>
                    <label>
                      Kota
                      <input name="city" autoComplete="address-level2" maxLength={90} />
                    </label>
                    {!uniform && (work || choices.length > 0) && (
                      <label>
                        {work ? 'Kegiatan' : 'Paket'}
                        <select name="choice" value={choice} onChange={(e) => pick(e.target.value)}>
                          <option value="">Diskusikan dengan admin</option>
                          {choices.map((o) => (
                            <option value={o.id} key={o.id}>
                              {o.name}
                            </option>
                          ))}
                        </select>
                      </label>
                    )}
                    <label>
                      Jumlah {work ? 'peserta' : 'pesanan'} *
                      <input
                        type="number"
                        name="quantity"
                        inputMode="numeric"
                        min={1}
                        max={999999}
                        required
                      />
                    </label>
                    {!work && (
                      <label>
                        Perkiraan anggaran (Rp)
                        <input
                          type="number"
                          name="budget"
                          min={0}
                          max={999999999999}
                          inputMode="numeric"
                        />
                      </label>
                    )}
                    {uniform && (
                      <label>
                        Bahan yang diinginkan
                        <input name="material" maxLength={100} />
                      </label>
                    )}
                    <label>
                      {work ? 'Tanggal kunjungan *' : 'Tenggat yang diharapkan'}
                      <input type="date" name="date" min={today} required={work} />
                    </label>
                  </>
                )}
                <label>
                  {message ? 'Pesan *' : 'Catatan'}
                  <textarea
                    rows={4}
                    name="notes"
                    defaultValue={item ? 'Saya ingin meminta penawaran untuk ' + subject + '.' : ''}
                    maxLength={800}
                    required={message}
                    minLength={message ? 3 : undefined}
                  />
                </label>
                <input
                  className="trap"
                  aria-hidden="true"
                  tabIndex={-1}
                  autoComplete="off"
                  name="website"
                />
                <label className="agree">
                  <input type="checkbox" required name="consent" value="yes" />
                  <span>
                    Saya setuju data digunakan untuk menanggapi permintaan ini sesuai{' '}
                    <a href="/privasi" target="_blank" rel="noopener">
                      kebijakan privasi
                    </a>
                    . *
                  </span>
                </label>
                <button className="btn" disabled={offline}>
                  {busy ? 'Mengirim…' : message ? 'Kirim pesan' : 'Kirim permintaan'}
                </button>
                {offline && <p>Formulir belum tersedia. Silakan gunakan WhatsApp.</p>}
                {error && <p role="alert">{error}</p>}
              </fieldset>
            </form>
          )}
        </div>
      </div>
    </>
  )
}
