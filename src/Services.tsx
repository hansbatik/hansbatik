import {
  ArrowUpRight,
  MessageCircle,
  Ruler,
  Palette,
  Store as Shop,
  Shirt,
  Paintbrush,
  ClipboardList,
} from 'lucide-react'
import { contact, photo, type Store } from './model'

export function WhyHans() {
  return (
    <div className="why-hans help-box">
      <div className="tag">Dari Purwokerto · Sejak 2010</div>
      <h2>Mengapa memilih Hans Batik?</h2>
      <div className="reasons">
        {[
          {
            Icon: Shop,
            title: 'Lihat kain dari dekat',
            body: 'Di galeri Sokaraja, Anda bisa membandingkan warna, melihat ukuran motif, dan merasakan tekstur kain sebelum memilih.',
            url: '/kontak',
            link: 'Kunjungi galeri',
          },
          {
            Icon: Shirt,
            title: 'Seragam sesuai identitas tim',
            body: 'Bawa acuan warna sekolah, logo kantor, atau contoh seragam lama. Diskusikan motif dan potongan untuk berbagai ukuran dalam satu tim.',
            url: '/seragam',
            link: 'Rencanakan seragam',
          },
          {
            Icon: Paintbrush,
            title: 'Belajar sambil berkarya',
            body: 'Ajak rombongan mencoba membatik di kain atau melukis di gerabah dan tampah. Pilih kegiatan sesuai usia dan tujuan kunjungan.',
            url: '/workshop',
            link: 'Pilih kegiatan',
          },
        ].map(({ Icon, title, body, url, link }) => (
          <div key={url}>
            <Icon aria-hidden="true" size={30} />
            <h3>{title}</h3>
            <p>{body}</p>
            <a href={url} className="more">
              {link}
              <ArrowUpRight size={17} />
            </a>
          </div>
        ))}
      </div>
    </div>
  )
}

