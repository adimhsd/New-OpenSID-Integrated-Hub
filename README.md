<p align="center">
  <img src="docs/images/opensid-integrated-hub.jpg" alt="OpenSID Integrated Hub — Portal, Sistem Informasi, Ekonomi Desa" width="260">
</p>

<h1 align="center">OpenSID Integrated Hub</h1>

<p align="center">
  <strong>Platform Open-Source Terintegrasi untuk Portal Pemerintahan Desa, Sistem Informasi Desa (SID), dan Ekosistem Ekonomi Desa Berbasis WhatsApp</strong><br>
  Multi-desa &bull; PWA Installable &bull; Ramah Shared Hosting cPanel &amp; Cloudflare &bull; Tanpa Node.js di Server Produksi
</p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-blue.svg" alt="MIT License"></a>
  <img src="https://img.shields.io/badge/PHP-%3E%3D8.3-777BB4?logo=php&logoColor=white" alt="PHP 8.3+">
  <img src="https://img.shields.io/badge/Laravel-13-FF2D20?logo=laravel&logoColor=white" alt="Laravel 13">
  <img src="https://img.shields.io/badge/React-19.3-61DAFB?logo=react&logoColor=black" alt="React 19.3">
  <img src="https://img.shields.io/badge/Inertia.js-3-9553E9" alt="Inertia.js 3">
  <img src="https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white" alt="Tailwind CSS 4">
  <img src="https://img.shields.io/badge/PWA-Installable-1E40AF" alt="PWA Installable">
  <img src="https://img.shields.io/badge/Tests-53%20passed%20%C2%B7%20652%20assertions-16A34A" alt="53 tests passed">
</p>

<p align="center">
  <a href="#mengapa-opensid-integrated-hub">Keunggulan</a> &bull;
  <a href="#5-pilar--fitur-lengkap">Fitur Utama</a> &bull;
  <a href="#alur-transaksi-whatsapp-wame">Alur WhatsApp</a> &bull;
  <a href="#peran--matriks-hak-akses">Hak Akses</a> &bull;
  <a href="#tech-stack--arsitektur">Arsitektur</a> &bull;
  <a href="#instalasi-lokal">Instalasi</a> &bull;
  <a href="#deployment-cpanel--vps">Deploy</a> &bull;
  <a href="#kontribusi-keamanan--lisensi">Kontribusi</a>
</p>

<p align="center">
  <strong>Demo Live:</strong> <a href="https://desa-babakanmulya.id">https://desa-babakanmulya.id</a>
</p>

---

