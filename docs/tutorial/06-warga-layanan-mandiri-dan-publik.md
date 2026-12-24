# Panduan Penggunaan — Pengunjung Publik & Warga Layanan Mandiri

Panduan ini terbagi menjadi dua bagian:
- **Bagian A:** Seluruh fitur publik tanpa login (termasuk **Instalasi Aplikasi PWA di HP** dan **Verifikasi QR Surat**).
- **Bagian B:** **Portal Layanan Mandiri Warga** menggunakan **NIK + PIN** (contoh akun seeder lokal: NIK `3208101204780001`, PIN `123456` — *wajib diganti/diacak di produksi*).

---

## Bagian A: Pengunjung Publik (Tanpa Login)

### A.1 Beranda & Hero Slider
1. Buka `https://desa-babakanmulya.id`.
2. Lihat **Hero Slider** otomatis (berganti tiap 3 detik; dapat digeser manual dengan panah kiri/kanan atau titik indikator), ringkasan statistik desa, pilar layanan, **Produk Unggulan Desa**, **Berita Terbaru**, **Agenda Terdekat**, **Aparatur Pemerintah Desa**, dan **Dokumentasi Kegiatan**.

> **[TEMPEL SCREENSHOT DI SINI]**
>
> **Gambar 1. Halaman Beranda Portal Desa**
> - **Link akses:** `https://desa-babakanmulya.id/`
> - **Deskripsi:** Tampilan utama website desa berisi navigasi atas, hero slider 3 foto otomatis, kartu ringkasan statistik, dan pilar layanan terintegrasi.

### A.2 Profil Desa & Google Maps Kantor Desa
1. Klik menu **Profil** (`/profil`).
2. Baca sejarah, visi, misi, foto resmi Kepala Desa, serta bagian **Kontak Kantor Desa** yang dilengkapi embed **Google Maps Kantor Desa** dan tombol buka peta.

> **[TEMPEL SCREENSHOT DI SINI]**
>
> **Gambar 2. Halaman Profil Desa, Foto Kepala Desa & Peta Kantor**
> - **Link akses:** `https://desa-babakanmulya.id/profil`
> - **Deskripsi:** Informasi visi misi, foto pimpinan desa, dan peta interaktif Google Maps lokasi kantor desa.

### A.3 Pemerintahan & Bagan SOTK 3 Tingkat
1. Klik menu **SOTK** (`/pemerintahan`).
2. Lihat struktur organisasi formal: **Baris 1** Kepala Desa → **Baris 2** Perangkat Pemerintah Desa (Sekdes, Kasi, Kaur, Kadus) → **Baris 3** 4 lembaga mitra (**BPD**, **LPM**, **Karang Taruna**, dan **PKK**).

> **[TEMPEL SCREENSHOT DI SINI]**
>
> **Gambar 3. Halaman Pemerintahan & Bagan SOTK 3 Tingkat**
> - **Link akses:** `https://desa-babakanmulya.id/pemerintahan`
> - **Deskripsi:** Bagan struktur organisasi desa dari Kepala Desa di puncak, perangkat desa di baris kedua, dan 4 kolom lembaga desa di baris ketiga.

### A.4 Berita, Agenda, & Galeri
1. **Berita (`/berita`):** cari artikel, filter kategori, lalu klik artikel untuk membaca detail (`/berita/{slug}`).
2. **Agenda (`/agenda`):** lihat jadwal kegiatan mendatang dan riwayat kegiatan sebelumnya.
3. **Galeri (`/galeri`):** jelajahi dokumentasi foto kegiatan desa berdasarkan album.

> **[TEMPEL SCREENSHOT DI SINI]**
>
> **Gambar 4. Halaman Berita, Agenda & Galeri Desa**
> - **Link akses:** `https://desa-babakanmulya.id/berita` *(tambahkan screenshot `/agenda` dan `/galeri` bila diperlukan)*
> - **Deskripsi:** Daftar berita dan pengumuman resmi desa dengan pencarian dan filter kategori.

### A.5 Informasi Publik (PPID)
1. Klik menu **PPID** (`/informasi-publik`).
2. Filter dokumen berdasarkan kategori (*Berkala*, *Serta Merta*, *Setiap Saat*) dan tahun, lalu klik **Unduh** pada dokumen yang dibutuhkan.

> **[TEMPEL SCREENSHOT DI SINI]**
>
> **Gambar 5. Halaman Dokumen Informasi Publik (PPID)**
> - **Link akses:** `https://desa-babakanmulya.id/informasi-publik`
> - **Deskripsi:** Daftar dokumen publik desa beserta klasifikasi PPID, tahun, ukuran file, jumlah unduhan, dan tombol Unduh.

