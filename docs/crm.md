# CRM Hans Batik dari HP

Buka [CRM](https://hansbatik.hansbatikbanyumas.workers.dev/admin/crm). Jika diminta masuk, gunakan akun admin website lalu pilih **☰ → CRM**. Ketuk tombol muat ulang untuk memeriksa permintaan terbaru. Selesaikan penyuntingan dahulu.

## Pekerjaan harian

1. Buka **Jadwal → Terlambat**, kemudian **Hari ini**. Pilih **Detail → Riwayat** untuk melihat permintaan dan percakapan sebelumnya. Gunakan **Agenda tahunan** untuk melihat tanggal terdekat setiap tahun. Untuk 29 Februari, sistem menggunakan 28 Februari pada tahun biasa.
2. Buka **Pesan**, pilih template, pilih produk atau paket yang terbit dan periksa pratinjau. Gunakan **Salin pesan** atau **Buka WhatsApp**. Untuk Instagram, buka profil lalu tempel pesan secara manual. Pengiriman tetap Anda lakukan sendiri.
3. Setelah komunikasi benar-benar terjadi, catat hasilnya di **Riwayat**. Isi tanggal komunikasi untuk memperbarui kontak terakhir atau kosongkan untuk catatan internal. Membuka tautan tidak memindahkan tahap. Catatan baru tidak menggeser jadwal.
4. Di **Data**, ubah tahap sesuai hasil pembicaraan dan simpan. Saat tahap berubah menjadi Dihubungi, sistem mengisi tiga hari setelah hari ini. Penawaran mengisi tujuh hari setelah hari ini. Keduanya memakai hari kalender Asia/Jakarta. Koreksi tanggal secara manual jika perlu. Tombol **Selesai** di Jadwal menyelesaikan pengingat dan mencatat kontak hari ini.
5. Saat penjualan berhasil, buka **Transaksi**. Periksa nomor acuan unik, nilai rupiah dan tanggal sebelum menyimpan. Tombol ini mencatat penjualan dan menutup jadwal aktif. Gunakan nomor baru untuk pesanan berulang. Untuk koreksi transaksi, hubungi pengelola database. Jangan memasukkan transaksi pengganti yang akan menghitung omzet dua kali.

## Prospek baru dan formulir

- Ketuk **Tambah prospek**. Isi nama atau instansi, PIC, nomor WhatsApp, wilayah, segmen, minat, perkiraan nilai, prioritas, tahap dan jadwal sesuai kebutuhan. Batasi catatan pada informasi bisnis yang relevan. Nomor Indonesia seperti 08, 8 atau +628 disimpan dengan awalan 628.
- Gunakan kolom pencarian dan filter wilayah, segmen, tahap, prioritas atau jadwal. Daftar memperlihatkan hingga 40 baris sekaligus. Ketuk **Tampilkan berikutnya** untuk melihat lebih banyak.
- Permintaan dari website memakai nomor WhatsApp untuk menemukan pelanggan yang sama. Pada menu **Penawaran**, **Reservasi** atau **Pesan masuk**, ketuk **Buka prospek**. Di CRM, **Riwayat** menampilkan permintaan terkait. Perubahan status permintaan tidak otomatis mencatat transaksi.
- Anda dapat melewati tahap yang tidak relevan. Pilih **Blokir** atau centang **Jangan hubungi** jika diminta pelanggan. Ini menutup jadwal aktif dan menyembunyikan pilihan pesan. Hanya aktifkan kembali setelah mendapatkan izin. Ubah tahap dari Blokir, hilangkan centang dan tentukan jadwal baru.
- Bila terjadi konflik versi, salin dahulu perubahan yang ingin dipertahankan. Muat ulang untuk melihat versi terbaru, lalu masukkan kembali perubahan yang masih diperlukan. Sistem menolak penyimpanan atau penghapusan dari versi lama.

## Impor dan ekspor

1. Pilih **Impor → Unduh contoh CSV**. Ganti baris contoh dengan data yang sah. Gunakan judul kolom yang sama. Kolom Nama harus ada, isinya bisa memakai nama instansi. Simpan WhatsApp sebagai teks dan tanggal sebagai YYYY-MM-DD. Gunakan rupiah bulat tanpa titik. Kolom Jangan hubungi menerima ya atau tidak.
2. Gunakan segmen retail, seragam, suvenir, workshop, travel agent, reseller, b2b atau kontak. Prioritas A, B atau C. Tahap awal adalah Baru bila kosong. Saat mengimpor tahap Dihubungi atau Penawaran, isi tanggal eksplisit bila jadwal sebenarnya sudah ada.
3. Pilih CSV atau lembar pertama XLSX. Batas 250 baris data dan 2 MB. Jika teks sangat panjang, bagi menjadi beberapa berkas. Periksa jumlah baris valid, duplikat dan salah. Hanya baris valid yang masuk saat Anda menekan tombol impor. Nama atau nomor yang sama, termasuk di sampah, ditandai. Untuk dua orang berbeda bernama sama, periksa identitas dan tambahkan secara manual.
4. **Ekspor CSV** mengambil seluruh hasil filter aktif, termasuk yang belum ditampilkan. Awalan formula spreadsheet diberi tanda petik pelindung. Simpan CSV secara privat dan hapus salinan yang sudah tidak diperlukan. Riwayat dan transaksi terpisah dari ekspor prospek.

## Template dan katalog

Tersedia 13 template awal yang bisa disunting. Simpan versi berbeda dengan **+ Buat template**. Pilihan produk dan nama sales mengubah pratinjau. Simpan template tanpa menuliskan data pelanggan tertentu.

| Variabel | Sumber |
| --- | --- |
| `{nama}`, `{instansi}`, `{pic}` | Data prospek dengan sapaan pengganti jika kosong |
| `{produk}`, `{harga}` | Produk atau paket terbit yang dipilih. Harga tersembunyi tidak ditampilkan |
| `{jumlah}` | Jumlah kebutuhan |
| `{link_katalog}` | Detail produk, halaman layanan atau katalog |
| `{nama_sales}` | Nama sales pada pratinjau atau profil |

Hanya produk dari kategori terbit dan layanan yang dipublikasikan masuk PDF. Katalog berisi ringkasan produk, gambar bila ada, harga publik dan tautan. Tombol unduh PDF aktif setelah ada konten terbit. Pilih produk bergambar untuk mengunduh gambar. Jika browser mendukung berbagi berkas, gunakan **Bagikan gambar dan teks**. Beberapa aplikasi hanya menerima gambar. Jika demikian, gunakan **Salin pesan** untuk teksnya.

## Sampah dan laporan

- **Detail → Data → Hapus prospek** hanya muncul pada prospek tersimpan. Periksa nama yang tersimpan. **Batal** mendapat fokus awal. Escape membatalkan tindakan. **Ya, hapus** memindahkan prospek ke sampah dan menghentikan pengingat selama di sana. Transaksi dan riwayat tetap ada. Pilih **Sampah → Pulihkan** untuk mengembalikannya beserta jadwal yang masih terbuka. Tidak ada hapus permanen di dashboard.
- **Laporan** memakai tanggal masuk untuk prospek di luar sampah dan tanggal keberhasilan untuk transaksi. Potensi berasal dari prospek yang boleh dihubungi pada tahap Baru sampai Negosiasi. Nilai transaksi dihitung sekali per nomor unik. Pergantian tahap saja tidak menambah omzet.
- Konversi menghitung prospek yang masuk dan setidaknya sekali bertransaksi dalam periode pilihan dibandingkan semua prospek yang masuk pada periode itu, di luar sampah. Pembelian berulang menambah omzet tanpa menggandakan pelanggan yang berhasil. Buka **Bagaimana angka dihitung?** untuk detail metrik.
- Pengingat ditampilkan saat membuka CRM. Tidak ada pengiriman pesan otomatis atau notifikasi latar belakang.

## Verifikasi Fase 5

| Pemeriksaan | Hasil | Lingkungan dan bukti |
| --- | --- | --- |
| Hak akses, kaitan dua permintaan satu nomor, H+3, H+7, perubahan manual, blokir, transaksi, sampah, pemulihan dan konflik | Lulus | Supabase, skrip tests/crm.sql pada transaksi rollback. Kolom penyelesaian jadwal diperbaiki menjadi completed_at sebelum migrasi. |
| Simpan, muat ulang, edit, riwayat dan pengingat | Lulus | Chromium lokal melalui Worker dan PostgreSQL lokal dalam memori, autentikasi disimulasikan. |
| CSV, XLSX, ekspor, filter dan pencarian | Lulus | Satu baris valid, satu duplikat dan satu salah per berkas. Jumlah prospek lokal bertambah dari satu menjadi tiga. |
| Batal, Escape, pindah ke sampah dan pemulihan | Lulus | Fokus awal Batal, data tetap ada setelah batal dan muat ulang, kemudian dipulihkan setelah uji penghapusan. |
| Template, harga, tautan, gambar dan PDF | Lulus | Data lokal. Teks katalog diperiksa. Tidak ada pesan yang dikirim. |
| Konflik versi dan laporan | Lulus | Penyimpanan versi lama mendapat HTTP 409. Isian bertahan. Nilai transaksi muncul dalam laporan. |
| Tata letak awal CRM | Lulus | Chromium lokal pada lebar 320, 360, 390, 412, 768, 1024, 1366 dan 1920 piksel. |
| HP fisik, penerimaan berkas di aplikasi lain dan perubahan CRM memakai akun pemilik online | Belum diuji | Perlu perangkat dan sesi pemilik. |

Migrasi [admin_crm](../supabase/migrations/20261225152159_admin_crm.sql) mempertahankan RLS dan membatasi perubahan CRM melalui fungsi yang memeriksa peran admin, ID serta versi. Halaman memuat data CRM saat dibuka. Untuk volume data yang besar, ukur ukuran respons dan tambahkan paginasi server sebelum memperbesar kuota. Jangan menaruh hasil ekspor atau kredensial dalam repositori.
