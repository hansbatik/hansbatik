type Part = [id: string, title: string, ...paragraphs: string[]]

type Policy = {
  intro: string
  sections: Part[]
  contactTitle: string
  message: string
}

export const policies: Record<'/privasi' | '/ketentuan', Policy> = {
  '/privasi': {
    intro:
      'Anda bisa melihat katalog tanpa membuat akun. Saat Anda menghubungi kami, Hans Batik bertanggung jawab atas penggunaan data pribadi Anda untuk melayani permintaan tersebut.',
    sections: [
      [
        'data',
        'Data yang kami terima',
        'Formulir meminta nama dan nomor WhatsApp agar kami bisa membalas. Untuk pertanyaan umum, tulis pesan Anda. Untuk penawaran, sertakan jumlah pesanan. Untuk workshop, cantumkan jumlah peserta dan usulan tanggal kunjungan.',
        'Sesuai kebutuhan, Anda dapat menambahkan instansi, kota, jenis kegiatan, bahan, anggaran, tenggat, atau catatan. Jika Anda memesan barang untuk dikirim, admin juga memerlukan nama, nomor kontak, dan alamat penerima.',
        'Gunakan kontak yang boleh Anda berikan. Jangan cantumkan NIK, kata sandi, PIN, kode OTP, atau data kartu pembayaran di formulir maupun percakapan.',
      ],
      [
        'penggunaan',
        'Tujuan dan dasar penggunaan',
        'Dengan mencentang persetujuan di formulir, Anda mengizinkan kami mencatat dan menanggapi permintaan itu, termasuk menghubungi Anda melalui WhatsApp. Persetujuan ini tidak mencakup promosi atau penayangan foto Anda.',
        'Nomor WhatsApp menghubungkan permintaan Anda dengan riwayat sebelumnya. Admin dapat mencatat hasil percakapan, pilihan produk, dan jadwal tindak lanjut agar Anda tidak perlu mengulang rincian pesanan.',
        'Jika Anda melanjutkan pesanan, kami menggunakan data yang diperlukan untuk menyiapkan penawaran, memenuhi kesepakatan, mencatat transaksi, dan menangani keluhan. Kami juga memproses catatan yang wajib disimpan menurut hukum.',
      ],
      [
        'rombongan',
        'Rombongan dan portofolio',
        'Untuk outing class, gunakan kontak penanggung jawab dewasa. Cukup tuliskan kelas atau rentang usia dan jumlah peserta. Jangan kirim daftar nama, nomor telepon, atau informasi kesehatan anak.',
        'Kami meminta izin terpisah untuk menampilkan foto, nama instansi, atau testimoni di website. Untuk meminta peninjauan atau penarikan materi, kirim tautan halaman dan sebutkan bagian yang dimaksud kepada admin.',
      ],
      [
        'akses',
        'Akses dan layanan pihak ketiga',
        'Akses ke data permintaan di panel pengelolaan terbatas pada admin yang berwenang. Cloudflare melayani akses ke website dan Supabase menyimpan data formulir. Layanan ini dapat memproses data di luar Indonesia.',
        'Jika pesanan dikirim, kami memberikan informasi penerima yang diperlukan kepada jasa pengiriman. Saat membuka WhatsApp, Google Maps, media sosial, atau marketplace, kebijakan privasi layanan tersebut berlaku. Anda bisa menyunting draf WhatsApp sebelum mengirimnya kepada kami.',
      ],
      [
        'keamanan',
        'Keamanan dan cookie',
        'Untuk melindungi layanan dari spam, sistem membatasi pengiriman berulang berdasarkan alamat IP dan nomor WhatsApp. Sistem menggunakan penanda permintaan untuk mencegah pencatatan ganda saat Anda mencoba mengirim ulang.',
        'Browser Anda menyimpan kode tautan produk favorit dan hingga 12 produk terakhir yang Anda lihat di perangkat ini. Daftar ini tidak dikirim ke CRM. Ketuk kembali ikon hati untuk menghapus favorit, atau pilih Hapus riwayat di Katalog. Menghapus data situs di browser akan mengosongkan keduanya.',
        'Panel admin menggunakan cookie untuk menjaga sesi masuk. Anda tidak memerlukan akun admin untuk melihat produk atau mengisi formulir.',
      ],
      [
        'penyimpanan',
        'Masa penyimpanan',
        'Kami menggunakan data sejak permintaan diterima hingga pertanyaan, penawaran, atau kunjungan selesai ditangani. Untuk pesanan yang berlanjut, data terkait diperlukan selama pemenuhan pesanan dan penyelesaian keluhan.',
        'Catatan tertentu dapat disimpan lebih lama jika diperlukan untuk memenuhi kewajiban hukum atau menyelesaikan sengketa. Anda dapat menanyakan masa simpan catatan Anda atau meminta penghapusan melalui admin. Penutupan permintaan tidak otomatis menghapus riwayatnya.',
      ],
      [
        'hak',
        'Hak dan pilihan Anda',
        'Anda dapat meminta informasi tentang penggunaan data, salinan data Anda, perbaikan, pembatasan atau penghentian pemrosesan, serta penghapusan data sesuai hukum yang berlaku. Anda juga bisa menarik persetujuan atau meminta kami berhenti menghubungi Anda.',
        'Hubungi admin melalui nomor yang Anda gunakan sebelumnya atau lewat formulir kontak. Sebutkan jenis permintaan dan perkiraan tanggal pengajuan. Kami dapat meminta verifikasi seperlunya agar data tidak diberikan kepada orang lain.',
        'Jika Anda menarik persetujuan, kami menghentikan penggunaan yang bergantung pada persetujuan itu. Kami mungkin tidak bisa melanjutkan penawaran jika informasi yang diperlukan tidak lagi tersedia.',
      ],
    ],
    contactTitle: 'Bantuan privasi',
    message: 'saya ingin mengajukan permintaan terkait data pribadi saya.',
  },
  '/ketentuan': {
    intro:
      'Gunakan website Hans Batik untuk memilih produk, meminta penawaran, atau mengusulkan tanggal workshop. Pesanan dan jadwal kunjungan perlu dikonfirmasi bersama admin.',
    sections: [
      [
        'produk',
        'Katalog, harga, dan stok',
        'Keterangan “Hubungi kami” berarti Anda perlu meminta harga kepada admin. Sertakan kode produk, pilihan ukuran atau warna, dan jumlah yang diinginkan agar kami dapat memeriksa harga dan stok.',
        'Gambar bertanda “Ilustrasi” menunjukkan contoh tampilan. Warna pada layar bisa berbeda dari kain asli. Sebelum memesan, mintalah foto terbaru dan periksa motif, bahan, ukuran, serta warna yang ditawarkan.',
      ],
      [
        'konfirmasi',
        'Konfirmasi pesanan',
        'Pesan “Permintaan diterima” menandakan formulir sudah tercatat. Pengiriman formulir belum mengikat Anda untuk membeli dan belum menjamin ketersediaan barang atau jadwal.',
        'Periksa kembali penawaran bersama admin. Pesanan dikonfirmasi setelah Anda dan Hans Batik menyepakati rincian produk atau layanan, jumlah, total biaya, cara pembayaran, serta waktu penyerahan atau pelaksanaan. Simpan konfirmasi tersebut sebagai acuan.',
      ],
      [
        'khusus',
        'Seragam dan aksesori khusus',
        'Untuk seragam, periksa desain akhir, bahan, letak logo, dan jumlah per ukuran. Untuk tas, dompet, pouch, atau hampers, pastikan ukuran, isi paket, serta kemasan sesuai kebutuhan. Sepakati minimum pesanan dan jadwal produksi sebelum pengerjaan.',
        'Kirim hanya logo, desain, atau materi yang boleh Anda gunakan untuk pesanan tersebut. Izin memakai logo untuk produksi tidak otomatis mencakup penayangan di portofolio Hans Batik.',
      ],
      [
        'workshop',
        'Workshop dan outing class',
        'Ajukan kegiatan membatik, melukis gerabah, atau melukis tampah melalui penanggung jawab rombongan. Tunggu konfirmasi ketersediaan dari admin sebelum menetapkan agenda perjalanan.',
        'Pastikan tanggal, jam, jumlah peserta dan pendamping, biaya, durasi, serta fasilitas telah disepakati. Selama kegiatan, ikuti petunjuk pendamping workshop. Untuk rombongan anak, atur pendampingan bersama pihak sekolah atau orang tua.',
      ],
      [
        'pembayaran',
        'Pembayaran dan pengiriman',
        'Website ini tidak menerima pembayaran. Konfirmasikan total harga, ongkos kirim, tujuan pembayaran, dan jadwal pelunasan langsung dengan admin. Jika ada uang muka, pastikan jumlah dan ketentuannya jelas sebelum membayar. Simpan bukti pembayaran.',
        'Periksa nama penerima, nomor telepon, alamat, dan kode pos sebelum pengiriman. Bedakan tanggal selesai produksi dari perkiraan barang tiba. Jika mengambil pesanan di toko, sepakati waktu pengambilan bersama admin.',
      ],
      [
        'perubahan',
        'Perubahan dan pembatalan',
        'Jika ingin mengganti ukuran, mengubah jumlah, membatalkan pesanan, atau menjadwalkan ulang kunjungan, segera hubungi admin. Sertakan acuan pesanan atau nama rombongan, tanggal, dan perubahan yang diinginkan.',
        'Untuk perubahan atas permintaan Anda, admin akan memeriksa tahap pengerjaan dan ketersediaan. Sepakati dampaknya pada biaya, jadwal, dan pengembalian dana jika ada. Hak Anda atas barang atau layanan yang tidak sesuai tetap berlaku.',
      ],
      [
        'keluhan',
        'Keluhan dan penukaran',
        'Jika barang rusak, ada cacat tersembunyi, atau produk, layanan, maupun waktu pengiriman tidak sesuai kesepakatan, sampaikan keluhan kepada admin. Sebutkan tanggal, rincian pesanan, dan masalahnya. Foto barang atau kemasan dapat membantu pemeriksaan bila tersedia.',
        'Untuk transaksi elektronik dalam kondisi tersebut, Anda memiliki waktu sekurang-kurangnya dua hari kerja sejak menerima barang atau jasa untuk meminta penukaran atau pembatalan. Jangka waktu minimum ini tidak menghapus hak lain yang berlaku.',
        'Admin akan mencocokkan laporan dengan konfirmasi pesanan dan membahas langkah penyelesaian, waktu penanganan, serta cara pengembalian barang jika diperlukan. Penyelesaian dapat berupa penggantian, pengembalian dana, atau ganti rugi sesuai ketentuan hukum.',
      ],
      [
        'sengketa',
        'Penyelesaian sengketa',
        'Kami mengutamakan penyelesaian bersama melalui musyawarah. Jika belum tercapai kesepakatan, Anda tetap dapat menggunakan jalur penyelesaian sengketa konsumen di luar pengadilan atau melalui pengadilan sesuai hukum Indonesia.',
        'Pembaruan halaman ini tidak mengubah secara sepihak pesanan yang sudah disepakati atau mengurangi hak Anda sebagai konsumen.',
      ],
    ],
    contactTitle: 'Layanan pengaduan',
    message: 'saya ingin menyampaikan keluhan terkait pesanan atau kunjungan saya.',
  },
}
