import { useState } from 'react'
import {
  ArrowUpRight,
  MessageCircle,
  Search,
  Shirt,
  ShoppingBag,
  Gift,
  Paintbrush,
  MapPin,
} from 'lucide-react'
import { contact, faqTopics, findQuestions, type FaqTopic, type Store } from './model'

const guides = [
  {
    key: 'satuan',
    label: 'Belanja satuan',
    icon: ShoppingBag,
    title: 'Memesan produk dari katalog',
    steps: [
      [
        'Pilih produk dan varian',
        'Cari nama produk atau motif di katalog. Buka detailnya, lalu pilih warna atau ukuran jika tersedia.',
      ],
      [
        'Tanyakan stok dan harga',
        'Ketuk tombol WhatsApp di halaman produk. Nama dan kode produk sudah tercantum dalam draf. Tambahkan jumlah dan kota tujuan, lalu kirim pesan.',
      ],
      [
        'Periksa pesanan bersama admin',
        'Minta foto asli jika produk masih memakai ilustrasi. Pastikan varian, stok, total harga, dan cara penerimaan sudah sesuai.',
      ],
    ],
    url: '/katalog',
    cta: 'Buka katalog',
    message:
      'saya tertarik dengan [nama atau kode produk] sebanyak [jumlah]. Apakah stoknya tersedia? Mohon foto asli, harga, dan perkiraan ongkir ke [kota].',
  },
  {
    key: 'seragam',
    label: 'Seragam',
    icon: Shirt,
    title: 'Meminta penawaran seragam',
    steps: [
      [
        'Siapkan kebutuhan tim',
        'Catat perkiraan jumlah pemakai, tanggal pemakaian, dan motif yang disukai. Jika ukuran belum lengkap, sampaikan di kolom Catatan.',
      ],
      [
        'Isi formulir Seragam',
        'Masukkan nama, WhatsApp, dan jumlah pesanan. Tambahkan instansi, kota, bahan, anggaran, dan tenggat jika sudah diketahui. Kirim referensi motif atau logo lewat WhatsApp.',
      ],
      [
        'Tinjau penawaran',
        'Mintalah panduan ukuran. Sepakati desain, bahan, jumlah per ukuran, harga, serta jadwal produksi dan pengiriman sebelum menyetujui pesanan.',
      ],
    ],
    url: '/seragam#formulir',
    cta: 'Minta penawaran seragam',
    message:
      'kami membutuhkan seragam untuk [jumlah] orang di [kota] pada [tanggal]. Kami tertarik dengan [motif atau warna]. Mohon pilihan bahan, panduan ukuran, minimum pesanan, harga, dan waktu produksi.',
  },
  {
    key: 'aksesori',
    label: 'Aksesori',
    icon: Gift,
    title: 'Memesan aksesori dan hampers',
    steps: [
      [
        'Tentukan pilihan dan jumlah',
        'Pilih tas, dompet, pouch, atau hampers. Untuk acara, catat jumlah penerima dan perkiraan anggaran per paket.',
      ],
      [
        'Minta rincian penawaran',
        'Di halaman produk, ketuk “Minta penawaran” agar nama produk masuk ke Catatan. Isi nama, WhatsApp, dan jumlah. Tambahkan isi paket, pilihan kemasan, serta tanggal acara.',
      ],
      [
        'Cocokkan isi dan biaya',
        'Periksa foto motif dan ukuran bersama admin. Untuk hampers, pastikan isi tiap paket, biaya kemasan, total harga, dan perkiraan waktu tiba.',
      ],
    ],
    url: '/katalog?kategori=aksesori',
    cta: 'Pilih aksesori',
    message:
      'saya ingin memesan [jenis aksesori] sebanyak [jumlah] untuk [tanggal acara]. Anggaran kami [anggaran] per paket. Boleh minta pilihan motif, kemasan, dan harga ke [kota]?',
  },
  {
    key: 'workshop',
    label: 'Workshop',
    icon: Paintbrush,
    title: 'Mengajukan workshop dan outing class',
    steps: [
      [
        'Pilih kegiatan',
        'Pilih membatik, melukis gerabah, atau melukis tampah. Jika belum menentukan kegiatan, pilih “Diskusikan dengan admin” di formulir.',
      ],
      [
        'Usulkan tanggal kunjungan',
        'Isi nama penanggung jawab, WhatsApp, jumlah peserta, dan usulan tanggal. Untuk sekolah, tambahkan kelas atau rentang usia, jumlah pendamping, dan pilihan jam di Catatan.',
      ],
      [
        'Tunggu konfirmasi jadwal',
        '“Permintaan diterima” berarti usulan sudah masuk. Pastikan tanggal dan jam, kuota, durasi, fasilitas, biaya per peserta, dan perlengkapan bersama admin sebelum berangkat.',
      ],
    ],
    url: '/workshop',
    cta: 'Pilih kegiatan',
    message:
      'kami berencana mengikuti [kegiatan] pada [tanggal] bersama [jumlah peserta] dan [jumlah pendamping] pendamping. Apakah jadwal tersedia? Mohon info durasi, biaya per peserta, dan fasilitasnya.',
  },
]

