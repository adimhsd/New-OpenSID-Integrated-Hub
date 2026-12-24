<p align="center">
  <img src="docs/images/opensid-integrated-hub.jpg" alt="OpenSID Integrated Hub — Portal, Sistem Informasi, Ekonomi Desa" width="300">
</p>

# OpenSID Integrated Hub

Platform open-source terintegrasi (**MIT License**) untuk **Portal Pemerintahan Desa**, **Sistem Informasi Desa (SID)**, dan **3 Kanal Ekonomi Desa** dengan alur pemesanan sederhana via WhatsApp (`wa.me`). Dirancang multi-desa dan siap berjalan di *shared hosting* **cPanel (MultiPHP >= 8.3)** di balik **Cloudflare** tanpa daemon Node.js di server produksi.

## 5 Pilar Sistem

1. **Portal Pemerintahan Desa** (`/`) — profil, SOTK, berita, agenda, galeri, PPID, transparansi statistik/APBDes/pembangunan, pengaduan warga, dan verifikasi QR surat.
2. **Sistem Informasi Desa (SID)** (`/admin`, `/layanan-mandiri`) — kependudukan, KK/RTM/kelompok, state machine mutasi & laporan bulanan setara OpenSID, bantuan sosial, serta layanan surat PDF + QR.
3. **Pasar UMKM** (`/pasar-umkm`, `/pasar-umkm/kelola`) — katalog produk unggulan warga dengan moderasi Admin Desa dan pemesanan via WhatsApp pemilik usaha.
4. **BUMDes** (`/bumdes`, `/bumdes/kelola`) — etalase produk unggulan unit usaha resmi BUMDes.
5. **KDMP — Koperasi Desa Merah Putih** (`/kdmp`, `/kdmp/kelola`) — katalog resmi produk Koperasi Desa Merah Putih.

## Tech Stack

- **Backend**: Laravel 13 (`PHP >= 8.3`), Eloquent ORM, Spatie Permission v8, Session Auth
- **Frontend**: Inertia.js 3, React 19.3, TypeScript, Tailwind CSS 4, `shadcn/ui` (Radix UI), Lucide Icons, Leaflet
- **PDF & QR**: `barryvdh/laravel-dompdf` & `chillerlan/php-qrcode` (murni PHP, aman untuk cPanel)
- **Database**: MySQL 8 / MariaDB 10.11+
- **Media**: Disk `public_uploads` (`public/uploads/`) tanpa ketergantungan `symlink()`
- **SEO & Preview WhatsApp**: Meta tag OpenGraph dirender dari server PHP di `resources/views/app.blade.php`
- **PWA Installable**: `manifest.json`, `offline.html`, & `sw.js` — dapat dipasang ke layar utama ponsel sebagai **OpenSID Integrated Hub**

## Setup Pengembangan Lokal (dengan Data Demo)

```bash
composer install
cp .env.example .env
php artisan key:generate
# Sesuaikan koneksi DB_* pada .env terlebih dahulu
php artisan migrate --seed
npm install
npm run build
php artisan serve --port=8085
```

## Setup Produksi / Instalasi Desa Baru

Untuk deployment nyata (tanpa data demo penduduk/produk), gunakan `ProductionBootstrapSeeder` dan ikuti panduan lengkap di [docs/DEPLOYMENT_CPANEL_CLOUDFLARE.md](docs/DEPLOYMENT_CPANEL_CLOUDFLARE.md).

```bash
bash scripts/package-cpanel.sh          # Menghasilkan dist/cpanel-release.zip
php artisan desa:check-production       # Validasi kesiapan PHP/ekstensi/folder/DB
```

## Verifikasi

```bash
npx tsc --noEmit && npm run build && php artisan test
```

## Progres Milestone

- [x] **M0** — Reverse Engineering OpenSID & penyusunan PRD
- [x] **M1** — Scaffold Laravel 13 + Inertia 3 + React 19, RBAC, Identitas Desa, Wilayah (`dusuns` → `rws` → `rts`), & Manajemen Pengguna
- [x] **M2** — Portal Pemerintahan Desa & CMS Publik (Profil, SOTK, Berita, Agenda, Galeri, PPID, & Pengaduan Warga)
- [x] **M3** — Katalog Terpadu Pasar UMKM, BUMDes & KDMP (Transaksi WhatsApp `wa.me` + Verifikasi & Moderasi Admin)
- [x] **M4** — Master Kependudukan SID (Penduduk, KK, RTM, Kelompok, State Machine Mutasi & Impor/Ekspor CSV)
- [x] **M5** — Statistik, Transparansi APBDes, Pembangunan & Bantuan Sosial
- [x] **M6** — Layanan Surat Digital PDF & Portal Layanan Mandiri Warga
- [x] **M7** — Testing & Validasi Kesetaraan OpenSID + Audit UI/UX
- [x] **M8** — Paket Produksi cPanel & Cloudflare + Kesiapan Open-Source (MIT)

## Kontribusi, Keamanan & Lisensi

- Panduan kontribusi: [CONTRIBUTING.md](CONTRIBUTING.md)
- Kebijakan keamanan: [SECURITY.md](SECURITY.md)
- Lisensi: [MIT License](LICENSE)