export function UniformIntro({ data, intro }: { data: Store; intro: string }) {
  return (
    <div className="uniform-intro">
      <div>
        <p>{intro}</p>
        <div className="actions">
          <a href="#formulir" className="btn">
            Minta penawaran <ArrowUpRight size={17} />
          </a>
          <a
            className="more"
            href={contact(data).chat(
              'kami ingin memesan seragam untuk [jumlah] orang, dipakai pada [tanggal]. Mohon pilihan bahan, contoh motif, minimum pesanan, dan estimasi produksinya.',
            )}
          >
            <MessageCircle size={17} />
            Konsultasi WhatsApp
          </a>
        </div>
      </div>
      <div className="design-cover">
        {photo(data.cover) ? (
          <img
            src={photo(data.cover)}
            fetchPriority="high"
            alt={data.cover?.alt || 'Seragam Hans Batik'}
          />
        ) : (
          <>
            <img
              src="/ilustrasi/panduan-pesan-seragam-batik.webp"
              fetchPriority="high"
              alt="Ilustrasi sketsa kemeja dan blus bersama contoh kain dan pita ukur"
              width={720}
              height={540}
            />
            <span className="art-caption">Ilustrasi</span>
          </>
        )}
      </div>
      <div className="order-steps">
        <h2>Alur pesanan instansi</h2>
        <ol>
          <li>Berikan jumlah pemakai dan tanggal acara.</li>
          <li>Tinjau contoh motif, bahan, dan model bersama admin.</li>
          <li>Setujui desain, rekap ukuran, harga, dan jadwal produksi.</li>
        </ol>
        <a href="/panduan?layanan=seragam" className="more">
          Panduan pemesanan <ArrowUpRight size={16} />
        </a>
      </div>
    </div>
  )
}
export function UniformGuide({ data }: { data: Store }) {
  return (
    <section className="uniform-guide">
      <div className="tag">Persiapan pesanan</div>
      <h2>Dari motif sampai ukuran</h2>
      <div className="planning-grid">
        <div>
          <Palette aria-hidden="true" />
          <h3>Motif dan logo</h3>
          <p>
            Kirim acuan motif instansi atau sketsa Anda lewat WhatsApp. Untuk desain khusus,
            tunjukkan warna utama dan letak logo yang diinginkan, misalnya di dada kiri. Gunakan
            logo yang sudah diizinkan.
          </p>
          <a
            className="more"
            href={contact(data).chat(
              'kami punya acuan motif atau logo untuk seragam. Bisakah saya mengirim referensi untuk ditinjau?',
            )}
          >
            Diskusikan desain <ArrowUpRight size={16} />
          </a>
        </div>
        <div>
          <Shirt aria-hidden="true" />
          <h3>Bahan dan model</h3>
          <p>
            Untuk kegiatan luar ruangan, tanyakan daya serap kain. Untuk busana kantor, bandingkan
            ketebalan dan jatuh kain. Minta contoh bahan dan diskusikan pilihan batik cap atau tulis
            sesuai jumlah dan anggaran.
          </p>
          <a
            className="more"
            href={contact(data).chat(
              'boleh minta perbandingan bahan dan teknik batik untuk seragam kami, beserta minimum pesanan dan waktu produksinya?',
            )}
          >
            Tanya pilihan bahan <ArrowUpRight size={16} />
          </a>
        </div>
        <div id="ukuran" tabIndex={-1}>
          <Ruler aria-hidden="true" />
          <h3>Panduan ukuran tim</h3>
          <p>
            Bentangkan kemeja yang pas. Ukur lebar dada dari ketiak ke ketiak, panjang dari bahu ke
            ujung bawah, dan panjang lengan dari jahitan bahu. Cocokkan hasil dalam sentimeter
            dengan tabel ukuran model pilihan.
          </p>
          <a className="more" href="/panduan-ukuran">Lihat ilustrasi pengukuran <ArrowUpRight size={16}/></a>
          <a
            className="more"
            href={contact(data).chat(
              'boleh minta tabel ukuran kemeja dan blus untuk panduan rekap seragam tim kami?',
            )}
          >
            Minta tabel ukuran <ArrowUpRight size={16} />
          </a>
        </div>
      </div>
      <p className="plan-note">
        <strong>Contoh rekap untuk kolom Catatan</strong>
        <br />
        Kemeja lengan pendek, 12 orang (M 5, L 7). Blus lengan panjang, 8 orang (M 3, L 5). Total 20
        orang. Cukup kirim jumlah per ukuran tanpa nama anggota.
      </p>
    </section>
  )
}

const activities: Record<string, string> = {
  Membatik:
    'Amati bentuk daun di sekitar sekolah. Coba ubah bentuk itu menjadi pola sederhana yang berulang pada kain.',
  'Melukis Gerabah':
    'Buat motif yang menyambung saat gerabah diputar. Mulailah dengan menentukan warna dasar dan bagian yang ingin ditonjolkan.',
  'Melukis Tampah':
    'Susun motif dari pusat lingkaran ke tepi tampah. Amati bagaimana tekstur anyaman memengaruhi sapuan kuas.',
}
export function VisitPlan({ activity }: { activity?: string }) {
  return (
    <div className="visit-plan">
      <div aria-live="polite">
        <h3>
          <ClipboardList size={22} aria-hidden="true" />
          {activity || 'Memilih kegiatan'}
        </h3>
        <p>
          {activity && Object.hasOwn(activities, activity)
            ? activities[activity]
            : 'Ingin belajar pola di kain, melukis permukaan lengkung, atau bermain warna di atas anyaman? Ceritakan tujuan belajar rombongan kepada admin.'}
        </p>
      </div>
      <h3>Sebelum berkunjung</h3>
      <ul>
        <li>Siapkan tanggal alternatif, jumlah peserta, dan jumlah pendamping.</li>
        <li>Konfirmasi durasi, jam mulai, kapasitas per sesi, dan biaya per peserta.</li>
        <li>
          Tanyakan alat dan bahan, fasilitas, pilihan konsumsi, serta kapan karya dapat dibawa
          pulang.
        </li>
      </ul>
      <a className="more" href="/panduan?layanan=workshop">
        Panduan kunjungan <ArrowUpRight size={17} />
      </a>
    </div>
  )
}
