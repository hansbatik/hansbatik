# Keputusan teknis · 24 Desember 2026

[Next.js di Workers](https://developers.cloudflare.com/workers/framework-guides/web-apps/nextjs/) menawarkan integrasi rendering server dan routing. Dokumentasi mengarahkan proyek baru ke vinext dan menawarkan [OpenNext](https://opennext.js.org/cloudflare/get-started) untuk aplikasi yang cocok dengan adapter tersebut. Jalur Next perlu memantau kompatibilitas adapter, runtime, ukuran Worker dan CPU rendering per permintaan. Tidak ada pengukuran build Next untuk situs ini.

[React dan Vite](https://developers.cloudflare.com/workers/framework-guides/web-apps/react/) dipilih agar HTML beranda sudah terbaca di awal, aset statis dilayani langsung, dan hanya akses data serta admin memerlukan Worker. Biaya pemeliharaan tambahan ada di pengelolaan route, HTML produk dan metadata dinamis yang akan dikembangkan pada Fase 3. Gunakan [Node 24 LTS](https://nodejs.org/en/about/previous-releases) yang tersedia di [Workers Builds](https://developers.cloudflare.com/workers/ci-cd/builds/build-image/). Versi Wrangler mengikuti lockfile sesuai kebutuhan proyek. Tanggal kompatibilitas sesuai runtime lokal yang terpasang.

## Batas yang perlu dipantau

- [Workers Free](https://developers.cloudflare.com/workers/platform/limits/) menyediakan 100.000 permintaan Worker sehari, CPU 10 ms per permintaan, memori 128 MB, Worker 64 MiB sebelum kompresi, 20.000 berkas statis dan maksimum 25 MiB per berkas. Kedua jalur framework tunduk pada batas ini. Jalankan dry run dan ukur CPU di lalu lintas nyata. Waktu respons termasuk perjalanan jaringan database dan berbeda dari waktu CPU.
- [Workers Builds Free](https://developers.cloudflare.com/workers/ci-cd/builds/limits-and-pricing/) menyediakan 3.000 menit per bulan, satu build bersamaan, maksimum 20 menit per build. [Integrasi GitHub](https://developers.cloudflare.com/workers/ci-cd/builds/git-integration/github-integration/) memerlukan pemasangan App dan otorisasi pengguna.
- [Supabase Free](https://supabase.com/pricing) menyediakan database 500 MB, Storage 1 GB, transfer keluar 5 GB dan transfer cache 5 GB, serta 50.000 pengguna aktif bulanan. Rencanakan ekspor terpisah mengikuti [panduan backup](https://supabase.com/docs/guides/database/backups). Pantau kuota gambar dan latensi ke region proyek. Kebutuhan aktual bergantung pada trafik.

## Hubungan data

- Pengguna Auth memiliki profil dan peran privat. Peran admin diperiksa kembali setiap kali membuka area terlindungi. Fungsi verifikasi mengabaikan metadata yang bisa diedit pengguna.
- Kategori menaungi produk. Produk memiliki varian dan relasi gambar ke media. Paket memiliki daftar isi yang merujuk produk.
- Prospek memiliki permintaan penawaran, reservasi workshop, permintaan kontak, riwayat, jadwal tindak lanjut dan transaksi. ID permintaan unik. Nilai transaksi disimpan dalam Rupiah utuh.
- Artikel terhubung ke kategori artikel. Galeri, testimoni, FAQ, template dan pengaturan disiapkan di lapisan data. Implementasi CMS, CRM, formulir dan kebijakan publik selanjutnya mengikuti fase masing-masing.
- [RLS](https://supabase.com/docs/guides/database/postgres/row-level-security) dan [Storage](https://supabase.com/docs/guides/storage/security/access-control) membatasi akses. API katalog mengambil kolom yang diizinkan saja. Seluruh halaman uji berstatus noindex. Jangan gunakan foto simulasi dan data contoh untuk publik.
