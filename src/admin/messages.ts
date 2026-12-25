import type { Row, Snapshot } from './data.ts'
import { currency, flat } from './crmModel.ts'
const intro = 'Halo {pic}, perkenalkan saya {nama_sales} dari Hans Batik Purwokerto. '
export const defaults: Record<string, string> = {
  Perkenalan:
    intro +
    'Kami membantu tim {instansi} menyiapkan seragam dan suvenir bermotif Banyumasan. Bolehkah saya kirim contoh desain untuk bahan pertimbangan?',
  'Izin kirim katalog':
    intro +
    'Kami punya beberapa pilihan {produk} yang bisa disesuaikan dengan kebutuhan acara. Apakah berkenan jika saya kirim katalognya?',
  Seragam:
    intro +
    'Untuk seragam {instansi}, kami bisa mendiskusikan motif, warna dan ukuran agar sesuai dengan identitas tim. Boleh saya kirim contoh dan kisaran biaya {produk}?',
  Suvenir:
    intro +
    'Untuk acara {instansi}, kami menawarkan {produk} dengan pilihan isi dan kemasan yang bisa dibicarakan. Harga acuan {harga}. Bolehkah saya kirim foto paketnya?',
  Workshop:
    intro +
    'Kami menyediakan kegiatan membatik bersama di Purwokerto. Pilihan kegiatan bisa disesuaikan dengan usia dan jumlah peserta. Boleh saya kirim rincian {produk}?',
  'Travel agent':
    intro +
    'Kami ingin menawarkan pengalaman membatik dan belanja oleh-oleh khas Banyumas untuk rombongan wisata. Apakah saya boleh mengirim pilihan kegiatan untuk itinerary {instansi}?',
  Reseller:
    intro +
    'Kami menawarkan koleksi batik dan aksesori khas Banyumas untuk dijual kembali. Bolehkah saya kirim pilihan produk serta ketentuan pemesanan?',
  'Balasan tertarik':
    'Terima kasih atas minatnya, {nama}. Saya {nama_sales} dari Hans Batik. Ini referensi {produk} yang diminta. {link_katalog}\nApakah ada warna atau target waktu yang perlu kami sesuaikan?',
  'Tindak lanjut pertama':
    'Halo {pic}, saya {nama_sales} dari Hans Batik. Apakah contoh {produk} kemarin sudah sesuai? Bila berkenan, saya bisa menyiapkan alternatif.',
  'Tindak lanjut kedua':
    'Halo {pic}, saya {nama_sales} dari Hans Batik. Apakah rencana {produk} masih berjalan? Jika waktunya belum tepat, kami bisa menunggu kabar dari Anda.',
  Negosiasi:
    'Halo {pic}, terima kasih atas masukannya. Untuk {produk} dengan jumlah {jumlah}, harga acuan {harga}. Apakah kami boleh mengusulkan pilihan bahan atau isi paket lain yang lebih sesuai anggaran?',
  'Repeat order':
    'Halo {pic}, saya {nama_sales} dari Hans Batik. Apakah tim {instansi} membutuhkan {produk} kembali tahun ini? Kami bisa membantu menyesuaikan pesanan sebelumnya.',
  'Terima kasih':
    'Terima kasih, {nama}, sudah mempercayakan {produk} kepada Hans Batik. Jika ada masukan, saya {nama_sales} siap membantu.',
}
export const variables = [
  'nama',
  'instansi',
  'pic',
  'produk',
  'harga',
  'jumlah',
  'link_katalog',
  'nama_sales',
]
export function renderMessage(
  body: string,
  r: Row,
  offer: Row | undefined,
  origin: string,
  sales: string,
) {
  const f = flat(r),
    vars: Row = {
      nama: f.name || 'Bapak/Ibu',
      instansi: f.organization || 'Bapak/Ibu',
      pic: f.pic || f.name || 'Bapak/Ibu',
      produk: offer?.name || f.product || 'produk batik',
      harga: offer?.price || 'sesuai spesifikasi',
      jumlah: f.quantity || 'sesuai kebutuhan',
      link_katalog: origin + (offer?.url || '/katalog'),
      nama_sales: sales || 'tim penjualan',
    }
  return body
    .replace(/\{([^{}]*)\}/g, (_, k) =>
      String(Object.hasOwn(vars, k) ? vars[k] : '').replace(/[{}]/g, ''),
    )
    .replace(/[{}]/g, '')
    .replace(/[ \t]+/g, ' ')
    .trim()
}
export function offers(data: Snapshot) {
  const visible = data.products.filter(
    (r) => r.published && data.categories.some((c) => c.id === r.category_id && c.published),
  )
  return [
    ...visible.map((p) => ({
      id: p.id,
      name: p.name,
      price:
        p.price_mode === 'contact' || p.public_price == null
          ? 'Hubungi kami'
          : (p.price_mode === 'from' ? 'Mulai ' : '') + currency(p.public_price),
      image: p.images[0],
      url: '/produk/' + p.slug,
      detail: p.description || p.availability || '',
      kind: 'Produk',
    })),
    ...['packages', 'workshops'].flatMap((k) =>
      (data[k] as Row[])
        .filter((r) => r.published)
        .map((r) => ({
          id: r.id,
          name: r.name,
          price:
            r.details.harga == null || r.details.harga === ''
              ? 'Hubungi kami'
              : currency(r.details.harga),
          image: r.details.image,
          url: k === 'packages' ? '/suvenir' : '/workshop',
          detail: r.details.isi || r.details.fasilitas || r.details.keterangan || '',
          kind: k === 'packages' ? 'Suvenir' : 'Workshop',
        })),
    ),
  ]
}
