# Panduan admin Hans Batik dari HP

Buka [halaman masuk](https://hansbatik.hansbatikbanyumas.workers.dev/admin/login) dengan Chrome. Gunakan akun admin yang ditetapkan pemilik. Setelah masuk, buka **☰** di kiri atas untuk berpindah menu. Ketuk **Website** untuk memeriksa hasil di tab lain.

## Menambah produk pertama

1. Di **Ringkasan**, ketuk **Tambah produk**. Beri kode unik dan nama yang mudah dicari. Periksa slug yang otomatis dibuat. Slug menjadi bagian alamat halaman produk.
2. Pilih kategori yang sudah terbit. Di **Jenis harga**, pilih **Hubungi kami**, **Harga tetap**, atau **Harga mulai**. Isi rupiah tanpa titik. Mode Hubungi kami menyembunyikan harga produk dan variannya di halaman publik.
3. Isi ketersediaan, misalnya Tersedia atau Habis. Tuliskan bahan, motif, ukuran, minimum pesanan dan estimasi sesuai produk. Angka urutan kecil tampil lebih awal. Centang unggulan untuk menampilkan produk pada bagian unggulan beranda.
4. Di **Galeri produk**, pilih satu atau beberapa foto. Beri teks alternatif yang menjelaskan motif dan warna setiap foto. Ketuk **Unggah** dan tunggu sampai selesai. Gunakan panah untuk mengatur urutan. Foto pertama menjadi foto utama.
5. Ketuk **Tambah varian** bila perlu. Gunakan SKU unik untuk tiap kombinasi ukuran, warna atau model.
6. Ketuk **Simpan draf**. Setelah siap, buka **Produk → Edit**, centang **Terbitkan di website** dan ketuk **Simpan & terbitkan**. Ketuk **Lihat** untuk memeriksa hasil. Halaman publik mengambil data baru saat dimuat ulang tanpa perlu rilis kode.
7. Untuk menyembunyikan produk, hapus centang terbit lalu ketuk **Tarik publikasi**. Untuk membuat salinan, ketuk ikon duplikasi lalu isi kode, slug dan SKU baru. Tombol tempat sampah meminta konfirmasi. Penghapusan permanen melepas varian dan hubungan foto.

**Penting untuk privasi** — Setiap foto dalam pustaka dapat diakses siapa pun yang memiliki URL, termasuk foto yang belum terbit atau masih terkait draf. Unggah hanya gambar yang diizinkan untuk publik. Hindari dokumen, nomor pribadi dan foto tanpa izin. JPG, PNG dan WebP hingga 16 MB dikonversi ke WebP, dengan sisi panjang maksimal 1.600 piksel dan pratinjau 480 piksel. Simpan foto asli secara terpisah. Hapus dari **Pustaka media** hanya setelah melepas semua pemakaian. Bila penghapusan berkas belum terkonfirmasi, periksa Storage sebelum menganggap gambar sudah hilang.

## Memindahkan daftar produk

- Buka **Produk → Impor CSV / XLSX → Unduh contoh CSV**. Ganti contoh dengan data asli. Kolom wajib adalah `kode`, `nama` dan `kategori`. Gunakan slug kategori, misalnya `seragam` atau `aksesori`. Simpan kode sebagai teks agar nol awal tetap ada.
- Untuk `jenis_harga`, gunakan `fixed` atau `from` dengan harga bulat, atau `contact` dengan kolom harga kosong. Gunakan lembar pertama untuk XLSX. Batas 250 produk dan 2 MB per berkas. Pecah berkas jika deskripsi panjang membuat permintaan terlalu besar.
- Periksa nomor baris yang salah dan duplikat. Hanya baris valid yang ditambahkan sebagai draf baru. Impor tidak menimpa data lama. Lengkapi foto dan varian setelah impor.
- **Ekspor CSV** menyimpan data pokok produk. Cadangkan varian, media dan database secara terpisah.

## Artikel dan tampilan website

- Buat kategori artikel bila diperlukan. Di **Artikel**, tambahkan judul, slug, kategori, foto utama, produk terkait, judul SEO dan deskripsi. Ketik isi lalu gunakan tombol format untuk subjudul, tebal, miring, daftar dan tabel. Ganti tujuan tautan dengan jalur situs atau alamat HTTPS. Gunakan **Sisipkan gambar** setelah mengunggah foto. Periksa **Pratinjau artikel** sebelum menerbitkan.
- Di **Pengaturan website**, pilih logo dan foto utama dari pustaka. Atur judul, kontak, jam buka, lokasi, media sosial, marketplace dan urutan bagian beranda. Gunakan format WhatsApp 628 tanpa tanda tambah atau spasi. Ketuk **Simpan perubahan**, lalu muat ulang situs dan periksa tujuan WhatsApp tanpa mengirim pesan.
- Kelola paket suvenir, workshop, portofolio, galeri, FAQ dan testimoni pada masing-masing menu. Periksa izin publikasi. Menyembunyikan bagian dari beranda tetap dapat menyisakan konten di halaman lain. Tarik publikasi bila perlu.
- Di menu FAQ, pilih topik untuk setiap pertanyaan. Seragam, Aksesori, dan Workshop juga muncul di halaman layanan masing-masing. Belanja, Pesanan, dan Umum muncul di halaman Pertanyaan Umum. Gunakan pratinjau situs setelah menerbitkan.

## Menangani permintaan

Buka **Penawaran**, **Reservasi** atau **Pesan masuk**, cari permintaan lalu ketuk **Tinjau**. Periksa tanggal dan ketersediaan sebelum mengonfirmasi reservasi. Pilih status lalu simpan. Perubahan status tidak mengirim pesan otomatis. Patuhi pilihan pelanggan yang tidak ingin dihubungi. Ketuk **Buka prospek** untuk melihat [riwayat di CRM](crm.md).

## Sesi dan pemulihan

- Pilih **Profil & keamanan** untuk mengubah nama atau kata sandi. Gunakan kata sandi unik setidaknya 12 karakter. Ketuk **Keluar** saat selesai.
- Jika sesi berakhir saat mengedit, masuk lagi di tab lain dan coba simpan kembali. Bila ada konflik versi, salin perubahan Anda sebelum memuat ulang. Periksa versi terbaru agar perubahan pengelola lain tetap aman.
- Jika lupa kata sandi, gunakan **Lupa kata sandi?**. Tautan hanya untuk penerima email. Jangan meneruskan tautan, kode atau kata sandi.
- Di Supabase **Authentication → URL Configuration**, Site URL dan Redirect URLs untuk situs uji telah diverifikasi mengarah ke `https://hansbatik.hansbatikbanyumas.workers.dev/admin/login`. Uji email dan masuk ulang dengan pemilik akun. Tinjau kembali saat pindah domain.

## Catatan teknis dan pengujian Fase 4

Migrasi `20261225073129_admin_content.sql` menambahkan galeri, thumbnail, urutan produk, SEO artikel, status permintaan dan fungsi CMS. Worker memeriksa sesi serta peran admin sebelum meneruskan perubahan. Fungsi database memeriksa peran kembali, membatasi kolom dan memeriksa versi. Pembaca publik hanya menerima data yang disaring. Simpanan produk mencakup varian serta tautan foto dalam satu transaksi. Pustaka dashboard hanya menggunakan bucket publik.

| Pemeriksaan | Hasil | Bukti dan batas |
| --- | --- | --- |
| Tipe, tes Worker, formulir, impor, media, izin dan konflik | Lulus | 20 tes otomatis melalui npm test. Build lokal dan simulasi deploy berhasil. |
| Ringkasan pada lebar 320 hingga 1.920 piksel | Lulus | Chromium lokal, delapan lebar layar. Menu dan formulir diuji pada lebar 360 piksel. |
| Login, muat ulang, keluar, produk, foto, varian, penarikan, batal hapus dan hapus | Lulus | Simulasi browser lokal dengan API tiruan. Konflik penyimpanan mempertahankan isian. |
| Artikel, pratinjau tabel, pengaturan, CSV, XLSX, status reservasi | Lulus | Simulasi browser lokal. Simulasi impor diperbaiki agar memasukkan hasil ke daftar produk dan diuji ulang. |
| Akses anonim, pengguna biasa, admin, draf, publikasi, harga tersembunyi, konflik versi dan referensi media | Lulus | tests/cms.sql pada Supabase dengan rollback. Data publik berubah dalam transaksi tanpa build ulang. |
| Ubah status penawaran, reservasi dan pesan tanpa mengubah isi | Lulus | Data uji dilengkapi kolom wajib, lalu uji transaksi kembali lulus dan dibatalkan. |
| Auto-deploy dari main | Lulus | Workers Builds menyelesaikan build dan deploy [rilis aplikasi](https://github.com/hansbatik/hansbatik/commit/750042a8233ee1bb4b37eb27a23dcc183f494801). Penanda revisi saat pengujian cocok dengan 750042a8233e. |
| Akses publik dan proteksi dashboard | Lulus | 13 halaman publik merespons. Tanpa sesi, /admin dan /admin/crm mengarah ke login dan /api/cms menolak akses dengan 401. |
| Login online akun admin, muat ulang dan keluar | Lulus | Ringkasan termuat, sesi tetap aktif setelah refresh, lalu akses ke /admin kembali meminta login setelah keluar. |
| Formulir produk, kategori, varian dan artikel online | Lulus | Slug terbentuk otomatis, dua kategori tersedia, SKU muncul dan isian bertahan saat memilih Tetap mengedit. Tabel muncul di pratinjau. Isian simulasi dibuang sebelum disimpan. |
| Navigasi online | Lulus | Penawaran, reservasi, pesan masuk, pustaka media dan pengaturan dapat dibuka dengan akun admin. |
| URL pemulihan | Lulus | Alamat bawaan lama diganti dengan alamat login Hans Batik. Setelah muat ulang, Site URL dan daftar pengalihan menunjukkan alamat yang sama tanpa wildcard. |
| Penerimaan email pemulihan dan penggantian kata sandi nyata | Belum diuji | Tidak ada email pemulihan yang dikirim atau kata sandi yang diubah dalam pemeriksaan ini. |
| Unggah ke Storage dan simpan konten lewat dashboard online | Belum diuji | Pengujian berkas di browser memakai API lokal. Uji tulis database dijalankan dalam transaksi yang dibatalkan. |
| HP Android fisik dan keyboard layar sentuh | Belum diuji | Perlu verifikasi perangkat nyata. |

Gunakan database uji terpisah untuk pengulangan tes. Jangan mencatat token, alamat akun, isi permintaan atau tangkapan layar pelanggan dalam repositori.

## Foto utama dari HP

Foto portofolio terpilih juga mengisi beranda, Seragam dan Tentang Kami. Sistem membaca status terbit dan izin pada setiap kunjungan. Perubahan ikut berlaku pada gambar pratinjau tautan.

| Halaman | Foto pilihan dari Portofolio | Cara menggantinya |
| --- | --- | --- |
| Beranda | Batik kuning dengan aksen hijau | Pengaturan website → Tampilan beranda → Foto utama |
| Seragam | Seragam batik hijau toska | Terbitkan foto di Galeri dengan judul **Seragam Hans Batik** |
| Tentang Kami | Ragam gaya berkain batik | Terbitkan foto di Galeri dengan judul **Tentang Hans Batik** |

Foto yang dipilih langsung di Pengaturan atau Galeri didahulukan. Bila pilihan itu dikosongkan, sistem mencari judul dan jenis asli di Portofolio. Jika tidak ada yang cocok, ilustrasi muncul kembali. Untuk menarik izin foto, lepas juga pemakaian lain di Pengaturan, Galeri dan konten lain. Cek ulang lewat tab privat.

Untuk katalog dan kegiatan, pilih foto yang cocok dengan produk atau kegiatan masing-masing. Sampul di atas tidak mengubah isi kartu produk.

## Layanan, katalog dan testimoni

- Dari halaman Katalog, ketuk **Unduh PDF** untuk membuat katalog lengkap dari produk publik yang termuat. PDF tetap memuat seluruh katalog ketika pengunjung sedang memakai filter. Pastikan kode, harga, tautan dan foto sesuai sebelum membagikan berkas. Perubahan setelah unduhan tidak mengubah salinan yang sudah dibagikan.
- Pengunjung dapat menyimpan produk dengan ikon hati dan melihat hingga 12 produk terakhir melalui **Riwayat**. Keduanya tersimpan di browser masing-masing. Tidak ada akun atau daftar favorit yang dapat dibaca admin. Untuk membersihkan riwayat, gunakan **Hapus riwayat**. Ketuk hati sekali lagi untuk menghapus satu favorit.
- Halaman **Jasa jahit**, **Batik custom** dan **Panduan ukuran** dapat dibagikan dari beranda. Keempat garis dalam panduan mengacu pada ukuran pakaian jadi. Berikan tabel resmi sesuai model melalui WhatsApp. Tautan WhatsApp hanya membuka draf.
- Di **Testimoni**, masukkan kutipan asli dan, bila diizinkan, nama tampilan atau inisial dan foto yang benar. Unggah hanya foto yang sudah diizinkan untuk akses publik. Konfirmasikan izin atas seluruh materi sebelum menerbitkan. Periksa kembali izin setelah mengedit. Tiga ulasan terbit terbaru muncul di bagian **Cerita Mereka Bersama Hans Batik** jika bagian testimoni aktif.
- Untuk menarik ulasan, matikan publikasi dan simpan. Jika izin foto dicabut, lepas foto dari seluruh konten terkait lalu hapus dari pustaka dan periksa penyimpanan. Menarik ulasan saja tidak menghapus berkas publik.

## Ulasan Google dan testimoni

Tautan **Lihat semua ulasan Google** dan **Berikan ulasan di Google** tersedia di beranda dan Kontak. Keduanya membuka profil Hans Batik di Wiradadi melalui Google. Pengunjung mungkin perlu memilih tab Ulasan di Maps atau masuk ke akun Google untuk menulis. Tidak ada kunci API, sinkronisasi, atau salinan otomatis dari Google.

Jika belum ada testimoni terbit, beranda menautkan tiga ulasan pilihan di Google Maps berdasarkan topik, tanpa menyalin kutipan, nama, atau foto. Saat ada testimoni terbit dengan izin, kartu dari admin menggantikan tautan pilihan tersebut. Pilih cerita yang membantu calon pelanggan memahami pilihan motif, proses pemesanan seragam atau pengalaman workshop. Minta pelanggan memberikan teks yang boleh diterbitkan ulang dan persetujuan terpisah untuk nama dan foto. Jangan menyalin foto profil Google, menambahkan bintang atau mengaitkan ulasan dengan foto portofolio tanpa izin. Untuk membagikan tautan umum, gunakan alamat halaman Kontak dengan akhiran `#ulasan`.

Untuk menampilkan bintang dan sumber pada kartu, buka ulasan yang sesuai di Google Maps, pilih **Bagikan ulasan → Salin tautan**, lalu masukkan tautan pendek `https://maps.app.goo.gl/…` dan jumlah bintang asli pada testimoni yang sama. Periksa lagi nama, kutipan, dan tujuan tautan sebelum mengonfirmasi izin. Jika tidak ada sumber Google Maps, kosongkan kedua kolom. Website tidak menambahkan rating otomatis atau menyinkronkan perubahan dari Google.

### Pembaruan ringkasan Google Maps

Angka manual beserta tanggalnya tetap tersedia jika sambungan belum aktif atau data sementara tidak tersedia. Tiga testimoni pilihan dikelola terpisah. Jadwal pembaruan adalah pukul 06.00 WIB setiap hari. Selama konfigurasi belum lengkap, tugas berhenti sebelum menghubungi Google.

- Periksa persetujuan Google untuk proyek Profil Bisnis dan penggunaan ringkasan di beranda publik. Gunakan lokasi Hans Batik di Wiradadi yang terverifikasi dan akses OAuth pemilik. Jangan mengaktifkan penagihan atau Places API untuk fitur ini.
- Konfigurasi Wrangler menetapkan Workers KV khusus `GBP_RATING` dan Cron Trigger `0 23 * * *` (UTC). Gunakan ID lokasi numerik Profil Bisnis untuk `GBP_LOCATION_ID`, bukan Place ID Maps. Simpan `GBP_CLIENT_ID`, `GBP_CLIENT_SECRET`, dan `GBP_REFRESH_TOKEN` di Workers Secrets. Jangan masukkan nilainya ke GitHub atau percakapan.
- Hanya setelah persetujuan, tetapkan `GBP_PUBLIC_SUMMARY` menjadi `approved`. Periksa hasil pembaruan pertama dan tanggal di beranda. Hapus pengaturan ini untuk menghentikan pembaruan dan kembali ke angka manual.
- Worker hanya meminta ringkasan dari `locations.getReviewSummary`. Data sementara kedaluwarsa setelah 48 jam. Jika tanggal pemeriksaan tidak berubah setelah dua jadwal, periksa akses lokasi, hasil tugas terjadwal, kuota gratis, dan izin OAuth. API ringkasan masih versi alfa.