export function OrderGuide({ data, query }: { data: Store; query: string }) {
  const selected = new URLSearchParams(query).get('layanan')
  const guide = guides.find((g) => g.key === selected) ?? guides[0]
  return (
    <>
      <p className="help-intro">
        Pilih kebutuhan Anda untuk melihat langkah pemesanan dan contoh pesan WhatsApp.
      </p>
      <nav className="guide-choices" aria-label="Jenis pemesanan">
        {guides.map(({ key, label, icon: Icon }) => (
          <a
            key={key}
            href={'/panduan?layanan=' + key}
            aria-current={key === guide.key ? 'page' : undefined}
          >
            <Icon size={21} aria-hidden />
            {label}
          </a>
        ))}
      </nav>
      <div className="help-columns">
        <section className="guide-steps">
          <h2>{guide.title}</h2>
          <ol>
            {guide.steps.map(([title, body]) => (
              <li key={title}>
                <h3>{title}</h3>
                <p>{body}</p>
              </li>
            ))}
          </ol>
          {guide.key !== 'satuan' && (
            <p className="form-tip">
              Saat mengisi formulir, periksa nomor WhatsApp, baca kebijakan privasi, lalu centang
              persetujuan dan ketuk “Kirim permintaan”.
            </p>
          )}
          <a className="btn" href={guide.url}>
            {guide.cta}
            <ArrowUpRight size={18} />
          </a>
        </section>
        <section className="help-box">
          <h2>Contoh pesan WhatsApp</h2>
          <blockquote>Halo Hans Batik, {guide.message}</blockquote>
          <p>
            Ganti bagian dalam tanda kurung siku di WhatsApp. Pesan baru terkirim setelah Anda menekan
            tombol kirim.
          </p>
          <a className="btn gold" href={contact(data).chat(guide.message)}>
            <MessageCircle size={18} /> Buka draf WhatsApp
          </a>
        </section>
      </div>
      <div className="help-end">
        <p>
          {guide.key === 'workshop'
            ? 'Perubahan jumlah peserta atau tanggal bisa dibicarakan dengan admin melalui WhatsApp.'
            : 'Website ini tidak menerima pembayaran. Pastikan total biaya dan cara pembayaran langsung dengan admin Hans Batik.'}
        </p>
        <a className="more" href="/faq">
          Baca pertanyaan umum <ArrowUpRight size={16} />
        </a>
      </div>
    </>
  )
}
function Answers({ items }: { items: Store['faqs'] }) {
  return (
    <div className="faq">
      {items.map(({ question, answer }, i) => (
        <details key={question + i}>
          <summary>{question}</summary>
          <p>{answer}</p>
        </details>
      ))}
    </div>
  )
}
export function FAQ({ data, service }: { data: Store; service?: FaqTopic }) {
  const [search, setSearch] = useState('')
  const [topic, setTopic] = useState('')
  const { chat, maps, address, hours } = contact(data)
  const all = findQuestions(data.faqs, '', '')
  const shown = findQuestions(data.faqs, service || topic, search)
  if (service)
    return (
      <>
        <Answers items={shown} />
        <div className="actions">
          <a className="more" href={'/panduan?layanan=' + service.toLowerCase()}>
            Panduan pemesanan <ArrowUpRight size={16} />
          </a>
          <a className="more" href="/faq">
            Semua pertanyaan <ArrowUpRight size={16} />
          </a>
        </div>
      </>
    )
  const topics = faqTopics.filter((t) => all.some((f) => f.topic === t))
  return (
    <>
      <p className="help-intro">
        Cari jawaban tentang produk, pesanan, atau kunjungan bersama rombongan.
      </p>
      <div className="help-columns">
        <div>
          {all.length > 0 && (
            <>
              <label className="search help-search">
                <Search size={20} aria-hidden />
                <input
                  type="search"
                  aria-label="Cari pertanyaan"
                  placeholder="Cari harga, ukuran, ongkir…"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </label>
              <div className="help-topics" role="group" aria-label="Topik pertanyaan">
                {['', ...topics].map((t) => (
                  <button
                    type="button"
                    key={t}
                    aria-pressed={t === topic}
                    onClick={() => setTopic(t)}
                  >
                    {t || 'Semua'}
                  </button>
                ))}
              </div>
            </>
          )}
          <div role="status">{search || topic ? shown.length + ' pertanyaan ditemukan' : ''}</div>
          {topics.map((t) => {
            const group = shown.filter((item) => item.topic === t)
            return (
              group.length > 0 && (
                <section key={t} className="help-group">
                  <h2>
                    {t === 'Belanja'
                      ? 'Belanja dan ketersediaan'
                      : t === 'Workshop'
                        ? 'Workshop dan outing class'
                        : t === 'Pesanan'
                          ? 'Pembayaran dan pengiriman'
                          : t}
                  </h2>
                  <Answers items={group} />
                </section>
              )
            )
          })}
          {!shown.length && (
            <div className="notice">
              {all.length ? (
                <>
                  <p>Coba kata lain atau tampilkan semua topik.</p>
                  <button
                    className="more"
                    onClick={() => {
                      setSearch('')
                      setTopic('')
                    }}
                  >
                    Tampilkan semua pertanyaan
                  </button>
                </>
              ) : (
                <a className="more" href="/panduan">
                  Lihat panduan pemesanan
                </a>
              )}
            </div>
          )}
        </div>
        <div className="help-side">
          <section className="help-box">
            <h2>Masih ada pertanyaan?</h2>
            <p>
              Hubungi admin Hans Batik. Untuk pertanyaan produk, sertakan nama atau kode produk agar
              lebih mudah kami cek.
            </p>
            <a
              className="btn gold"
              href={chat('saya ingin bertanya tentang koleksi dan layanan Hans Batik.')}
            >
              <MessageCircle size={18} /> Tanya via WhatsApp
            </a>
            <a className="more" href="/panduan">
              Panduan pemesanan <ArrowUpRight size={16} />
            </a>
          </section>
          <section className="visit">
            <h3>Kunjungi Hans Batik</h3>
            <p>{address}</p>
            <p>{hours}</p>
            <a className="more" href={maps}>
              <MapPin size={17} /> Buka Google Maps
            </a>
          </section>
        </div>
      </div>
    </>
  )
}