**OpenSID Integrated Hub** adalah pembangunan ulang modern (*clean-room rewrite*) dari konsep dan aturan bisnis [OpenSID](https://github.com/OpenSID/OpenSID) menggunakan **Laravel 13 + Inertia.js 3 + React 19 + Tailwind CSS 4**. Seluruh kebutuhan desa — mulai dari website resmi, transparansi anggaran, kependudukan, surat-menyurat digital ber-QR, hingga marketplace warga (**Pasar UMKM**, **BUMDes**, dan **Koperasi Desa Merah Putih / KDMP**) — disatukan dalam satu aplikasi yang ringan, aman, dan mudah dijalankan di *shared hosting* cPanel.

## Mengapa OpenSID Integrated Hub?

- **Multi-Desa & Tanpa Hardcode** — nama desa, sebutan wilayah (*Desa / Nagari / Kelurahan / Dusun / Kampung*), logo resmi, foto pimpinan, slider beranda, titik Google Maps, judul tab browser, hingga nama aplikasi PWA otomatis menyesuaikan profil desa di database.
- **PWA Installable Dinamis per Desa** — warga dapat memasang website ke layar utama Android/iOS dengan **nama desa masing-masing** (via `/manifest.json` dinamis), ikon aplikasi default CMS, dukungan halaman *offline fallback*, dan strategi cache aman (tidak pernah meng-cache sesi login/CSRF).
- **Zero Payment Gateway & Zero Paid WA API** — transaksi ekonomi di Pasar UMKM, BUMDes, dan KDMP langsung terhubung ke penjual melalui tautan `wa.me` berformat otomatis. Hemat biaya, mudah dipakai warga, dan langsung bisa berjualan.
- **Ramah Shared Hosting cPanel & Cloudflare** — aset React di-build menjadi berkas statis Vite, PDF & QR berjalan murni PHP (tanpa headless browser), unggahan media disimpan di `public/uploads/` (tanpa `symlink()`), serta dilengkapi skrip paket rilis `dist/cpanel-release.zip`.
- **Setara Aturan Bisnis OpenSID** — mencakup *state machine* mutasi kependudukan (Lahir, Mati, Pindah, Datang, Hilang, Pulihkan), laporan bulanan kependudukan, aturan DPT otomatis (WNI ≥ 17 tahun atau kawin), penomoran surat tahunan anti-duplikat (`lockForUpdate`), dan hierarki tanda tangan.
- **Aman, Aksesibel & Teruji** — RBAC 6 peran (Spatie Permission v8), halaman error kustom berbahasa Indonesia (`403`, `404`, `419`, `500`, `503`), masking NIK/HP pada halaman publik, konversi otomatis foto ke WebP, proteksi eksekusi skrip unggahan, audit aksesibilitas WCAG, dan **53 automated feature tests (652 assertions)**.
- **Ramah Developer & AI Agent** — TypeScript strict, konvensi minimal & jelas, serta dilengkapi panduan arsitektur di `AGENTS.md` dan folder `.agents/`.

---

## 5 Pilar & Fitur Lengkap

### 1. Portal Pemerintahan Desa (`/`)
- **Beranda dengan Hero Slider Otomatis** — 3 slot foto unggulan desa yang bisa diatur dari admin, transisi *smooth* setiap 3 detik, *pause-on-hover*, dan menghormati `prefers-reduced-motion`.
- **Profil Desa (`/profil`)** — visi & misi, sejarah, foto resmi Kepala Desa, dan **embed Google Maps Kantor Desa** (mendukung `share.google`, `maps.app.goo.gl`, URL `google.com/maps`, kode `<iframe>`, maupun koordinat `lat, lng`).
- **Bagan SOTK Formal 3 Tingkat (`/pemerintahan`)** — hierarki visual otomatis: **Baris 1** Kepala Desa → **Baris 2** Perangkat Desa (Sekdes, Kasi, Kaur, Kadus) → **Baris 3** 4 lembaga mitra (**BPD**, **LPM**, **Karang Taruna**, **PKK**).
- **Berita, Agenda & Galeri (`/berita`, `/agenda`, `/galeri`)** — kategori berita, artikel unggulan, penghitung tayang, dan meta tag **OpenGraph server-side** sehingga tautan yang dibagikan ke WhatsApp/sosmed selalu menampilkan judul, deskripsi, dan gambar.
- **Dokumen Publik / PPID (`/informasi-publik`)** — klasifikasi *Berkala*, *Serta Merta*, *Setiap Saat*, dan *Dikecualikan* (dokumen internal terlindungi dan tidak bisa diunduh publik/non-admin).
- **Pengaduan Warga (`/pengaduan`)** — form aspirasi dengan kode tiket pelacakan publik, opsi anonim, tindak lanjut admin, serta **masking privasi** NIK dan nomor HP.

### 2. Sistem Informasi Desa (SID) & Layanan Surat (`/admin`, `/layanan-mandiri`)
- **Master Kependudukan** — pengelolaan Penduduk, Kartu Keluarga (termasuk fitur **Pecah KK**), Rumah Tangga (RTM), dan Kelompok Masyarakat.
- **State Machine Mutasi & Laporan Bulanan** — alur Lahir, Mati, Pindah, Datang, Hilang, dan Pulihkan dengan proteksi *double-mutation* serta rekap laporan bulanan setara OpenSID.
- **Impor & Ekspor CSV** — termasuk template impor dan validasi aman tanggal lahir.
- **Statistik Demografi Real-Time (`/statistik`)** — 9 kategori statistik (jenis kelamin, rentang usia, pendidikan, pekerjaan, agama, perkawinan, golongan darah, kewarganegaraan, & DPT) plus ringkasan penerima bantuan.
- **Transparansi APBDes (`/apbdes`)** — pendapatan, belanja, dan pembiayaan per tahun anggaran lengkap dengan realisasi dan progres serapan.
- **Proyek Pembangunan & Peta GIS (`/pembangunan`)** — 2 tab peta fleksibel (**Google Maps Area Desa** + **Peta Proyek Leaflet/OSM**) lengkap dengan foto progres.
- **Program Bantuan Sosial (`/admin/bantuan`)** — mendukung 4 sasaran penerima: *Penduduk*, *Keluarga*, *RTM*, dan *Kelompok*.
- **Layanan Surat PDF & QR Verifikasi** — template surat dinamis, penomoran tahunan anti-duplikat, hierarki penandatangan (*Kepala Desa*, *a.n. Sekdes*, *u.b. Kasi/Kaur*), cetak PDF via `dompdf`, dan verifikasi keaslian publik melalui `/verifikasi-surat/{token}` dengan data pribadi termasking.
- **Portal Layanan Mandiri Warga (`/layanan-mandiri`)** — sesi autentikasi terpisah berbasis **NIK + PIN** bagi warga untuk mengajukan surat, mengunduh surat terbit, dan mengganti PIN.

### 3. Pasar UMKM Warga (`/pasar-umkm`)
- **Pendaftaran Mandiri Sederhana (`/pasar-umkm/daftar`)** — pelaku usaha cukup mengisi **Email + Kata Sandi** (tanpa perlu mengingat username; username internal dibuat otomatis), dilengkapi ikon **lihat/sembunyikan kata sandi** (`Eye`/`EyeOff`) di form daftar, login, dan profil akun.
- **Profil Usaha Lengkap (`/pasar-umkm/kelola`)** — kelola nama usaha, logo & **foto sampul** (tampil di etalase & direktori), deskripsi, dusun/alamat, nomor WhatsApp, **1 tautan media sosial opsional** (otomatis mendeteksi label *Instagram*, *TikTok*, *Facebook*, *YouTube*, *Threads*, atau *X*), serta **Pin Lokasi Google Maps**.
- **Moderasi Admin Desa (`/admin/ekonomi/*`)** — verifikasi akun UMKM, moderasi produk, tandai produk unggulan, dan kelola kategori. Perubahan produk oleh pelaku UMKM otomatis kembali ke antrean *pending* untuk keamanan konten.
- **Etalase Toko & Analitik Klik WA** — halaman toko khusus (`/pasar-umkm/toko/{slug}`), halaman produk ber-OpenGraph, dan pencatatan jumlah klik **Pesan via WhatsApp**.

### 4. BUMDes (`/bumdes`)
- Kanal terisolasi khusus untuk menampilkan produk unggulan dan unit usaha resmi **Badan Usaha Milik Desa (BUMDes)** beserta banner sampul, media sosial, pin Google Maps, dan dashboard pengelola tersendiri (`/bumdes/kelola`).

### 5. Koperasi Desa Merah Putih — KDMP (`/kdmp`)
- Kanal & katalog online resmi khusus produk **Koperasi Desa Merah Putih (KDMP)** dengan dashboard pengelola tersendiri (`/kdmp/kelola`), terpisah penuh dari kanal Pasar UMKM dan BUMDes.

### Pengalaman Pengguna, Keamanan & Aksesibilitas
- **Halaman Error Kustom Berbahasa Indonesia** (`403`, `404`, `419`, `500`, `503`) dengan identitas portal dan tombol navigasi kembali ke dashboard/beranda.
- **Tombol Aksi *Role-Aware*** — tombol *Kelola UMKM / BUMDes / KDMP* dan *Daftarkan Usaha* otomatis menyesuaikan peran pengguna yang sedang login untuk mencegah salah klik.
- **Keamanan Unggahan & Identitas** — validasi URL ketat untuk Google Maps & media sosial (blok skema `javascript:`/`data:`), konversi foto ke WebP, proteksi skrip di `public/uploads/.htaccess`, dan `PasswordInput` dengan target sentuh 44×44px.

---

## Alur Transaksi WhatsApp (`wa.me`)

Tidak memerlukan *payment gateway*, keranjang belanja rumit, maupun integrasi API berbayar:

```mermaid
flowchart LR
    A["Pengunjung Buka Katalog<br/>(UMKM / BUMDes / KDMP)"] --> B["Lihat Detail Produk<br/>(Foto, Harga, Lokasi, Sosmed)"]
    B --> C["Klik 'Pesan via WhatsApp'<br/>(/pesan-wa/{slug})"]
    C --> D["Catat Analitik Klik<br/>& Redirect ke wa.me"]
    D --> E["WhatsApp Terbuka dengan<br/>Pesan Otomatis Ter-encode"]
    E --> F["Negosiasi, Bayar & Kirim<br/>Langsung dengan Penjual"]
```

Contoh pesan otomatis yang terbuka di WhatsApp penjual:

```text
Halo, saya menemukan produk Anda melalui Pasar UMKM Desa Babakanmulya.
Saya tertarik dengan produk:
Nama Produk: Opak Ketan Bakar Khas Babakanmulya
Harga: Rp25.000
Apakah produk ini masih tersedia?
Terima kasih.
```

---

## Peran & Matriks Hak Akses

| Peran | Akses Utama |
| :--- | :--- |
| **Pengunjung Umum** | Portal publik, statistik, APBDes, pembangunan, PPID publik, pengaduan, katalog UMKM/BUMDes/KDMP, verifikasi QR surat |
| **Warga (Layanan Mandiri)** | Login terpisah via **NIK + PIN** di `/layanan-mandiri` untuk pengajuan/unduh surat & ganti PIN |
| **Pemilik UMKM** (`umkm_owner`) | Daftar mandiri (Email + Sandi), kelola profil/sampul/sosmed/pin Maps & produk sendiri di `/pasar-umkm/kelola` |
| **Pengelola BUMDes** (`bumdes_manager`) | Kelola profil resmi & katalog produk BUMDes di `/bumdes/kelola` |
| **Pengelola KDMP** (`kdmp_manager`) | Kelola profil resmi & katalog produk KDMP di `/kdmp/kelola` |
| **Administrator Desa** (`village_admin`) | Panel `/admin`: identitas desa, slider, wilayah, SOTK, CMS, kependudukan, mutasi, APBDes, pembangunan, bantuan, surat, moderasi UMKM/produk |
| **Super Admin** (`super_admin`) | Seluruh hak akses sistem termasuk manajemen pengguna (`/admin/pengguna`) dan seluruh kanal ekonomi |

---

## Tech Stack & Arsitektur

| Lapisan | Teknologi |
| :--- | :--- |
| **Backend** | PHP `>= 8.3`, Laravel `13`, Eloquent ORM, Session Auth, Spatie Permission `v8` |
| **Frontend** | React `19.3`, Inertia.js `3`, TypeScript `7`, Vite `8` |
| **UI & Peta** | Tailwind CSS `4`, `shadcn/ui` (Radix UI), Lucide Icons, Leaflet `1.9` |
| **PDF & QR Code** | `barryvdh/laravel-dompdf` `v3.1`, `chillerlan/php-qrcode` `v5.0` *(murni PHP)* |
| **Database** | MySQL `8` / MariaDB `10.11+` *(SQLite `:memory:` untuk automated test)* |
| **Media Storage** | Disk lokal `public_uploads` (`public/uploads/`) tanpa ketergantungan `symlink()` |
| **SEO & Share** | OpenGraph server-side di `resources/views/app.blade.php` |
| **PWA** | `/manifest.json` & `/manifest.webmanifest` dinamis per desa, `/sw.js`, `/offline.html`, ikon default terkunci di `public/icons/` |

---

## Instalasi Lokal

### Prasyarat
- **PHP >= 8.3** dengan ekstensi: `pdo_mysql`, `mbstring`, `xml`, `curl`, `zip`, `gd` (atau `imagick`), `bcmath`, `intl`, `fileinfo`
- **Composer 2.x**
- **Node.js >= 20** & **npm**
- **MySQL 8 / MariaDB 10.11+** (atau SQLite untuk uji cepat)

### Mode A — Instalasi Produksi Bersih (Untuk Desa Baru)

Tanpa data penduduk atau produk fiktif. Hanya membuat *role*, profil desa awal, kategori berita/produk, template surat dasar, unit resmi BUMDes/KDMP, dan 1 akun Super Admin.

```bash
git clone https://github.com/adimhsd/New-OpenSID-Integrated-Hub.git
cd New-OpenSID-Integrated-Hub

composer install --no-dev --optimize-autoloader
cp .env.example .env
php artisan key:generate

# Sesuaikan DB_* serta variabel awal desa & admin pada .env (opsional):
# VILLAGE_NAME="Sukaraja"
# VILLAGE_TERM="Desa"
# INITIAL_ADMIN_EMAIL="admin@desasukaraja.id"
# INITIAL_ADMIN_PASSWORD="password-kuat-anda"  # Jika kosong, otomatis digenerate 16 karakter

php artisan migrate --force
php artisan db:seed --class=ProductionBootstrapSeeder --force

npm install
npm run build
php artisan optimize
```

### Mode B — Pengembangan Lokal (Dengan Data Demo)

Dilengkapi contoh data warga, perangkat desa, berita, APBDes, proyek pembangunan, surat, UMKM, BUMDes, dan KDMP.

```bash
git clone https://github.com/adimhsd/New-OpenSID-Integrated-Hub.git
cd New-OpenSID-Integrated-Hub

composer install
cp .env.example .env
php artisan key:generate
# Sesuaikan koneksi DB_* pada .env

php artisan migrate --seed
npm install
npm run build
php artisan serve --port=8085
```

### Verifikasi & Diagnostik

```bash
# Cek kesiapan PHP, ekstensi, folder tulis, dan database
php artisan desa:check-production

# TypeScript check, build frontend, dan seluruh feature test
php artisan optimize:clear && npx tsc --noEmit && npm run build && php artisan test
```

> **Catatan:** Selalu jalankan `php artisan optimize:clear` sebelum `php artisan test` jika sebelumnya menjalankan `php artisan optimize` di server produksi, lalu jalankan kembali `php artisan optimize` setelah selesai.

---

## Deployment (cPanel & VPS)

Panduan langkah demi langkah (cPanel *shared hosting*, Cloudflare SSL/CDN, cron backup, dan pemulihan) tersedia di [docs/DEPLOYMENT_CPANEL_CLOUDFLARE.md](docs/DEPLOYMENT_CPANEL_CLOUDFLARE.md).

### Paket Otomatis untuk Shared Hosting cPanel

```bash
bash scripts/package-cpanel.sh    # Menghasilkan dist/cpanel-release.zip
```

Termasuk:
- Hook `PUBLIC_HTML_PATH` di `bootstrap/app.php` untuk pemisahan folder `core/` dan `public_html/`.
- `deploy/cpanel/public_html.index.php` dan `deploy/cpanel/backup-desa.sh`.
- `.htaccess` aman (`public/.htaccess` dan `public/uploads/.htaccess`).

### Catatan untuk Pengguna Nginx / VPS

Karena `/manifest.json` dilayani secara **dinamis** oleh Laravel (`HomeController::manifest`) agar nama PWA mengikuti nama desa masing-masing, **jangan** mengunci `location = /manifest.json` dengan `try_files $uri =404`. Biarkan request diteruskan ke front controller `index.php`.

---

## Struktur Direktori Ringkas

```text
app/
├── Console/Commands/ProductionCheckCommand.php   # artisan desa:check-production
├── Enums/UserRole.php                            # 6 peran RBAC
├── Http/Controllers/
│   ├── Admin/                                    # Panel desa, SID, APBDes, surat, moderasi
│   ├── Auth/AuthenticatedSessionController.php   # Login & profil akun
│   ├── CatalogController.php                     # Katalog UMKM/BUMDes/KDMP & redirect wa.me
│   ├── HomeController.php                        # Beranda & manifest.json PWA dinamis
│   ├── MandiriController.php                     # Layanan Mandiri warga (NIK + PIN)
│   ├── MerchantWorkspaceController.php           # Workspace kelola UMKM/BUMDes/KDMP
│   ├── PortalController.php                      # Profil, SOTK, berita, agenda, galeri, PPID, pengaduan
│   ├── TransparencyController.php                # Statistik, APBDes, pembangunan
│   └── UmkmRegistrationController.php            # Pendaftaran mandiri UMKM (tanpa username)
├── Models/                                       # Eloquent models (VillageProfile, BusinessUnit, Resident, dll.)
└── Support/                                      # GoogleMapsHelper, WhatsAppLink, ImageUploader, dll.
database/
├── migrations/                                   # Skema relasional lengkap
└── seeders/                                      # DatabaseSeeder (demo) & ProductionBootstrapSeeder (bersih)
deploy/cpanel/                                    # Template index.php & skrip backup cPanel
docs/                                             # Dokumentasi deployment & aset visual
resources/js/
├── components/                                   # Komponen shadcn/ui, PasswordInput, ProductCard, LeafletMap
├── layouts/                                      # PublicLayout & DashboardLayout
└── pages/                                        # Halaman React/Inertia (Public, Admin, Portal, Mandiri, Error)
scripts/package-cpanel.sh                         # Pembuat arsip rilis cPanel
tests/Feature/                                    # 53 feature tests (M1–M8 + kontrak a11y)
```

---

## Progres Roadmap

- [x] **M0** — Reverse Engineering OpenSID & penyusunan PRD
- [x] **M1** — Scaffold Laravel 13 + Inertia 3 + React 19, RBAC, Identitas Desa, Wilayah (`dusuns` → `rws` → `rts`), & Manajemen Pengguna
- [x] **M2** — Portal Pemerintahan Desa & CMS Publik (Profil, SOTK 3 Tingkat, Berita, Agenda, Galeri, PPID, & Pengaduan Warga)
- [x] **M3** — Katalog Terpadu Pasar UMKM, BUMDes & KDMP (Transaksi WhatsApp `wa.me`, Foto Sampul, Sosmed, Pin Google Maps & Moderasi Admin)
- [x] **M4** — Master Kependudukan SID (Penduduk, KK, RTM, Kelompok, State Machine Mutasi & Impor/Ekspor CSV)
- [x] **M5** — Statistik Demografi Real-Time, Transparansi APBDes, Pembangunan & Peta GIS, serta Bantuan Sosial
- [x] **M6** — Layanan Surat Digital PDF + QR Verifikasi & Portal Layanan Mandiri Warga (NIK + PIN)
- [x] **M7** — Testing & Validasi Kesetaraan OpenSID + Audit UI/UX & Aksesibilitas
- [x] **M8** — Paket Produksi cPanel & Cloudflare, PWA Installable Dinamis, Halaman Error Kustom, & Kesiapan Open-Source (MIT)

---

## Kontribusi, Keamanan & Lisensi

Tertarik memakai sistem ini untuk desa Anda atau ikut mengembangkan?

- Beri ⭐ **Star** dan **Fork** repositori ini untuk mulai menyesuaikan dengan kebutuhan desa Anda.
- Baca panduan kontribusi di [CONTRIBUTING.md](CONTRIBUTING.md).
- Temukan celah keamanan? Mohon laporkan secara bertanggung jawab sesuai [SECURITY.md](SECURITY.md).
- Didistribusikan di bawah lisensi [MIT License](LICENSE) — bebas digunakan, dimodifikasi, dan dikembangkan ulang.

<p align="center">
  Developed by <a href="https://adi-muhamad.my.id"><strong>adi-muhamad.my.id</strong></a> | Untuk Indonesia Lebih Baik
</p>