### A.6 Statistik Demografi, Transparansi APBDes & Pembangunan
1. **Statistik (`/statistik`):** pilih salah satu dari 9 kategori demografi (jenis kelamin, usia, pendidikan, pekerjaan, agama, kawin, golongan darah, kewarganegaraan, **DPT**).
2. **APBDes (`/apbdes`):** tinjau ringkasan pendapatan, belanja, pembiayaan, dan serapan anggaran per tahun.
3. **Pembangunan (`/pembangunan`):** lihat daftar proyek beserta progres fisik, dan beralih antara tab **Peta Google Maps Area Desa** dan **Peta Proyek GIS (Leaflet)**.

> **[TEMPEL SCREENSHOT DI SINI]**
>
> **Gambar 6. Halaman Transparansi APBDes & Pembangunan Desa**
> - **Link akses:** `https://desa-babakanmulya.id/pembangunan` *(dapat dilengkapi `/statistik` dan `/apbdes`)*
> - **Deskripsi:** Halaman proyek pembangunan dengan progres, foto, dan tab peta interaktif Google Maps Area Desa / Leaflet GIS.

### A.7 Pengaduan Warga & Lacak Tiket
1. Klik menu **Pengaduan** (`/pengaduan`).
2. Isi formulir pengaduan (nama, NIK opsional, nomor HP, opsi **Kirim sebagai Anonim**, kategori, judul, pesan, lokasi, dan foto opsional).
3. Setelah mengirim, catat **Kode Tiket** yang muncul untuk melacak status tindak lanjut (*Menunggu* / *Diproses* / *Selesai*) tanpa membocorkan NIK/nomor HP.

> **[TEMPEL SCREENSHOT DI SINI]**
>
> **Gambar 7. Halaman Pengaduan Warga & Pelacakan Tiket**
> - **Link akses:** `https://desa-babakanmulya.id/pengaduan`
> - **Deskripsi:** Formulir pengiriman aspirasi/pengaduan warga beserta kotak pencarian status berdasarkan kode tiket dan daftar pengaduan publik termasking.

### A.8 Belanja via WhatsApp di Pasar UMKM, BUMDes & KDMP
1. Buka **Pasar UMKM** (`/pasar-umkm`), **BUMDes** (`/bumdes`), atau **KDMP** (`/kdmp`).
2. Gunakan pencarian, filter kategori, filter dusun (khusus UMKM), atau filter **Unggulan**.
3. Klik produk untuk membuka halaman detail, lalu klik tombol hijau **Pesan via WhatsApp**.
4. Aplikasi WhatsApp otomatis terbuka dengan pesan berisi nama produk dan harga. Lanjutkan negosiasi, pembayaran, dan pengiriman langsung bersama penjual.

> **[TEMPEL SCREENSHOT DI SINI]**
>
> **Gambar 8. Katalog Pasar UMKM & Alur Pesan via WhatsApp**
> - **Link akses:** `https://desa-babakanmulya.id/pasar-umkm`
> - **Deskripsi:** Katalog produk unggulan masyarakat beserta filter kategori/dusun dan direktori pelaku UMKM terverifikasi.

### A.9 Verifikasi Keaslian Surat via QR Code
1. Pindai **QR Code** yang tertera pada sudut dokumen PDF surat resmi desa menggunakan kamera HP atau aplikasi scanner.
2. Halaman `/verifikasi-surat/{token}` terbuka menampilkan status keaslian surat (*Sah & Terverifikasi*), nomor surat, jenis surat, tanggal terbit, penandatangan, serta data identitas pemilik surat yang telah **disamarkan (masked)** demi privasi.

> **[TEMPEL SCREENSHOT DI SINI]**
>
> **Gambar 9. Halaman Verifikasi Keaslian Surat (QR Code)**
> - **Link akses:** `https://desa-babakanmulya.id/verifikasi-surat/{token}` *(ambil dari QR surat terbit)*
> - **Deskripsi:** Halaman hasil pemindaian QR Code yang menyatakan keaslian surat resmi desa beserta informasi ringkas termasking.

### A.10 Memasang Aplikasi di HP (PWA Installable)
Website ini mendukung pemasangan sebagai aplikasi layar utama (**PWA**) dengan **nama sesuai nama desa** (mis. *Desa Babakanmulya*) dan **ikon default aplikasi**:
- **Android (Chrome):** buka `https://desa-babakanmulya.id` → ketuk ikon menu titik tiga (`⋮`) di kanan atas → pilih **Tambahkan ke layar utama** / **Install aplikasi** → ketuk **Install**.
- **iPhone / iPad (Safari):** buka `https://desa-babakanmulya.id` → ketuk ikon **Bagikan (Share)** → gulir ke bawah dan pilih **Tambahkan ke Layar Utama (Add to Home Screen)** → ketuk **Tambah**.

