import { VisitPlan } from './Services'
import { useRef, useState, useEffect } from 'react'
import { CheckCircle2, ArrowUpRight, ArrowDown, MessageCircle } from 'lucide-react'
import {
  contact,
  inquiryKind,
  workshopChoices,
  workshopPanel,
  workshopPrice,
  type Offer,
  type PageProps,
} from './model'
import { Facts, Picture } from './Catalog'

function WorkshopCard({
  offer,
  selected,
  choose,
  chat,
}: {
  offer: Offer
  selected: boolean
  choose: () => void
  chat: (message: string) => string
}) {
  const panel = workshopPanel(offer)
  const { keterangan, harga, ...facts } = offer.details
  return (
    <article className="workshop-card">
      {offer.pic ? (
        <Picture pic={offer.pic} alt={offer.name} />
      ) : (
        panel >= 0 && (
          <span className={'workshop-art craft-' + panel}>
            <span className="workshop-panel">
              <img
                src="/ilustrasi/workshop.webp"
                srcSet="/ilustrasi/preview/workshop-600.webp 600w, /ilustrasi/preview/workshop-1020.webp 1020w, /ilustrasi/workshop.webp 1620w"
                sizes="(max-width: 759px) min(104vw, 540px), min(60vw, 850px)"
                width={1620}
                height={540}
                alt={'Ilustrasi kegiatan ' + offer.name}
              />
            </span>
            <span className="art-caption">Ilustrasi</span>
          </span>
        )
      )}
      <h3>{offer.name}</h3>
      {keterangan && <p>{keterangan}</p>}
      {Object.keys(facts).length > 0 && <Facts items={facts} />}
      <div className="workshop-price">
        <small>Harga per peserta</small>
        <a
          className="more"
          aria-label={workshopPrice(offer) + ' · Tanya harga ' + offer.name + ' via WhatsApp'}
          href={chat(
            'saya tertarik dengan kegiatan ' +
              offer.name +
              '. Mohon info harga per peserta, durasi, kapasitas, perlengkapan, dan jadwal yang tersedia.',
          )}
        >
          <MessageCircle size={17} />
          {workshopPrice(offer)}
        </a>
      </div>
      <button
        type="button"
        className={'btn' + (selected ? ' gold' : '')}
        aria-pressed={selected}
        aria-label={'Pilih kegiatan ' + offer.name}
        onClick={choose}
      >
        {selected ? 'Dipilih' : 'Pilih kegiatan'}
        {selected ? <CheckCircle2 size={18} /> : <ArrowDown size={17} />}
      </button>
    </article>
  )
}
export function Inquiry({ path, data, today, offline, query }: PageProps) {
  const kind = inquiryKind(path),
    work = kind === 'workshop',
    uniform = kind === 'seragam',
    message = kind === 'kontak'
  const choices = work ? workshopChoices(data.offers) : data.offers.filter((o) => o.kind === kind)
  const requested = new URLSearchParams(query).get('produk')
  const item =
    (path === '/aksesori' || uniform) && requested
      ? data.products.find((p) => p.code === requested && p.category === path.slice(1))
      : undefined
  const subject = item
    ? item.name + ' (' + item.code + ')'
    : path === '/aksesori'
      ? 'aksesori batik'
      : uniform
        ? 'seragam batik'
        : kind
  const [choice, pick] = useState(''),
    [busy, setBusy] = useState(false),
    [error, warn] = useState(''),
    [done, finish] = useState(false)
  const [ready, setReady] = useState(false)
  useEffect(() => setReady(true), [])
  const activity = choices.find((c) => c.id === choice)?.name
  const key = useRef(''),
    sent = useRef(false),
    panel = useRef<HTMLDivElement>(null)
  const title = work ? 'Ajukan tanggal kunjungan' : message ? 'Kirim pesan' : 'Minta penawaran'
  const focus = () =>
    requestAnimationFrame(() => {
      panel.current?.focus({ preventScroll: true })
      panel.current?.scrollIntoView({ block: 'start' })
    })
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
      {work && choices.length > 0 && (
        <section aria-label="Pilihan kegiatan" className="workshops">
          {choices.map((o) => (
            <WorkshopCard
              key={o.id}
              offer={o}
              selected={choice === o.id}
              chat={contact(data).chat}
              choose={() => {
                pick(o.id)
                focus()
              }}
            />
          ))}
        </section>
      )}
      {!work && choices.length > 0 && (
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
                ? 'Sampaikan perkiraan jumlah peserta dan tanggal kunjungan. Untuk outing class sekolah, cukup tulis kelas atau rentang usia peserta tanpa nama anak. Jadwal menunggu konfirmasi admin.'
                : 'Sebutkan kebutuhan dan jumlah pesanan agar kami bisa menyiapkan penawaran yang sesuai.'}
          </p>
          <a
            className="more"
            href={contact(data).chat(
              work
                ? 'saya ingin merencanakan kunjungan untuk ' +
                    (activity || 'workshop dan outing class') +
                    '. Mohon informasi biaya per peserta, durasi, kapasitas, fasilitas, dan jadwalnya.'
                : 'saya ingin ' +
                    (message ? 'bertanya tentang Hans Batik' : 'meminta penawaran ' + subject) +
                    (choice ? ' untuk ' + choices.find((c) => c.id === choice)?.name : '') +
                    '.',
            )}
          >
            Konsultasi WhatsApp <ArrowUpRight size={17} />
          </a>
          {work && <VisitPlan activity={activity} />}
          {uniform && (
            <div className="visit-plan">
              <h3>Untuk penawaran instansi</h3>
              <p>
                Jika ukuran tim belum lengkap, gunakan perkiraan jumlah pemakai. Cantumkan tanggal
                seragam akan dipakai dan kota tujuan agar waktu produksi dan pengiriman bisa
                diperhitungkan.
              </p>
              <a href="#ukuran" className="more">
                Cara mengukur seragam <ArrowUpRight size={16} />
              </a>
            </div>
          )}
        </div>
        <div ref={panel} tabIndex={-1} id="formulir" className="panel" aria-label={title}>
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
                {item && (
                  <p className="chosen-product">
                    Pilihan dari katalog · <strong>{item.name}</strong>
                    <br />
                    Nama dan kode produk bisa diubah di Catatan.
                  </p>
                )}
                {(work || choices.length > 0) && (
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
                      {work ? 'Usulan tanggal kunjungan *' : 'Tenggat yang diharapkan'}
                      <input type="date" name="date" min={today} required={work} />
                    </label>
                  </>
                )}
                <label>
                  {message ? 'Pesan *' : 'Catatan'}
                  <textarea
                    rows={4}
                    name="notes"
                    placeholder={
                      work
                        ? 'Kelas 4 SD, 3 pendamping. Pilihan kedua hari Kamis pagi. Mohon info durasi dan fasilitas.'
                        : uniform
                          ? 'Model, warna, rekap ukuran, dan letak logo yang diinginkan.'
                          : undefined
                    }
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
                {!message && (
                  <small className="order-notice">
                    {work ? 'Jadwal kunjungan' : 'Pesanan'} menunggu konfirmasi admin.{' '}
                    <a href="/ketentuan" target="_blank" rel="noopener">
                      Baca syarat dan ketentuan
                    </a>
                    .
                  </small>
                )}
                <label className="agree">
                  <input type="checkbox" required name="consent" value="yes" />
                  <span>
                    Saya setuju Hans Batik mencatat data saya dan menghubungi saya melalui WhatsApp
                    untuk menanggapi permintaan ini sesuai{' '}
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
