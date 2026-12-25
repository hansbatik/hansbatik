# Hans Batik Banyumas

Fase 6. [Laporan uji, kesiapan peluncuran, biaya, domain dan pemulihan](docs/peluncuran.md) · [Panduan CRM](docs/crm.md) · Katalog, halaman publik, formulir dan dashboard pengelolaan konten. [Panduan admin dari HP dan hasil uji](docs/admin.md) · [Website dan data publik](docs/website.md)

## Menjalankan proyek

Gunakan Node 24 LTS sesuai .node-version. Pasang dengan `npm ci`. Salin nama variabel dari .env.example ke .dev.vars hanya untuk proyek uji terisolasi. Tanpa binding, layanan data mengembalikan 503. Jangan memakai kunci istimewa, salinan database pelanggan, atau data produksi di lingkungan lokal.

- `npm run dev` membangun aplikasi lalu membuka Wrangler lokal. Jalankan ulang setelah mengubah antarmuka.
- `npm test` menjalankan uji Worker dengan layanan tiruan. `npm run typecheck` memeriksa tipe.
- `npm run cf:build` menjalankan pemeriksaan, tes, pembuatan aset antarmuka, pembuatan penanda revisi dan dry run Worker. Butuh checkout Git dengan HEAD yang valid atau metadata Workers Builds.
- `npm run cf:preview` membuka hasil build terakhir di runtime lokal.
- `npm run cf:deploy` hanya untuk lingkungan Cloudflare yang telah diotorisasi dan build yang lulus.

Branch development untuk perubahan, main untuk rilis. Workers Builds hanya untuk main. Root /, build `npm run cf:build`, deploy `npm run cf:deploy`. Matikan preview branch lain. Variabel build WORKERS_CI_COMMIT_SHA berasal dari Cloudflare. Binding runtime SUPABASE_URL dan SUPABASE_PUBLISHABLE_KEY dikonfigurasi terpisah pada Worker dan dipertahankan saat deploy. Jangan menaruh rahasia di repo. Bandingkan /worker-version.json dengan 12 karakter awal SHA di main serta Build History. Sumber manual-github berarti rilis manual, bukan bukti auto-deploy.

## Basis data dan akses

Terapkan migrasi supabase/migrations sesuai urutan pada proyek kosong. Periksa riwayat sebelum mengulang. Peran admin ditentukan di private.admin_roles. Untuk instalasi baru, pengelola database yang sah dapat menetapkan satu email di private.pending_owner melalui kanal privat sebelum membuat pengguna email terkonfirmasi dari dashboard Supabase. Setelah itu periksa ID dan peran. Jangan memasukkan alamat pribadi ke repo. Pendaftaran akun Auth tidak memberikan peran admin. Tidak ada formulir daftar admin. Kebijakan pendaftaran diatur oleh pemilik proyek. Sesi memakai cookie HttpOnly, Secure dan SameSite Strict hingga satu jam. Masuk kembali bila kedaluwarsa.

Jalankan tests/rls.sql hanya di lingkungan uji kosong dengan dua kategori awal. Skrip memakai transaksi dan rollback. Tabel operasional lain masih tertutup dari publik. Bucket hans-public hanya untuk gambar yang boleh diakses umum. Simpan dokumen serta gambar draf di hans-private. Penghapusan dari Storage melalui CMS dibatasi ke foto unggahan yang sudah dilepas dari pustaka. Periksa salinan cadangan terpisah untuk database dan objek Storage sebelum memakai data riil.

Jika deployment bermasalah, pulihkan versi Worker terakhir yang teruji lewat Deployments, periksa binding dan uji ulang. Jika rilis pertama gagal, nonaktifkan rute uji. Rollback aplikasi tidak membatalkan perubahan database. Jangan hapus atau setel ulang data. Siapkan migrasi perbaikan tersendiri.

[Lihat keputusan teknis dan cakupan pengujian](docs/fondasi.md)
