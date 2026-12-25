# Website publik Hans Batik · Fase 3

## Rilis dan verifikasi

Pada 25 Desember 2026, push commit uji [4b0cdf5ff444](https://github.com/hansbatik/hansbatik/commit/4b0cdf5ff44412c395684b2ca17c2074afe9f447) ke main memicu build 6a7d6339-32ef-4802-ab76-b908535c20c5. Log mencatat delapan tes lulus serta build dan deploy sukses. Revisi di /worker-version.json cocok dan sumbernya workers-builds. Untuk rilis berikutnya, periksa kembali kedua nilai tersebut terhadap commit terbaru. Preview branch lain dimatikan.

Gunakan branch development, lalu jalankan npm run cf:build dan npm audit. Periksa perbedaan sebelum memajukan main. Jangan unggah .dev.vars atau data pelanggan. Untuk rollback, gunakan Deployments pada Worker hansbatik dan pilih versi terakhir yang teruji. Pastikan API katalog dan halaman login berfungsi. Rollback Worker tidak membatalkan migrasi. Hindari menghapus data permintaan yang sudah masuk.

## Sumber konten

Worker merender HTML pada setiap kunjungan melalui React dan mengambil proyeksi publik Supabase lewat showcase(). Halaman menggunakan no-store. Harga mode contact dan harga semua variannya disembunyikan. Masukkan gambar terbit ke hans-public, lalu catat path dan alt di media. Hanya gambar dari bucket tersebut yang masuk dalam proyeksi. Penyimpanan publik dapat diakses langsung oleh siapa pun yang mengetahui tautannya. Jangan pernah menaruh draf sensitif di sana.

- Kategori dan produk sama-sama harus terbit. Slug produk dan artikel memakai huruf kecil ASCII, angka, dan tanda hubung. Properti details produk yang tampil ialah kain, teknik, motif, ukuran, warna, minimum, estimasi, custom, dan perawatan. Opsi varian meliputi ukuran, warna, model, dan motif.
- Gunakan product_images.position untuk urutan galeri. Portofolio memerlukan media_id, persetujuan dan publikasi. Isi kind dengan seragam, suvenir atau workshop agar tampil juga di halaman terkait.
- Artikel mendukung kategori, foto utama, tautan produk dan paragraf teks biasa. Awali subjudul dengan dua tanda pagar dan spasi. Lihat panduan admin untuk editor artikel.
- Paket dan kegiatan memakai details untuk isi, minimum, branding, harga, durasi, kapasitas, fasilitas, syarat, keterangan, serta image berupa ID media publik. Tanpa pilihan paket, permintaan umum tetap bisa diterima. Reservasi menunggu konfirmasi.
- Konten site_settings.content mendukung announcement, title, subtitle, address, hours, whatsapp (angka internasional tanpa +), maps, instagram, facebook, tiktok, shopee, about, history, uniform, souvenir, workshop, seo serta ID media hero dan logo. Gunakan tautan resmi HTTPS saja. Untuk sections gunakan daftar dipisahkan koma dalam urutan tampilan yang diinginkan. Urutan awal adalah kategori,unggulan,terbaru,layanan,keunggulan,portofolio,testimoni,artikel,lokasi,penutup. Hilangkan nama satu bagian untuk menyembunyikannya. Foto asli belum ada. Ornamen di halaman utama bersifat dekoratif.
- Gunakan [dashboard dari HP](admin.md). Jangan mengisi kolom publik dengan catatan internal. Semua konten yang dikembalikan showcase() dapat dibaca pengunjung meski bagiannya tidak tampil di beranda.

## Formulir dan pengujian

POST /api/permintaan memerlukan Origin yang sama, JSON dan persetujuan. Worker memeriksa ukuran, nomor, kolom jebakan, dan batas permintaan per IP. Fungsi database memvalidasi lagi, membatasi pengiriman per nomor dan secara keseluruhan, serta menghubungkan pelanggan berdasarkan nomor yang dinormalisasi. Kunci pengiriman sama digunakan selama percobaan ulang. Hak akses anonim tidak mencakup pembacaan CRM. Pengguna yang mengetahui alamat RPC publik bisa melewati pembatasan IP Worker sehingga pembatasan di database tetap penting. Pantau spam sebelum membuka domain resmi.

Jalankan tests/public.sql dan tests/rls.sql pada lingkungan uji yang bersih setelah migrasi. Transaksi dibatalkan. Periksa satu prospek, dua penawaran, satu reservasi dan satu kontak. Uji lagi pada browser setelah ada produk yang disetujui. Tanpa foto, harga atau artikel terverifikasi, jangan menerbitkan simulasi. Pengambilan seluruh proyeksi per halaman sesuai katalog awal kecil. Untuk volume besar, pindahkan pagination dan pencarian ke database dan ukur latensi serta ukuran respons.

Situs uji memakai noindex dan robots.txt yang menutup perayapan. Sebelum peluncuran domain utama, tinjau teks privasi dan ketentuan, informasi bisnis, izin foto, kanonis, sitemap, pengaturan Auth, dan pengindeksan. Pastikan admin dan CRM tetap tertutup.
