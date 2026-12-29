# Hans Batik · Pemeriksaan peluncuran

25 Desember 2026 · Fase 6 · Lingkungan uji daring

[Website](https://hansbatik.hansbatikbanyumas.workers.dev/) · [Masuk](https://hansbatik.hansbatikbanyumas.workers.dev/admin/login) · [Dashboard](https://hansbatik.hansbatikbanyumas.workers.dev/admin) · [CRM](https://hansbatik.hansbatikbanyumas.workers.dev/admin/crm) · [Versi tayang](https://hansbatik.hansbatikbanyumas.workers.dev/worker-version.json)

## Status publik per 29 Desember 2026

Alamat aktif adalah https://hansbatik.hansbatikbanyumas.workers.dev. Tanpa PUBLIC_ORIGIN, hanya halaman publik pada alamat HTTPS persis ini yang mengizinkan pengindeksan. Sitemap tersedia di /sitemap.xml. Parameter URL, pencarian, favorit, riwayat, admin, API, halaman hilang, respons saat layanan data terganggu dan alamat pratinjau tetap dikecualikan. Jika data gagal dimuat, halaman mengembalikan status 503. Pemeriksaan ini memastikan kesiapan teknis, tanpa menjamin kemunculan di mesin pencari.

## Catatan historis sebelum promosi

**Situs siap untuk uji pemilik.** Katalog, foto, artikel dan paket terbit masih kosong saat pemeriksaan. Formulir di alamat uji menyimpan permintaan sungguhan. Tautan WhatsApp membuka draf pesan. Jangan memakai kontak pelanggan untuk pengujian. Alamat workers.dev bisa dibuka siapa saja meski perayapan diblokir.

1. Buka [panduan admin dari HP](admin.md). Di Pengaturan, pastikan alamat, pin Maps, jam, identitas, nomor bisnis berakhiran 4445, teks layanan, privasi dan ketentuan sudah benar. Pasang foto utama yang diizinkan. Ornamen saat ini menjadi pengganti foto.
2. Tambahkan seragam dan aksesori sebagai draf. Isi stok atau ketersediaan, harga, varian dan alt foto sesuai data toko. Pustaka CMS menyimpan gambar publik termasuk saat produk masih draf. Jangan unggah dokumen pribadi ke sana. Terbitkan produk yang disetujui, buka katalog di tab privat, periksa gambar, harga, pencarian dan draf WhatsApp. Periksa perubahan dengan memuat ulang tanpa deploy.
3. Ikuti [panduan CRM](crm.md) untuk jadwal, templat, impor CSV/XLSX, ekspor CSV, pembatalan hapus, sampah dan pemulihan. Periksa Riwayat sebelum menghubungi siapa pun. Pengiriman pesan harus manual.
4. Di HP Android sungguhan, uji papan ketik saat mengisi formulir, memilih foto, menutup dialog, menu dan navigasi kembali. Periksa tombol simpan serta muat ulang. Lakukan uji tulis di proyek uji terisolasi dan cocokkan jumlah data sebelum dan sesudah. Selesaikan uji pemulihan akun, cadangan dan pemeriksaan domain sebelum promosi.

## Rekap uji dan perbaikan

Hasil online tahap sebelumnya disebut terpisah agar bisa dibedakan dari pengujian ulang lokal. Bukti teknis ada pada [skrip pengujian](../tests), [website](website.md), [admin](admin.md) dan [CRM](crm.md).

| Fitur | Status | Lingkungan dan hasil |
| --- | --- | --- |
| Pemeriksaan tipe, tes otomatis, build dan simulasi deploy | Lulus | 28 tes lokal, 0 gagal. Worker terkompresi sekitar 129 KiB. Audit npm melaporkan 0 kerentanan yang diketahui saat uji. |
| Tampilan publik, halaman tidak ditemukan dan login | Lulus | Chromium lokal, 17 rute × 8 lebar layar dari 320, 360, 390, 412, 768, 1024, 1366 hingga 1920 piksel. Tidak terdeteksi gulir horizontal. |
| Fokus menu, navigasi dan dialog | Lulus | Saat menu dibuka, fokus kini ke tautan pertama. Escape mengembalikan fokus ke tombol. Galeri bisa ditutup dengan Escape. |
| Pencarian, filter, artikel, galeri, varian dan WhatsApp | Lulus | Chromium lokal dengan katalog simulasi. Harga dan draf tautan mengikuti varian. Pencarian SKU diuji terpisah. Tidak ada pesan dikirim. |
| Penawaran seragam, suvenir, workshop dan kontak | Lulus | Empat formulir di browser lokal. Uji SQL Supabase mengulang tiap permintaan dengan kunci sama, menghasilkan 1 prospek, 2 penawaran, 1 reservasi dan 1 kontak. Transaksi dibatalkan. |
| Login, muat ulang dan keluar | Lulus | Browser online Fase 4 dengan akun admin. Uji lokal Fase 6 juga lulus. |
| Pemulihan akun | Lulus | Simulasi lokal dari permintaan, validasi tautan, konfirmasi sandi sampai keluar. Tautan tidak valid dan dua isian berbeda ditolak. URL Auth online pernah diperiksa di Fase 4. |
| Email sampai ke pemilik dan ganti sandi nyata | Belum diuji | Diperlukan pemeriksaan kotak masuk dan tindakan pemilik. |
| Produk, artikel, gambar, pengaturan dan publikasi | Lulus | Browser lokal dengan layanan tiruan. Uji ulang mencakup WebP, pratinjau kecil, varian, simpan ulang saat konflik, edit, terbit, tarik, batal dan hapus. Uji CMS di Supabase membuktikan perubahan proyeksi publik dalam transaksi tanpa deploy. |
| CRM, riwayat, pengingat H+3/H+7 dan konflik | Lulus | PostgreSQL dan browser lokal Fase 5. Uji SQL Supabase diulang Fase 6 dengan rollback, termasuk kontrol akses, transaksi dan perubahan versi lama. |
| Impor, ekspor, templat, filter, hapus dan pulihkan | Lulus | CRM lokal Fase 5. CSV dan XLSX masing-masing berisi 1 valid, 1 duplikat, 1 salah. Jumlah prospek dari 1 menjadi 3. Pembatalan bertahan setelah muat ulang. Data simulasi berada di lingkungan sementara. |
| Tulis foto, produk serta CRM menggunakan akun pemilik daring | Belum diuji | Uji browser online sebelumnya mencakup navigasi dan formulir tanpa menyimpan. Perlu verifikasi terpisah untuk alur penyimpanan lengkap. |
| Draf, harga tersembunyi, peran anonim dan pengguna biasa | Lulus | Empat skrip SQL Supabase dengan rollback. Seluruh 24 tabel public menerapkan RLS. Setelah uji ada 0 prospek, permintaan, transaksi, media dan objek Storage. |
| Dokumen privat | Lulus | Bucket privat daring tertutup. Kebijakan baca mensyaratkan admin. Simulasi kebijakan lokal pada dokumen dummy menolak anonim dan pengguna biasa, menerima admin. |
| Unduh dokumen privat lewat Storage daring | Belum diuji | Tidak ada berkas privat untuk diuji. |
| Pemulihan salinan lokal | Lulus | Lima migrasi dijalankan di PostgreSQL lokal PGlite dengan tiruan Auth dan Storage. Setelah pemulihan snapshot, hitungan kategori, peran, dokumen dan kebijakan public sesuai. |
| Pemulihan proyek Supabase dan media nyata, pengembalian versi aktif | Belum diuji | Tidak ada pemulihan atau penimpaan layanan aktif. |
| Android fisik, jaringan seluler dan Core Web Vitals lapangan | Belum diuji | Ukuran jendela browser tidak mengukur kondisi perangkat nyata. |
| Domain khusus, DNS, HTTPS domain baru dan pengindeksan | Belum diuji | Menunggu keputusan domain dan izin pemilik. |

### Perubahan untuk kecepatan dan SEO

- Sebelumnya HTML setiap halaman memuat semua data publik. Sekarang beranda hanya membawa kartu unggulan, terbaru, dan cuplikan yang diperlukan. Pada simulasi 100 produk dan 30 artikel, ukuran JSON data beranda di bawah 2% dari JSON lengkap. Perbandingan ini khusus data simulasi, bukan waktu muat atau ukuran keseluruhan halaman. Worker masih mengambil proyeksi lengkap dari database. Ukur transfer dan tambahkan paginasi server sebelum memperbesar katalog.
- Foto utama produk dan artikel mendapat prioritas tinggi. Foto kecil menggunakan ukuran yang lebih sesuai. Aset Vite bernama unik bisa disimpan browser setahun. HTML dan API tetap memakai no-store. Skrip pemeriksaan mendeteksi aset versi sebelumnya masih memakai max-age=0.
- Tiap halaman utama memiliki deskripsi spesifik. Harga terstruktur mengikuti varian awal untuk harga tetap. Hanya parameter pencarian yang didukung diteruskan ke halaman. Staging tetap noindex dan robots.txt menolak perayapan.

### Keamanan dan skema

Lihat [migrasi](../supabase/migrations) dan [relasi data](fondasi.md). Pengunjung melihat proyeksi konten terbit dan dapat mengirim formulir. Pendaftaran Auth tidak memberikan peran admin. Pengaturan pendaftaran dipertahankan. Peran disimpan di private.admin_roles, kegiatan perubahan di private.audit_logs. Produk memiliki kategori, foto dan varian. Permintaan terhubung ke prospek, riwayat, tindak lanjut dan transaksi. Data pelanggan, ekspor, token dan salinan database tidak boleh masuk GitHub.

Pantau peringatan Supabase terkait pemeriksaan kata sandi bocor yang belum aktif. Gunakan sandi unik dari pengelola kata sandi. Tinjau indeks yang belum digunakan setelah ada beban nyata. Pantau spam, pembatasan formulir dan ruang Storage. Audit dependensi dan pemindaian pola rahasia tidak menjamin semua risiko terdeteksi.

### Memulihkan akun

Buka **Masuk Admin → Lupa kata sandi?** Masukkan email admin, ketuk **Kirim tautan pemulihan** satu kali. Periksa kotak masuk dan spam. Pastikan tujuan tautan mengarah kembali ke halaman masuk Hans Batik. Masukkan sandi baru minimal 12 karakter dua kali. Setelah keluar otomatis, masuk ulang dan muat ulang dashboard. Jangan meneruskan tautan, kode, atau sandi kepada siapa pun. Jika email tidak tiba, periksa URL Auth, alamat penerima dan [batas email bawaan](https://supabase.com/docs/guides/auth/rate-limits) sebelum mencoba kembali.

## Memeriksa rilis

Pada GitHub, perubahan melewati development lalu main. Hanya main memicu Workers Builds untuk hansbatik. Periksa commit, log build `npm run cf:build`, lalu deploy `npm run cf:deploy`. Cocokkan 12 karakter awal commit dengan [versi aktif](https://hansbatik.hansbatikbanyumas.workers.dev/worker-version.json). Sumber harus `workers-builds`. Untuk pemeriksaan baca saja, jalankan dari checkout main terbaru dengan Node 24 sesuai proyek.

```sh
node scripts/check-staging.mjs "$(git rev-parse HEAD)"
```

Pemeriksaan mencakup metadata halaman utama, aturan indeks, sitemap, cache aset, halaman 404, pengalihan dashboard dan penolakan API tanpa sesi. Uji masuk dan tindakan setelah masuk dijalankan terpisah. Jalankan skrip SQL hanya pada database uji bersih dengan kategori awal. Pastikan rollback selesai.

## Domain sendiri

1. Minta persetujuan pemilik atas nama domain, biaya serta perubahan DNS. Catat semua rekaman lama, khususnya email, dan pastikan zona Cloudflare aktif. Periksa konflik CNAME dan layanan lain sebelum melanjutkan. Jangan menghapus rekaman yang dipakai bisnis lain.
2. Di Workers & Pages pilih **hansbatik → Settings → Domains & Routes → Add → Custom Domain**. Ikuti [panduan domain](https://developers.cloudflare.com/workers/configuration/routing/custom-domains/). Tunggu DNS dan sertifikat HTTPS aktif. Uji kedua versi dengan dan tanpa www jika dipakai. Siapkan pengalihan permanen dari alias milik proyek ke alamat utama dengan path dan kueri tetap utuh.
3. Biarkan PUBLIC_ORIGIN kosong selama tinjauan. Di Supabase Authentication → URL Configuration, daftarkan alamat HTTPS domain yang disetujui dengan jalur tepat /admin/login. Sesuaikan Site URL dan uji akses pemulihan. Pertahankan pengalihan staging hanya selama dibutuhkan.
4. Setelah konten dan indeks disetujui, isi variabel runtime Worker PUBLIC_ORIGIN persis dengan origin HTTPS tanpa garis miring akhir, misalnya `https://batik.example` sebagai ilustrasi. Ini sekaligus memilih tujuan pemulihan untuk domain tersebut. Muat ulang dan periksa robots.txt, sitemap.xml, canonical, Open Graph, JSON-LD, media, katalog, tautan pesan dan pemulihan dari domain baru. Pastikan admin dan workers.dev tetap noindex. Jika salah, setel PUBLIC_ORIGIN ke `off`, cek URL Auth dan tahan promosi.

## Cadangan dan pemulihan

**Anjuran operasional** — Buat salinan harian saat menerima permintaan, sebelum impor besar dan sebelum migrasi. Simpan terpisah dari proyek dengan enkripsi dan akses pemilik terbatas. Contoh retensi awal 7 harian dan 4 mingguan, disesuaikan kebijakan data. Uji pemulihan berkala di proyek terisolasi. Paket Free perlu cadangan mandiri. Ekspor CSV hanya memuat sebagian data.

1. Catat waktu, revisi aplikasi, daftar migrasi, hitungan tabel dan objek per bucket. Siapkan Supabase CLI dan Docker di perangkat tepercaya. Gunakan direktori privat di luar repo. Pasok koneksi melalui penyimpanan rahasia setempat, jangan menempelkannya ke chat atau riwayat terminal. Sesuaikan dengan [versi CLI pada panduan resmi](https://supabase.com/docs/guides/platform/migrating-within-supabase/backup-restore).
2. Untuk CLI yang mendukung opsi tersebut, buat tiga berkas terpisah. Periksa status tiap perintah, ukuran dan integritas salinan sebelum mengandalkannya.

```sh
umask 077
: "${DB_URL:?Koneksi cadangan belum tersedia}"
supabase db dump --remote="$DB_URL" -f roles.sql --role-only
supabase db dump --remote="$DB_URL" -f schema.sql
supabase db dump --remote="$DB_URL" -f data.sql --use-copy --data-only -x "storage.buckets_vectors" -x "storage.vector_indexes"
unset DB_URL
```

3. [Backup database](https://supabase.com/docs/guides/platform/backups) tidak berisi isi objek Storage. Salin berkas dari hans-public dan hans-private melalui Storage dengan izin sah. Pertahankan nama bucket, jalur, thumbnail dan tipe berkas. Catat inventaris serta checksum. Pisahkan dokumen privat dari foto publik. Simpan konfigurasi Auth, daftar redirect, aturan Storage, binding dan pemetaan domain secara privat. Kelola rahasia di pengelola kredensial.
4. Pulihkan pada proyek kosong yang terisolasi. Pastikan target berbeda dari produksi, email keluar dinonaktifkan dan versi ekstensi kompatibel. Ikuti urutan pemulihan CLI resmi untuk peran, skema lalu data dengan penghentian saat error. Jangan menjalankan ulang seluruh migrasi di atas skema hasil restore. Cocokkan riwayat migrasi, pemilik, Auth, RLS, pemicu dan fungsi. Jangan berasumsi seluruh konfigurasi layanan tercakup oleh dump.
5. Pastikan kedua bucket memiliki kebijakan yang benar. Kembalikan isi objek ke jalur yang sama melalui Storage, cocokkan jumlah dan checksum. Uji halaman, gambar, login, izin dokumen, contoh prospek dan laporan. Jika proyek berubah, perbarui konfigurasi Supabase, alamat publik media di src/model.ts dan CSP di public/_headers pada lingkungan uji. Sebelum perpindahan, hentikan penulisan sebentar, rekonsiliasi perubahan setelah cadangan dan minta keputusan pemilik. Pertahankan sumber lama sampai verifikasi selesai.

### Jika rilis bermasalah

Catat revisi yang bermasalah dan hentikan rilis berikutnya. Buka **Workers & Pages → hansbatik → Deployments**, pilih versi terakhir yang teruji dan kompatibel dengan skema, lalu **Rollback** sesuai [panduan Cloudflare](https://developers.cloudflare.com/workers/configuration/versions-and-deployments/rollbacks/). Cek kembali binding, versi tayang, aset, katalog, akses admin, CRM dan formulir. Rollback Worker tidak mengembalikan database atau media. Buat commit perbaikan atau revert melalui development lalu main agar masalah tidak ikut rilis berikutnya. Jika skema berubah, lakukan migrasi koreksi yang telah diuji dengan cadangan.

## Estimasi bulanan per 25 Desember 2026

Asumsi GitHub Free, Workers Free dan Supabase Free. Perkiraan **US$0 per bulan** selama penggunaan memenuhi batas gratis. Periksa dasbor penggunaan dan tagihan aktual. Belum termasuk domain, penyimpanan cadangan eksternal, SMTP khusus, pajak atau layanan tambahan.

| Komponen | Kuota dan biaya yang perlu dipantau |
| --- | --- |
| [GitHub](https://docs.github.com/en/get-started/learning-about-github/githubs-plans) | Repositori publik tersedia pada Free. Build dijalankan oleh Cloudflare. |
| [Workers](https://developers.cloudflare.com/workers/platform/pricing/) | Free 100.000 permintaan Worker per hari, CPU 10 ms per pemanggilan. Paket berbayar mulai US$5 per bulan. |
| [Workers Builds](https://developers.cloudflare.com/workers/ci-cd/builds/limits-and-pricing/) | Free 3.000 menit build per bulan. |
| [Supabase](https://supabase.com/pricing) | Free 500 MB database, 1 GB berkas, 5 GB egress dan 5 GB egress cache, 50.000 pengguna aktif bulanan. Proyek gratis bisa dijeda setelah seminggu tanpa aktivitas. Pro mulai US$25 per bulan. |

Database sekitar 13 MB saat audit. Pantau pemakaian mingguan, terutama transfer foto, jumlah permintaan, waktu CPU dan ketersediaan database. Contoh 10.000 pemuatan foto tanpa cache masing-masing 300 KB setara sekitar 3 GB sebelum data lainnya. Tinjau paket lebih tinggi bila kuota atau kebutuhan ketersediaan menuntutnya. Tidak ada pembelian pada fase ini.

## Pemeriksaan domain setelah Fase 7

- Saat domain resmi sudah disetujui, verifikasi zona dan konflik DNS sebelum menyambungkan alamat utama serta versi www ke Worker. Pastikan sertifikat kedua alamat siap, pengaturan Auth sesuai, dan pemilik menyetujui indeks. Jangan mengalihkan email atau menimpa situs lama tanpa persetujuan.
- Setelah PUBLIC_ORIGIN aktif, Worker mengarahkan permintaan GET dan HEAD dari versi www atau tanpa www ke alamat yang dipilih. HTTP juga diarahkan ke HTTPS bila permintaan mencapai Worker. Periksa HTTPS dari luar untuk aset statis yang disajikan langsung Cloudflare. Uji satu tautan produk beserta parameter asalnya. Formulir harus dibuka pada alamat utama.
- Jalankan `node scripts/check-seo.mjs` untuk alamat gratis yang sedang aktif dan `node scripts/check-seo.mjs https://batik.example` dengan alamat HTTPS resmi sebagai pengganti contoh untuk situs aktif. Skrip memeriksa robots, sitemap, status indeks, alamat kanonis, struktur halaman, gambar berbagi dan login tanpa mengirim formulir.
- Jika pemeriksaan gagal, tahan promosi. Setel PUBLIC_ORIGIN ke `off` untuk mematikan pengalihan aplikasi dan izin indeks. Mengosongkannya mengaktifkan kembali alamat gratis. Periksa kembali pengaturan Auth dan sertifikat sebelum mengaktifkan ulang. Hasil simulasi lokal tidak membuktikan status DNS atau sertifikat domain resmi.

- Setelah beralih ke domain sendiri, tambahkan `--staging` setelah SHA untuk check-staging.mjs. Untuk mengecek alamat lama gunakan `node scripts/check-seo.mjs https://hansbatik.hansbatikbanyumas.workers.dev --staging`.