> **[TEMPEL SCREENSHOT DI SINI]**
>
> **Gambar 10. Ikon Aplikasi PWA Terpasang di Layar Utama HP**
> - **Link akses:** `https://desa-babakanmulya.id/` *(diakses dari Chrome Android / Safari iOS)*
> - **Deskripsi:** Tangkapan layar layar utama ponsel yang menampilkan ikon default CMS terpasang dengan nama desa (mis. *Desa Babakanmulya*).

---

## Bagian B: Warga — Portal Layanan Mandiri (`NIK + PIN`)

> **Catatan:** Untuk mendapatkan atau mereset PIN Layanan Mandiri, warga cukup menghubungi Operator/Administrator Desa di kantor desa (menu admin: `/admin/layanan-surat` → *Atur / Reset PIN Mandiri*).

### B.1 Login Layanan Mandiri
1. Buka `https://desa-babakanmulya.id/layanan-mandiri`.
2. Masukkan **NIK** (16 digit angka — contoh seeder demo lokal: `3208101204780001`).
3. Masukkan **PIN** (6 digit angka — contoh seeder demo lokal: `123456`).
4. Klik tombol **Masuk Layanan Mandiri**.

> **[TEMPEL SCREENSHOT DI SINI]**
>
> **Gambar 11. Halaman Login Portal Layanan Mandiri Warga**
> - **Link akses:** `https://desa-babakanmulya.id/layanan-mandiri`
> - **Deskripsi:** Formulir login khusus warga menggunakan NIK 16 digit dan PIN 6 digit (terpisah dari halaman login pengelola desa).

### B.2 Mengajukan Permohonan Surat Baru
1. Setelah login, buka formulir pengajuan surat pada dashboard Layanan Mandiri.
2. Pilih **Jenis Surat** yang diizinkan secara mandiri (mis. *SK Domisili*, *SK Usaha*, *SK Tidak Mampu*, *Pengantar SKCK*).
3. Periksa daftar **Persyaratan** yang tampil di layar.
4. Isi **Keperluan** dan kolom tambahan (jika diminta, mis. nama usaha/jenis usaha pada SK Usaha).
5. Unggah **Lampiran Persyaratan** (foto KTP/KK/pengantar RT sesuai kebutuhan).
6. Klik **Ajukan Permohonan Surat**. Permohonan masuk ke antrean admin dengan status **Diajukan**.

> **[TEMPEL SCREENSHOT DI SINI]**
>
> **Gambar 12. Dashboard & Form Pengajuan Surat Mandiri**
> - **Link akses:** `https://desa-babakanmulya.id/layanan-mandiri` *(setelah login warga)*
> - **Deskripsi:** Tampilan profil ringkas warga, formulir pengajuan surat baru (pilihan jenis surat, keperluan, kolom tambahan, unggah lampiran), dan tombol kirim.

### B.3 Memantau Status & Mengunduh Surat PDF Resmi
1. Pada tabel **Riwayat & Status Permohonan Surat**, pantau perubahan status: *Diajukan* → *Diverifikasi* → *Terbit* (atau *Ditolak* beserta alasannya).
2. Setelah surat berstatus **Terbit**, klik tombol **Unduh PDF** untuk menyimpan dokumen surat resmi yang sudah dilengkapi nomor surat dan **QR Code verifikasi**.

> **[TEMPEL SCREENSHOT DI SINI]**
>
> **Gambar 13. Riwayat Permohonan & Tombol Unduh PDF Surat**
> - **Link akses:** `https://desa-babakanmulya.id/layanan-mandiri` *(bagian Riwayat Surat)*
> - **Deskripsi:** Daftar permohonan surat warga beserta status proses dan tombol Unduh PDF untuk surat yang sudah diterbitkan.

### B.4 Mengganti PIN Mandiri & Keluar (Logout)
1. Untuk keamanan akun, segera ganti PIN default melalui bagian **Ganti PIN** (isi PIN lama, PIN baru 6 digit, dan konfirmasi PIN baru), lalu klik **Simpan PIN**.
2. Setelah selesai menggunakan layanan, klik tombol **Keluar** pada header halaman Layanan Mandiri untuk mengakhiri sesi warga dengan aman.

> **[TEMPEL SCREENSHOT DI SINI]**
>
> **Gambar 14. Form Ganti PIN & Tombol Keluar Layanan Mandiri**
> - **Link akses:** `https://desa-babakanmulya.id/layanan-mandiri` *(bagian Ganti PIN & Logout)*
> - **Deskripsi:** Formulir penggantian PIN 6 digit warga dan tombol Keluar untuk menutup sesi Layanan Mandiri.
